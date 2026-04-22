import React, { useMemo, useEffect } from "react";
import { TYPE_TIKTOK_GMV_MAX } from "../../constants";
import {
  useAdsFilter,
  useAdsOverview,
  useAdsSummarySelection,
} from "../../hooks";
import { AdsOverviewMetrics } from "./AdsOverviewMetrics";
import query_adsReportCampaignChart from "../../../../../graphql/query_adsReportCampaignChart";
import { useQuery } from "@apollo/client";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { AdsDualAxisLineChart } from "./AdsDualAxisLineChart";

const AdsSummarySection = () => {
  const { payload } = useAdsFilter();

  const {
    typeCampaign,
    selectedMeasure1,
    selectedMeasure2,
    handleSelectTypeCampaign,
    handleToggleMeasure,
  } = useAdsSummarySelection();

  const filterPayload = useMemo(() => {
    const hasStore = Array.isArray(payload.ref_store_id) && payload.ref_store_id.length > 0;

    const search = {
      campaign_type: TYPE_TIKTOK_GMV_MAX,
      connector_channel_code: payload.connector_channel_code,
      end_date: payload.end_date,
      start_date: payload.start_date,
      start_hour: payload.start_hour,
      end_hour: payload.end_hour,
      // Always create a new array reference for ref_store_id to ensure Apollo detects changes
      ...(hasStore && { ref_store_id: [...payload.ref_store_id] }),
      ...(payload.advertiser_ids?.length && { advertiser_ids: payload.advertiser_ids }),
      ...(payload.list_campaign_id?.length && { list_campaign_id: payload.list_campaign_id }),
      ...(typeCampaign?.value && { objective_type: typeCampaign?.value }),
    };

    return search;
  }, [typeCampaign, payload]);

  const { mergedMeasures, loading: loadingOverview } = useAdsOverview({ filterPayload });

  // Serialize filterPayload to track changes
  const filterPayloadKey = useMemo(() => {
    return JSON.stringify(filterPayload);
  }, [filterPayload]);

  const { data: dataChart, loading: loadingChart, refetch } = useQuery(query_adsReportCampaignChart, {
    variables: {
      search: filterPayload,
    },
    fetchPolicy: 'cache-and-network',
  });

  // Refetch when filterPayload changes (using filterPayloadKey to avoid infinite loop)
  useEffect(() => {
    refetch({ search: filterPayload });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterPayloadKey]);

  return (
    <Card>
      <CardBody>
        <AdsOverviewMetrics
          typeCampaign={typeCampaign}
          onSelectTypeCampaign={handleSelectTypeCampaign}
          measures={mergedMeasures}
          selectedMeasure1={selectedMeasure1}
          selectedMeasure2={selectedMeasure2}
          onToggleMeasure={handleToggleMeasure}
          loading={loadingOverview}
        />

        <div style={{ marginTop: 16 }}>
          <AdsDualAxisLineChart
            measuresConfig={mergedMeasures}
            selectedMeasure1={selectedMeasure1}
            selectedMeasure2={selectedMeasure2}
            dataChart={dataChart?.adsReportCampaignChart?.data || []}
            loading={loadingChart}
          />
        </div>
      </CardBody>
    </Card>
  );
};

export { AdsSummarySection };
