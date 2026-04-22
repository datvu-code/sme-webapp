import React, { Fragment, memo, useEffect, useMemo } from 'react';
import { useQuery } from "@apollo/client";
import query_warehouseInventoryTransactionCount from '../../../../graphql/query_warehouseInventoryTransactionCount';

const WarehouseBillHistoryCount = ({ whereCondition }) => {
    const { data: dataWarehouseBillAggregate, loading: loadingWarehouseBillAggregate, refetch } = useQuery(query_warehouseInventoryTransactionCount, {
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
                    : <span>{dataWarehouseBillAggregate?.warehouseInventoryTransactionCount?.data || '0'}</span>
            }
        </Fragment>
    )
};

export default memo(WarehouseBillHistoryCount);