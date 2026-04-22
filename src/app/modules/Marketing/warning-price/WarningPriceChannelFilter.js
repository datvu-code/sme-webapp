import omit from 'lodash/omit';
import queryString from 'querystring';
import React, { useMemo } from 'react';
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from 'react-router-dom';
import { RadioButtonGroup } from '../../../../ui/common';
import { TAB_CONFIG } from './constant';

const WarningPriceChannelFilter = ({ dataStoreAndChannel }) => {
    const history = useHistory();
    const location = useLocation();
    const { formatMessage } = useIntl();
    const params = queryString.parse(location.search.slice(1, 100000));
    const isConfigTab = location.pathname === TAB_CONFIG;

    const channelOptions = useMemo(() => {
        const all = { value: '', label: formatMessage({ defaultMessage: 'Tất cả' }) };
        const channels = (dataStoreAndChannel?.op_connector_channels || []).map(ch => ({
            value: ch.code,
            label: ch.name,
            icon: ch.logo_asset_url,
        }));
        return [all, ...channels];
    }, [dataStoreAndChannel?.op_connector_channels, formatMessage]);

    const channelValue = (params?.channel || '').trim() || '';

    return (
        <div className={`tw-flex tw-items-center ${!isConfigTab ? 'tw-mb-4' : ''}`}>
            <label className="tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-0 tw-mr-2">
                {formatMessage({ defaultMessage: 'Sàn:' })}
            </label>
            <RadioButtonGroup
                name="warning-price-channel"
                options={channelOptions}
                value={channelValue}
                onChange={(value) => {
                    history.push(
                        `${location.pathname}?${queryString.stringify(
                            omit({ ...params, page: 1, channel: value || undefined }, 'store')
                        )}`.replaceAll('%2C', ',')
                    );
                }}
                gap="12px"
            />
        </div>
    );
};

export default WarningPriceChannelFilter;
