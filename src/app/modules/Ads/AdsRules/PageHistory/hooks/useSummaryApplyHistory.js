import { useQuery } from "@apollo/client";
import { useMemo } from "react";
import query_adsSummaryApplyHistory from "@/graphql/query_adsSummaryApplyHistory";

const useSummaryApplyHistory = ({ payload }) => {
  const search = useMemo(() => {
    if (!payload) return {};

    return {
      start_time: payload?.start_time,
      end_time: payload?.end_time,
      auto_config_rule_id: payload?.auto_config_rule_id,
      connector_channel_codes: payload?.connector_channel_code,
      ads_advertiser_ids: payload?.ads_advertiser_ids,
      apply_status: payload?.apply_status,
      q: payload?.q,
    };
  }, [payload]);

  const { data, loading, error } = useQuery(query_adsSummaryApplyHistory, {
    variables: { search },
    fetchPolicy: "network-only",
    notifyOnNetworkStatusChange: true,
    skip: !search,
  });

  const result = data?.adsSummaryApplyHistory?.data ?? {};

  return {
    totalExecutions: result?.total_executions ?? 0,
    totalFail: result?.total_fail ?? 0,
    totalSkip: result?.total_skip ?? 0,
    totalSuccess: result?.total_success ?? 0,
    totalDisableRule: result?.total_disable_rule ?? 0,
    loading,
    error,
  };
};

export { useSummaryApplyHistory };
