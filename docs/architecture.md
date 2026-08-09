# Smart Document Processing Platform

## High Level Architecture

```text
                    +----------------------+
                    |      React 19        |
                    |  Admin Dashboard UI  |
                    +----------+-----------+
                               |
                               | HTTPS / REST API
                               |
                    +----------v-----------+
                    |   Fastify API        |
                    |  Node.js + TS        |
                    +----------+-----------+
                               |
             +-----------------+------------------+
             |                 |                  |
             |                 |                  |
             |                 |                  |
     +-------v------+   +------v------+   +-------v------+
     | PostgreSQL   |   |    Redis    |   | Cloud Storage|
     | Prisma ORM   |   |    Cache    |   | Documents    |
     +-------+------+   +-------------+   +-------+------+
             |                                    |
             |                                    |
             +----------------+-------------------+
                              |
                              | Publish Event
                              |
                       +------v------+
                       |   Pub/Sub   |
                       +------+------+
                              |
                              | Consume Event
                              |
                    +---------v----------+
                    | Python Processor   |
                    | Flask              |
                    | PyMuPDF            |
                    | Gemini AI          |
                    +---------+----------+
                              |
                              |
                              v
                     Extract structured data
                              |
                              |
                              +---------------------> PostgreSQL
```

---

# Components

## Frontend

Built with React.

Responsibilities:

- Upload documents
- View processing status
- Display extracted information
- Search documents

---

## API

Built with Fastify.

Responsibilities:

- Authentication
- Receive uploaded files
- Save metadata
- Publish processing events
- Return REST responses

---

## PostgreSQL

Stores:

- Users
- Documents
- Processing status
- AI extraction results

---

## Redis

Used for:

- Cache
- Sessions
- Temporary data

---

## Cloud Storage

Stores uploaded files.

Examples:

- PDF
- Images
- Word documents

---

## Pub/Sub

Responsible for asynchronous communication.

The API publishes an event whenever a document is uploaded.

---

## Python Processor

Receives events from Pub/Sub.

Responsibilities:

- Download document
- Read PDF
- Send to Gemini
- Parse AI response
- Save extracted information

---

## Gemini

Extracts structured information from documents.

Examples:

- Invoice number
- Customer name
- Total amount
- Dates

---

## Future Components

Later we will add:

- Airflow
- Docker
- Cloud Run
- Cloud Build
- Monitoring