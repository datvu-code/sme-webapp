import React, { Fragment, memo, useCallback, useMemo, useState } from "react";
import TradingReportChannelFilter from "./TradingReportChannelFilter";
import TradingReportChannelTable from "./TradingReportChannelTable";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import { useQuery } from "@apollo/client";
import { useIntl } from "react-intl";
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import dayjs from "dayjs";
import { TEMPLATE_ID } from "../TradingReportHelper";

const TradingReportChannel = () => {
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

    
    const [currentChannel, channelsActive, optionsStores] = useMemo(
        () => {
            const channelsActive = dataStores?.op_connector_channels?.filter(store => {
                return dataStores?.sc_stores?.some(sa => sa?.connector_channel_code === store?.code)
            });
                        
            let _optionsChannel = channelsActive?.map(_channel => ({
                label: _channel?.name,
                logo: _channel?.logo_asset_url,
                value: _channel?.code
            })) || [];

            let _currentChannel = !!params?.channels
                ? _optionsChannel?.filter(
                    _channel => !!_channel?.value && params?.channels?.split(',').some(_param => _param == _channel.value)
                )
                : undefined;

            return [_currentChannel, _optionsChannel, dataStores?.sc_stores];
        }, [dataStores, params]
    );

    const connector_channel_codes = useMemo(() => {
        try {
            if (!params?.channels) return {
                connector_channel_codes: channelsActive?.map(channel => channel?.value)
            };

            return {
                connector_channel_codes: params?.channels?.split(',')
            }
        } catch (error) {
            return {}
        }
    }, [params?.channels, channelsActive]);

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

    const type_time = useMemo(() => {
        try {
            if (!params?.type_time) return {
                type_time: 'completed'
            };

            return { type_time: params?.type_time }
        } catch (error) {
            return {}
        }
    }, [params?.type_time]);

    const report_type = useMemo(() => {
        try {
            if (!params?.report_type) return {
                report_type: 1
            };

            return { report_type: +params?.report_type }
        } catch (error) {
            return { report_type: 1 }
        }
    }, [params?.report_type]);

    const variables = useMemo(() => {
        return {
            filters: {
                ...connector_channel_codes,
                ...time,
                ...report_type,
                ...type_time,
                compare_last_month: true,
                compare_last_year: true
            },
            template_id: TEMPLATE_ID
        }
    }, [time, report_type, connector_channel_codes, type_time]);


    return (
        <div className='tw-mt-4'>
            <TradingReportChannelFilter
                variables={variables}
                loadingChannels={loadingStores}
                currentChannel={currentChannel}
                channelsActive={channelsActive}
                hideZeroRows={hideZeroRows}
                setHideZeroRows={setHideZeroRows}
            />
            <TradingReportChannelTable
                variables={variables}
                channelsActive={channelsActive}
                listChannelCode={connector_channel_codes?.connector_channel_codes}
                optionsStores={optionsStores}
                hideZeroRows={hideZeroRows}
            />
        </div>
    );
};

export default memo(TradingReportChannel);