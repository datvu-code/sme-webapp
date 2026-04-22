import React, { Fragment, memo, useEffect } from 'react';
import { useQuery } from "@apollo/client";
import query_sme_purchase_orders_aggregate from '../../../../../graphql/query_sme_purchase_orders_aggregate';

const POBillCount = ({ whereCondition }) => {
    const { data: dataWarehouseBillAggregate, loading: loadingWarehouseBillAggregate, refetch } = useQuery(query_sme_purchase_orders_aggregate, {
        variables: {
            where: whereCondition
        },
        fetchPolicy: 'cache-and-network'
    });

    return (
        <Fragment>
            {
                loadingWarehouseBillAggregate
                    ? '--'
                    : <span>{dataWarehouseBillAggregate?.sme_purchase_orders_aggregate?.aggregate?.count || '0'}</span>
            }
        </Fragment>
    )
};

export default memo(POBillCount);