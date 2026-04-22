import { useQuery } from "@apollo/client";
import query_adsGetRuleAdjustment from "../../../../../graphql/query_adsGetRuleAdjustment";
import { useMemo } from "react";
import { QueryRuleMapper } from "../mappers/QueryRuleMapper";

export const useGetRule = ({ id }) => {
  const { data, loading, refetch } = useQuery(query_adsGetRuleAdjustment, {
    variables: { id },
    fetchPolicy: "network-only",
  });

  const ruleData = useMemo(() => {
    const apiData = data?.adsGetRuleAdjustment;
    if (!apiData) return null;
    return QueryRuleMapper.mapFromModel(apiData);
  }, [data]);

  return { ruleData, loading, refetch };
};
