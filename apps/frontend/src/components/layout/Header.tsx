import { Layout, Typography } from "antd";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../common/LanguageSwitcher";

const { Header } = Layout;

function HeaderComponent() {
  const { t } = useTranslation();

  return (
    <Header
      style={{
        background: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        paddingInline: 24,
      }}
    >
      <Typography.Title level={4} style={{ margin: 0 }}>
        {t("appTitle")}
      </Typography.Title>

      <LanguageSwitcher />
    </Header>
  );
}

export default HeaderComponent;