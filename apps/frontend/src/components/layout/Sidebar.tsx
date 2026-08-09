import { Layout, Menu } from "antd";
import {
    DashboardOutlined,
    FileTextOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const { Sider } = Layout;

function Sidebar() {
    const { t } = useTranslation();
    const navigate = useNavigate();

    return (
        <Sider>
            <Menu
                theme="dark"
                mode="inline"
                items={[
                    {
                        key: "dashboard",
                        icon: <DashboardOutlined />,
                        label: t("dashboard"),
                        onClick: () => navigate("/"),
                    },
                    {
                        key: "documents",
                        icon: <FileTextOutlined />,
                        label: t("documents"),
                        onClick: () => navigate("/documents"),
                    },
                ]}
            />
        </Sider>
    );
}

export default Sidebar;