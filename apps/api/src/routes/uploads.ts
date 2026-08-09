import { FastifyInstance } from "fastify";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../lib/prisma";

const UPLOADS_DIR = path.join(__dirname, "..", "..", "uploads");

export async function uploadRoutes(app: FastifyInstance) {
  app.post("/upload", async (request, reply) => {
    const file = await request.file();

    if (!file) {
      return reply.status(400).send({
        message: "No file uploaded",
      });
    }

    // Read the whole file into memory. Fine at this stage; when we move
    // to Google Cloud Storage we will switch to streaming.
    const buffer = await file.toBuffer();

    // Store under a generated name so uploads can never collide or
    // clash over the original file name. The original name is kept in
    // the database only.
    const storedFilename = randomUUID() + path.extname(file.filename);

    await mkdir(UPLOADS_DIR, { recursive: true });
    await writeFile(path.join(UPLOADS_DIR, storedFilename), buffer);

    const document = await prisma.document.create({
      data: {
        filename: storedFilename,
        originalName: file.filename,
        mimeType: file.mimetype,
        size: buffer.length,
      },
    });

    return reply.code(201).send(document);
  });
}
