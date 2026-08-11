import { FastifyInstance } from "fastify";
import { prisma } from "../lib/prisma";
import { uploadFileToStorage } from "../services/storage.service";
import { publishDocumentUploaded } from "../services/pubsub.service";

export async function uploadRoutes(app: FastifyInstance) {
  app.post("/upload", async (request, reply) => {
    const file = await request.file();
    if (!file) {
      return reply.status(400).send({
        message: "No file uploaded",
      });
    }

    const buffer = await file.toBuffer();

    const { storagePath } = await uploadFileToStorage(
      buffer,
      file.filename,
      file.mimetype
    );

    const document = await prisma.document.create({
      data: {
        filename: storagePath,
        originalName: file.filename,
        mimeType: file.mimetype,
        size: buffer.length,
      },
    });

    await publishDocumentUploaded(document.id);

    return reply.code(201).send(document);
  });
}