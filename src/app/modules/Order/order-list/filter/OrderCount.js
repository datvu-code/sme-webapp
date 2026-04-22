import React, { Fragment, memo } from 'react';
import { useQuery } from "@apollo/client";
import query_scPackageAggregate from '../../../../../graphql/query_scPackageAggregate';

const OrderCount = ({ whereCondition }) => {
    const { data: dataOrderAggregate } = useQuery(query_scPackageAggregate, {
        variables: {
            search: whereCondition
        },
        fetchPolicy: 'cache-and-network'
    });

    return (
        <Fragment>
            {dataOrderAggregate?.scPackageAggregate?.count || '0'}
        </Fragment>
    )
};

export default memo(OrderCount);