import React, { Fragment, memo, useEffect, useRef } from 'react';
import { useLazyQuery, useQuery } from "@apollo/client";
import query_scPackageAggregate from '../../../../../graphql/query_scPackageAggregate';
const OrderCount = ({ whereCondition, isActive, skipCount }) => {
    const currentPendingUpdated = useRef(0)
    const [getData, { data: dataPackAggregate, loading, refetch }] = useLazyQuery(query_scPackageAggregate, {
        variables: {
            search: whereCondition
        },
        fetchPolicy: "cache-and-network"
    });

    useEffect(() => {
        if (!skipCount) {
            if (currentPendingUpdated.current == 0) {
                // lần đầu thì gọi api get data
                getData()
                currentPendingUpdated.current += 1
            }
        }
    }, [skipCount, currentPendingUpdated])

    useEffect(() => {
        // if (isActive &&  currentPendingUpdated.current > 0)
        if (!!isActive && currentPendingUpdated.current > 0) { // khi active tab nào thì mới gọi api tab đó
            refetch()
        }
    }, [isActive, currentPendingUpdated])

    return (
        <Fragment>
            {(skipCount && currentPendingUpdated.current == 0) || loading ? <CircleProgress /> : <>({dataPackAggregate?.scPackageAggregate?.count || '0'})</>}
        </Fragment>
    )
};

const CircleProgress = () => {
    return (
        <div className="circle-progress ml-1 h-15px">
            <div className="rotate-ifinite w-15px h-15px" />
        </div>
    );
};
export default memo(OrderCount, (prev, next) => {
    let _prev = { whereCondition: prev.whereCondition, skipCount: prev.skipCount, isActive: prev.isActive }
    let _next = { whereCondition: next.whereCondition, skipCount: next.skipCount, isActive: next.isActive }
    let compare = JSON.stringify(_prev).localeCompare(JSON.stringify(_next)) == 0
    return compare
});