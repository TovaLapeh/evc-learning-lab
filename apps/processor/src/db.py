"""Database layer: raw SQL via psycopg2, no ORM.

Prisma created the table with camelCase identifiers ("Document", "updatedAt").
Postgres folds unquoted identifiers to lowercase, so every identifier below
must be double-quoted to match.
"""

import os

import psycopg2

# Prisma's @updatedAt is applied by the Prisma *client*, not the database,
# so raw SQL has to set "updatedAt" explicitly.
#
# The `AND "status" <> 'PROCESSED'` guard makes the update idempotent in a
# detectable way: a redelivered message matches 0 rows instead of silently
# rewriting the same value, and the caller can log it as a redelivery.
_UPDATE_SQL = """
    UPDATE "Document"
    SET "status" = 'PROCESSED', "updatedAt" = NOW()
    WHERE "id" = %s AND "status" <> 'PROCESSED'
"""

_EXISTS_SQL = 'SELECT 1 FROM "Document" WHERE "id" = %s'


def mark_document_processed(document_id: str) -> str:
    """Set the document's status to PROCESSED.

    Returns one of:
      "updated"           - row found and status changed
      "already_processed" - row exists but was PROCESSED already (redelivery)
      "not_found"         - no row with this id
    """
    # One short-lived connection per message: trivially cheap at this volume,
    # and self-healing if Postgres restarts between messages.
    conn = psycopg2.connect(os.environ["DATABASE_URL"])
    try:
        # `with conn:` opens a transaction and commits on success /
        # rolls back on exception. It does NOT close the connection --
        # that's what the outer try/finally is for.
        with conn:
            with conn.cursor() as cur:
                cur.execute(_UPDATE_SQL, (document_id,))
                if cur.rowcount == 1:
                    return "updated"

                cur.execute(_EXISTS_SQL, (document_id,))
                return "already_processed" if cur.fetchone() else "not_found"
    finally:
        conn.close()
