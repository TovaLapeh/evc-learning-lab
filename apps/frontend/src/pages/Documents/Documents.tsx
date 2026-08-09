import { useTranslation } from "react-i18next";

function Documents() {
  const { t } = useTranslation();

  return (
    <div>
      <h1>{t("documents")}</h1>
    </div>
  );
}

export default Documents;