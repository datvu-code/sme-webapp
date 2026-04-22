import { useQuery } from "@apollo/client";
import query_adsGetApplyHistory from "@/graphql/query_adsGetApplyHistory";

export const useGetApplyHistory = ({
  auto_config_rule_id,
  apply_time,
} = {}) => {
  const { data, loading, refetch } = useQuery(query_adsGetApplyHistory, {
    variables: {
      auto_config_rule_id: Number(auto_config_rule_id),
      apply_time: String(apply_time),
    },
    fetchPolicy: "network-only",
    notifyOnNetworkStatusChange: true,
    skip: !auto_config_rule_id || !apply_time,
  });

  return {
    applyHistory: data?.adsGetApplyHistory?.data ?? null,
    loading,
    refetch,
  };
};
