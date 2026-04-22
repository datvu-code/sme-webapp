import React, { Fragment, memo, useEffect, useMemo } from 'react';
import { useQuery } from "@apollo/client";
import query_cfCountListSettlementsOrder from '../../../../../../../graphql/query_cfCountListSettlementsOrder';

const OrderCount = (props) => {
    const settlement_abnormal = useMemo(() => {
        if (props?.settlement_abnormal == 3) return ''
        return +props?.settlement_abnormal || ''
    }, [props?.settlement_abnormal])

    const settlement_abnormal_status = useMemo(() => {
        if (!props?.settlement_abnormal_status) {
          return (props?.tab_type == 'PROCESSED' && props?.settlement_abnormal == 2) ? null : null
        }
        return +props?.settlement_abnormal_status
    }, [props?.settlement_abnormal_status, props?.tab_type, props?.settlement_abnormal])

    const settlement_payout_time_changed = useMemo(() => {
        if (props?.settlement_abnormal == 3) return 1
        return null
    }, [props?.settlement_abnormal])
    const object_type = useMemo(() => {
        if(props?.settlement_abnormal == 4) {
          return 1
        }
        return null
    }, [settlement_abnormal])
    const { data: dataOrderAggregate, loading: loadingOrderAggregate, refetch } = useQuery(query_cfCountListSettlementsOrder, {
        variables: {
            ...props?.whereCondition,
            settlement_abnormal,
            settlement_abnormal_status,
            settlement_payout_time_changed,
            object_type
        },
        fetchPolicy: 'cache-and-network'
    });

    useEffect(() => {
        refetch()
    }, [props?.whereCondition]);
    const total = dataOrderAggregate?.cfCountListSettlementsOrder?.total
    return (
        <Fragment>
            {/* {refetch()} */}
            {`(${total || 0})`}
        </Fragment>
    )
};

export default memo(OrderCount);