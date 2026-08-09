import { List, Typography } from "antd";
import type { Document } from "../../api/documentApi";

const { Text } = Typography;

interface DocumentsListProps {
  documents: Document[];
}

export default function DocumentsList({
  documents,
}: DocumentsListProps) {
  return (
    <List
      header={<b>Documents</b>}
      bordered
      dataSource={documents}
      locale={{ emptyText: "No documents found" }}
      renderItem={(doc) => (
        <List.Item>
          <Text>{doc.filename}</Text>
          <Text type="secondary">{doc.status}</Text>
        </List.Item>
      )}
    />
  );
}