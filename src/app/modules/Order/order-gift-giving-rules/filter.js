import dayjs from 'dayjs';
import omit from "lodash/omit";
import queryString from 'querystring';
import React, { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from "react-router-dom";
import Select from "react-select";
import makeAnimated from 'react-select/animated';
import DateRangePicker from 'rsuite/DateRangePicker';
import { APPLY_TYPE } from '../order-gift-giving-rules-create/config';
import Card from '../../../../ui/common/Card';
import _ from 'lodash';
import { Input, ReSelectStandalone } from '../../../../ui/common';

const FilterGiftGivingRules = ({ dataStore, loadingStore, filters }) => {
    const { formatMessage } = useIntl()
    const animatedComponents = makeAnimated();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const history = useHistory();
    const [search, setSearch] = useState("");
    useEffect(() => {
        setSearch(params.q);
    }, [params.q]);

    const apply_type = useMemo(() => {
        return params?.apply_type
    }, [params?.apply_type])

    const range_time = filters?.range_time

    const [currentChannels, channelsActive, currentStores, optionsStores] = useMemo(() => {
        const channels = dataStore?.op_connector_channels
        const stores = dataStore?.sc_stores
        const channelsActive = channels?.filter(channel => {
            return stores?.some(sa => sa?.connector_channel_code === channel?.code)
        });
        let _optionsChannel = channelsActive?.map(_channel => ({
            label: _channel?.name,
            logo: _channel?.logo_asset_url,
            value: _channel?.code
        })) || [];

        let __optionsStores = stores?.flatMap(_store => {
            const channelParams = params?.channel ? params?.channel?.split(',') : null
            const channel = _optionsChannel?.find(cn => cn?.value == _store?.connector_channel_code)
            if (!!channel) {
                if (!channelParams) {
                    return {
                        label: _store?.name,
                        logo: channel?.logo,
                        value: _store?.id,
                        channel: channel?.value
                    }
                }
                if (channelParams?.includes(_store?.connector_channel_code)) {
                    return {
                        label: _store?.name,
                        logo: channel?.logo,
                        value: _store?.id,
                        channel: channel?.value
                    }
                }
            }
            return []
        })

        let _currentChannel = !!params?.channel ? _optionsChannel?.filter(_channel => !!_channel?.value && params?.channel?.split(',').some(_param => _param == _channel.value)) : [];
        let _currentStores = !!params?.stores ? __optionsStores?.filter(_stores => !!_stores?.value && params?.stores?.split(',').some(_param => _param == _stores.value)) : [];

        return [_currentChannel, _optionsChannel, _currentStores, __optionsStores];
    }, [dataStore, params.stores, params.channel]
    );

    return (
        <Card className='tw-mb-4'>
            <div style={{ display: "grid", gridTemplateColumns: "6fr 3fr 3fr", gap: "8px", gridGap: "8px" }}>
                <div>
                    <DateRangePicker
                        value={range_time?.map(d => dayjs(d).toDate())}
                        character={' - '}
                        className="custome__style__input__date w-100"
                        format={'dd/MM/yyyy HH:mm'}
                        onChange={(value) => {
                            history.push(`/orders/gift-giving-rules/list?${queryString.stringify({ ...params, page: 1, range_time: !!value ? [dayjs(value[0]).unix(), dayjs(value[1]).unix()].join('\,') : null, })}`.replaceAll('%2C', '\,'))
                        }}
                        placeholder={formatMessage({ defaultMessage: "Chọn khoảng thời gian" })}
                        locale={{
                            sunday: "CN",
                            monday: "T2",
                            tuesday: "T3",
                            wednesday: "T4",
                            thursday: "T5",
                            friday: "T6",
                            saturday: "T7",
                            ok: formatMessage({ defaultMessage: "Đồng ý" }),
                            today: formatMessage({ defaultMessage: "Hôm nay" }),
                            yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
                            hours: formatMessage({ defaultMessage: "Giờ" }),
                            minutes: formatMessage({ defaultMessage: "Phút" }),
                            seconds: formatMessage({ defaultMessage: "Giây" }),
                            formattedMonthPattern: "MM/yyyy",
                            formattedDayPattern: "dd/MM/yyyy",
                            last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
                        }}
                    /></div>
                <div>
                    <ReSelectStandalone
                        options={channelsActive}
                        placeholder={formatMessage({ defaultMessage: 'Chọn sàn' })}
                        className="w-100 select-report-custom"
                        isClearable
                        isMulti
                        value={currentChannels}
                        isLoading={loadingStore}
                        onChange={values => {
                            const channelsPush = values?.length > 0 ? _.map(values, 'value')?.join(',') : undefined;
                            history.push(`/orders/gift-giving-rules/list?${queryString.stringify(omit({ ...params, page: 1, channel: channelsPush }, ['stores']))}`.replaceAll('%2C', '\,'))
                        }}
                        formatOptionLabel={(option, labelMeta) => {
                            return <div className="d-flex align-items-center">
                                {!!option.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                                {option.label}
                            </div>
                        }}
                    />
                </div>
                <div>
                    <ReSelectStandalone
                        options={optionsStores}
                        placeholder={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
                        className="w-100 select-report-custom"
                        isClearable
                        isMulti
                        value={currentStores}
                        isLoading={loadingStore}
                        onChange={values => {
                            const stores = values?.length > 0 ? _.map(values, 'value')?.join(',') : undefined;
                            history.push(`/orders/gift-giving-rules/list?${queryString.stringify({ ...params, page: 1, stores: stores })}`.replaceAll('%2C', '\,'))
                        }}
                        formatOptionLabel={(option, labelMeta) => {
                            return <div className="d-flex align-items-center">
                                {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                {option.label}
                            </div>
                        }}
                    />
                </div>
                {/* --------------- */}
                <div className="tw-relative">
                    <Input
                        className="tw-w-full"
                        placeholder={formatMessage({ defaultMessage: "Tìm chương trình" })}
                        leftIcon={<i className="flaticon2-search-1 icon-md"></i>}
                        onBlur={(e) => {
                            history.push(`/orders/gift-giving-rules/list?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`.replaceAll('%2C', '\,'));
                        }}
                        value={search || ""}
                        onChange={(e) => {
                            setSearch(e.target.value);
                        }}
                        onKeyDown={(e) => {
                            if (e.keyCode == 13) {
                                history.push(`/orders/gift-giving-rules/list?${queryString.stringify({ ...params, page: 1, q: e.target.value, })}`.replaceAll('%2C', '\,'));
                            }
                        }}
                    />
                </div>
                <div>
                    <ReSelectStandalone
                        options={APPLY_TYPE}
                        placeholder={formatMessage({ defaultMessage: 'Chọn loại quy tắc' })}
                        className="w-100 select-report-custom"
                        isClearable
                        value={APPLY_TYPE.find(at => at.value == apply_type) || null}
                        onChange={value => {
                            history.push(`/orders/gift-giving-rules/list?${queryString.stringify({ ...params, page: 1, apply_type: value?.value || undefined, })}`.replaceAll('%2C', '\,'))
                        }}
                    />
                </div>
            </div>
        </Card>
    )
}

export default FilterGiftGivingRules