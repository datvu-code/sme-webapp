import queryString from "querystring";
import React, { useEffect } from "react";
import "react-bootstrap-table-next/dist/react-bootstrap-table2.min.css";
import { Helmet } from "react-helmet-async";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import { useSubheader } from "../../../../_metronic/layout";
import { PAYMENT_TABS } from "./constant";
import ReceiverTable from "./components/ReceiverTable";
import PaymentMethod from "./components/PaymentMethod";
import { Tab } from "@/ui/common";

export default function Payments() {
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { formatMessage } = useIntl();
    const { appendBreadcrumbs } = useSubheader();
    const { addToast } = useToasts();

    useEffect(() => {
        appendBreadcrumbs({
            title: formatMessage({ defaultMessage: "Cấu hình thanh toán" }),
            pathname: `/payment/payment-setting`,
        });
    }, [location.pathname]);

    return (
        <>
            <Helmet
                titleTemplate={
                    formatMessage({ defaultMessage: "Cấu hình thanh toán" }) +
                    "- UpS"
                }
                defaultTitle={
                    formatMessage({ defaultMessage: "Cấu hình thanh toán" }) +
                    "- UpS"
                }
            >
                <meta
                    name="description"
                    content={
                        formatMessage({
                            defaultMessage: "Cấu hình thanh toán",
                        }) + "- UpS"
                    }
                />
            </Helmet>

            <div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
                <div style={{ flex: 1 }}>
                    <Tab
                        size="large"
                        tabs={PAYMENT_TABS.map((tab) => ({
                            ...tab,
                            isActive: () =>
                                params?.tab
                                    ? tab.value == params?.tab
                                    : tab.value == "payment_method",
                            onClick: () => {
                                history.push(
                                    `${location.pathname}?${queryString.stringify({
                                        page: 1,
                                        tab: tab?.value,
                                    })}`,
                                );
                            },
                        }))}
                    />
                </div>
            </div>
            {params?.tab == "receiver" && <ReceiverTable />}
            {params?.tab != "receiver" && <PaymentMethod />}
        </>
    );
}
