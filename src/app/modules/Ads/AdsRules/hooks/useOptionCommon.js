import { useMemo } from "react";
import { useQuery } from "@apollo/client";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import query_getAdsAdvertisers from "../../../../../graphql/query_getAdsAdvertisers";

const DEFAULT_CHANNEL = "tiktok";
const DEFAULT_ADVERTISER_LOGO = "/media/logo_tiktok.png";
const IS_ACTIVE = "1";
const MAX_EXCLUDE_MONTH = 12;
const MAX_EXCLUDE_DAY = 31;

const useChannelOptions = (channel = DEFAULT_CHANNEL) => {
  const queryResult = useQuery(query_sc_stores_basic, {
    fetchPolicy: "cache-and-network",
  });

  const channelOptions = useMemo(() => {
    const channels = queryResult.data?.op_connector_channels || [];

    const availableChannels = channels.filter((ch) => ch.code == channel);

    return availableChannels.map((ch) => ({
      label: ch.name,
      value: ch.code,
      logo: ch.logo_asset_url,
    }));
  }, [queryResult.data, channel]);

  return {
    ...queryResult,
    channelOptions,
  };
};

const useAdvertiserOptions = ({ connector_channel_code, status }) => {
  const queryResult = useQuery(query_getAdsAdvertisers, {
    fetchPolicy: "network-only",
    variables: {
      search: {
        connector_channel_code,
        status,
      },
    },
  });

  const advertiserOptions = useMemo(() => {
    return queryResult.data?.getAdsAdvertisers
      .filter((advertiser) => advertiser.status == IS_ACTIVE)
      .map((advertiser) => ({
        label: advertiser.name,
        value: advertiser.id,
        logo: DEFAULT_ADVERTISER_LOGO,
      }));
  }, [queryResult.data]);

  return {
    ...queryResult,
    advertiserOptions,
  };
};

const useExcludeOptions = () => {
  const excludeMonthOptions = useMemo(() => {
    return Array.from({ length: MAX_EXCLUDE_MONTH }, (_, index) => ({
      label: `T${index + 1}`,
      value: index + 1,
    }));
  }, []);

  const excludeDayOptions = useMemo(() => {
    return Array.from({ length: MAX_EXCLUDE_DAY }, (_, index) => ({
      label: `${index + 1}`,
      value: index + 1,
    }));
  }, []);

  const excludeWeekOptions = useMemo(() => {
    const weekDays = [
      { label: "T2", value: 1 },
      { label: "T3", value: 2 },
      { label: "T4", value: 3 },
      { label: "T5", value: 4 },
      { label: "T6", value: 5 },
      { label: "T7", value: 6 },
      { label: "CN", value: 0 },
    ];
    return weekDays;
  }, []);

  return { excludeMonthOptions, excludeDayOptions, excludeWeekOptions };
};

export { useChannelOptions, useAdvertiserOptions, useExcludeOptions };
