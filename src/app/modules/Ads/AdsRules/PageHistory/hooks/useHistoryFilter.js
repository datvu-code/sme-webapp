import { useMemo, useCallback } from "react";
import { useQuery } from "@apollo/client";
import { useQueryParams } from "../../hooks";
import {
  APPLY_STATUS_TYPE,
  HISTORY_FILTER_PARAMS,
  HISTORY_STATUS_PARAM_EMPTY,
} from "../constants";
import {
  daysAgoDateTimeRange,
  formatDateTimeRange,
  toDateTimeRange,
} from "../../../utils/dateUtils";
import query_getAdsAdvertisers from "@/graphql/query_getAdsAdvertisers";
import query_sc_stores_basic from "@/graphql/query_sc_stores_basic";

const DEFAULT_RANGE_DAYS = 0;
const DEFAULT_CHANNEL = "tiktok";

const ensureArray = (val) => {
  if (!val) return undefined;

  if (Array.isArray(val)) return val;

  if (typeof val === "string") {
    return val.includes(",") ? val.split(",") : [val];
  }

  return [val];
};

/** Compare advertiser filter values regardless of order. */
const advertisersFilterEqual = (a, b) => {
  const left = (ensureArray(a) ?? [])
    .map(String)
    .sort()
    .join("\0");
  const right = (ensureArray(b) ?? [])
    .map(String)
    .sort()
    .join("\0");
  return left === right;
};

export const useOptionsCommon = ({ advertiserSearch }) => {
  const { data: dataStores, loading: loadingStores } = useQuery(
    query_sc_stores_basic,
    {
      fetchPolicy: "cache-and-network",
    },
  );

  const { data: dataAdvertisers, loading: loadingAdvertisers } = useQuery(
    query_getAdsAdvertisers,
    {
      fetchPolicy: "network-only",
      variables: {
        search: {
          ...(advertiserSearch && { ...advertiserSearch }),
        },
      },
    },
  );

  const channelsAll = dataStores?.op_connector_channels ?? [];

  const channels = channelsAll.filter((ch) => ch.code === DEFAULT_CHANNEL);
  const channelOptions = channels.map((ch) => ({
    label: ch.name,
    value: ch.code,
    logo: ch.logo_asset_url,
  }));

  const advertiserOptions = useMemo(() => {
    const advertisers = dataAdvertisers?.getAdsAdvertisers ?? [];

    return advertisers.map((adv) => ({
      label: adv.name,
      value: adv.id,
    }));
  }, [dataAdvertisers]);

  return {
    channels,
    channelOptions,
    advertiserOptions,
    loadingChannel: loadingStores,
    loadingAdvertisers,
  };
};

export function useHistoryFilter() {
  const { params, setParams } = useQueryParams({
    page: 1,
    limit: 25,
    [HISTORY_FILTER_PARAMS.created_at]: daysAgoDateTimeRange(
      DEFAULT_RANGE_DAYS,
    ),
    [HISTORY_FILTER_PARAMS.channel]: DEFAULT_CHANNEL,
    [HISTORY_FILTER_PARAMS.status]: [
      APPLY_STATUS_TYPE.CONDITION_PASS,
      APPLY_STATUS_TYPE.SKIP,
      APPLY_STATUS_TYPE.OFF,
    ],
  });

  const formInitialValues = useMemo(() => {
    const rawStatus = params[HISTORY_FILTER_PARAMS.status];
    const statusForForm =
      rawStatus === HISTORY_STATUS_PARAM_EMPTY
        ? []
        : ensureArray(rawStatus) ?? [];

    return {
      ...params,
      [HISTORY_FILTER_PARAMS.status]: statusForForm,
    };
  }, [params]);

  const apiPayload = useMemo(() => {
    const createdAtRange = Array.isArray(
      params[HISTORY_FILTER_PARAMS.created_at],
    )
      ? params[HISTORY_FILTER_PARAMS.created_at]
      : undefined;

    const timeRange = formatDateTimeRange(createdAtRange) || {};

    const advertiserIds = ensureArray(params[HISTORY_FILTER_PARAMS.advertiser]);

    const rawApplyStatus = params[HISTORY_FILTER_PARAMS.status];
    const apply_status =
      rawApplyStatus === HISTORY_STATUS_PARAM_EMPTY
        ? undefined
        : ensureArray(rawApplyStatus);

    return {
      page: Number(params.page),
      limit: Number(params.limit),
      q: params[HISTORY_FILTER_PARAMS.name] || undefined,

      apply_status,
      ads_advertiser_ids:
        advertiserIds && advertiserIds.length > 0
          ? advertiserIds.map((id) => Number(id))
          : undefined,
      connector_channel_codes: params[HISTORY_FILTER_PARAMS.channel],

      start_time: timeRange.start_time,
      end_time: timeRange.end_time,

      auto_config_rule_id: Number(params.rule_id) || undefined,
    };
  }, [params]);

  const onFilter = useCallback(
    (values) => {
      const dateRange = values?.[HISTORY_FILTER_PARAMS.created_at];
      const createdAtParam =
        Array.isArray(dateRange) && dateRange.length === 2
          ? toDateTimeRange(dateRange[0], dateRange[1])
          : undefined;

      const channelChanged =
        params[HISTORY_FILTER_PARAMS.channel] !==
        values[HISTORY_FILTER_PARAMS.channel];
      const qChanged =
        String(params[HISTORY_FILTER_PARAMS.name] ?? "") !==
        String(values[HISTORY_FILTER_PARAMS.name] ?? "");
      const advertiserChanged = !advertisersFilterEqual(
        params[HISTORY_FILTER_PARAMS.advertiser],
        values[HISTORY_FILTER_PARAMS.advertiser],
      );

      const shouldClearRuleId = channelChanged || qChanged || advertiserChanged;

      const statusVals = ensureArray(values[HISTORY_FILTER_PARAMS.status]);
      const statusParam =
        statusVals && statusVals.length > 0
          ? statusVals
          : HISTORY_STATUS_PARAM_EMPTY;

      const nextParams = {
        ...values,
        page: 1,

        [HISTORY_FILTER_PARAMS.status]: statusParam,
        [HISTORY_FILTER_PARAMS.advertiser]: ensureArray(
          values[HISTORY_FILTER_PARAMS.advertiser],
        ),

        [HISTORY_FILTER_PARAMS.created_at]: createdAtParam,

        ...(shouldClearRuleId ? { rule_id: undefined } : {}),
      };

      setParams(nextParams);
    },
    [params, setParams],
  );

  return {
    params,
    formInitialValues,
    apiPayload,
    onFilter,
  };
}
