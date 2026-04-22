import dayjs from 'dayjs';
import _, { map } from 'lodash';
import queryString from 'querystring';
import React, { memo, useCallback, useMemo, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useHistory, useLocation } from "react-router-dom";
import DateRangePicker from 'rsuite/DateRangePicker';
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { ReSelectStandalone } from '../../../../../ui/common';
const OPTIONs_SOURCE = [
    { value: 'platform', label: <FormattedMessage defaultMessage='Đơn từ sàn' /> },
    { value: 'manual', label: <FormattedMessage defaultMessage='Đơn thủ công' /> },
    { value: 'pos', label: <FormattedMessage defaultMessage='Đơn POS' /> },
    { value: 'web', label: <FormattedMessage defaultMessage='Đơn từ website' /> },
];

const { allowedMaxDays, afterToday, combine } =
    DateRangePicker;

export default memo(({ basePath, dataStore, loadingStore }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [valueRangeTime, setValueRangeTime] = useState([])
    // const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, {
    //     variables: {
    //         context: 'order',
    //         context_channel: 'order'
    //     },
    //     fetchPolicy: 'cache-and-network'
    // });

    const [currentValueChannel, optionsChannel] = useMemo(
        () => {
            let _options = dataStore?.op_connector_channels?.map(
                _channel => ({
                    label: _channel?.name,
                    logo: _channel?.logo_asset_url,
                    value: _channel?.code
                })
            ) || [];

            let _current = !!params?.channel
                ? _options?.filter(
                    _channel => !!_channel?.value && params?.channel?.split(',').some(_param => _param == _channel.value)
                )
                : [];

            return [_current, _options];
        }, [dataStore, params?.channel]
    );

    const [currentStore, optionsStore] = useMemo(() => {
        let _options = currentValueChannel?.length ? (dataStore?.sc_stores?.filter(_store => !!currentValueChannel && currentValueChannel?.some(ii => ii.value == _store.connector_channel_code || !ii.value))
            ?.map(_store => {
                let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
                return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url }
            }) || []) : (dataStore?.sc_stores
                ?.map(_store => {
                    let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
                    return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url }
                }) || [])

        let _current = !!params?.store
            ? _options.filter(_store => !!_store?.value && params?.store?.split(',').some(_param => _param == _store.value))
            : [];

        return [_current, _options]
    }, [dataStore, params, currentValueChannel]);
    const currentSource = useMemo(() => {
        let _current = !!params?.source
            ? OPTIONs_SOURCE?.filter(
                _source => !!_source?.value && params?.source?.split(',').some(_param => _param == _source.value)
            )
            : [];

        return _current
    }, [params?.source, OPTIONs_SOURCE]);

    const checkedMoreStore = useMemo(
        () => {
            // if (currentStore?.length > 4) {
            //     return true;
            // }

            return false;
        }, [currentStore]
    );

    const onChangeOptions = useCallback(
        (type, value) => {
            let paramsValue = {};
            let currentValue = {
                'channel': currentValueChannel,
                'store': currentStore
            }
            let checkedEmptyCurrentValue = currentValue[type]?.every(_current => !!value && !_current?.value);

            if (!!value) {
                let checkedEmptyValueMultilSelect = Array.isArray(value) && value?.length == 0;

                paramsValue = {
                    ...paramsValue,
                    ...((checkedEmptyValueMultilSelect || type === "channel") ? {
                        store: undefined
                    } : {}),
                    [type]: checkedEmptyCurrentValue
                        ? value.value
                        : _.map(
                            _.filter(value, _current => !!_current.value),
                            'value'
                        ).join(',')
                }
            } else {
                paramsValue = {
                    ...paramsValue,
                    ...(type === 'channel' ? {
                        channel: undefined,
                    } : {}),
                    store: undefined
                }
            }

            history.push(`${basePath}?${queryString.stringify({
                ...params,
                ...paramsValue
            })}`);

        }, [currentValueChannel, params, currentStore]
    );

    const disabledFutureDate = (date) => {
        const unixDate = dayjs(date).unix();
        const today = dayjs().startOf('day').add(1, 'day').unix()
        const ninetyDaysAgo = dayjs().startOf('day').subtract(89, 'days').unix();
        return unixDate >= today || unixDate < ninetyDaysAgo
    }


    useMemo(
        () => {
            if (params?.from && params?.to) {
                setValueRangeTime([new Date(params?.from * 1000), new Date(params?.to * 1000)])
            } else {
                setValueRangeTime([dayjs().subtract(6, 'day').startOf('day').toDate(), dayjs().endOf('day').toDate()])
            }
        }, [params?.to, params?.from]
    )

    return (
        <Card>
            <CardBody>
                <div className={`row align-items-center justify-content-between`}>
                    <div className='col-12'>
                        <div className='row'>
                            <div className='col-6 mb-4'>
                                <div className='d-flex align-items-center'>
                                    <div className='col-3 p-0' style={{ textAlign: 'left' }}>
                                        <span className="mr-4" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Thời gian' })}</span>
                                    </div>
                                    <DateRangePicker
                                        character={" - "}
                                        className='w-100 custom-range-picker'
                                        format={"dd/MM/yyyy HH:mm"}
                                        value={valueRangeTime}
                                        style={{ color: '#ff5629 !important' }}
                                        disabledDate={disabledFutureDate}
                                        placeholder={"dd/MM/yyyy HH:mm - dd/MM/yyyy HH:mm"}
                                        onClean={() => {
                                            setValueRangeTime([dayjs(dayjs().subtract(6, 'day')).startOf('day').toDate(), dayjs().endOf('day').toDate()])
                                        }}
                                        onChange={(values) => {
                                            let queryParams = {};
                                            setValueRangeTime(values);
                                            const todayStart = dayjs().startOf('day').unix();

                                            if (!!values && (dayjs(values[0]).startOf("day").unix() !== todayStart)) {
                                                let dateRange = dayjs(values[1]).diff(dayjs(values[0]), 'day');
                                                let type;
                                                let type_filter;
                                                let type_filter_option;
                                                let [ltCreateTime, gtCreateTime] = [dayjs(values[0]).startOf("day").unix(), dayjs(values[1]).endOf("day").unix()];

                                                queryParams = { ...params, from: ltCreateTime, to: gtCreateTime, type, type_filter, type_filter_option };
                                            } else {
                                                queryParams = _.omit({ ...params }, ["to", "from", 'type', 'type_filter', 'type_filter_option']);
                                            }

                                            history.push(`${basePath}?${queryString.stringify(queryParams)}`);
                                        }}
                                        ranges={[
                                            {
                                                label: 'Hôm nay',
                                                value: [dayjs().startOf('day'), dayjs().endOf('day')],
                                                placement: 'left',
                                            }
                                        ]}
                                        shouldDisableDate={combine(allowedMaxDays(7), afterToday())}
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
                                            last30Days: formatMessage({ defaultMessage: "30 ngày qua" })
                                        }}
                                    />
                                </div>
                            </div>
                            <div className='col-6 mb-4' style={{ zIndex: 9 }}>
                                <div className='d-flex align-items-center'>
                                    <div className='col-3 p-0' style={{ textAlign: 'left' }}>
                                        <span className="mr-4" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Sàn' })}</span>
                                    </div>
                                    <ReSelectStandalone
                                        options={optionsChannel}
                                        placeholder='Tất cả'
                                        isClearable
                                        isMulti={currentValueChannel?.every(_channel => !_channel?.value) ? false : true}
                                        value={currentValueChannel}
                                        isLoading={loadingStore}
                                        onChange={value => onChangeOptions('channel', value)}
                                        formatOptionLabel={(option) => {
                                            return <div>
                                                {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                                {option.label}
                                            </div>
                                        }}
                                        size="large"
                                        style={{ width: '100%' }}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className='row'>
                            <div className='col-6 mb-4'>
                                <div className='d-flex align-items-center'>
                                    <div className='col-3 p-0' style={{ textAlign: 'left' }}>
                                        <span className="mr-4" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Gian hàng' })}</span>
                                    </div>
                                    <ReSelectStandalone
                                        value={currentStore}
                                        options={optionsStore}
                                        isMulti={currentStore?.every(_store => !_store?.value) ? false : true}
                                        placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                                        isClearable
                                        isLoading={loadingStore}
                                        onChange={value => onChangeOptions('store', value)}
                                        formatOptionLabel={(option) => {
                                            return <div>
                                                {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                                {option.label}
                                            </div>
                                        }}
                                        size="large"
                                        style={{ width: '100%' }}
                                    />
                                </div>
                            </div>
                            <div className='col-6 mb-4'>
                                <div className='d-flex align-items-center'>
                                    <div className='col-3 p-0' style={{ textAlign: 'left' }}>
                                        <span className="mr-4" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Nguồn phát sinh' })}</span>
                                    </div>
                                    <ReSelectStandalone
                                        value={currentSource}
                                        options={OPTIONs_SOURCE}
                                        isMulti
                                        placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                                        isClearable
                                        onChange={values => {
                                            const source = values?.length > 0
                                                ? map(values, 'value')?.join(',')
                                                : undefined;

                                            history.push(`${basePath}?${queryString.stringify({
                                                ...params,
                                                source: source,
                                            })}`.replaceAll('%2C', '\,'))
                                        }}
                                        formatOptionLabel={(option) => {
                                            return <div>
                                                {option.label}
                                            </div>
                                        }}
                                        size="large"
                                        style={{ width: '100%' }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </CardBody>
        </Card>
    )
});
