import React, { useLayoutEffect, useMemo } from "react";
import { useLocation, useHistory } from "react-router-dom";
import SVG from "react-inlinesvg";
import { Helmet } from "react-helmet-async";
import { useIntl } from "react-intl";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import queryString from "querystring";
import { useSubheader } from "../../../../_metronic/layout";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import Overview from "./components/Overview";
import { useQuery } from "@apollo/client";
import dayjs from "dayjs";
import query_cfGetListCoin from "../../../../graphql/query_cfGetListCoin";
import query_cfGetAggregateCoin from "../../../../graphql/query_cfGetAggregateCoin";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import query_cfGetLastImportCoinHistory from "../../../../graphql/query_cfGetLastImportCoinHistory";
import CoinsManagementFilter from "./components/CoinsManagementFilter";
import CoinsManagementTable from "./components/CoinsManagementTable";
import LoadingDialog from "../../Products/product-edit/LoadingDialog";
import Tab from "@/ui/common/Tab";

const CoinsManagement = () => {
    const history = useHistory();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();

    const time_from = useMemo(() => {
        if (!params?.gt) {
            return params?.is_old_order
                ? dayjs()
                      .subtract(156, "day")
                      .startOf("day")
                      .format("YYYY-MM-DD HH:mm:ss")
                : dayjs()
                      .subtract(6, "day")
                      .startOf("day")
                      .format("YYYY-MM-DD HH:mm:ss");
        }

        return dayjs
            .unix(Number(params?.gt))
            .startOf("day")
            .format("YYYY-MM-DD HH:mm:ss");
    }, [params?.gt, params?.is_old_order]);

    const time_to = useMemo(() => {
        if (!params?.lt) {
            return params?.is_old_order
                ? dayjs()
                      .subtract(150, "day")
                      .endOf("day")
                      .format("YYYY-MM-DD HH:mm:ss")
                : dayjs()
                      .endOf("day")
                      .format("YYYY-MM-DD HH:mm:ss");
        }

        return dayjs
            .unix(Number(params?.lt))
            .endOf("day")
            .format("YYYY-MM-DD HH:mm:ss");
    }, [params?.lt, params?.is_old_order]);

    const is_old = useMemo(() => {
        if (!!params?.is_old_order) return 1;
        return 0;
    }, [params?.is_old_order]);
    const page = useMemo(() => {
        return params?.page ? Number(params?.page) : 1;
    }, [params?.page]);

    const per_page = useMemo(() => {
        return params?.limit ? Number(params?.limit) : 25;
    }, [params?.limit]);

    const stores = useMemo(() => {
        if (!params?.stores) return [];
        return params?.stores?.split(",").map((item) => +item);
    }, [params?.stores]);

    const transaction_type = useMemo(() => {
        if (!params?.transaction_type) return undefined;
        return Number(params?.transaction_type);
    }, [params?.transaction_type]);

    const variables = useMemo(() => {
        return {
            time_from,
            time_to,
            store_id: stores,
            transaction_type,
            is_old,
        };
    }, [time_from, time_to, stores, transaction_type, is_old]);

    const { data: dataStores, loading: lodaingDataStores } = useQuery(
        query_sc_stores_basic,
        {
            variables: {
                context: "order",
            },
            fetchPolicy: "cache-and-network",
        },
    );

    const { data: dataListCoins, loading: loadingDataListCoins } = useQuery(
        query_cfGetListCoin,
        {
            variables: {
                ...variables,
                page,
                per_page,
            },
            fetchPolicy: "cache-and-network",
        },
    );

    const {
        data: dataLastImportCoinHistory,
        loading: loadingDataLastImportCoinHistory,
    } = useQuery(query_cfGetLastImportCoinHistory, {
        fetchPolicy: "cache-and-network",
    });

    const {
        data: dataAggregateAll,
        loading: loadingDataAggregateAll,
    } = useQuery(query_cfGetAggregateCoin, {
        fetchPolicy: "cache-and-network",
    });

    const {
        data: dataAggregateCoinFilter,
        loading: loadingDataAggregateCoinFilter,
    } = useQuery(query_cfGetAggregateCoin, {
        variables,
        fetchPolicy: "cache-and-network",
    });

    const netCoins = useMemo(() => {
        const totalIn =
            dataAggregateCoinFilter?.cfGetAggregateCoin?.data?.total_coins_in ||
            0;

        const totalOut =
            dataAggregateCoinFilter?.cfGetAggregateCoin?.data
                ?.total_coins_out || 0;

        return totalIn - totalOut;
    }, [dataAggregateCoinFilter]);

    const optionStores = useMemo(() => {
        if (!dataStores?.sc_stores?.length) return [];

        return dataStores?.sc_stores
            ?.filter((store) => store?.connector_channel_code == "shopee")
            ?.map((store) => ({
                value: store?.id,
                label: store?.name,
                logo: dataStores?.op_connector_channels?.find(
                    (channel) => channel?.code == store?.connector_channel_code,
                )?.logo_asset_url,
                connector_channel_code: store?.connector_channel_code,
            }));
    }, [dataStores]);

    const tabs = [
        {
            key: 1,
            title: formatMessage({ defaultMessage: "Trong vòng 150 ngày" }),
        },
        { key: 2, title: formatMessage({ defaultMessage: "Lịch sử" }) },
    ];

    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: "Quản lý xu" }) },
        ]);
    }, []);

    const tab = useMemo(() => {
        return tabs.map(({ key, title }) => ({
            value: key,
            label: title,

            isActive: () => key === (!!params?.is_old_order ? 2 : 1),

            onClick: () => {
                history.push(
                    `${location.pathname}?${queryString.stringify({
                        page: 1,
                        ...(key === 2 && { is_old_order: 1 }),
                    })}`,
                );
            },
        }));
    }, [tabs, params?.is_old_order, history, location.pathname]);

    return (
        <>
            <LoadingDialog
                show={
                    loadingDataListCoins ||
                    lodaingDataStores ||
                    loadingDataAggregateCoinFilter ||
                    loadingDataAggregateAll ||
                    loadingDataLastImportCoinHistory
                }
            />
            <Helmet
                titleTemplate={
                    formatMessage({ defaultMessage: "Quản lý xu" }) + " - UpS"
                }
                defaultTitle={
                    formatMessage({ defaultMessage: "Quản lý xu" }) + " - UpS"
                }
            >
                <meta
                    name="description"
                    content={
                        formatMessage({ defaultMessage: "Quản lý xu" }) +
                        " - UpS"
                    }
                />
            </Helmet>

            <div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
                <div style={{ flex: 1 }}>
                    <Tab tabs={tab} size="large" />
                </div>
            </div>
            
            <div className="tw-flex tw-flex-col tw-gap-4">
                {!params?.is_old_order && (
                    <Overview
                        loading={loadingDataAggregateAll}
                        dataSummary={dataAggregateAll?.cfGetAggregateCoin?.data}
                    />
                )}

                <CoinsManagementFilter
                    pushToUrl={{ history, params, location }}
                    variables={variables}
                    optionStores={optionStores}
                    dataLastImportCoinHistory={
                        dataLastImportCoinHistory?.cfGetLastImportCoinHistory?.data
                    }
                    netCoins={netCoins}
                />
            </div>

            <CoinsManagementTable
                pushToUrl={{ history, params, location }}
                dataListCoins={dataListCoins?.cfGetListCoin}
            />

            <div
                id="kt_scrolltop1"
                className="scrolltop"
                style={{ bottom: 80 }}
                onClick={() => {
                    window.scrollTo({
                        letf: 0,
                        top: document.body.scrollHeight,
                        behavior: "smooth",
                    });
                }}
            >
                <span className="svg-icon">
                    <SVG
                        src={toAbsoluteUrl(
                            "/media/svg/icons/Navigation/Down-2.svg",
                        )}
                        title={" "}
                    ></SVG>
                </span>{" "}
            </div>
        </>
    );
};

export default CoinsManagement;
