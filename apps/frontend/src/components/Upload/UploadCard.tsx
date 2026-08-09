import { Card, Upload, Button } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { message } from "antd";
import type { UploadProps } from "antd";

export default function UploadCard() {
  const { t } = useTranslation();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const uploadProps: UploadProps = {
    beforeUpload(file) {
      setSelectedFile(file);
      return false;
    },
    maxCount: 1,
  };
const uploadFile = async () => {
  if (!selectedFile) {
    message.warning("Please select a file");
    return;
  }

  const formData = new FormData();
  formData.append("file", selectedFile);

  try {
    const response = await fetch("http://localhost:3000/upload", {
      method: "POST",
      body: formData,
    });

    console.log("Status:", response.status);
    console.log("OK:", response.ok);

    const text = await response.text();
    console.log("Response:", text);

    message.success("Upload successful");
  } catch (error) {
    console.error("Fetch Error:", error);
    message.error("Upload failed");
  }
};
  return (
    <Card style={{ marginBottom: 24 }}>
      <Upload {...uploadProps}>
        <Button icon={<UploadOutlined />}>
          {t("upload.selectFile")}
        </Button>
      </Upload>
<Button
  type="primary"
  style={{ marginTop: 16 }}
  onClick={uploadFile}
>
  {t("upload.upload")}
</Button>
      {selectedFile && (
        <div style={{ marginTop: 16 }}>
          <strong>Selected:</strong> {selectedFile.name}
        </div>
      )}
    </Card>
  );
}