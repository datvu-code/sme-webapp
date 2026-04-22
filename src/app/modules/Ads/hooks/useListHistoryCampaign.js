import { useQuery } from "@apollo/client";
import _ from "lodash";
import queryString from "querystring";
import { useCallback, useMemo } from "react";
import { useHistory, useLocation } from "react-router-dom";

import query_adsGetSyncCampaignHistory from "../../../../graphql/query_adsGetSyncCampaignHistory";
import { INITIAL_VALUES_HISTORY_CAMPAIGN } from "../constants/filter-history-campaign";
import { HISTORY_SCRIPT } from "../PageHistory/HistoryScript";
import { cleanQueryParams, formatDateRangeWithTime } from "../utils";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 25;

const normalizeParams = (params) => {
  const rawParams = {
    [HISTORY_SCRIPT.created_at]: params[HISTORY_SCRIPT.created_at] || undefined,
    [HISTORY_SCRIPT.channel]: _.compact(
      _.castArray(params[HISTORY_SCRIPT.channel])
    ),
    [HISTORY_SCRIPT.advertiser]: _.compact(
      _.castArray(params[HISTORY_SCRIPT.advertiser]).map((item) =>
        item !== undefined && item !== null && item !== ""
          ? Number(item)
          : undefined
      )
    ),
    [HISTORY_SCRIPT.campaign]: _.compact(
      _.castArray(params[HISTORY_SCRIPT.campaign])
    ),
    [HISTORY_SCRIPT.status]:
      params[HISTORY_SCRIPT.status] !== undefined
        ? Number(params[HISTORY_SCRIPT.status])
        : undefined,
    [HISTORY_SCRIPT.updated_by]: params[HISTORY_SCRIPT.updated_by] || undefined,
    [HISTORY_SCRIPT.search]: params[HISTORY_SCRIPT.search] || undefined,
  };

  return cleanQueryParams(rawParams);
};

const useListHistoryCampaign = () => {
  const history = useHistory();
  const location = useLocation();

  const params = useMemo(() => queryString.parse(location.search.slice(1)), [
    location.search,
  ]);

  const page = useMemo(() => {
    const p = Number(params.page);
    return Number.isFinite(p) && p > 0 ? p : DEFAULT_PAGE;
  }, [params.page]);

  const limit = useMemo(() => {
    const l = Number(params.limit);
    return Number.isFinite(l) && l >= DEFAULT_LIMIT ? l : DEFAULT_LIMIT;
  }, [params.limit]);

  const initialValues = useMemo(() => {
    const normalized = normalizeParams(params);

    return {
      ...INITIAL_VALUES_HISTORY_CAMPAIGN,
      ...normalized,
    };
  }, [params]);

  const searchValues = useMemo(() => {
    const search = { ...initialValues };

    const dateRange = search[HISTORY_SCRIPT.created_at];

    if (Array.isArray(dateRange) && dateRange.length === 2) {
      const formatted = formatDateRangeWithTime(dateRange);

      if (formatted) {
        search[HISTORY_SCRIPT.created_at] = formatted;
      } else {
        delete search[HISTORY_SCRIPT.created_at];
      }
    }

    if(search[HISTORY_SCRIPT.updated_by] === "0") {
       delete search[HISTORY_SCRIPT.updated_by];
    }

    if(search[HISTORY_SCRIPT.status] === 0) {
      delete search[HISTORY_SCRIPT.status];
    }

    return cleanQueryParams(search);
  }, [initialValues]);

  const { data, loading } = useQuery(query_adsGetSyncCampaignHistory, {
    variables: {
      page,
      per_page: limit,
      search: searchValues,
    },
    fetchPolicy: "network-only",
    notifyOnNetworkStatusChange: true,
  });

  const onSearch = useCallback(
    (values) => {
      history.push(
        `${location.pathname}?${queryString.stringify(
          cleanQueryParams({
            ...params,
            ...values,
            page: DEFAULT_PAGE,
          })
        )}`
      );
    },
    [history, location.pathname, params]
  );

  const { dataListRule, total, totalPage } = useMemo(() => {
    const result = data?.adsGetSyncCampaignHistory;
    const totalRecord = result?.total || 0;

    return {
      dataListRule: result?.data || [],
      total: totalRecord,
      totalPage: Math.ceil(totalRecord / limit),
    };
  }, [data, limit]);

  return {
    dataListRule,
    total,
    page,
    limit,
    totalPage,
    loading,
    initialValues,
    onSearch,
  };
};

export { useListHistoryCampaign };
