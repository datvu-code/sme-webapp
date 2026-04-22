import { useQuery } from "@apollo/client";
import { useMemo } from "react";
import query_adsSummaryHistorySyncCampaignByDate from "../../../../graphql/query_adsSummaryHistorySyncCampaignByDate";

const useSummaryHistorySyncCampaignByDate = (rangeTime) => {
  const { data, loading, error } = useQuery(
    query_adsSummaryHistorySyncCampaignByDate,
    {
      variables: {
        time_range: rangeTime,
      },
      fetchPolicy: "network-only",
    },
  );

  const summaryData = useMemo(() => {
    const result = data?.adsSummaryHistorySyncCampaignByDate;
    return {
      totalCampaign: result?.total_campaign || 0,
      totalAuto: result?.total_auto || 0,
      totalManual: result?.total_manual || 0,
      totalSyncSlower: result?.total_sync_slower || 0,
    };
  }, [data]);

  return {
    ...summaryData,
    loading,
    error,
  };
};

export { useSummaryHistorySyncCampaignByDate };
