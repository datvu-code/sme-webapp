import { useMemo } from 'react';
import omit from 'lodash/omit';
import { useQuery } from '@apollo/client';
import query_adsReportCampaignChart from '../../../../graphql/query_adsReportCampaignChart';
import query_adsGetCampaign from '../../../../graphql/query_adsGetCampaign';
import { useAdsFilter, useAdsOverview } from '../hooks';
import { MEASURE_OPTION, TYPE_TIKTOK_GMV_MAX } from '../constants';
import { CAMPAIGN_TYPE } from '../PageList/constant/constant';
import query_scGetSmeProductByListId4 from '../../../../graphql/query_scGetSmeProductByListId4';

const useDetailCampaign = (id, objectiveType) => {
    const { payload } = useAdsFilter();

    // Get campaign details
    const { data: campaignData, loading: loadingCampaign } = useQuery(
        query_adsGetCampaign,
        {
            variables: {
                campaign_id: Number(id),
            },
            skip: !id,
        }
    );

    const campaignInfo = campaignData?.adsGetCampaign?.data || {};
    const {
        name,
        roas_value,
        budget,
        t_schedule_start_time,
        t_schedule_end_time,
        secondary_status,
        ref_id,
        t_schedule_type
    } = campaignInfo;

    // Prepare filter payload for charts and overview
    const filterPayload = useMemo(() => {
        const hasStore = Array.isArray(payload.ref_store_id) && payload.ref_store_id.length > 0;

        const search = {
            campaign_type: TYPE_TIKTOK_GMV_MAX,
            connector_channel_code: payload.connector_channel_code,
            end_date: payload.end_date,
            start_date: payload.start_date,
            start_hour: payload.start_hour,
            end_hour: payload.end_hour,
            ...(hasStore && { ref_store_id: payload.ref_store_id }),
            ...(payload.list_campaign_id?.length && { list_campaign_id: payload.list_campaign_id }),
            ...(objectiveType && { objective_type: objectiveType }),
        };

        return search;
    }, [objectiveType, payload]);

    // Get overview data
    const { mergedMeasures, data: overviewData } = useAdsOverview({ filterPayload });

    // Define measure options including live_views
    const MEASURE_OPTION_DETAIL = useMemo(() => [
        ...MEASURE_OPTION,
        {
            code: 'live_views',
            label: 'Số lượt xem phiên LIVE',
            axis: 'left',
            tooltip: 'Số lượt xem phiên LIVE',
        },
    ], []);

    // Merge live_views from API into measures
    const mergedMeasuresWithLiveViews = useMemo(() => {
        if (!mergedMeasures) return mergedMeasures;

        const apiData = overviewData?.adsReportCampaignOverview?.data;
        const liveViewsData = apiData?.live_views;

        // Check if live_views exists in API data and not already in mergedMeasures
        const hasLiveViews = liveViewsData && !mergedMeasures.find(m => m.code === 'live_views');

        if (hasLiveViews) {
            const liveViewsMeasure = MEASURE_OPTION_DETAIL.find(m => m.code === 'live_views');
            if (liveViewsMeasure && liveViewsData) {
                return [
                    ...mergedMeasures,
                    {
                        ...liveViewsMeasure,
                        ...omit(liveViewsData, ["__typename"]),
                    }
                ];
            }
        }

        return mergedMeasures;
    }, [mergedMeasures, overviewData, MEASURE_OPTION_DETAIL]);

    // Determine which measures to show based on objective type
    const selectedMeasures = useMemo(() => {
        const allCodesInDetail = MEASURE_OPTION_DETAIL.map(m => m.code);

        const measuresProductsCodes = MEASURE_OPTION.map(m => m.code).filter(code =>
            ['cost', 'orders', 'cost_per_order', 'gross_revenue', 'roi', 'acos', 'cir'].includes(code)
        );
        const measureLiveCodes = allCodesInDetail.filter(code =>
            ['cost', 'orders', 'live_views', 'gross_revenue', 'roi', 'acos', 'cir'].includes(code)
        );

        if (objectiveType === CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT) {
            return measuresProductsCodes;
        } else if (objectiveType === CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_LIVE) {
            return measureLiveCodes;
        }
        return measuresProductsCodes;
    }, [objectiveType, MEASURE_OPTION_DETAIL]);

    // Filter measures based on selected measures
    const filteredMeasures = useMemo(() => {
        if (!mergedMeasuresWithLiveViews || !selectedMeasures) return mergedMeasuresWithLiveViews;
        return mergedMeasuresWithLiveViews.filter(measure => selectedMeasures.includes(measure.code));
    }, [mergedMeasuresWithLiveViews, selectedMeasures]);

    // Get chart data
    const { data: dataChart } = useQuery(query_adsReportCampaignChart, {
        variables: {
            search: filterPayload,
        },
        fetchPolicy: 'no-cache',
        skip: !filterPayload?.list_campaign_id,
    });

    const chartData = dataChart?.adsReportCampaignChart?.data || [];

    const { data: dataSmeProducts } = useQuery(query_scGetSmeProductByListId4, {
        variables: {
            list_ref_product_id: campaignInfo?.t_item_group_ids,
        },
        skip: !campaignInfo?.t_item_group_ids,
    });

    const smeProducts = dataSmeProducts?.scGetSmeProductByListId || [];

    return {
        // Campaign info
        campaignInfo,
        name,
        roas_value,
        budget,
        t_schedule_start_time,
        t_schedule_end_time,
        secondary_status,
        ref_id,
        t_schedule_type,

        // Loading state
        loadingCampaign,

        // Data for charts and tables
        filterPayload,
        filteredMeasures,
        chartData,

        // For UI calculations
        selectedMeasures,

        // Data for products
        smeProducts,
    };
};

export default useDetailCampaign;