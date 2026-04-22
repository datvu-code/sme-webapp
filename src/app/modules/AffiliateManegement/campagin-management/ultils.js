import { useQuery } from "@apollo/client";
import { useMemo } from "react";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";

export default function useStoresWithChannels() {
  const { data: dataStore, loading: loadingStore, error } = useQuery(
    query_sc_stores_basic,
    {
      fetchPolicy: "cache-and-network",
    }
  );

  const storesWithChannels = useMemo(() => {
    const channels = dataStore?.op_connector_channels || [];
    const stores = dataStore?.sc_stores || [];

    const channelMap = channels.reduce((map, channel) => {
      map[channel.code] = channel;
      return map;
    }, {});

    return stores.map((store) => ({
      ...store,
      channel: channelMap[store.connector_channel_code] || null,
    }));
  }, [dataStore]);

  return {
    storesWithChannels,
    loadingStoresWithChannels: loadingStore,
    errorStoresWithChannels: error,
  };
}
