const API_URL = import.meta.env.VITE_API_URL;

export interface Document {
  id: string;
  filename: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export async function getDocuments(): Promise<Document[]> {
  const response = await fetch(`${API_URL}/documents`);

  if (!response.ok) {
    throw new Error("Failed to load documents");
  }

  return response.json();
}

export async function createDocument(filename: string): Promise<Document> {
  const response = await fetch(`${API_URL}/documents`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filename,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to create document");
  }

  return response.json();
}