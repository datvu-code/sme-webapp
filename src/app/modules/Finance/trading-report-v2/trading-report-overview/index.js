import React, { Fragment, memo, useMemo, useCallback, useState } from "react";
import TradingReportOverviewFilter from "./TradingReportOverviewFilter";
import TradingReportOverviewTable from "./TradingReportOverviewTable";
import TradingReportOverviewChart from "./TradingReportOverviewChart";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import { useQuery } from "@apollo/client";
import { useIntl } from "react-intl";
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import dayjs from "dayjs";
import { TEMPLATE_ID } from "../TradingReportHelper";

const TradingReportOverview = () => {
    const location = useLocation();
    const history = useHistory();
    const { formatMessage } = useIntl();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [hideZeroRows, setHideZeroRows] = useState(false);

    const { loading: loadingStores, data: dataStores } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order'
        },
        fetchPolicy: "cache-and-network",
    });

    const [currentChannel, channelOptions, storeOptions, currentStore] = useMemo(() => {
        // Active channels
        const channelsActive = dataStores?.op_connector_channels?.filter(store =>
            dataStores?.sc_stores?.some(sa => sa.connector_channel_code === store.code)
        ) || [];
    
        // Channel dropdown options
        const channelOptions = channelsActive.map(ch => ({
            label: ch.name,
            logo: ch.logo_asset_url,
            value: ch.code
        }));
    
        // Current channel based on params
        const currentChannel = params?.channels
            ? channelOptions.filter(ch =>
                params.channels.split(",").includes(ch.value)
            )
            : [];
    
        // Store options
        const storeOptions = dataStores?.sc_stores?.map(store => ({
            value: store.id,
            label: store.name,
            connector_channel_code: store.connector_channel_code,
            logo: dataStores?.op_connector_channels?.find(ch => ch.code === store.connector_channel_code)?.logo_asset_url
        })) || [];
    
        // Filter store options based on selected channel
        const filteredStoreOptions =
            currentChannel && currentChannel.length > 0
                ? storeOptions.filter(store =>
                    currentChannel.some(ch => ch.value === store.connector_channel_code)
                )
                : storeOptions;
    
        // Current store based on params
        const currentStore = params?.stores
            ? storeOptions.filter(st =>
                params.stores.split(",").includes(String(st.value))
            )
            : [];
    
        return [currentChannel, channelOptions, filteredStoreOptions, currentStore];
    }, [dataStores, params]);
    
    const connector_channel_codes = useMemo(() => {
        try {
            if (!params?.channels) return {};

            return {
                connector_channel_codes: params?.channels?.split(',')
            }
        } catch (error) {
            return {}
        }
    }, [params?.channels, channelOptions]);

    const report_type = useMemo(() => {
        try {
            if (!params?.time_type) return {
                report_type: 1
            };

            return { report_type: +params?.time_type }
        } catch (error) {
            return { report_type: 1 }
        }
    }, [params?.time_type]);

    const time = useMemo(
        () => {
            try {
                if (!params.time) return {
                    report_month: dayjs().format('YYYY-MM')
                };

                return {
                    report_month: dayjs.unix(+params?.time).format('YYYY-MM')
                }
            } catch (error) {
                return {}
            }
        }, [params?.time]
    );

    const type_time = useMemo(
        () => {
            try {
                if (!params.order_type) return {
                    type_time: 'completed'
                };

                return {
                    type_time: params?.order_type
                }
            } catch (error) {
                return {}
            }
        }, [params?.order_type]
    );

    const store_ids = useMemo(() => {
        try {
            if (!params?.stores) return {};

            return {
                store_ids: params?.stores?.split(',')?.map(item => Number(item))
            }
        } catch (error) {
            return {}
        }
    }, [params?.stores, storeOptions]);

    const variables = useMemo(() => {
        return {
            filters: {
                ...connector_channel_codes,
                ...time,
                ...report_type,
                ...store_ids,
                ...type_time,
                compare_last_month: true,
                compare_last_year: true
            },
            template_id: TEMPLATE_ID
        }
    }, [store_ids, time, report_type, connector_channel_codes, type_time]);

    return (
        <div className='tw-mt-4'>
            <TradingReportOverviewFilter
                variables={variables}
                loadingChannels={loadingStores}
                currentChannel={currentChannel}
                channelsActive={channelOptions}
                optionsStores={storeOptions}
                currentStore={currentStore}
                hideZeroRows={hideZeroRows}
                setHideZeroRows={setHideZeroRows}
            />
            {/* <TradingReportOverviewChart variables={variables} /> */}
            <TradingReportOverviewTable
                variables={variables}
                loadingChannels={loadingStores}
                currentChannel={currentChannel}
                channelsActive={channelOptions}
                hideZeroRows={hideZeroRows}
            />
        </div>
    );
};

export default memo(TradingReportOverview);