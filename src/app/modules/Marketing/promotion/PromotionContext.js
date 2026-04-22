import { useLazyQuery, useQuery } from '@apollo/client';
import React, { createContext, useContext, useMemo, useState } from 'react';
import usePromotionSchema from './usePromotionSchema';
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic';

const PromotionContext = createContext();

function usePromotionContext() {
    return useContext(PromotionContext);
}

/** type = create (tạo mới) | isSale (tạo đơn sau bán) */
const PromotionProvider = ({ children, type = 'create' }) => {
    const { get_base_info_schema, get_action_schema, get_condition_schema } = usePromotionSchema()
    const baseInfoSchema = useMemo(() => {
        return get_base_info_schema()
    }, []);

    const conditionSchema = useMemo(() => {
        return get_condition_schema()
    }, [])

    const actionSchema = useMemo(() => {
        return get_action_schema()
    }, [])

    const { data: dataStore } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order'
        },
        fetchPolicy: "cache-and-network",
    });

    const value = useMemo(() => {
        return {
            promotionSchema: {
                ...baseInfoSchema,
                ...actionSchema,
                ...conditionSchema
            },
            dataStore
        }
    }, [baseInfoSchema, actionSchema, dataStore])


    return <PromotionContext.Provider value={value}>
        {children}
    </PromotionContext.Provider>
}

export { usePromotionContext, PromotionProvider }