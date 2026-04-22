import { useQuery } from "@apollo/client";
import { useMemo } from "react";
import query_adsGetListApplyHistory from "@/graphql/query_adsGetListApplyHistory";

const useHistoryList = ({ payload }) => {
  const page = Number(payload?.page) || 1;
  const pageSize = Number(payload?.limit ?? payload?.per_page) || 25;

  const search = useMemo(() => {
    if (!payload) return {};

    const {
      page: _page,
      per_page: _perPage,
      limit: _limit,
      ...searchPayload
    } = payload;

    return searchPayload;
  }, [payload]);

  const { data: response, loading } = useQuery(query_adsGetListApplyHistory, {
    variables: {
      page,
      per_page: pageSize,
      search,
    },
    fetchPolicy: "network-only",
    notifyOnNetworkStatusChange: true,
  });

  const result = useMemo(() => {
    const apiResult = response?.adsGetListApplyHistory;

    return {
      loading,
      data: apiResult?.data || [],
      total: apiResult?.total || 0,
      page: apiResult?.page || page,
      pageSize: apiResult?.per_page || pageSize,
    };
  }, [response, loading, page, pageSize]);

  return result;
};

export { useHistoryList };
