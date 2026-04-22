import React, {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { Helmet } from "react-helmet-async";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import Filter from "./Filter";
import { useSubheader } from "../../../../_metronic/layout";
import { useQuery } from "@apollo/client";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import Table from "./Table";
import query_affCampaignStatusCount from "../../../../graphql/query_affCampaignStatusCount";

const CampaignManagement = () => {
  const { formatMessage } = useIntl();
  const { setBreadcrumbs } = useSubheader();
  const location = useLocation();
  const params = queryString.parse(location.search.slice(1, 100000));

  const [valueRangeTime, setValueRangeTime] = useState([]);

  // Set up breadcrumbs once on component mount
  useLayoutEffect(() => {
    setBreadcrumbs([
      { title: formatMessage({ defaultMessage: "Chiến dịch" }) },
    ]);
  }, [setBreadcrumbs, formatMessage]);

  // Fetch store data
  const { data: dataStore, loading: loadingStore } = useQuery(
    query_sc_stores_basic,
    {
      fetchPolicy: "cache-and-network",
    }
  );
  // Extract and parse URL parameters
  const channel_code = params?.channel || "";

  const store_id = useMemo(() => {
    return params?.store ? +params?.store : null;
  }, [params?.store]);

  const start_time = params?.gt ? +params?.gt : null;
  const end_time = params?.lt ? +params?.lt : null;
  const search_keyword = params?.q || null;

  const page = useMemo(() => {
    const _page = Number(params.page);
    return !Number.isNaN(_page) ? Math.max(1, _page) : 1;
  }, [params.page]);

  const limit = useMemo(() => {
    const _value = Number(params.limit);
    return !Number.isNaN(_value) ? Math.max(25, _value) : 25;
  }, [params.limit]);
  const type_campaign = params?.type || null;

  // Initialize date range from URL parameters
  useEffect(() => {
    if (params.gt && params.lt) {
      const startDate = new Date(parseInt(params.gt) * 1000);
      const endDate = new Date(parseInt(params.lt) * 1000);
      setValueRangeTime([startDate, endDate]);
    }
  }, []);

  // Process store and channel data
  const [
    currentChannel,
    channelsActive,
    currentStore,
    optionsStores,
  ] = useMemo(() => {
    // Extract channels and stores from data
    const channels = dataStore?.op_connector_channels || [];
    const stores = dataStore?.sc_stores || [];

    // Filter active channels that are linked to at least one store
    const activeChannels = channels.filter((channel) =>
      stores.some((store) => store?.connector_channel_code === channel?.code)
    );

    // Prepare channel options (excluding 'other' channel)
    const channelOptions = activeChannels
      .filter((channel) => channel?.code !== "other")
      .map((channel) => ({
        label: channel?.name || "",
        logo: channel?.logo_asset_url || "",
        value: channel?.code,
        id: channel?.id,
      }));

    // Find currently selected channel
    const selectedChannel =
      channelOptions.find((c) => c.id === params?.channel) || null;

    // Filter stores based on selected channel
    const filteredStores = stores.filter((store) =>
      selectedChannel
        ? store?.connector_channel_code === selectedChannel.value
        : true
    );

    // Create store options with channel logos
    const storeOptions = filteredStores.map((store) => {
      const channel = channelOptions.find(
        (c) => c.value === store?.connector_channel_code
      );
      return {
        label: store?.name || "",
        logo: channel?.logo || "",
        value: store?.id,
        channel: channel?.value || "",
      };
    });

    // Find currently selected store
    const selectedStore =
      storeOptions.find((s) => s.value === Number(params?.store)) || null;

    return [selectedChannel, channelOptions, selectedStore, storeOptions];
  }, [dataStore, params.store, params.channel]);

  // Filter marketing types based on selected channel

  // Prepare variables for the Table component
  const tableVariables = {
    page,
    pageSize: limit,
    storeId: store_id ? String(store_id) : undefined,
    channelId: channel_code || undefined,
    startDate: start_time || undefined,
    endDate: end_time || undefined,
    search: search_keyword || undefined,
    status: type_campaign || undefined,
  };
  const {
    data: rawDataCampaignStatusCount,
    loading: loadingDataCampaignStatusCount,
    error: errorDataCampaignStatusCount,
    refetch: refetchCampaignStatusCount,
  } = useQuery(query_affCampaignStatusCount, {
    variables: {
      storeId: params?.store ? String(params?.store) : undefined,
      channelId: params?.channel ? String(params?.channel) : undefined,
      startDate: params?.gt || undefined,
      endDate: params?.lt || undefined,
      search: params?.q || undefined,
    },
    fetchPolicy: "cache-and-network",
  });
  const dataCampaignStatusCount = useMemo(() => {
    return rawDataCampaignStatusCount?.affCampaignStatusCount?.data || [];
  }, [rawDataCampaignStatusCount]);

  useEffect(() => {
    if (rawDataCampaignStatusCount?.affCampaignStatusCount?.success) {
      console.log("✅ Lấy dữ liệu thành công:", dataCampaignStatusCount);
    } else {
      console.warn("❌ Lấy dữ liệu thất bại hoặc chưa có dữ liệu.");
    }
  }, [rawDataCampaignStatusCount, dataCampaignStatusCount]);

  return (
    <Card>
      <Helmet
        titleTemplate={`UpS - ${formatMessage({
          defaultMessage: "Chiến dịch Affiliate",
        })}`}
        defaultTitle={`UpS - ${formatMessage({
          defaultMessage: "Chiến dịch Affiliate",
        })}`}
      >
        <meta
          name="description"
          content={`UpS - ${formatMessage({
            defaultMessage: "Chiến dịch Affiliate",
          })}`}
        />
      </Helmet>
      <CardBody>
        <Filter
          valueRangeTime={valueRangeTime}
          setValueRangeTime={setValueRangeTime}
          dataFilterStoreChannel={{
            currentChannel,
            channelsActive,
            currentStore,
            optionsStores,
            loadingStore,
          }}
        />
        <Table
          limit={limit}
          page={page}
          variables={tableVariables}
          refetchCampaignStatusCount={refetchCampaignStatusCount}
          dataCampaignStatusCount={dataCampaignStatusCount}
          loadingDataCampaignStatusCount={loadingDataCampaignStatusCount}
          errorDataCampaignStatusCount={errorDataCampaignStatusCount}
        />
      </CardBody>
    </Card>
  );
};

export default memo(CampaignManagement);
