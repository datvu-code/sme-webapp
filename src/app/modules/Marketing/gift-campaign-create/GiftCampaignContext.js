import React, { createContext, useContext, useMemo } from "react";
import useSchema from "./useSchema";
import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic';
import query_sme_catalog_product_v3 from '../../../../graphql/query_sme_catalog_product_v3';
import query_scGetSmeProductByListId2 from '../../../../graphql/query_scGetSmeProductByListId2';
import mutate_mktSavePromotion from '../../../../graphql/mutate_mktSavePromotion';

const GiftCampaignContext = createContext();

function useGiftCampaignContext() {
    return useContext(GiftCampaignContext);
}

const GiftCampaignProvider = ({ children }) => {

    const { getGiftSchema } = useSchema();
    const giftSchema = useMemo(() => getGiftSchema(), [getGiftSchema]);

    const { data: dataStore } = useQuery(query_sc_stores_basic, {
        variables: { context: 'order' },
        fetchPolicy: "cache-and-network",
    });

    const [getDataProduct] = useLazyQuery(query_sme_catalog_product_v3, {
        fetchPolicy: 'cache-and-network'
    });

    const [getDataScProduct] = useLazyQuery(query_scGetSmeProductByListId2, {
        fetchPolicy: 'cache-and-network'
    });

    const [createGiftCampaign] = useMutation(mutate_mktSavePromotion);

    const value = useMemo(() => ({
        giftSchema,
        dataStore,
        giftMutations: {
            getDataProduct,
            getDataScProduct,
            createGiftCampaign,
        },
    }), [
        giftSchema,
        dataStore,
        getDataProduct,
        getDataScProduct,
        createGiftCampaign
    ]);

    return (
        <GiftCampaignContext.Provider value={value}>
            {children}
        </GiftCampaignContext.Provider>
    );
};

export { useGiftCampaignContext, GiftCampaignProvider };