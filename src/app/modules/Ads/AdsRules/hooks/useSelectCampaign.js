import { useQuery } from '@apollo/client';
import query_adsGetListCampaign from '../../../../../graphql/query_adsGetListCampaign';
import { useMemo } from 'react';

const DEFAULT_PAGE_SIZE = 5
const DEFAULT_PAGE = 1

const useSelectCampaign = (page, search = '', status = '', campaignType = '', searchType = '', advertiser = '') => {
    const searchVariables = useMemo(() => {
        const searchObj = {};
        if (searchType && search != '') {
            searchObj.search_type = searchType;
        }
        if (search) {
            searchObj.q = search;
        }
        if (status) {
            searchObj.status = status;
        }
        if (campaignType) {
            searchObj.objective_type = campaignType;
        }
        // Chỉ truyền advertiser_ids khi có advertiser, và dưới dạng mảng Int
        if (!!advertiser && advertiser != '') {
            const advertiserIdNumber = Number(advertiser);
            if (!Number.isNaN(advertiserIdNumber)) {
                searchObj.advertiser_ids = [advertiserIdNumber];
            }
        }
        return Object.keys(searchObj).length > 0 ? searchObj : undefined;
    }, [search, status, campaignType, searchType, advertiser]);

    const shouldSkip = !advertiser || advertiser == '';

    const { data: campaignsData, loading: loadingCampaigns } = useQuery(query_adsGetListCampaign, {
        variables: {
            page: page || DEFAULT_PAGE,
            per_page: DEFAULT_PAGE_SIZE,
            search: searchVariables,
        },
        fetchPolicy: 'cache-and-network',
        skip: shouldSkip,
    });

    const campaigns = useMemo(() => campaignsData?.adsGetListCampaign?.data || [], [campaignsData]);

    const total = useMemo(() => campaignsData?.adsGetListCampaign?.total || 0, [campaignsData]);

    return {
        campaigns,
        total,
        loadingCampaigns,
    };
}

export { useSelectCampaign }