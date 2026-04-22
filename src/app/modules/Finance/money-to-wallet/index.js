import React, {
    Fragment,
    memo,
    useLayoutEffect,
    useMemo,
    useState,
    useEffect,
} from "react";
import queryString from "querystring";
import { useLocation, useHistory } from "react-router-dom";
import SVG from "react-inlinesvg";
import { Helmet } from "react-helmet-async";
import { useIntl } from "react-intl";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import clsx from "clsx";
import { useSubheader } from "../../../../_metronic/layout";
import Overview from "./components/Overview";
import MoneyToWalletFilter from "./components/MoneyToWalletFilter";
import MoneyToWalletTable from "./components/MoneyToWalletTable";
import LoadingDialog from "../../FrameImage/LoadingDialog";
import query_cfGetTransaction from "../../../../graphql/query_cfGetTransaction";
import { useQuery } from "@apollo/client";
import dayjs from "dayjs";
import query_cfGetTransactionAmount from "../../../../graphql/query_cfGetTransactionAmount";
import query_prvListProvider from "../../../../graphql/query_prvListProvider";
import query_cfCountTransaction from "../../../../graphql/query_cfCountTransaction";
import query_cfGetTransactionAmountFromList from "../../../../graphql/query_cfGetTransactionAmountFromList";
import { Tab } from "@/ui/common";

const MoneyToWallet = () => {
    const history = useHistory();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));

    const [selectedTransactions, setSelectedTransactions] = useState([]);

    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();

    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: "Giao dịch về ví" }) },
        ]);
    }, []);

    const {
        data: dataPrvListProvider,
        loading: loadingPrvListProvider,
    } = useQuery(query_prvListProvider, {
        variables: {
            list_category_code: ["sme_erp"],
        },
        fetchPolicy: "cache-and-network",
    });

    const connectedErpProviders = useMemo(() => {
        const list = dataPrvListProvider?.prvListProvider?.data || [];
        const connectedList = list.flatMap((provider) => {
            const activeConnections =
                provider.providerConnected?.filter(
                    (conn) => conn.status === 1,
                ) || [];

            // Trả về mảng id
            return activeConnections.map((conn) => conn.id);
        });

        return connectedList;
    }, [dataPrvListProvider]);

    const page = useMemo(() => {
        try {
            let _page = Number(params.page);
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page);
            } else {
                return 1;
            }
        } catch (error) {
            return 1;
        }
    }, [params.page]);

    const per_page = useMemo(() => {
        try {
            let _value = Number(params.limit);
            if (!Number.isNaN(_value)) {
                return Math.max(25, _value);
            } else {
                return 25;
            }
        } catch (error) {
            return 25;
        }
    }, [params.limit]);

    const time_type = useMemo(() => {
        try {
            if (params.search_type_time) {
                return {
                    time_type: params.search_type_time,
                };
            } else {
                return {
                    time_type: "transaction_time",
                };
            }
        } catch (error) {
            return {
                time_type: "transaction_time",
            };
        }
    }, [params.search_type_time]);

    const from_date = useMemo(() => {
        try {
            if (params.gt) {
                return {
                    from_date: dayjs(+params.gt * 1000).format("YYYY-MM-DD"),
                };
            } else {
                return {
                    from_date: params?.is_old_order
                        ? dayjs()
                            .subtract(96, "day")
                            .startOf("day")
                            .format("YYYY-MM-DD")
                        : dayjs()
                            .subtract(6, "day")
                            .startOf("day")
                            .format("YYYY-MM-DD"),
                };
            }
        } catch (error) {
            return {};
        }
    }, [params.gt, params?.is_old_order]);

    const to_date = useMemo(() => {
        try {
            if (params.lt) {
                return {
                    to_date: dayjs(+params.lt * 1000).format("YYYY-MM-DD"),
                };
            } else {
                return {
                    to_date: params?.is_old_order
                        ? dayjs()
                            .subtract(90, "day")
                            .endOf("day")
                            .format("YYYY-MM-DD")
                        : dayjs()
                            .endOf("day")
                            .format("YYYY-MM-DD"),
                };
            }
        } catch (error) {
            return {};
        }
    }, [params.lt, params?.is_old_order]);

    const is_old = useMemo(() => {
        try {
            if (params.is_old_order) {
                return {
                    is_old: +params.is_old_order,
                };
            } else {
                return {
                    is_old: 0,
                };
            }
        } catch (error) {
            return {
                is_old: 0,
            };
        }
    }, [params?.is_old_order]);

    const connector_channel_code = useMemo(() => {
        try {
            if (params?.channel) {
                return {
                    connector_channel_code: params.channel?.split(","),
                };
            } else {
                return {
                    connector_channel_code: [],
                };
            }
        } catch (error) {
            return {
                connector_channel_code: [],
            };
        }
    }, [params?.channel]);

    const transaction_type = useMemo(() => {
        try {
            if (params?.tab) {
                return {
                    transaction_type: params.tab,
                };
            } else {
                return {};
            }
        } catch (error) {
            return {};
        }
    }, [params?.tab]);

    const sub_transaction_type = useMemo(() => {
        try {
            if (params?.sub_transaction_type) {
                return {
                    sub_transaction_type: params.sub_transaction_type,
                };
            } else {
                return;
            }
        } catch (error) {
            return {};
        }
    }, [params?.sub_transaction_type]);

    const erp_push_type = useMemo(() => {
        try {
            if (params?.erp_push_type) {
                return {
                    erp_push_type: Number(params.erp_push_type),
                };
            } else {
                return;
            }
        } catch (error) {
            return {};
        }
    }, [params?.erp_push_type]);


    const sale_document_origin_status = useMemo(() => {
        try {
            if (params?.sale_document_origin_status) {
                return {
                    sale_document_origin_status:
                        params.sale_document_origin_status,
                };
            } else {
                return {};
            }
        } catch (error) {
            return {};
        }
    }, [params?.sale_document_origin_status]);

    const has_order_id = useMemo(() => {
        try {
            if (!!params?.has_order_id || params?.has_order_id == 0) {
                return {
                    has_order_id: +params.has_order_id,
                };
            } else {
                return {};
            }
        } catch (error) {
            return {};
        }
    }, [params?.has_order_id]);

    const keyword = useMemo(() => {
        try {
            if (params?.q) {
                return {
                    keyword: params.q,
                };
            } else {
                return {};
            }
        } catch (error) {
            return {};
        }
    }, [params.q]);

    const key_type = useMemo(() => {
        try {
            if (params?.search_type) {
                return {
                    key_type: params.search_type,
                };
            } else {
                return {
                    key_type: "order_ref_id",
                };
            }
        } catch (error) {
            return {
                key_type: "order_ref_id",
            };
        }
    }, [params?.search_type]);

    const store_id = useMemo(() => {
        try {
            if (params?.store) {
                return {
                    list_store_id: params.store
                        .split(",")
                        ?.map((item) => Number(item)),
                };
            } else {
                return {};
            }
        } catch (error) {
            return {};
        }
    }, [params?.store]);

    const transaction_adjust = useMemo(() => {
        try {
            if (
                !!params?.transaction_type ||
                params?.transaction_type === "0"
            ) {
                return {
                    transaction_adjust: Number(params.transaction_type),
                };
            } else {
                return {};
            }
        } catch (error) {
            return {};
        }
    }, [params?.transaction_type]);

    const erp_statuses = useMemo(() => {
        try {
            if (params?.erp_status) {
                return {
                    erp_statuses: params.erp_status
                        .split(",")
                        .map((v) => Number(v)),
                };
            } else {
                return {
                    erp_status: [],
                };
            }
        } catch (error) {
            return {
                erp_status: [],
            };
        }
    }, [params?.erp_status]);

    const variables = useMemo(() => {
        return {
            ...time_type,
            ...from_date,
            ...to_date,
            ...is_old,
            ...connector_channel_code,
            ...erp_statuses,
            ...transaction_type,
            ...keyword,
            ...key_type,
            ...store_id,
            ...has_order_id,
            ...transaction_adjust,
            ...sale_document_origin_status,
            ...sub_transaction_type,
            ...erp_push_type,
            page,
            per_page,
        };
    }, [
        erp_statuses,
        page,
        per_page,
        time_type,
        from_date,
        to_date,
        is_old,
        connector_channel_code,
        transaction_type,
        keyword,
        key_type,
        store_id,
        transaction_adjust,
        has_order_id,
        sale_document_origin_status,
        sub_transaction_type,
        erp_push_type
    ]);

    const { data, loading, error, refetch } = useQuery(query_cfGetTransaction, {
        variables,
        fetchPolicy: "no-cache",
    });

    // Tổng tiền vào ví
    const {
        data: dataAggregateTransactionIn,
        loading: loadingDataAggregateTransactionIn,
    } = useQuery(query_cfGetTransactionAmount, {
        variables: {
            transaction_type: "IN",
        },
        fetchPolicy: "cache-and-network",
    });

    // Tổng tiền ra ví
    const {
        data: dataAggregateTransactionOut,
        loading: loadingDataAggregateTransactionOut,
    } = useQuery(query_cfGetTransactionAmount, {
        variables: {
            transaction_type: "OUT",
        },
        fetchPolicy: "cache-and-network",
    });

    // Count: Tất cả
    const {
        data: dataCountTransactionAll,
        loading: loadingDataCountTransactionAll,
    } = useQuery(query_cfCountTransaction, {
        variables: {
            ...variables,
            transaction_type: "",
        },
        fetchPolicy: "cache-and-network",
    });

    // // Count: Tiền vào
    const {
        data: dataCountTransactionIn,
        loading: loadingDataCountTransactionIn,
    } = useQuery(query_cfCountTransaction, {
        variables: {
            ...variables,
            transaction_type: "IN",
        },
        fetchPolicy: "cache-and-network",
    });

    // Count: Tiền ra
    const {
        data: dataCountTransactionOut,
        loading: loadingDataCountTransactionOut,
    } = useQuery(query_cfCountTransaction, {
        variables: {
            ...variables,
            transaction_type: "OUT",
        },
        fetchPolicy: "cache-and-network",
    });

    const { data: dataCountTransactionOther, loading: loadingDataCountTransactionOther } = useQuery(query_cfCountTransaction, {
        variables: {
            ...variables,
            transaction_type: "OTHER"
        },
        fetchPolicy: "cache-and-network",
    })


    const {
        data: dataTransactionAmountFromList,
        loading: loadingDataTransactionAmountFromList,
    } = useQuery(query_cfGetTransactionAmountFromList, {
        variables: {
            ...variables,
        },
        fetchPolicy: "cache-and-network",
    });

    const tabs = useMemo(() => {
        const rawTabs = [
            {
                value: "1",
                label: {
                    id: "MONEY_TO_WALLET.LAST_150_DAYS",
                    defaultMessage: "Trong vòng 150 ngày",
                },
                isActive: () =>
                    !params?.is_old_order || params?.is_old_order === "0",
                onClick: () => {
                    history.push(
                        `${location.pathname}?${queryString.stringify({
                            page: 1,
                        })}`,
                    );
                },
            },
            {
                value: "2",
                label: {
                    id: "MONEY_TO_WALLET.HISTORY",
                    defaultMessage: "Lịch sử",
                },
                isActive: () =>
                    !!params?.is_old_order && params?.is_old_order !== "0",
                onClick: () => {
                    history.push(
                        `${location.pathname}?${queryString.stringify({
                            page: 1,
                            is_old_order: 1,
                        })}`,
                    );
                },
            },
        ];

        return rawTabs;
    }, [params?.is_old_order, location.pathname, history]);

    return (
        <>
            <div className="tw-flex tw-flex-col tw-gap-4">
                <LoadingDialog
                    show={
                        loading ||
                        loadingDataAggregateTransactionIn ||
                        loadingDataAggregateTransactionOut ||
                        loadingDataCountTransactionAll ||
                        loadingDataCountTransactionIn ||
                        loadingDataCountTransactionOut ||
                        loadingDataTransactionAmountFromList ||
                        loadingDataCountTransactionOther
                    }
                />
                <Helmet
                    titleTemplate={
                        formatMessage({ defaultMessage: "Giao dịch về ví" }) +
                        " - UpS"
                    }
                    defaultTitle={
                        formatMessage({ defaultMessage: "Giao dịch về ví" }) +
                        " - UpS"
                    }
                >
                    <meta
                        name="description"
                        content={
                            formatMessage({
                                defaultMessage: "Giao dịch về ví",
                            }) + " - UpS"
                        }
                    />
                </Helmet>
                <div className="d-flex w-100" style={{ zIndex: 1 }}>
                    <div style={{ flex: 1 }}>
                        <Tab size="large" tabs={tabs} />
                    </div>
                </div>
                {/* {!params?.is_old_order && (
                    <Overview
                        loading={false}
                        dataSummaryIn={
                            dataAggregateTransactionIn?.cfGetTransactionAmount
                        }
                        dataSummaryOut={
                            dataAggregateTransactionOut?.cfGetTransactionAmount
                        }
                        channel={{}}
                    />
                )} */}
                <MoneyToWalletFilter
                    pushToUrl={{ history, params, location }}
                    data={data}
                    variables={variables}
                    refetchTableData={refetch}
                    setSelectedTransactions={setSelectedTransactions}
                    selectedTransactions={selectedTransactions}
                />
            </div>
            <MoneyToWalletTable
                pushToUrl={{ history, params, location }}
                data={data}
                dataCountTransactionAll={dataCountTransactionAll}
                dataCountTransactionIn={dataCountTransactionIn}
                dataCountTransactionOut={dataCountTransactionOut}
                dataTransactionAmountFromList={dataTransactionAmountFromList}
                loading={loading}
                selectedTransactions={selectedTransactions}
                setSelectedTransactions={setSelectedTransactions}
                dataCountTransactionOther={dataCountTransactionOther}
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

export default memo(MoneyToWallet);
