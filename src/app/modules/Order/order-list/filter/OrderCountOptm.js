import React, { Fragment, memo, useEffect, useRef, useState } from 'react';
import { useLazyQuery, useQuery } from "@apollo/client";
import query_scPackageAggregate from '../../../../../graphql/query_scPackageAggregate';

const OrderCountOptm = ({ whereCondition, pending, title, icon = false, isActive }) => {
    const currentPendingUpdated = useRef(0)
    const [getData, { data: dataOrderAggregate, refetch, loading }] = useLazyQuery(query_scPackageAggregate, {
        variables: {
            search: whereCondition
        },
        fetchPolicy: 'cache-and-network',
    });

    useEffect(() => {
        if (!pending) {
            if (currentPendingUpdated.current == 0) {
                // lần đầu thì gọi api get data
                getData()
                currentPendingUpdated.current += 1
            }
        }
    }, [pending, currentPendingUpdated])

    useEffect(() => {
        // if (isActive &&  currentPendingUpdated.current > 0)
        if (!!isActive && currentPendingUpdated.current > 0) { // khi active tab nào thì mới gọi api tab đó
            refetch()
        }
    }, [isActive, currentPendingUpdated])

    return (
        <Fragment>            
            {!!icon && <IconWarning />} {!!title ? <span className="tw-mr-1">{title}</span> : null} {(pending && currentPendingUpdated.current == 0) || loading ? <CircleProgress /> : <>({dataOrderAggregate?.scPackageAggregate?.count || '0'})</>}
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

const IconWarning = () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="text-danger bi bi-exclamation-triangle-fill mr-2" viewBox="0 0 16 16">
    <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
</svg>
export default memo(OrderCountOptm, (prev, next) => {
    let _prev = { whereCondition: prev.whereCondition, pending: prev.pending, isActive: prev.isActive }
    let _next = { whereCondition: next.whereCondition, pending: next.pending, isActive: next.isActive }
    let compare = JSON.stringify(_prev).localeCompare(JSON.stringify(_next)) == 0
    // if (next.k && !compare) console.log("~~~~~~~~", _prev, _next, compare);
    return compare
});