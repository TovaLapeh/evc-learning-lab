import { Storage } from "@google-cloud/storage";
import { randomUUID } from "node:crypto";
import path from "node:path";

const BUCKET_NAME = "evc-learning-documents-c7";

// If STORAGE_EMULATOR_HOST is set, connect to the local fake-gcs-server
// instead of real Google Cloud Storage.
const storage = process.env.STORAGE_EMULATOR_HOST
  ? new Storage({
      apiEndpoint: process.env.STORAGE_EMULATOR_HOST,
      projectId: "evc-local-project",
    })
  : new Storage();

const bucket = storage.bucket(BUCKET_NAME);

export async function uploadFileToStorage(
  buffer: Buffer,
  originalName: string,
  mimeType: string
) {
  const extension = path.extname(originalName);
  const filename = `documents/${randomUUID()}${extension}`;
  const file = bucket.file(filename);

  await file.save(buffer, {
    metadata: {
      contentType: mimeType,
    },
  });

  return {
    bucketName: BUCKET_NAME,
    storagePath: filename,
  };
}