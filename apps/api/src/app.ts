import Fastify from "fastify";
import cors from "@fastify/cors";
import { documentRoutes } from "./routes/documents";
import multipart from "@fastify/multipart";
import { uploadRoutes } from "./routes/uploads";

export async function buildApp() {
  const app = Fastify({
    logger: true,
  });

  await app.register(cors, {
    origin: "http://localhost:5173",
  });
  await app.register(multipart, {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10 MB — files are buffered in memory for now
    },
  });

  app.get("/health", async () => {
    return {
      status: "ok",
      service: "evc-learning-lab-api",
    };
  });

  app.register(documentRoutes);
  app.register(uploadRoutes);
  return app;
}