import { useQuery } from '@apollo/client';
import React, { useMemo, useState } from 'react';
import query_crmGetTag from '../../../../../graphql/query_crmGetTag';
import ActionsUnifiedCustomerInfo from '../components/ActionsUnifiedCustomerInfo';
import FilterUnifiedCustomerInfo from '../components/FilterUnifiedCustomerInfo';
import TableUnifiedCustomerInfo from '../components/TableUnifiedCustomerInfo';

const TabUnified = ({ search, mutate, loading }) => {
    const [ids, setIds] = useState([]);
    const { data: dataCrmGetTag } = useQuery(query_crmGetTag, {
        fetchPolicy: "cache-and-network",
    });

    const optionsTags = useMemo(() => {
        return dataCrmGetTag?.crmGetTag?.map(tag => ({
            value: tag?.id,
            label: tag?.title,
        }));
    }, [dataCrmGetTag]);

    return (
        <>
            <FilterUnifiedCustomerInfo optionsTags={optionsTags} />
            <ActionsUnifiedCustomerInfo
                ids={ids}
                setIds={setIds}
                optionsTags={optionsTags}
                search={search}
                mutate={mutate}
                loading={loading}
            />
            <TableUnifiedCustomerInfo
                ids={ids}
                setIds={setIds}
                optionsTags={optionsTags}
            />
        </>
    )
}

export default TabUnified