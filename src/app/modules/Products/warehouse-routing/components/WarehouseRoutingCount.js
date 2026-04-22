import React, { Fragment, memo, useEffect } from 'react';
import { useQuery } from "@apollo/client";
import query_warehouse_transfers_aggregate from '../../../../../graphql/query_warehouse_transfers_aggregate';

const WarehouseRoutingCount = ({ whereCondition }) => {
    const { data: dataWarehouseRoutingAggregate, loading: loadingWarehouseRoutingAggregate, refetch } = useQuery(query_warehouse_transfers_aggregate, {
        variables: {
            where: whereCondition
        },
        fetchPolicy: 'cache-and-network'
    });


    // useEffect(() => {
    //     refetch()
    // }, [whereCondition]);
    return (
        <Fragment>
            {
                loadingWarehouseRoutingAggregate
                    ? '--'
                    : <span>{dataWarehouseRoutingAggregate?.warehouse_transfers_aggregate?.aggregate?.count || '0'}</span>
            }
        </Fragment>
    )
};

export default memo(WarehouseRoutingCount);