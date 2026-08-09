import { Button, Space } from "antd";
import { useTranslation } from "react-i18next";

function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLanguage = (language: "en" | "he") => {
    i18n.changeLanguage(language);

    document.documentElement.lang = language;
    document.documentElement.dir =
      language === "he" ? "rtl" : "ltr";
  };

  return (
    <Space>
      <Button onClick={() => changeLanguage("en")}>
        English
      </Button>

      <Button onClick={() => changeLanguage("he")}>
        עברית
      </Button>
    </Space>
  );
}

export default LanguageSwitcher;