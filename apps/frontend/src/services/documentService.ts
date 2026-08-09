import * as documentApi from "../api/documentApi";

export async function loadDocuments() {
  return documentApi.getDocuments();
}

export async function addDocument(filename: string) {
  return documentApi.createDocument(filename);
}