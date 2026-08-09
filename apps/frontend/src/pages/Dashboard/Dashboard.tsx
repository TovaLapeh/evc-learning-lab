import { useEffect, useState } from "react";
import { Card, Typography } from "antd";
import { loadDocuments } from "../../services/documentService";
import type { Document } from "../../api/documentApi";
import DocumentsList from "../../components/Documents/DocumentsList";
import UploadCard from "../../components/Upload/UploadCard";

const { Title } = Typography;

export default function Dashboard() {
  const [documents, setDocuments] = useState<Document[]>([]);

  useEffect(() => {
    async function fetchDocuments() {
      try {
        const data = await loadDocuments();
        setDocuments(data);
      } catch (error) {
        console.error("Failed to load documents:", error);
        alert(String(error));
      }
    }

    fetchDocuments();
  }, []);

  return (
    <Card>
      <Title level={2}>Smart Document Processing Platform</Title>
      <UploadCard />

      <DocumentsList documents={documents} />
    </Card>
  );
}