import { FastifyInstance } from "fastify";
import { prisma } from "../lib/prisma";

export async function documentRoutes(app: FastifyInstance) {

  app.get("/documents", async () => {

    const documents = await prisma.document.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return documents;
  });

  app.post("/documents", async (request, reply) => {

const body = request.body as {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
};

const document = await prisma.document.create({
  data: {
    filename: body.filename,
    originalName: body.originalName,
    mimeType: body.mimeType,
    size: body.size,
  },
});
  return reply.code(201).send(document);
});

}