import { useQuery } from "@apollo/client";
import _ from "lodash";
import queryString from "querystring";
import { useMemo } from "react";
import { useHistory, useLocation } from "react-router-dom";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import query_adsGetListStore from "../../../../graphql/query_adsGetListStore";
import useListRule from "../AdsRules/hooks/useListRule";
import {
  dateStringToDate,
  daysAgoRange,
  hourParamsToTimeRange,
  isSameDayRange,
  timeRangeToHourParams,
  todayRange,
  toUnixRange,
  yesterdayRange,
} from "../utils/dateUtils";
import dayjs from "dayjs";

const DEFAULT_CHANNEL = "tiktok";
const DEFAULT_RANGE_DAYS = 0;

const useAdsFilter = () => {
  const history = useHistory();
  const location = useLocation();

  const params = useMemo(() => queryString.parse(location.search.slice(1)), [
    location.search,
  ]);

  const { channel, stores, gt, lt, id, start_hour, end_hour } = params;

  const rangeTime = useMemo(() => {
    if (gt && lt) return [String(gt), String(lt)];
    return daysAgoRange(DEFAULT_RANGE_DAYS);
  }, [gt, lt]);

  const rangeHour = useMemo(() => {
    if (start_hour != null && end_hour != null)
      return hourParamsToTimeRange(start_hour, end_hour);
    return null;
  }, [start_hour, end_hour]);

  const { data: dataStores, loading: loadingStores } = useQuery(
    query_sc_stores_basic,
    {
      fetchPolicy: "cache-and-network",
    }
  );

  const { data: dataStoresByChannel } = useQuery(query_adsGetListStore, {
    variables: {
      connector_channel_code: channel || DEFAULT_CHANNEL,
    },
  });

  const {
    currentChannel,
    channelOptions,
    storeOptions,
    currentStores,
  } = useMemo(() => {
    const availableChannels = (dataStores?.op_connector_channels || []).filter(
      (ch) => {
        return (dataStores?.sc_stores || []).some(
          (store) => store.connector_channel_code == ch.code
        );
      }
    );

    const channelOptions = availableChannels
      .map((c) => ({
        label: c.name,
        logo: c.logo_asset_url,
        value: c.code,
      }))
      .filter((c) => c.value == DEFAULT_CHANNEL);

    const currentChannel =
      _.find(channelOptions, { value: channel }) ||
      _.find(channelOptions, { value: DEFAULT_CHANNEL }) ||
      null;

    const filteredStores =
      dataStoresByChannel?.adsGetListStore?.data || [];

    const storeOptions = filteredStores.map((store) => {
      const channelData = availableChannels.find(
        (ch) => ch.code == store.connector_channel_code
      );
      return {
        label: store.name,
        value: store.ref_shop_id,
        channel: store.connector_channel_code,
        logo: channelData?.logo_asset_url,
      };
    });

    const storeParams = stores ? _.split(stores, ",") : [];

    const currentStores = _.filter(storeOptions, (item) =>
      _.includes(storeParams, _.toString(item.value))
    );

    return {
      currentChannel,
      channelOptions,
      storeOptions,
      currentStores,
    };
  }, [channel, stores, dataStores, dataStoresByChannel]);

  const pushParams = (nextParams) => {
    const query = queryString.stringify(nextParams).replaceAll("%2C", ",");
    history.push(`${location.pathname}?${query}`);
  };

  const clearHourRangeParams = (nextParams) => {
    // Remove hour params when date range changes to a different day
    return _.omit(nextParams, ["start_hour", "end_hour"]);
  };

  const handleChangeRangeTime = (value) => {
    const nextParams = _.omit(params, ["gt", "lt"]);

    if (_.isArray(value)) {
      const [from, to] = value;
      const [gt, lt] = toUnixRange(from, to);
      const normalizedParams = isSameDayRange([gt, lt])
        ? nextParams
        : clearHourRangeParams(nextParams);
      pushParams({ ...normalizedParams, gt, lt });
      return;
    }

    pushParams(clearHourRangeParams(nextParams));
  };

  const handleChangeHourRange = (value) => {
    if (!value || !Array.isArray(value)) {
      const nextParams = _.omit(params, ["start_hour", "end_hour"]);
      pushParams(nextParams);
      return;
    }

    const [from, to] = value;

    const normalizedValue = [
      from
        ? dayjs(from)
            .minute(0)
            .second(0)
            .toDate()
        : null,
      to
        ? dayjs(to)
            .minute(59)
            .second(59)
            .toDate()
        : null,
    ];

    const nextParams = _.omit(params, ["start_hour", "end_hour"]);
    const hourParams = timeRangeToHourParams(normalizedValue);
    pushParams({ ...nextParams, ...hourParams });
  };

  const handleChangeChannels = (value) => {
    pushParams(
      _.omit(
        {
          ...params,
          channel: value?.value,
        },
        ["stores"]
      )
    );
  };

  const handleChangeStores = (values) => {
    pushParams({
      ...params,
      stores: _.isEmpty(values)
        ? undefined
        : _.join(_.map(values, "value"), ","),
    });
  };

  const { listAdvertisers } = useListRule({
    advertiserSearch: {
      status: 1,
      connector_channel_code: channel || DEFAULT_CHANNEL,
    },
  });
  const advertiserIdsRaw = params?.advertiser_ids;

  const advertiserIdsParam = useMemo(() => {
    if (!advertiserIdsRaw) return [];
    if (typeof advertiserIdsRaw == "string") {
      return advertiserIdsRaw
        .split(",")
        .map((id) => Number(id.trim()))
        .filter((id) => !isNaN(id));
    }
    if (Array.isArray(advertiserIdsRaw)) {
      return advertiserIdsRaw
        .map((id) => Number(id))
        .filter((id) => !isNaN(id));
    }
    return [];
  }, [advertiserIdsRaw]);

  const advertiserOptions = useMemo(() => {
    return listAdvertisers.map((advertiser) => ({
      label: advertiser.name,
      value: advertiser.id,
    }));
  }, [listAdvertisers]);

  const selectedAdvertisers = useMemo(() => {
    if (advertiserIdsParam.length > 0) {
      return advertiserOptions.filter((opt) =>
        advertiserIdsParam.includes(opt.value)
      );
    }
    return [];
  }, [advertiserIdsParam, advertiserOptions]);

  const handleChangeAdvertisers = (selectedOptions) => {
    if (!selectedOptions || selectedOptions.length <= 0) {
      const newParams = { ...params, page: 1 };
      delete newParams.advertiser_ids;
      pushParams(newParams);
      return;
    }

    const ids = selectedOptions.map((opt) => opt.value);
    pushParams({
      ...params,
      page: 1,
      advertiser_ids: ids.join(","),
    });
  };

  const paseHourParams = (hour) => {
    if (hour !== undefined && hour !== null && hour !== "") {
      return Number(hour);
    }
    return undefined;
  };

  const payload = useMemo(() => {
    // derive campaign ids from query param `id` (comma separated) or from path like /ads/508
    let listCampaignId = [];
    if (id) {
      listCampaignId = _.map(_.split(id, ","), (v) => Number(v));
    } else {
      const match = (location.pathname || "").match(/\/ads\/(\d+(?:,\d+)*)$/);
      if (match && match[1]) {
        listCampaignId = _.map(_.split(match[1], ","), (v) => Number(v));
      }
    }

    return {
      connector_channel_code: channel || DEFAULT_CHANNEL,
      ref_store_id: stores ? _.map(_.split(stores, ","), String) : [],
      start_date: rangeTime[0],
      end_date: rangeTime[1],
      list_campaign_id: listCampaignId,
      ...(advertiserIdsParam.length > 0 && {
        advertiser_ids: advertiserIdsParam,
      }),
      start_hour: paseHourParams(start_hour),
      end_hour: paseHourParams(end_hour),
    };
  }, [
    channel,
    stores,
    rangeTime,
    id,
    location.pathname,
    advertiserIdsParam,
    start_hour,
    end_hour,
  ]);

  const presetRanges = useMemo(
    () => [
      {
        label: "Hôm nay",
        value: () => todayRange().map(dateStringToDate),
      },
      {
        label: "Hôm qua",
        value: () => yesterdayRange().map(dateStringToDate),
      },
      {
        label: "7 ngày qua",
        value: () => daysAgoRange(7).map(dateStringToDate),
      },
      {
        label: "30 ngày qua",
        value: () => daysAgoRange(30).map(dateStringToDate),
      },
      {
        label: "3 tháng qua",
        value: () => daysAgoRange(90).map(dateStringToDate),
      },
      {
        label: "6 tháng qua",
        value: () => daysAgoRange(180).map(dateStringToDate),
      },
    ],
    []
  );

  return {
    params,
    payload,
    rangeTime,
    rangeHour,
    channelsActive: channelOptions,
    currentChannels: currentChannel,
    optionsStores: storeOptions,
    currentStores,
    advertiserOptions,
    selectedAdvertisers,
    presetRanges,
    handleChangeRangeTime,
    handleChangeChannels,
    handleChangeStores,
    handleChangeAdvertisers,
    handleChangeHourRange,
    loadingStores,
  };
};

export { useAdsFilter };
