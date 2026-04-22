import { useQuery } from "@apollo/client";
import query_adsGetListRuleAdjustment from "../../../../../graphql/query_adsGetListRuleAdjustment";
import { useMemo } from "react";
import query_getAdsAdvertisers from "../../../../../graphql/query_getAdsAdvertisers";

const DEFAULT_PAGE = 1;
const DEFAULT_PER_PAGE = 25;

const useListRule = (params = {}) => {
    const {
        page: inputPage = DEFAULT_PAGE,
        per_page: inputPerPage = DEFAULT_PER_PAGE,
        search: inputSearch = null,
        advertiserSearch = null,
    } = params || {};

    const {
        data,
        loading: loadingGetListRule,
        refetch: refetchListRule,
    } = useQuery(query_adsGetListRuleAdjustment, {
        variables: {
            page: inputPage,
            per_page: inputPerPage,
            ...inputSearch && { search: inputSearch },
        },
        fetchPolicy: "network-only",
    });

    const dataListRule = useMemo(
        () => data?.adsGetListRuleAdjustment?.data || [],
        [data]
    );

    const total = useMemo(
        () => data?.adsGetListRuleAdjustment?.total || 0,
        [data]
    );

    const page = useMemo(
        () => data?.adsGetListRuleAdjustment?.page || inputPage,
        [data, inputPage]
    );

    const limit = useMemo(
        () => data?.adsGetListRuleAdjustment?.per_page || inputPerPage,
        [data, inputPerPage]
    );

    const { data: dataAdvertisers } = useQuery(query_getAdsAdvertisers, {
        variables: {
            ...(advertiserSearch && { search: advertiserSearch }),
        },
    });
    const listAdvertisers = useMemo(
        () => dataAdvertisers?.getAdsAdvertisers || [],
        [dataAdvertisers]
    );

    return {
        dataListRule,
        loadingGetListRule,
        refetchListRule,
        total,
        page,
        limit,
        listAdvertisers,
    };
};

export default useListRule;