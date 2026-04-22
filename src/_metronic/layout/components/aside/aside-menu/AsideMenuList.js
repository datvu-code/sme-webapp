/* eslint-disable jsx-a11y/role-supports-aria-props */
/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid */
import React, { useMemo, useState, useEffect, useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router";
import { NavLink } from "react-router-dom";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import SVG from "react-inlinesvg";
import { toAbsoluteUrl, checkIsActive } from "../../../../_helpers";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { useIntl } from "react-intl";
import getCustomToken from "../../../../../utils/getCustomToken";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { useQuery } from "@apollo/client";
import query_obGetSmeWhiteListUseWorkspace from "../../../../../graphql/query_obGetSmeWhiteListUseWorkspace";
import { ADS_ROUTES } from "../routes";

export function AsideMenuList({ layoutProps, activeMenuId, onCloseMenu }) {
    const user = useSelector((state) => state.auth.user);
    const location = useLocation();
    const getMenuItemActive = (url, hasSubmenu = false) => {
        return checkIsActive(location, url) ? ` ${!hasSubmenu && "menu-item-active"} menu-item-open menu-item-not-hightlighted` : "";
    };
    const { formatMessage } = useIntl();

    const SubMenuText = ({ defaultMessage }) => {
        const text = defaultMessage;
        const spanRef = useRef(null);
        const [isTruncated, setIsTruncated] = useState(false);

        useLayoutEffect(() => {
            const el = spanRef.current;
            if (!el) return;
            setIsTruncated(el.scrollWidth > el.clientWidth);
        }, [text]);

        const span = (
            <span ref={spanRef} style={{ fontSize: "14px" }} className="menu-text line-clamp-single">{text}</span>
        );

        if (!isTruncated) return span;

        return (
            <OverlayTrigger
                placement="right"
                overlay={<Tooltip id={`aside-submenu-${(defaultMessage || "").replace(/\s+/g, "-").slice(0, 30)}`} className="aside-submenu-tooltip">{text}</Tooltip>}
            >
                {span}
            </OverlayTrigger>
        );
    };

    const { data } = useQuery(query_obGetSmeWhiteListUseWorkspace);

    const isInWhiteList = useMemo(() => {
        return data?.obGetSmeWhiteListUseWorkspace?.includes(Number(user?.sme_id));
    }, [data, user?.sme_id]);

    const getMenuActive = (lstUrl) => {
        return lstUrl.some((url) => getMenuItemActive(url)) ? "menu-item-open active-menu" : "";
    };

    const [expandedGroupKey, setExpandedGroupKey] = useState(null);
    useEffect(() => {
        setExpandedGroupKey(null);
    }, [location.pathname]);

    const getExpandableMenuClass = (groupKey, lstUrl) => {
        const isPathInGroup = lstUrl.some((url) => getMenuItemActive(url));
        const isExpanded = expandedGroupKey === groupKey || (expandedGroupKey === null && isPathInGroup);
        return isExpanded ? "menu-item-open active-menu" : "";
    };

    const handleToggleGroup = (e, groupKey) => {
        e.preventDefault();
        setExpandedGroupKey((prev) => (prev === groupKey ? null : groupKey));
    };

    const shouldShowMenuItem = (menuRoutes) => {
        // Trang không thuộc section nào (vd: /user-profile/update-information) → ẩn toàn bộ menu
        if (!activeMenuId) return false;

        const menuMapping = {
            'homepage': [],
            'administration': ['/report'],
            'operations': ['/orders', '/product-stores', '/products', '/customer-service', '/marketing', '/finance', '/frame-image', '/auto-reconciliation', '/loyalty', '/website'],
            'integration': ['/integration', '/setting/channels', '/setting/ads', '/setting/third-party-connection'],
            'partners': ['/products/supplier'],
            'brands': ['/setting/brands'],
            'koc-hub': ['/affiliate'],
            'settings': ['/setting', '/workspace', '/payment']
        };

        const allowedRoutes = menuMapping[activeMenuId] || [];

        if (activeMenuId === 'homepage') {
            return true;
        }

        return menuRoutes.some(route => {
            return allowedRoutes.some(allowedRoute => route.startsWith(allowedRoute));
        });
    };

    const configSmeId = process.env.REACT_APP_MODE == 'PROD' ? [] : []
    return (
        <>
            <ul className={`menu-nav ${layoutProps.ulClasses}`}>
                <div
                    style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', padding: "6px 16px", cursor: 'pointer' }}
                    onClick={() => {
                        if (onCloseMenu) {
                            onCloseMenu();
                        }
                    }}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8f8f8f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-panel-left-icon lucide-panel-left"><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M9 3v18" /></svg>
                </div>
                {shouldShowMenuItem(["/product-stores", "/frame-image"]) && (
                    <AuthorizationWrapper
                        keys={["product_store_create", "product_store_list_draft_view", "product_store_view", "product_store_connect_view", "product_store_sync_view", "product_store_stock_view", "frame_image_view", "frame_schedule_view"]}
                        className={`menu-item show-submenu ${getExpandableMenuClass("product-stores", [
                            "/product-stores/list-stock-tracking",
                            "/product-stores/edit/",
                            "/product-stores/new",
                            "/product-stores/list",
                            "/product-stores/draf",
                            "/product-stores/syncs",
                            "/product-stores/connect",
                            "/product-stores/update-min-price",
                            "/frame-image/list",
                            "/frame-image/scheduled-frame",
                            "/frame-image/scheduled-frame-create",
                        ])}`}
                        isMenu
                    >
                        <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to="#" onClick={(e) => handleToggleGroup(e, "product-stores")}>
                            <span style={{ fontSize: "12px", color: "#888484", fontWeight: 700 }} className="menu-text">
                                {formatMessage({ defaultMessage: "Sản phẩm" })}
                            </span>
                            <i style={{ flex: "initial", fontSize: 10 }} className="fas fa-chevron-down menu-icon menu-icon-arrow"></i>
                        </NavLink>

                        <div className="menu-submenu">
                            <i className="menu-arrow" />
                            <ul className="menu-subnav">
                                <AuthorizationWrapper keys={["product_store_view"]} className={`menu-item ${getMenuItemActive("/product-stores/list")}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/product-stores/list",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Sản phẩm sàn" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["product_store_create"]} className={`menu-item ${getMenuItemActive("/product-stores/new")}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/product-stores/new",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Tạo sản phẩm sàn" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["product_store_list_draft_view"]} className={`menu-item ${getMenuItemActive("/product-stores/draf")}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/product-stores/draf",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Nháp" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["product_store_connect_view"]} className={`menu-item ${getMenuItemActive("/product-stores/connect")}`} isMenu>
                                    <NavLink className="menu-link" to="/product-stores/connect">
                                        <SubMenuText defaultMessage="Liên kết" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["product_store_sync_view"]} className={`menu-item ${getMenuItemActive("/product-stores/syncs")}`} isMenu>
                                    <NavLink className="menu-link" to="/product-stores/syncs">
                                        <SubMenuText defaultMessage="Đồng bộ" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["product_store_stock_view"]} className={`menu-item ${getMenuItemActive("/product-stores/list-stock-tracking")}`} isMenu>
                                    <NavLink className="menu-link" to="/product-stores/list-stock-tracking/">
                                        <SubMenuText defaultMessage="Lịch sử đẩy tồn" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["frame_image_view"]} className={`menu-item ${getMenuItemActive("/frame-image/list")}`} isMenu>
                                    <NavLink className="menu-link" to="/frame-image/list">
                                        <SubMenuText defaultMessage="Khung ảnh" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["frame_schedule_view"]} className={`menu-item ${getMenuItemActive("/frame-image/scheduled-frame") || getMenuItemActive("/frame-image/scheduled-frame-create")}`} isMenu>
                                    <NavLink className="menu-link" to="/frame-image/scheduled-frame">
                                        <SubMenuText defaultMessage="Lập lịch thay khung" />
                                    </NavLink>
                                </AuthorizationWrapper>
                            </ul>
                        </div>
                    </AuthorizationWrapper>
                )}

                {/* Khuyến mãi */}
                {shouldShowMenuItem(["/marketing"]) && (
                    <AuthorizationWrapper
                        keys={["marketing_list_view", "warning_price_view", "warning_price_config", "ups_marketing_list_view"]}
                        className={`menu-item show-submenu ${getExpandableMenuClass("marketing", ["/marketing/sale-list", "/marketing/warning-price-list", "/marketing/warning-price-config", "/marketing/promotion/list"])}`}
                        isMenu
                    >
                        <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to="#" onClick={(e) => handleToggleGroup(e, "marketing")}>
                            <span style={{ fontSize: "12px", color: "#888484", fontWeight: 700 }} className="menu-text">
                                {formatMessage({ defaultMessage: "Khuyến mãi" })}
                            </span>
                            <i style={{ flex: "initial", fontSize: 10 }} className="fas fa-chevron-down menu-icon menu-icon-arrow"></i>
                        </NavLink>

                        <div className="menu-submenu">
                            <i className="menu-arrow" />
                            <ul className="menu-subnav">
                                <AuthorizationWrapper keys={["marketing_list_view"]} className={`menu-item ${getMenuActive(["/marketing/sale-list"])}`} isMenu>
                                    <NavLink className="menu-link" to={`/marketing/sale-list`}>
                                        <SubMenuText defaultMessage="Khuyến mãi sàn" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["ups_marketing_list_view"]} className={`menu-item ${getMenuActive(["/marketing/promotion/list"])}`} isMenu>
                                    <NavLink className="menu-link" to={`/marketing/promotion/list`}>
                                        <SubMenuText defaultMessage="Khuyến mãi UpS" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper
                                    keys={["warning_price_view", "warning_price_config"]}
                                    className={`menu-item ${getMenuActive(["/marketing/warning-price-list", "/marketing/warning-price-config"])}`}
                                    isMenu
                                >
                                    <NavLink
                                        className="menu-link"
                                        to={
                                            !user?.is_subuser || user?.permissions?.includes("warning_price_view")
                                                ? `/marketing/warning-price-list`
                                                : !!user?.is_subuser && user?.permissions?.includes("warning_price_config")
                                                    ? "/marketing/warning-price-config"
                                                    : `/marketing/warning-price-list`
                                        }
                                    >
                                        <SubMenuText defaultMessage="Cảnh báo giá" />
                                    </NavLink>
                                </AuthorizationWrapper>
                            </ul>
                        </div>
                    </AuthorizationWrapper>
                )}

                {shouldShowMenuItem(["/orders"]) && (
                    <AuthorizationWrapper
                        keys={[
                            "order_list_view_reload",
                            "order_list_batch_view",
                            "refund_order_list_view",
                            "order_return_list_view",
                            "order_list_history_view",
                            "order_session_pickup_view",
                            "order_session_handover_view",
                            "order_gift_giving_rule_view",
                            "order_sales_person_list_view",
                            "order_pos",
                            "order_list_approve_order"
                        ]}
                        className={`menu-item show-submenu ${getExpandableMenuClass("orders", [
                            "/orders/list",
                            "/orders/list-batch",
                            // "/orders/process-return-order-fail",
                            "/trahang",
                            "/orders",
                            "/orders/return-order",
                            "/orders/fail-delivery-order",
                            "/orders/return-export-histories",
                            "/orders/export-histories",
                            "/orders/process-return-order",
                            "/orders/refund-order",
                            "/orders/list-history",
                            "/orders/fulfillment/list",
                            "/orders/session-received/list",
                            "/orders/gift-giving-rules/list",
                            "/order-sales-person/list-order",
                            "/order-sales-person/manual",
                            "/order-sales-person/history-export-file-approved-order",
                            "/order-sales-person/history-export-file-sales-person-order",
                            "/order-sales-person/create-manual",
                            "/order-sales-person/create-pos",
                        ])}`}
                        isMenu
                    >
                        <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to="#" onClick={(e) => handleToggleGroup(e, "orders")}>
                            <span style={{ fontSize: "12px", color: "#888484", fontWeight: 700 }} className="menu-text">
                                {formatMessage({ defaultMessage: "Đơn hàng" })}
                            </span>
                            <i style={{ flex: "initial", fontSize: 10 }} className="fas fa-chevron-down menu-icon menu-icon-arrow"></i>
                        </NavLink>

                        <div className="menu-submenu">
                            <i className="menu-arrow" />
                            <ul className="menu-subnav">
                                <AuthorizationWrapper keys={["order_list_view_reload", "order_pos", "order_list_history_view", "order_sales_person_list_view"]} className={`menu-item ${getMenuActive(["/orders/list", "/order-sales-person/list-order", "/orders/list-history", "order-sales-person/create-pos"])}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={`/orders/list?gt=${dayjs()
                                            .subtract(29, "day")
                                            .startOf("day")
                                            .unix()}&lt=${dayjs()
                                                .endOf("day")
                                                .unix()}`}
                                    >
                                        <SubMenuText defaultMessage="Tất cả" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["order_list_batch_view"]} className={`menu-item ${getMenuActive(["/orders/list-batch"])}`} isMenu>
                                    <NavLink className="menu-link" to={`/orders/list-batch`}>
                                        <SubMenuText defaultMessage="Xử lý hàng loạt" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["order_session_pickup_view"]} className={`menu-item ${getMenuActive(["/orders/fulfillment/list"])}`} isMenu>
                                    <NavLink className="menu-link" to={`/orders/fulfillment/list`}>
                                        <SubMenuText defaultMessage="Xử lý theo danh sách" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["order_session_handover_view"]} className={`menu-item ${getMenuActive(["/orders/session-received/list"])}`} isMenu>
                                    <NavLink className="menu-link" to={`/orders/session-received/list`}>
                                        <SubMenuText defaultMessage="Bàn giao đơn hàng" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["order_return_list_view"]} className={`menu-item ${getMenuActive(["/orders/return-order"])}`} isMenu>
                                    <NavLink className="menu-link" to={`/orders/return-order`}>
                                        <SubMenuText defaultMessage="Đơn trả hàng/Hoàn tiền" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper
                                    keys={["refund_order_list_view"]}
                                    className={`menu-item ${getMenuActive(["/orders/refund-order", "/orders/fail-delivery-order", "/orders/process-return-order"])}`}
                                    isMenu
                                >
                                    <NavLink className="menu-link" to={`/orders/refund-order`}>
                                        <SubMenuText defaultMessage="Xử lý trả hàng" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["order_gift_giving_rule_view"]} className={`menu-item ${getMenuActive(["/orders/gift-giving-rules/list"])}`} isMenu>
                                    <NavLink className="menu-link" to={`/orders/gift-giving-rules/list`}>
                                        <SubMenuText defaultMessage="Quy tắc tặng quà" />
                                    </NavLink>
                                </AuthorizationWrapper>
                            </ul>
                        </div>
                    </AuthorizationWrapper>
                )}

                {/* Order Sales Person Manager */}
                {/* <AuthorizationWrapper
                    keys={["order_sales_person_list_view", "order_approved", "order_pos"]}
                    className={`menu-item show-submenu ${getMenuActive([
                        "/order-sales-person/manual",
                        "/order-sales-person/history-export-file-approved-order",
                        "/order-sales-person/history-export-file-sales-person-order",
                        "/order-sales-person/create-manual",
                        "/order-sales-person/approved-order",
                        "/order-sales-person/list-order",
                        "/order-sales-person/create-pos",
                    ])}`}
                    isMenu
                >
                    <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to="#">
                        <span className="svg-icon menu-icon">
                            <SVG style={{ marginRight: "10px", width: "14px", height: "14px" }} src={toAbsoluteUrl("/media/menu/ic_don_hang.svg")} />
                        </span>
                        <span style={{ fontSize: "12px", color: "#888484", fontWeight: 700 }} className="menu-text">
                            {formatMessage({ defaultMessage: "Quản lý đơn hàng - NVBH" })}
                        </span>
                        <i style={{ flex: "initial", fontSize: 10 }} className="fas fa-chevron-down menu-icon menu-icon-arrow"></i>
                    </NavLink>

                    <div className="menu-submenu">
                        <i className="menu-arrow" />
                        <ul className="menu-subnav">
                            <AuthorizationWrapper keys={["order_sales_person_list_view"]} className={`menu-item ${getMenuActive(["/order-sales-person/list-order"])}`} isMenu>
                                <NavLink className="menu-link" to={`/order-sales-person/list-order`}>
                                    <SubMenuText defaultMessage="Đơn của tôi" />
                                </NavLink>
                            </AuthorizationWrapper>
                            <AuthorizationWrapper keys={["order_approved"]} className={`menu-item ${getMenuActive(["/order-sales-person/approved-order"])}`} isMenu>
                                <NavLink className="menu-link" to={`/order-sales-person/approved-order`}>
                                    <SubMenuText defaultMessage="Duyệt đơn" />
                                </NavLink>
                            </AuthorizationWrapper>
                            <AuthorizationWrapper keys={["order_pos"]} className={`menu-item ${getMenuActive(["/order-sales-person/create-pos"])}`} isMenu>
                                <NavLink className="menu-link" to={`/order-sales-person/create-pos`}>
                                    <SubMenuText defaultMessage="Bán tại điểm" />
                                </NavLink>
                            </AuthorizationWrapper>
                        </ul>
                    </div>
                </AuthorizationWrapper> */}

                {/* Tồn kho (Inventory) */}
                {shouldShowMenuItem(["/products"]) && (
                    <AuthorizationWrapper
                        keys={["warehouse_category_view", "product_list_view", "product_stock_view", "warehouse_expire", "product_reserve_view"]}
                        className={`menu-item show-submenu ${getExpandableMenuClass("products-inventory", [
                            "/products/warehouse-bill/product-categories",
                            "/products/list",
                            "/products/stocks",
                            "/products/stocks/detail/:id",
                            "/products/expiration-manage",
                            "/products/reserve",
                            "/products/reserve-create",
                            "/products/reserve/:id",
                        ])}`}
                        isMenu
                    >
                        <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to="#" onClick={(e) => handleToggleGroup(e, "products-inventory")}>
                            <span style={{ fontSize: "12px", color: "#888484", fontWeight: 700 }} className="menu-text">
                                {formatMessage({ defaultMessage: "Tồn kho" })}
                            </span>
                            <i style={{ flex: "initial", fontSize: 10 }} className="fas fa-chevron-down menu-icon menu-icon-arrow"></i>
                        </NavLink>
                        <div className="menu-submenu sub-menu">
                            <i className="menu-arrow" />
                            <ul className="menu-subnav sub-menu">
                                <AuthorizationWrapper keys={["warehouse_category_view"]} className={`menu-item ${getMenuItemActive("/products/warehouse-bill/product-categories")}`} isMenu>
                                    <NavLink className="menu-link" to={{ pathname: "/products/warehouse-bill/product-categories", state: Date.now() }}>
                                        <SubMenuText defaultMessage="Danh mục" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["product_list_view"]} className={`menu-item ${getMenuItemActive("/products/list")}`} isMenu>
                                    <NavLink className="menu-link" to={{ pathname: "/products/list", state: Date.now() }}>
                                        <SubMenuText defaultMessage="Sản phẩm kho" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["product_stock_view"]} className={`menu-item ${getMenuActive(["/products/stocks", "/products/stocks/detail/:id"])}`} isMenu>
                                    <NavLink className="menu-link" to={{ pathname: "/products/stocks", state: Date.now() }}>
                                        <SubMenuText defaultMessage="Tồn kho" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["warehouse_expire"]} className={`menu-item ${getMenuActive(["/products/expiration-manage"])}`} isMenu>
                                    <NavLink className="menu-link" to={{ pathname: "/products/expiration-manage", state: Date.now() }}>
                                        <SubMenuText defaultMessage="Hạn sử dụng" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["product_reserve_view"]} className={`menu-item ${getMenuActive(["/products/reserve"])}`} isMenu>
                                    <NavLink className="menu-link" to={{ pathname: "/products/reserve", state: Date.now() }}>
                                        <SubMenuText defaultMessage="Dự trữ" />
                                    </NavLink>
                                </AuthorizationWrapper>
                            </ul>
                        </div>
                    </AuthorizationWrapper>
                )}

                {/* Kho hàng (Warehouse) */}
                {shouldShowMenuItem(["/products"]) && (
                    <AuthorizationWrapper
                        keys={["warehouse_view", "warehouse_bill_view", "product_inventory_view", "warehouse_routing_view", "po_bill_view", "supplier_view"]}
                        className={`menu-item show-submenu ${getExpandableMenuClass("products-warehouse", [
                            "/products/warehouselist",
                            "/products/warehouse-bill/list",
                            "/products/warehouse-bill/history",
                            "/products/inventory/list",
                            "/products/inventory/list/:id",
                            "/products/warehouse-routing/list",
                            "/products/warehouse-routing/create",
                            "/products/warehouse-routing/:id",
                            "/products/po-bill/list",
                            "/products/supplier",
                        ])}`}
                        isMenu
                    >
                        <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to="#" onClick={(e) => handleToggleGroup(e, "products-warehouse")}>
                            <span style={{ fontSize: "12px", color: "#888484", fontWeight: 700 }} className="menu-text">
                                {formatMessage({ defaultMessage: "Kho hàng" })}
                            </span>
                            <i style={{ flex: "initial", fontSize: 10 }} className="fas fa-chevron-down menu-icon menu-icon-arrow"></i>
                        </NavLink>
                        <div className="menu-submenu sub-menu">
                            <i className="menu-arrow" />
                            <ul className="menu-subnav sub-menu">
                                <AuthorizationWrapper keys={["warehouse_view"]} className={`menu-item ${getMenuActive(["/products/warehouselist"])}`} isMenu>
                                    <NavLink className="menu-link" to={{ pathname: "/products/warehouselist", state: Date.now() }}>
                                        <SubMenuText defaultMessage="Kho hàng" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["warehouse_bill_view"]} className={`menu-item ${getMenuActive(["/products/warehouse-bill/list"])}`} isMenu>
                                    <NavLink className="menu-link" to={{ pathname: "/products/warehouse-bill/list", state: Date.now() }}>
                                        <SubMenuText defaultMessage="Xuất nhập" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["product_inventory_view"]} className={`menu-item ${getMenuActive(["/products/inventory/list"])}`} isMenu>
                                    <NavLink className="menu-link" to={{ pathname: "/products/inventory/list", state: Date.now() }}>
                                        <SubMenuText defaultMessage="Kiểm kho" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["warehouse_routing_view"]} className={`menu-item ${getMenuActive(["/products/warehouse-routing/list", "/products/warehouse-routing/create", "/products/warehouse-routing/:id"])}`} isMenu>
                                    <NavLink className="menu-link" to={{ pathname: "/products/warehouse-routing/list", state: Date.now() }}>
                                        <SubMenuText defaultMessage="Chuyển kho" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["po_bill_view"]} className={`menu-item ${getMenuActive(["/products/po-bill/list"])}`} isMenu>
                                    <NavLink className="menu-link" to={{ pathname: "/products/po-bill/list", state: Date.now() }}>
                                        <SubMenuText defaultMessage="Đặt hàng" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["supplier_view"]} className={`menu-item ${getMenuActive(["/products/supplier"])}`} isMenu>
                                    <NavLink className="menu-link" to={{ pathname: "/products/supplier", state: Date.now() }}>
                                        <SubMenuText defaultMessage="Nhà cung cấp" />
                                    </NavLink>
                                </AuthorizationWrapper>
                            </ul>
                        </div>
                    </AuthorizationWrapper>
                )}

                {/* Finance manager */}
                {shouldShowMenuItem(["/finance"]) && (
                    <AuthorizationWrapper
                        keys={[
                            "finance_settlement_order_view",
                            "finance_order_manage_view",
                            "finance_cost_price_manage_view",
                            "finance_trading_report_view",
                            "finance_cost_period_view",
                            "finance_money_to_wallet",
                            "finance_partner_invoice",
                            "finance_coin_management",
                            "auto_reconciliation_view"
                        ]}
                        className={`menu-item show-submenu ${getExpandableMenuClass("finance", [
                            "/finance/payment-reconciliation",
                            "/finance/exportfile-settlement-pending",
                            "/finance/exportfile-settlement-processed",
                            "/finance/trading-report",
                            "/finance/trading-report-v2",
                            "/finance/cost",
                            "/finance/manage-finance-order",
                            "/finance/manage-input-invoice",
                            "/finance/exportfile-finance-order",
                            "/finance/manage-cost-price",
                            "/finance/money-to-wallet",
                            "/finance/coins-management",
                            "/auto-reconciliation"
                        ])}`}
                        isMenu
                    >
                        <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to="#" onClick={(e) => handleToggleGroup(e, "finance")}>
                            <span style={{ fontSize: "12px", color: "#888484", fontWeight: 700 }} className="menu-text">
                                {formatMessage({ defaultMessage: "Tài chính" })}
                            </span>
                            <i style={{ flex: "initial", fontSize: 10 }} className="fas fa-chevron-down menu-icon menu-icon-arrow"></i>
                        </NavLink>

                        <div className="menu-submenu">
                            <i className="menu-arrow" />
                            <ul className="menu-subnav">
                                <AuthorizationWrapper keys={["finance_order_manage_view"]} className={`menu-item ${getMenuActive(["/finance/manage-finance-order"])}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: `/finance/manage-finance-order`,
                                            search: configSmeId?.includes(user.sme_id) ? 'invoice=6&sub_tab=need_update_info' : '',
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Đơn bán hàng" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["finance_settlement_order_view"]} className={`menu-item ${getMenuActive(["/finance/payment-reconciliation"])}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/finance/payment-reconciliation",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Quyết toán" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                {configSmeId?.includes(user?.sme_id) && <AuthorizationWrapper keys={["finance_partner_invoice"]} className={`menu-item ${getMenuActive(["/finance/manage-input-invoice"])}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/finance/manage-input-invoice",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Hoá đơn đối tác" />
                                    </NavLink>
                                </AuthorizationWrapper>}
                                <AuthorizationWrapper keys={["finance_money_to_wallet"]} className={`menu-item ${getMenuActive(["/finance/money-to-wallet"])}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/finance/money-to-wallet",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Giao dịch về ví" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["finance_cost_period_view"]} className={`menu-item ${getMenuActive(["/finance/cost"])}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/finance/cost",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Nhập chi phí" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["finance_cost_price_manage_view"]} isMenu className={`menu-item ${getMenuActive(["/finance/manage-cost-price"])}`}>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/finance/manage-cost-price",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Giá vốn & VAT" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["finance_coin_management"]} className={`menu-item ${getMenuActive(["/finance/coins-management"])}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/finance/coins-management",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Quản lý xu" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["auto_reconciliation_view"]} className={`menu-item ${getMenuActive(["/auto-reconciliation"])}`} isMenu>
                                    <NavLink className="menu-link" to="/auto-reconciliation">
                                        <SubMenuText defaultMessage="Đối soát tự động" />
                                    </NavLink>
                                </AuthorizationWrapper>
                            </ul>
                        </div>
                    </AuthorizationWrapper>
                )}

                {/* Chăm sóc khách hàng */}
                {shouldShowMenuItem(["/customer-service"]) && (
                    <AuthorizationWrapper
                        keys={["customer_service_rating_view", "customer_service_auto_reply_rating_setting", "customer_service_customer_info_view", "customer_service_chat"]}
                        isMenu
                        className={`menu-item show-submenu ${getExpandableMenuClass("customer-service", ["/customer-service/manage-rating", "/customer-service/auto-reply-rating", "/customer-service/customer-info", "/customer-service/customer-info-2"])}`}
                    >
                        <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to="#" onClick={(e) => handleToggleGroup(e, "customer-service")}>
                            <span style={{ fontSize: "12px", color: "#888484", fontWeight: 700 }} className="menu-text">
                                {formatMessage({ defaultMessage: "Khách hàng" })}
                            </span>
                            <i style={{ flex: "initial", fontSize: 10 }} className="fas fa-chevron-down menu-icon menu-icon-arrow"></i>
                        </NavLink>

                        <div className="menu-submenu">
                            <i className="menu-arrow" />
                            <ul className="menu-subnav">
                                <AuthorizationWrapper keys={["customer_service_customer_info_view"]} className={`menu-item ${getMenuActive(["/customer-service/customer-info"])}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/customer-service/customer-info",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Khách hàng" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["customer_service_chat"]} isMenu className={`menu-item ${getMenuActive(["/customer-service/customer-chat"])}`}>
                                    <div
                                        className="menu-link"
                                        onClick={async (e) => {
                                            e.stopPropagation();
                                            const jwt = localStorage.getItem("jwt");
                                            const refreshToken = localStorage.getItem("refresh_token") || "";

                                            getCustomToken((token) => {
                                                if (!!token) {
                                                    window.open(
                                                        `${process.env.REACT_APP_CHAT_ENDPOINT}/verify-token?uid=${user?.id
                                                        }&token=${jwt}&isSubUser=${!!user?.is_subuser}&refreshToken=${refreshToken}&customToken=${token}`,
                                                        "_blank"
                                                    );
                                                } else {
                                                    window.open(
                                                        `${process.env.REACT_APP_CHAT_ENDPOINT}/verify-token?uid=${user?.id}
                                                    &token=${jwt}&isSubUser=${!!user?.is_subuser}&refreshToken=${refreshToken}`,
                                                        "_blank"
                                                    );
                                                }
                                            });
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Quản lý chat" />
                                    </div>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["customer_service_rating_view"]} className={`menu-item ${getMenuActive(["/customer-service/manage-rating"])}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/customer-service/manage-rating",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Quản lý đánh giá" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["customer_service_auto_reply_rating_setting"]} className={`menu-item ${getMenuActive(["/customer-service/auto-reply-rating"])}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/customer-service/auto-reply-rating",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Đánh giá tự động" />
                                    </NavLink>
                                </AuthorizationWrapper>
                            </ul>
                        </div>
                    </AuthorizationWrapper>
                )}

                {/* Quảng cáo */}
                {shouldShowMenuItem(["/marketing"]) && (
                    <AuthorizationWrapper
                        keys={['list_campaign_view', 'list_rules_view']}
                        className={`menu-item show-submenu ${getExpandableMenuClass("ads", [ADS_ROUTES.LIST, ADS_ROUTES.RULES])}`}
                        isMenu
                    >
                        <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to="#" onClick={(e) => handleToggleGroup(e, "ads")}>
                            <span
                                style={{
                                    fontSize: "12px",
                                    color: !!getMenuActive([ADS_ROUTES.LIST, ADS_ROUTES.RULES])
                                        ? "#ff5629"
                                        : "#888484",
                                    fontWeight: 700,
                                }}
                                className="menu-text"
                            >
                                {formatMessage({ defaultMessage: "Quảng cáo" })}
                            </span>
                            <i style={{ flex: "initial", fontSize: 10 }} className="fas fa-chevron-down menu-icon menu-icon-arrow"></i>
                        </NavLink>
                        <div className="menu-submenu">
                            <i className="menu-arrow" />
                            <ul className="menu-subnav">
                                <AuthorizationWrapper keys={["list_campaign_view"]} className={`menu-item ${getMenuActive([ADS_ROUTES.LIST])}`} isMenu>
                                    <NavLink className="menu-link" to={ADS_ROUTES.LIST}>
                                        <SubMenuText defaultMessage="Chiến dịch" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["list_rules_view"]} className={`menu-item ${getMenuActive([ADS_ROUTES.RULES])}`} isMenu>
                                    <NavLink className="menu-link" to={ADS_ROUTES.RULES}>
                                        <SubMenuText defaultMessage="Quy tắc tự động" />
                                    </NavLink>
                                </AuthorizationWrapper>
                            </ul>
                        </div>
                    </AuthorizationWrapper>
                )}

                {/* Quản trị - Phân tích / Báo cáo */}
                {shouldShowMenuItem(["/report"]) && (
                    <>
                        <AuthorizationWrapper
                            keys={["report"]}
                            className={`menu-item show-submenu ${getMenuActive(["/report/overview", "/report/user", "/report/product", "/report/effective-business", "/report/fulfillment"])}`}
                            isMenu
                        >
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={"/report/overview"}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/report/overview", "/report/user", "/report/product", "/report/effective-business", "/report/fulfillment"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Phân tích bán hàng" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={["report_fulfillment"]} className={`menu-item show-submenu ${getMenuActive(["/report/operation"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={"/report/operation"}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/report/operation"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Theo dõi xử lý đơn" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={["report_management"]} className={`menu-item show-submenu ${getMenuActive(["/report/managment"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={"/report/managment"}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/report/managment"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Báo cáo vận hành" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={["warehouse_bill_history_view"]} className={`menu-item show-submenu ${getMenuActive(["/products/warehouse-bill/history"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={"/products/warehouse-bill/history"}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/products/warehouse-bill/history"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Báo cáo tồn" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={["finance_trading_report_view"]} className={`menu-item show-submenu ${getMenuActive(["/finance/trading-report-v2"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={{ pathname: "/finance/trading-report-v2", state: Date.now() }}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/finance/trading-report-v2"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Báo cáo lãi lỗ" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={["report_dashboard"]} className={`menu-item show-submenu ${getMenuActive(["/report/dashboard"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={"/report/dashboard"}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/report/dashboard"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Bảng phân tích" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                    </>
                )}

                {/* Tích hợp */}
                {shouldShowMenuItem(["/integration"]) && (
                    <>
                        <AuthorizationWrapper keys={["setting_channel_view"]} className={`menu-item show-submenu ${getMenuActive(["/setting/channels"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={{ pathname: "/setting/channels", state: Date.now() }}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/setting/channels"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Kênh bán" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={["setting_connect_ads_view"]} className={`menu-item show-submenu ${getMenuActive(["/setting/ads"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={{ pathname: "/setting/ads", state: Date.now() }}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/setting/ads"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Quảng cáo" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={["setting_third_party_view"]} className={`menu-item show-submenu ${getMenuActive(["/setting/third-party-connection"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={{ pathname: "/setting/third-party-connection", state: Date.now() }}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/setting/third-party-connection"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Đối tác" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                    </>
                )}

                {/* Cài đặt - các option con thành mục lớn */}
                {shouldShowMenuItem(["/setting"]) && (
                    <>
                        {!user?.is_subuser && (
                            <li className={`menu-item show-submenu ${getMenuActive(["/setting/users"])}`}>
                                <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={{ pathname: "/setting/users", state: Date.now() }}>
                                    <span style={{ fontSize: "12px", color: !!getMenuActive(["/setting/users"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                        {formatMessage({ defaultMessage: "Tài khoản" })}
                                    </span>
                                </NavLink>
                            </li>
                        )}
                        <AuthorizationWrapper keys={["brand_management_view"]} className={`menu-item show-submenu ${getMenuActive(["/setting/brands"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={{ pathname: "/setting/brands", state: Date.now() }}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/setting/brands"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Quản lý nhãn hàng" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={["setting_sync_warehouse_view"]} className={`menu-item show-submenu ${getMenuActive(["/setting/sync-warehouse"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={{ pathname: "/setting/sync-warehouse", state: Date.now() }}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/setting/sync-warehouse"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Xử lý tồn đa kênh" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={["setting_finance_view"]} className={`menu-item show-submenu ${getMenuActive(["/setting/setting-finance"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={{ pathname: "/setting/setting-finance", state: Date.now() }}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/setting/setting-finance"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Cài đặt tài chính" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={["business_report_setting_view"]} className={`menu-item show-submenu ${getMenuActive(["/setting/setting-trading-report"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={{ pathname: "/setting/setting-trading-report", state: Date.now() }}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/setting/setting-trading-report"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Cài đặt báo cáo kinh doanh" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={["setting_product_status_view"]} className={`menu-item show-submenu ${getMenuActive(["/setting/setting-product-status"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={{ pathname: "/setting/setting-product-status", state: Date.now() }}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/setting/setting-product-status"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Cấu hình trạng thái HH" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={["group_setting_shipping_configuration_view", "shipping_config_fee_view"]} className={`menu-item show-submenu ${getMenuActive(["/setting/setting-shipping"])}`} isMenu>
                            <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={{ pathname: "/setting/setting-shipping", state: Date.now() }}>
                                <span style={{ fontSize: "12px", color: !!getMenuActive(["/setting/setting-shipping"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                    {formatMessage({ defaultMessage: "Cấu hình vận chuyển" })}
                                </span>
                            </NavLink>
                        </AuthorizationWrapper>
                        {isInWhiteList && (
                            <AuthorizationWrapper keys={["workspace_management_view"]} className={`menu-item show-submenu ${getMenuActive(["/workspace/list"])}`} isMenu>
                                <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to={{ pathname: "/workspace/list", state: Date.now() }}>
                                    <span style={{ fontSize: "12px", color: !!getMenuActive(["/workspace/list"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">
                                        {formatMessage({ defaultMessage: "Danh sách workspace" })}
                                    </span>
                                </NavLink>
                            </AuthorizationWrapper>
                        )}
                        {shouldShowMenuItem(["/payment"]) && (
                            <AuthorizationWrapper
                                keys={['transaction_management_view', 'payment_setting']}
                                isMenu
                                className={`menu-item show-submenu ${getExpandableMenuClass("payment", ["/payment/payment-setting", "/payment/manage-transaction"])}`}
                            >
                                <NavLink style={{ padding: '8px 16px' }} className="menu-link menu-toggle" to="#" onClick={(e) => handleToggleGroup(e, "payment")}>
                                    <span style={{ fontSize: '12px', color: !!getMenuActive(["/payment/payment-setting", "/payment/manage-transaction"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">{formatMessage({ defaultMessage: 'Thanh toán' })}</span>
                                    <i style={{ flex: 'initial', fontSize: 10 }} className="fas fa-chevron-down menu-icon menu-icon-arrow"></i>
                                </NavLink>
                                <div className="menu-submenu">
                                    <i className="menu-arrow" />
                                    <ul className="menu-subnav">
                                        <AuthorizationWrapper keys={["payment_setting"]} className={`menu-item ${getMenuActive(["/payment/payment-setting"])}`} isMenu>
                                            <NavLink
                                                className="menu-link"
                                                to={{
                                                    pathname: "/payment/payment-setting",
                                                    state: Date.now(),
                                                }}
                                            >
                                                <SubMenuText defaultMessage="Cấu hình thanh toán" />
                                            </NavLink>
                                        </AuthorizationWrapper>
                                        <AuthorizationWrapper keys={["transaction_management_view"]} className={`menu-item ${getMenuActive(["/payment/manage-transaction"])}`} isMenu>
                                            <NavLink
                                                className="menu-link"
                                                to={{
                                                    pathname: "/payment/manage-transaction",
                                                    state: Date.now(),
                                                }}
                                            >
                                                <SubMenuText defaultMessage="Quản lý giao dịch qua cổng" />
                                            </NavLink>
                                        </AuthorizationWrapper>
                                    </ul>
                                </div>
                            </AuthorizationWrapper>
                        )}
                    </>
                )}

                {/* Affiliate Manager */}
                {shouldShowMenuItem(["/affiliate"]) && (
                    <AuthorizationWrapper
                        keys={['campagin_management_view']}
                        isMenu
                        className={`menu-item show-submenu ${getExpandableMenuClass("affiliate", ["/affiliate", "/affiliate/create-campaign"])}`}
                    >
                        <NavLink style={{ padding: '8px 16px' }} className="menu-link menu-toggle" to="#" onClick={(e) => handleToggleGroup(e, "affiliate")}>
                            <span style={{ fontSize: '12px', color: !!getMenuActive(["/affiliate"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">{formatMessage({ defaultMessage: 'Quản lý Affiliate' })}</span>
                            <i style={{ flex: 'initial', fontSize: 10 }} className="fas fa-chevron-down menu-icon menu-icon-arrow"></i>
                        </NavLink>

                        <div className="menu-submenu">
                            <i className="menu-arrow" />
                            <ul className="menu-subnav">
                                <AuthorizationWrapper
                                    keys={['create_campagin_view']}
                                    className={`menu-item ${getMenuActive(
                                        ["/affiliate/create-campaign"]
                                    )}`}
                                    isMenu
                                >
                                    <NavLink className="menu-link" to={{
                                        pathname: "/affiliate/create-campaign",
                                        state: Date.now()
                                    }} >
                                        <span style={{ fontSize: '14px' }} className="menu-text">{formatMessage({ defaultMessage: 'Tạo chiến dịch' })}</span>
                                    </NavLink>
                                </AuthorizationWrapper>

                                <AuthorizationWrapper
                                    keys={['create_campagin_view']}
                                    className={`menu-item ${getMenuActive(
                                        ["/affiliate/campagin-management"]
                                    )}`}
                                    isMenu
                                >
                                    <NavLink className="menu-link" to={{
                                        pathname: "/affiliate/campagin-management",
                                        state: Date.now()
                                    }} >
                                        <span style={{ fontSize: '14px' }} className="menu-text">{formatMessage({ defaultMessage: 'Quản lý chiến dịch' })}</span>
                                    </NavLink>
                                </AuthorizationWrapper>
                            </ul>
                        </div>
                    </AuthorizationWrapper>
                )}

                {/* Tích điểm */}
                {shouldShowMenuItem(["/loyalty"]) && (
                    <AuthorizationWrapper
                        keys={['loyalty_management_view']}
                        isMenu
                        className={`menu-item show-submenu ${getExpandableMenuClass("loyalty", ["/loyalty/create-earning-program", "/loyalty/program-list", "/loyalty/customer-list", "/loyalty/ranks"])}`}
                    >
                        <NavLink style={{ padding: '8px 16px' }} className="menu-link menu-toggle" to="#" onClick={(e) => handleToggleGroup(e, "loyalty")}>
                            <span style={{ fontSize: '12px', color: !!getMenuActive(["/loyalty/customer-list", "/loyalty/program-list", "/loyalty/create-earning-program", "/loyalty/ranks"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">{formatMessage({ defaultMessage: 'Tích điểm' })}</span>
                            <i style={{ flex: 'initial', fontSize: 10 }} className="fas fa-chevron-down menu-icon menu-icon-arrow"></i>
                        </NavLink>

                        <div className="menu-submenu">
                            <i className="menu-arrow" />
                            <ul className="menu-subnav">
                                <AuthorizationWrapper
                                    keys={["loyalty_management_view"]}
                                    className={`menu-item ${getMenuActive(["/loyalty/create-earning-program", "/loyalty/create-redeeming-program"])}`}
                                    isMenu
                                >
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/loyalty/create-earning-program",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Chiến dịch" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper
                                    keys={["loyalty_management_view"]}
                                    className={`menu-item ${getMenuActive(["/loyalty/program-list"])}`}
                                    isMenu
                                >
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/loyalty/program-list",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Chương trình" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper
                                    keys={["loyalty_management_view"]}
                                    className={`menu-item ${getMenuActive(["/loyalty/customer-list"])}`}
                                    isMenu
                                >
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/loyalty/customer-list",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Khách hàng thân thiết" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper
                                    keys={["loyalty_management_view"]}
                                    className={`menu-item ${getMenuActive(["/loyalty/ranks"])}`}
                                    isMenu
                                >
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/loyalty/ranks",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Hạng khách hàng" />
                                    </NavLink>
                                </AuthorizationWrapper>
                            </ul>
                        </div>
                    </AuthorizationWrapper>
                )}

                {/* Website Manager */}
                {shouldShowMenuItem(["/website"]) && process.env.REACT_APP_MODE !== 'PROD' && (
                    <AuthorizationWrapper
                        keys={["website_management_view"]}
                        className={`menu-item show-submenu ${getExpandableMenuClass("website", ["/website/content-page", "/website/facets", "/website/create-content-page", "/website/collections", "/website/config"])}`}
                        isMenu
                    >
                        <NavLink style={{ padding: "8px 16px" }} className="menu-link menu-toggle" to="#" onClick={(e) => handleToggleGroup(e, "website")}>
                            <span style={{ fontSize: "12px", color: !!getMenuActive(["/website/content-page", "/website/facets", "/website/create-content-page", "/website/collections", "/website/config"]) ? "#ff5629" : "#888484", fontWeight: 700 }} className="menu-text">{formatMessage({ defaultMessage: "Website" })}</span>
                            <i style={{ flex: "initial", fontSize: 10 }} className="fas fa-chevron-down menu-icon menu-icon-arrow"></i>
                        </NavLink>
                        <div className="menu-submenu">
                            <i className="menu-arrow" />
                            <ul className="menu-subnav">
                                <AuthorizationWrapper keys={["website_management_view"]} className={`menu-item ${getMenuItemActive("/website/content-page")}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/website/content-page",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Quản lý trang nội dung" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["website_management_view"]} className={`menu-item ${getMenuItemActive("/website/facets")}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/website/facets",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Quản lý Facets" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["website_management_view"]} className={`menu-item ${getMenuItemActive("/website/collections")}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/website/collections",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Quản lý collection" />
                                    </NavLink>
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={["website_management_view"]} className={`menu-item ${getMenuItemActive("/website/config")}`} isMenu>
                                    <NavLink
                                        className="menu-link"
                                        to={{
                                            pathname: "/website/config",
                                            state: Date.now(),
                                        }}
                                    >
                                        <SubMenuText defaultMessage="Cấu hình website" />
                                    </NavLink>
                                </AuthorizationWrapper>
                            </ul>
                        </div>
                    </AuthorizationWrapper>
                )
                }

            </ul>
            {/* <span style={{ position: 'fixed', bottom: 10, left: 24 }} >Phiên bản: <strong>{version.version}</strong></span> */}

            {/* end::Menu Nav */}
        </>
    );
}
