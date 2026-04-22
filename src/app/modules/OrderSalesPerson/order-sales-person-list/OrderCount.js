import React, { Fragment, memo } from 'react';
import { useQuery } from "@apollo/client";
import query_scPackageAggregate from '../../../../graphql/query_scPackageAggregate';

const OrderCount = ({ whereCondition }) => {
    const { data: dataAggregate } = useQuery(query_scPackageAggregate, {
        variables: {
            search: whereCondition
        },
        fetchPolicy: 'cache-and-network'
    });

    // useEffect(() => {
    //     refetch()
    // }, [whereCondition]);
    return (
        <Fragment>
            {dataAggregate?.scPackageAggregate?.count || '0'}
        </Fragment>
    )
};

export default memo(OrderCount, (prev, next) => {
    return JSON.stringify(prev) == JSON.stringify(next)
});