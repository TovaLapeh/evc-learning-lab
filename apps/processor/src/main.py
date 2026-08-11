"""Document processor: pull subscriber for the "document-uploaded" topic.

No Flask yet -- this is a plain long-running process using streaming pull.
The client library keeps a gRPC stream open to the (emulated) Pub/Sub server
and invokes handle_message() on a worker thread for each delivery.
"""

import json
import logging
import os
import sys

from dotenv import load_dotenv

load_dotenv()  # must run before the google.cloud imports read the env

from google.api_core.exceptions import AlreadyExists
from google.cloud import pubsub_v1

from db import mark_document_processed

PROJECT_ID = os.environ.get("PUBSUB_PROJECT_ID", "evc-local-project")
TOPIC_ID = "document-uploaded"
SUBSCRIPTION_ID = "document-uploaded-sub"

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("processor")


def ensure_topic_and_subscription() -> str:
    """Create topic and subscription if missing; return the subscription path.

    The subscription is the durable entity in Pub/Sub: messages published
    while no subscription exists are dropped. Creating both here makes the
    startup order of api/processor irrelevant.
    """
    publisher = pubsub_v1.PublisherClient()
    topic_path = publisher.topic_path(PROJECT_ID, TOPIC_ID)
    try:
        publisher.create_topic(name=topic_path)
        logger.info("Created topic %s", topic_path)
    except AlreadyExists:
        logger.info("Topic %s already exists", topic_path)

    subscriber = pubsub_v1.SubscriberClient()
    subscription_path = subscriber.subscription_path(PROJECT_ID, SUBSCRIPTION_ID)
    with subscriber:
        try:
            subscriber.create_subscription(
                name=subscription_path, topic=topic_path
            )
            logger.info("Created subscription %s", subscription_path)
        except AlreadyExists:
            logger.info("Subscription %s already exists", subscription_path)

    return subscription_path


def handle_message(message: pubsub_v1.subscriber.message.Message) -> None:
    """Called by the client library on a worker thread for each delivery.

    Ack contract:
      - ack only after the DB update committed (or when retrying is pointless)
      - nack on transient failure (DB down) so Pub/Sub redelivers
    """
    try:
        payload = json.loads(message.data.decode("utf-8"))
        document_id = payload["documentId"]
    except (ValueError, KeyError):
        # A malformed message will fail identically on every redelivery
        # (a "poison message"). Nacking it would loop forever -- log and drop.
        logger.warning(
            "Dropping unparseable message %s: %r", message.message_id, message.data
        )
        message.ack()
        return

    logger.info(
        "Received message %s (event=%s) for document %s",
        message.message_id,
        payload.get("event"),
        document_id,
    )

    try:
        outcome = mark_document_processed(document_id)
    except Exception:
        # Likely transient (e.g. Postgres unreachable). Nack so the message
        # is redelivered and we get another chance.
        logger.exception(
            "DB update failed for document %s -- nacking for redelivery",
            document_id,
        )
        message.nack()
        return

    if outcome == "updated":
        logger.info("Updated document %s to PROCESSED", document_id)
    elif outcome == "already_processed":
        # Redelivery of a message we already handled: the idempotency guard
        # in db.py matched 0 rows. Nothing to do except ack it again.
        logger.info("Document %s was already PROCESSED (redelivery)", document_id)
    else:
        # The document row doesn't exist; retrying can never succeed.
        logger.warning("Document %s not found in DB -- dropping message", document_id)

    message.ack()


def main() -> None:
    if not os.environ.get("PUBSUB_EMULATOR_HOST"):
        # Without this variable the client library would try to reach real
        # Google Cloud Pub/Sub and demand credentials. Fail loudly instead.
        logger.error("PUBSUB_EMULATOR_HOST is not set -- refusing to start.")
        sys.exit(1)

    subscription_path = ensure_topic_and_subscription()

    subscriber = pubsub_v1.SubscriberClient()
    streaming_pull_future = subscriber.subscribe(
        subscription_path, callback=handle_message
    )
    logger.info("Listening for messages on %s ...", subscription_path)

    with subscriber:
        try:
            # Block the main thread forever; work happens on callback threads.
            streaming_pull_future.result()
        except KeyboardInterrupt:
            logger.info("Shutting down ...")
            streaming_pull_future.cancel()
            streaming_pull_future.result()


if __name__ == "__main__":
    main()
