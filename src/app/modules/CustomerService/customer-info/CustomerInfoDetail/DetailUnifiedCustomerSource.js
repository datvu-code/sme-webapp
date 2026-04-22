import { useQuery } from '@apollo/client';
import React, { Fragment, memo, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import 'react-loading-skeleton/dist/skeleton.css';
import { useParams } from "react-router-dom";
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import query_crmGetCustomersByUnified from '../../../../../graphql/query_crmGetCustomersByUnified';
import TableCustomer from './TableCustomer';

const DetailUnifiedCustomerSource = ({ optionsStore, optionsChannelCode, setOpenMergeCustomer, optionsTags }) => {
    const params = useParams();
    const { formatMessage } = useIntl();
    const [limit, setLimit] = useState(25);
    const [page, setPage] = useState(1);
    const { data: dataCustomers, loading: loadingCustomers } = useQuery(query_crmGetCustomersByUnified, {
        fetchPolicy: "cache-and-network",
        variables: {
            page: Number(page),
            per_page: Number(limit),
            unified_id: Number(params?.id),
        }
    })

    const [customers, total] = useMemo(() => {
        return [dataCustomers?.crmGetCustomersByUnified?.data || [], dataCustomers?.crmGetCustomersByUnified?.total || 0];
    }, [dataCustomers]);

    return (
        <Fragment>
            <AuthorizationWrapper keys={['customer_service_merge']}>
                <button
                    className="btn btn-primary d-flex align-items-center justify-content-center mb-4"
                    style={{ minWidth: 120 }}
                    onClick={() => {
                        setOpenMergeCustomer()
                    }}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="mr-2 bi bi-plus-square" viewBox="0 0 16 16">
                        <path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h12zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2z" />
                        <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z" />
                    </svg>
                    <span>{formatMessage({ defaultMessage: "Thêm mới" })}</span>
                </button>
            </AuthorizationWrapper>
            <TableCustomer
                customers={customers}
                total={total}
                loadingCustomers={loadingCustomers}
                page={page}
                limit={limit}
                setPage={setPage}
                setLimit={setLimit}
                optionsStore={optionsStore}
                optionsChannelCode={optionsChannelCode}
                optionsTags={optionsTags}
                refetchQuery={['crmGetCustomersByUnified', 'crmFindCustomerUnified']}
            />
        </Fragment>
    )
};

export default memo(DetailUnifiedCustomerSource);
