import React, { useMemo } from "react";
import { useQuery } from "@apollo/client";
import { useIntl } from "react-intl";
import { useLocation } from "react-router-dom";
import queryString from "querystring";
import dayjs from "dayjs";

import ManageTransactionFilter from "./ManageTransactionFilter";
import ManageTransactionTable from "./ManageTransactionTable";

import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import query_pGetListLinkedBank from "../../../../../graphql/query_pGetListLinkedBank";
import query_pListTransaction from "../../../../../graphql/query_pListTransaction";
import LoadingDialog from "../../../Products/product-edit/LoadingDialog";

export default function TransactionGateway({ providerCode }) {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1));

    const time_from = useMemo(() => {
        if(!params?.lt) return dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')
        return dayjs.unix(params.lt).format('YYYY-MM-DD HH:mm:ss');
    }, [params?.lt])

    const time_to = useMemo(() => {
        if(!params?.gt) return dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss')
        return dayjs.unix(params.gt).format('YYYY-MM-DD HH:mm:ss');
    }, [params?.gt])

    const time_type = useMemo(() => {
        return params?.time_type || "created_at"
    }, [params?.time_type])

    const store_ids = useMemo(() => {
        if (!params?.store) return []
        return params?.store?.split(",").map(item => +item)
    }, [params?.store])

    const bank_account_ids = useMemo(() => {
        if (!params?.bank_account_id) return []
        return params?.bank_account_id?.split(",").map(item => +item)
    }, [params?.bank_account_id])

    const status = useMemo(() => {
        if (!params?.status) return []
        return params?.status?.split(",").map(item => +item)
    }, [params?.status])

    const is_payment_missmatch = useMemo(() => {
        return params?.is_payment_missmatch ? Number(params?.is_payment_missmatch) : null
    }, [params?.is_payment_missmatch])

    const key_search = useMemo(() => {
        return params.q?.trim() || null;
    }, [params?.q])
    const key_type = useMemo(() => {
        return params?.key_type || "transaction_ref_id"
    }, [params?.key_type])

    const page = useMemo(() => {
        return params?.page ? Number(params?.page) : 1
    }, [params?.page])

    const per_page = useMemo(() => {
        return params?.limit ? Number(params.limit) : 25;
    }, [params?.limit])

    // Query danh sách cửa hàng
    const { data: dataStore, loading: loadingDataStore } = useQuery(query_sc_stores_basic, {
        variables: { context: "order", status: 1 }, // active
        fetchPolicy: "cache-and-network",
    });

    // Query danh sách ngân hàng liên kết
    const { data: dataListLinkedBank, loading: loadingDataListLinkedBank } = useQuery(query_pGetListLinkedBank, {
        variables: { provider_code: providerCode },
        fetchPolicy: "cache-and-network",
    });
    const variables = useMemo(() => {
        return {
            provider_code: providerCode,
            time_type,
            time_from,
            time_to,
            store_ids,
            bank_account_ids,
            is_payment_missmatch,
            key_type,
            key_search,
            status
        }
    }, [providerCode, time_type, time_from, time_to, store_ids, bank_account_ids, is_payment_missmatch, key_type, key_search, key_search, status])
    // Query danh sách giao dịch
    const { data: dataListTransaction, loading: loadingDataListTransaction } = useQuery(query_pListTransaction, {
        variables: {
            ...variables,
            page, per_page
        },
        fetchPolicy: "cache-and-network",
    });

    return (
        <>
            <LoadingDialog show={loadingDataListTransaction || loadingDataListLinkedBank || loadingDataStore} />
            <ManageTransactionFilter
                dataStore={dataStore}
                dataListLinkedBank={dataListLinkedBank}
            />
            <ManageTransactionTable dataListTransaction={dataListTransaction} variables={variables}/>
        </>
    );
}
