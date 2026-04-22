import React, { memo, useCallback, useMemo, useState } from "react";
import TableReconciliation from "./Table";
import query_getListSettlementOrder from "../../../../../../graphql/query_getListSettlementOrder";
import { useQuery } from "@apollo/client";
import Pagination from "../../../../../../components/Pagination";
import Filter from "./Filter";
import dayjs from "dayjs";
import query_verify_last_sync_status from "../../../../../../graphql/query_verify_last_sync_status";

const Details = ({ channel, coReloadOrder, countTab, setDialogFinaliztion, setDialogProcess, setIds, ids, stores, pushToUrl }) => {
    const { params } = pushToUrl;
    const [valueRangeTime, setValueRangeTime] = useState(null);

    useMemo(() => {
        if (!!params?.is_old_order) {
            setValueRangeTime([
                new Date(
                    dayjs()
                        .subtract(156, "day")
                        .startOf("day")
                ),
                new Date(
                    dayjs()
                        .subtract(150, "day")
                        .startOf("day")
                ),
            ]);
        } else {
            setValueRangeTime([
                new Date(
                    dayjs()
                        .subtract(6, "day")
                        .startOf("day")
                ),
                new Date(dayjs().startOf("day")),
            ]);
        }
    }, [params?.tab, params?.is_old_order]);

    const settlement_timeout = useMemo(() => {
        return +params?.settlement_timeout || "";
    }, [params?.settlement_timeout]);

    const tab_type = useMemo(() => {
        return params?.tab || "PENDING";
    }, [params?.tab]);

    const search_type_time = useMemo(() => {
        return +params?.search_type_time || (tab_type == "PROCESSED" ? 1 : 2);
    }, [params?.search_type_time, tab_type]);

    const keyword_type = useMemo(() => {
        return params?.search_type || "order_ref_id";
    }, [params?.search_type]);

    const settlement_abnormal = useMemo(() => {
        if (params?.settlement_abnormal == 3) return "";
        return +params?.settlement_abnormal || "";
    }, [params?.settlement_abnormal]);

    const settlement_payout_time_changed = useMemo(() => {
        if (params?.settlement_abnormal == 3) return 1;
        return null;
    }, [params?.settlement_abnormal]);

    const settlement_abnormal_status = useMemo(() => {
        if (!params?.settlement_abnormal_status) {
            return (tab_type == "PROCESSED" && settlement_abnormal) == 2 ? 1 : "";
        }
        return +params?.settlement_abnormal_status;
    }, [params?.settlement_abnormal_status, tab_type, settlement_abnormal]);

    const is_old_order = useMemo(() => {
        if (!params.is_old_order) return {};

        return { is_old_order: Number(params?.is_old_order) };
    }, [params.is_old_order]);

    const store_type = useMemo(() => {
        if (!params?.store) return null;
        return +params?.store || "";
    }, [params?.store]);

    const q = useMemo(() => {
        return params?.q || "";
    }, [params?.q]);

    const page = useMemo(() => {
        return +params?.page || 1;
    }, [params?.page]);

    const perPage = useMemo(() => {
        return +params?.limit || 25;
    }, [params?.limit]);

    const platform = useMemo(() => {
        return params?.platform || "ecommerce";
    }, [params?.platform]);

    const range_time = useMemo(() => {
        try {
            if (!params?.gt || !params?.lt) {
                if (valueRangeTime?.length > 0) {
                    return [
                        dayjs()
                            .subtract(!!params?.is_old_order ? 96 : 6, "day")
                            .startOf("day")
                            .unix(),
                        dayjs()
                            .subtract(!!params?.is_old_order ? 90 : 0, "day")
                            .endOf("day")
                            .unix(),
                    ];
                } else {
                    return {};
                }
            }
            return [+params?.gt, +params?.lt];
        } catch (error) {
            return {};
        }
    }, [params?.gt, params?.lt, valueRangeTime, params?.is_old_order, params?.tab]);

    const store_id = useMemo(() => {
        if (!params?.store) {
            return stores?.map((item) => +item?.id);
        }
        return params?.store?.split(",")?.map((item) => +item);
    }, [params?.store, stores]);
    const object_type = useMemo(() => {
        if (params?.settlement_abnormal == 4) {
            return 1;
        }
        return null;
    }, [params?.settlement_abnormal]);

    const whereCondition = useMemo(() => {
        return {
            connector_channel_code: channel != "all" ? [channel] : null,
            page,
            per_page: perPage,
            payment_system: platform !== "manual" ? "platform" : "upbase",
            keyword: q,
            keyword_type,
            range_time,
            settlement_abnormal,
            settlement_payout_time_changed,
            object_type,
            settlement_abnormal_status,
            settlement_timeout,
            status: tab_type == "PENDING" ? "PENDING" : "PROCESSED",
            list_store_id: !!store_type ? [store_type] : null,
            type_time: search_type_time,
            ...is_old_order,
        };
    }, [
        range_time,
        store_type,
        platform,
        channel,
        page,
        perPage,
        q,
        tab_type,
        settlement_abnormal,
        object_type,
        settlement_abnormal_status,
        settlement_timeout,
        search_type_time,
        is_old_order,
        keyword_type,
        settlement_payout_time_changed,
    ]);

    const filterPropertyNull = useMemo(
        () =>
            Object.entries(whereCondition).filter((elm) => {
                if (elm.at(1)) {
                    return elm;
                }
            }),
        [whereCondition]
    );

    const { data, loading, refetch, error } = useQuery(query_getListSettlementOrder, {
        variables: Object.fromEntries(filterPropertyNull),
        fetchPolicy: "cache-and-network",
        skip: !channel,
    });

    const { data: dataLastSync, loading: loadingDataLastSync } = useQuery(query_verify_last_sync_status, {
        variables: {
            source: ["platform"],
            verify_object: "settlement_sync",
            store_id: store_id,
        },
        fetchPolicy: "cache-and-network",
    });

    const positionValue = useMemo(() => {
        if (tab_type == "PROCESSED" && !settlement_abnormal_status) {
            return 43;
        }
        if (tab_type == "PROCESSED" && !!settlement_abnormal_status) {
            return 92;
        }
        return 0;
    }, [tab_type, settlement_abnormal_status]);

    const totalRecord = data?.getListSettlementOrder?.total_for_paging || 0;
    const totalPage = Math.ceil(totalRecord / perPage) || 0;
    console.log(loading);
    return (
        <div className="tw-flex tw-flex-col">
                <Filter
                    platform={platform}
                    coReloadOrder={coReloadOrder}
                    setDialogFinaliztion={setDialogFinaliztion}
                    // countOrder={countOrder}
                    settlement_abnormal={settlement_abnormal}
                    settlement_timeout={settlement_timeout}
                    refetch={refetch}
                    countTab={countTab}
                    channel={channel}
                    search_type_time={search_type_time}
                    search_type={keyword_type}
                    valueRangeTime={valueRangeTime}
                    setValueRangeTime={setValueRangeTime}
                    tab_type={tab_type}
                    pushToUrl={pushToUrl}
                    ids={ids}
                    setDialogProcess={setDialogProcess}
                    setIds={setIds}
                    settlement_abnormal_status={settlement_abnormal_status}
                    whereCondition={whereCondition}
                    dataLastSync={dataLastSync}
                />

                <TableReconciliation
                    refetch={refetch}
                    platform={platform}
                    stores={stores}
                    loading={loading}
                    error={error}
                    settlement_abnormal_status={settlement_abnormal_status}
                    tab_type={tab_type}
                    setIds={setIds}
                    ids={ids}
                    dataTable={data?.getListSettlementOrder?.list_order || []}
                    summaryData={data?.getListSettlementOrder?.total_settlement_values || {}}
                    positionValue={positionValue}
                    pagination={{
                        page,
                        totalPage,
                        limit: perPage,
                        totalRecord,
                        count: data?.getListSettlementOrder?.list_order?.length || 0,
                        loading,
                        basePath: "/finance/payment-reconciliation",
                    }}
                />

                {/* {!error && (
                    <Pagination
                        page={page}
                        totalPage={totalPage}
                        loading={loading}
                        limit={perPage}
                        totalRecord={totalRecord}
                        count={data?.getListSettlementOrder?.list_order?.length || 0}
                        basePath={"/finance/payment-reconciliation"}
                        emptyTitle=""
                    />
                )} */}
            </div>
    );
};

export default memo(Details);
