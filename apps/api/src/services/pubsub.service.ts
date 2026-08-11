import { PubSub } from "@google-cloud/pubsub";

const PROJECT_ID = "evc-local-project";
const TOPIC_NAME = "document-uploaded";

// If PUBSUB_EMULATOR_HOST is set, the client library automatically
// connects to the local emulator instead of real Google Cloud Pub/Sub.
const pubsub = new PubSub({ projectId: PROJECT_ID });

let topicReady = false;

async function ensureTopicExists() {
  if (topicReady) return;

  const topic = pubsub.topic(TOPIC_NAME);
  const [exists] = await topic.exists();

  if (!exists) {
    await pubsub.createTopic(TOPIC_NAME);
  }

  topicReady = true;
}

export async function publishDocumentUploaded(documentId: string) {
  await ensureTopicExists();

  const messageData = Buffer.from(
    JSON.stringify({
      documentId,
      event: "document.uploaded",
      timestamp: new Date().toISOString(),
    })
  );

  const messageId = await pubsub.topic(TOPIC_NAME).publishMessage({
    data: messageData,
  });

  return messageId;
}