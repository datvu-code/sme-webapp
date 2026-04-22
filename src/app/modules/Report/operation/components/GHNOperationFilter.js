import dayjs from 'dayjs';
import _ from 'lodash';
import queryString from 'querystring';
import React, { useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from "react-router-dom";
import DatePicker from "rsuite/DatePicker";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { ReSelectStandalone } from '../../../../../ui/common';
import Button from '../../../../../ui/common/Button';

export default ({ basePath, onSearch, dataStore, loadingStore }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [valueRangeTime, setValueRangeTime] = useState([])

    const [currentValueChannel, optionsChannel] = useMemo(
        () => {
            let _options = dataStore?.op_connector_channels?.filter(_ => _?.code == 'shopee' || _?.code == 'tiktok')?.map(
                _channel => ({
                    label: _channel?.name,
                    logo: _channel?.logo_asset_url,
                    value: _channel?.code
                })
            ) || [];

            let _current = _options?.find(
                _channel => !!_channel?.value && params?.channel == _channel.value
            )
            return [_current, _options];
        }, [dataStore, params?.channel]
    );

    const [currentStore, optionsStore] = useMemo(() => {
        const sc_stores = dataStore?.sc_stores?.filter(_store => _store?.connector_channel_code == 'shopee' || _store?.connector_channel_code == 'tiktok')
        let _options = sc_stores?.filter(_store => !!currentValueChannel && currentValueChannel?.value == _store.connector_channel_code)
            ?.map(_store => {
                let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
                return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url }
            })

        let _current = !!params?.store
            ? _options?.filter(_store => !!_store?.value && params?.store?.split(',').some(_param => _param == _store.value))
            : [];

        return [_current, _options]
    }, [dataStore, params, currentValueChannel]);

    // const currentSource = useMemo(() => {
    //     let _current = !!params?.source
    //         ? OPTIONS_SOURCE?.filter(
    //             _source => !!_source?.value && params?.source?.split(',').some(_param => _param == _source.value)
    //         )
    //         : [];

    //     return _current
    // }, [params?.source, OPTIONS_SOURCE]);

    const disabledFutureDate = (date, selectDate) => {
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
                setValueRangeTime([dayjs().startOf('day').toDate(), dayjs().endOf('day').toDate()])
            }
        }, [params?.to, params?.from])

    return (<>
        <div className="warning__title mb-2 d-flex align-items-center text-info" style={{
            padding: "8px",
            background: "#3699ff3b",
            borderRadius: "4px"
        }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
            </svg>
            <span className="ml-2 fs-14" style={{ color: "#212121" }}>
                {formatMessage({ defaultMessage: 'Duy trì tỷ lệ giao hàng theo sàn: Shopee ≥ 85% | Tiktok ≥ 95%' })}
            </span>
        </div>
        <Card>
            <CardBody>
                <div className={`row align-items-center justify-content-between`}>
                    <div className='col-12'>
                        <div className='row'>
                            <div className="col-4 mb-4">
                                <div className='d-flex align-items-center'>
                                    <div className='col-3 ' style={{ textAlign: 'end' }}>
                                        <span className="" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Thời gian' })}</span>
                                    </div>
                                    <DatePicker
                                        className='w-100 custom-range-picker'
                                        format={"dd/MM/yyyy"}
                                        value={valueRangeTime?.[0]}
                                        style={{ color: '#ff5629 !important' }}
                                        disabledDate={disabledFutureDate}
                                        placeholder={"dd/MM/yyyy"}
                                        onClean={() => {
                                            setValueRangeTime([dayjs().startOf('day').toDate(), dayjs().endOf('day').toDate()])
                                        }}
                                        onChange={(value) => {
                                            let queryParams = {};
                                            const todayStart = dayjs().startOf('day');
                                            const todayEnd = dayjs().endOf('day');
                                            const start = !!value ? dayjs(value).startOf('day') : todayStart
                                            const end = !!value ? dayjs(value).endOf('day') : todayEnd
                                            setValueRangeTime([start, end]);
                                            if (!!value && (start.unix() !== todayStart.unix())) {
                                                let type;
                                                let type_filter;
                                                let type_filter_option;
                                                let [ltCreateTime, gtCreateTime] = [start.unix(), end.unix()];
                                                queryParams = { ...params, from: ltCreateTime, to: gtCreateTime, type, type_filter, type_filter_option };
                                            } else {
                                                queryParams = _.omit({ ...params }, ["to", "from", 'type', 'type_filter', 'type_filter_option']);
                                            }

                                            history.push(`${basePath}?${queryString.stringify(queryParams)}`.replace('%2C', '\,'));
                                        }}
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
                            <div className={'col-4 mb-4'}>
                                <div className='d-flex align-items-center'>
                                    <div className='col-3 ' style={{ textAlign: 'end' }}>
                                        <span className="" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Sàn' })}<span className='text-danger' > *</span></span>
                                    </div>
                                    <ReSelectStandalone
                                        options={optionsChannel}
                                        placeholder='Chọn sàn'
                                        isClearable
                                        value={currentValueChannel}
                                        isLoading={loadingStore}
                                        onChange={value => {
                                            history.push(`${basePath}?${queryString.stringify({
                                                ...params,
                                                channel: value?.value || '',
                                                store: null
                                            }).replace("%2C", ",")}`);
                                        }}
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
                            <div className={'col-4 mb-4'}>
                                <div className='d-flex align-items-center'>
                                    <div className='col-3 ' style={{ textAlign: 'end' }}>
                                        <span className="" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Gian hàng' })}</span>
                                    </div>
                                    <ReSelectStandalone
                                        value={currentStore}
                                        options={optionsStore}
                                        isMulti
                                        placeholder={!!currentValueChannel ? formatMessage({ defaultMessage: 'Tất cả' }) : formatMessage({ defaultMessage: "Chọn gian hàng" })}
                                        isClearable
                                        isLoading={loadingStore}
                                        onChange={value => {
                                            history.push(`${basePath}?${queryString.stringify({
                                                ...params,
                                                store: !value ? null : value?.map(_ => _?.value)?.join(",")
                                            })}`.replace('%2C', '\,'));
                                        }}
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
                            {/* <div className='col-4 mb-4' style={{ zIndex: 9 }}>
                                <div className='d-flex align-items-center'>
                                    <div className='col-3 ' style={{ textAlign: 'end' }}>
                                        <span className="" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Nguồn phát sinh' })}</span>
                                    </div>
                                    <Select
                                        value={currentSource}
                                        options={OPTIONS_SOURCE}
                                        components={animatedComponents}
                                        isMulti
                                        className='w-100 select-report-custom z-5'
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
                                        formatOptionLabel={(option, labelMeta) => {
                                            return <div>
                                                {option.label}
                                            </div>
                                        }}
                                    />
                                </div>
                            </div> */}
                        </div>
                        <div className='row mb-4 mx-0' style={{ justifyContent: "end" }}>
                            <Button
                                variant="primary"
                                size="large"
                                onClick={() => {
                                    onSearch()
                                }}
                                style={{ marginLeft: "auto", width: "120px" }}
                            >
                                {formatMessage({ defaultMessage: "Tìm kiếm" })}
                            </Button>
                        </div>
                    </div>
                </div>
            </CardBody>
        </Card>
    </>
    )
};
