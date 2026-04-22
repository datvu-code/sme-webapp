import React, { useState, useMemo, useEffect } from "react";
import { useLocation, useHistory } from "react-router-dom";
import { useIntl } from "react-intl";
import { HomeIcon, IntegrationIcon } from "./AsideMenuIcons";

const MENU_PATH_CONFIG = [
    { id: 'homepage', checkActive: (path) => path === '/dashboard' || path === '/' },
    { id: 'administration', checkActive: (path) => path.startsWith('/report') },
    {
        id: 'operations', checkActive: (path) =>
            path.startsWith('/orders') || path.startsWith('/product-stores') || path.startsWith('/products') ||
            path.startsWith('/customer-service') || path.startsWith('/marketing') || path.startsWith('/finance')
    },
    {
        id: 'integration',
        checkActive: (path) =>
            path.startsWith('/integration') ||
            path.startsWith('/setting/channels') ||
            path.startsWith('/setting/ads') ||
            path.startsWith('/setting/third-party-connection'),
    },
    { id: 'settings', checkActive: (path) => path.startsWith('/setting') || path.startsWith('/workspace') || path.startsWith('/payment') },
];

export function getActiveMenuIdFromPath(path) {
    if (!path) return null;
    const item = MENU_PATH_CONFIG.find((item) => item.checkActive(path));
    return item ? item.id : null;
}

export function AsideMenuNavigation({ onMenuChange, isMenuManuallyClosed = false }) {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const [isHovered, setIsHovered] = useState(false);
    const [selectedMenuId, setSelectedMenuId] = useState(null);

    const integrationItem = useMemo(() => ({
        ...MENU_PATH_CONFIG[3],
        label: formatMessage({ defaultMessage: 'Tích hợp' }),
        icon: 'fas fa-plug',
        customIcon: true,
        keys: [],
    }), [formatMessage]);

    const coreMenuItems = useMemo(() => [
        { ...MENU_PATH_CONFIG[0], label: formatMessage({ defaultMessage: 'Trang chủ' }), icon: 'fas fa-home', customIcon: 'home', keys: [] },
        { ...MENU_PATH_CONFIG[1], label: formatMessage({ defaultMessage: 'Quản trị' }), icon: 'fas fa-chart-bar', keys: ['report', 'report_management'] },
        { ...MENU_PATH_CONFIG[2], label: formatMessage({ defaultMessage: 'Vận hành' }), icon: 'fas fa-clipboard-list', keys: ['order_list_view_reload', 'order_list_batch_view'] },
        integrationItem,
    ], [formatMessage, integrationItem]);

    const settingsItem = useMemo(() => ({
        ...MENU_PATH_CONFIG[4],
        label: formatMessage({ defaultMessage: 'Cài đặt' }),
        icon: 'fas fa-cog',
        keys: ['setting_channel_view'],
    }), [formatMessage]);

    const defaultActiveMenuId = useMemo(() => {
        if (selectedMenuId !== null || isMenuManuallyClosed) return null;
        return getActiveMenuIdFromPath(location.pathname);
    }, [location.pathname, selectedMenuId, isMenuManuallyClosed]);

    const activeMenuId = selectedMenuId || defaultActiveMenuId;

    const handleMenuClick = (e, item) => {
        e.stopPropagation();

        setSelectedMenuId(item.id);
        if (onMenuChange) {
            onMenuChange(item.id);
        }
        if (item.id === 'homepage') {
            history.push('/');
        }
        setIsHovered(false);
    };

    const renderMenuItem = (item, isActive) => (
        <button
            onClick={(e) => handleMenuClick(e, item)}
            type="button"
            style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: isHovered ? "12px 15px" : "12px",
                marginBottom: "4px",
                marginRight: isActive ? "8px" : 0,
                background: isActive ? "#F5F5F5" : "transparent",
                border: "none",
                borderRadius: 0,
                borderTopRightRadius: isActive ? "20px" : 0,
                borderBottomRightRadius: isActive ? "20px" : 0,
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: isActive ? 600 : 400,
                color: isActive ? "#EF5941" : "#1F1F1F",
                transition: "all 0.2s",
                justifyContent: isHovered ? "flex-start" : "center",
                transform: isActive ? "translateY(-1px)" : "none",
            }}
            onMouseEnter={(e) => {
                const el = e.currentTarget;
                if (!isActive) {
                    el.style.background = "#FAFAFA";
                }
            }}
            onMouseLeave={(e) => {
                const el = e.currentTarget;
                if (!isActive) {
                    el.style.background = "transparent";
                }
            }}
            onMouseDown={(e) => {
                e.currentTarget.style.outline = "none";
            }}
        >
            <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "28px",
                height: "28px",
                flexShrink: 0
            }}>
                {item.customIcon === 'home' ? (
                    <HomeIcon color={isActive ? "#EF5941" : "#5F6368"} />
                ) : item.customIcon ? (
                    <IntegrationIcon color={isActive ? "#EF5941" : "#5F6368"} active={isActive} />
                ) : (
                    <i
                        className={item.icon}
                        style={{
                            fontSize: "18px",
                            color: isActive ? "#EF5941" : "#5F6368",
                        }}
                    />
                )}
            </div>
            {isHovered && (
                <span style={{
                    flex: 1,
                    textAlign: "left",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    opacity: isHovered ? 1 : 0,
                    transition: "opacity 0.2s"
                }}>
                    {item.label}
                </span>
            )}
        </button>
    );


    return (
        <aside
            className="aside-menu-navigation"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
                width: isHovered ? "240px" : "64px",
                height: "100vh",
                backgroundColor: "#FFFFFF",
                display: "flex",
                flexDirection: "column",
                boxSizing: "border-box",
                overflow: "hidden",
                position: "fixed",
                left: 0,
                top: 0,
                borderRight: "1px solid rgb(225, 227, 229)",
                zIndex: 100,
                transition: "width 0.2s ease",
                paddingTop: "50px",
                pointerEvents: "auto"
            }}
        >


            <div style={{ flex: 1, overflow: "hidden", padding: "15px 0" }}>
                {coreMenuItems.map((item) => {
                    const isActive = activeMenuId === item.id;
                    return <React.Fragment key={item.id}>{renderMenuItem(item, isActive)}</React.Fragment>;
                })}
            </div>


            <div style={{ padding: "15px 0", flexShrink: 0 }}>
                {renderMenuItem(settingsItem, activeMenuId === settingsItem.id)}
            </div>
            {isHovered && (
                <span style={{ flexShrink: 0, padding: "0 15px 15px", fontSize: "12px", color: "#5F6368" }}>{formatMessage({ defaultMessage: 'Phiên bản' })}: <strong>{process.env.REACT_APP_VERSION}</strong></span>
            )}
        </aside>
    );
}
