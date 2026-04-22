import React, { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { useSubheader } from "../../../../_metronic/layout";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { MANAGE_TRANSACTION_TABS } from "./constant";
import TransactionGateway from "./components/TransactionGateway";
import Tab from "@/ui/common/Tab";

export default function ManageTransaction() {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { formatMessage } = useIntl();
    const { appendBreadcrumbs } = useSubheader();

    useEffect(() => {
        appendBreadcrumbs({
            title: formatMessage({ defaultMessage: "Quản lý giao dịch qua cổng" }),
            pathname: `/payment/manage-transaction`,
        });
    }, [location.pathname]);

    // Tab hiện tại
    const currentTab = params?.tab || "napas_gateway";
    const providerCode =
        currentTab === "napas_gateway" ? "napas" : "sepay";

    const tabs = React.useMemo(() => {
        return MANAGE_TRANSACTION_TABS.map((tab) => ({
            ...tab,
            isActive: () => currentTab == tab?.value,
            onClick: () => {
                history.push(
                    `${location.pathname}?${queryString.stringify({
                        page: 1,
                        tab: tab?.value,
                    })}`
                );
            },
        }));
    }, [MANAGE_TRANSACTION_TABS, currentTab, location.pathname]);

    return (
        <>
            <Helmet
                titleTemplate={
                    formatMessage({ defaultMessage: "Quản lý giao dịch qua cổng" }) + " - UpS"
                }
                defaultTitle={
                    formatMessage({ defaultMessage: "Quản lý giao dịch qua cổng" }) + " - UpS"
                }
            >
                <meta
                    name="description"
                    content={formatMessage({ defaultMessage: "Quản lý giao dịch qua cổng" }) + " - UpS"}
                />
            </Helmet>

            <div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
                <div style={{ flex: 1 }}>
                    <Tab tabs={tabs} />
                </div>
            </div>

            <TransactionGateway providerCode={providerCode} />
        </>
    );
}
