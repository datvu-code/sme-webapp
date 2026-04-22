import React, { Fragment, memo, useEffect, useMemo, useRef, useState } from 'react';
import { useHistory, useLocation } from "react-router-dom";
import { useMutation, useQuery } from "@apollo/client";
import _, { omit } from 'lodash';
import { useToasts } from "react-toast-notifications";
import queryString from 'querystring';
import DateRangePicker from 'rsuite/DateRangePicker';
import dayjs from 'dayjs';
import query_sme_brands from '../../../../../graphql/query_sme_brands';
import { SEARCH_OPTIONS, TIME_TYPE } from '../../ProductsUIHelpers';
import { useIntl } from 'react-intl';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import query_smeWarehouse from '../../../../../graphql/query_smeWarehouse';
import { ReSelectStandalone, Input, Button } from '../../../../../ui/common';

const WarehouseRoutingFilter = () => {
    const { formatMessage } = useIntl();
    const location = useLocation()
    const history = useHistory()
    const params = queryString.parse(location.search.slice(1, 100000));
    const [valueRangeTime, setValueRangeTime] = useState(null);
    const [inputValue, setInputValue] = useState(params.q || '');
    const { addToast } = useToasts();

    // useEffect(() => {
    //     if (params?.gt || params?.lt) return;

    //     let rangeTimeConvert = [dayjs().subtract(6, 'day').startOf('day').toDate(), dayjs().endOf('day').toDate()];
    //         setValueRangeTime(rangeTimeConvert);
    //         history.push(`/products/warehouse-bill/list?${queryString.stringify({
    //             ...params,
    //             gt: dayjs().subtract(6, 'day').startOf('day').unix(),
    //             lt: dayjs().endOf('day').unix(),
    //         })}`)
    // }, [params?.lt, params?.gt, params?.type])
    const { data: dataWarehouse } = useQuery(query_smeWarehouse, {
        fetchPolicy: 'network-only',
        variables: {
            where: {
                status: { _eq: 10 },
                fulfillment_by: {
                    _in: [1, 4]
                }
            }
        }
    });

    const optionWarehouse = useMemo(() => {
        if (!dataWarehouse?.smeWarehouse?.data?.length) return []
        return dataWarehouse?.smeWarehouse?.data?.map(warehouse => ({
            value: warehouse?.id,
            label: warehouse?.name
        }))
    }, [dataWarehouse])

    const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network'
    });

    const optionBrands = useMemo(() => {
        if (!dataBrand?.sme_brands?.length) return []
        let _options = dataBrand?.sme_brands?.map(brand => {
            return { label: brand.name, value: brand.id }
        })
        return _options
    }, [dataBrand])

    const currentBrands = useMemo(
        () => {
            let parseParamsBrands = params?.brands?.split(',');
            let _current = optionBrands?.filter(
                _option => parseParamsBrands?.some(param => Number(param) == _option?.value)
            );

            return _current || []
        }, [params?.brands, optionBrands]
    );

    useMemo(
        () => {
            if (!params?.gt || !params?.lt) {
                let rangeTimeConvert = [dayjs().subtract(6, 'day').startOf('day').toDate(), dayjs().endOf('day').toDate()];
                setValueRangeTime(rangeTimeConvert);
                history.push(`/products/warehouse-routing/list?${queryString.stringify({
                    ...params,
                    gt: dayjs().subtract(6, 'day').startOf('day').unix(),
                    lt: dayjs().endOf('day').unix(),
                })}`)
                return
            };

            let rangeTimeConvert = [params?.gt, params?.lt]?.map(
                _range => new Date(_range * 1000)
            );
            setValueRangeTime(rangeTimeConvert);
        }, [params?.gt, params?.lt, params?.type]
    );

    const disabledFutureDate = (date) => {
        const tomorrow = new Date();
        tomorrow.setHours(0, 0, 0, 0); // Set time to the start of tomorrow
        tomorrow.setDate(tomorrow.getDate() + 1); // Move to tomorrow

        const selectedDate = new Date(date);
        selectedDate.setHours(0, 0, 0, 0); // Normalize the selected date to start of the day

        return selectedDate >= tomorrow; // Disable dates from tomorrow onwards
    };

    return (
        <Fragment>
            {/* <LoadingDialog show={loadingExport || loadingWarehouseBillAggregate || loadingProvider} /> */}
            <div className='row mb-4 d-flex align-items-center'>
                <div className='col-2 pr-0'>
                    <ReSelectStandalone
                        value={TIME_TYPE?.find(option => option?.value == params?.date_search_type) || TIME_TYPE[0]}
                        options={TIME_TYPE}
                        onChange={value => {
                            history.push(`/products/warehouse-routing/list?${queryString.stringify({
                                ...params,
                                page: 1,
                                date_search_type: value.value
                            })}`)
                        }}
                        formatOptionLabel={(option) => {
                            return <div>{option.label}</div>
                        }}
                    />
                </div>
                <div className='col-4 p-0'>
                    <DateRangePicker
                        className='custome__style__input__date '
                        style={{ width: '100%' }}
                        character={' - '}
                        format={'dd/MM/yyyy HH:mm'}
                        value={valueRangeTime}
                        disabledDate={disabledFutureDate}
                        placeholder={'dd/MM/yyyy HH:mm - dd/MM/yyyy HH:mm'}
                        placement={'bottomEnd'}
                        onChange={values => {
                            let queryParams = {};

                            if (!!values) {
                                if (dayjs(values[0]).unix() > dayjs(values[1]).unix()) {
                                    addToast(formatMessage({ defaultMessage: 'Thời gian bắt đầu không được lớn hơn thời gian kết thúc' }), { appearance: 'error' })
                                    return
                                }
                                let [gtCreateTime, ltCreateTime] = [dayjs(values[0]).unix(), dayjs(values[1]).unix()];

                                queryParams = {
                                    ...params,
                                    gt: gtCreateTime,
                                    lt: ltCreateTime
                                }
                            } else {
                                queryParams = _.omit({ ...params }, ['gt', 'lt'])
                            }
                            setValueRangeTime(values)
                            history.push(`/products/warehouse-routing/list?${queryString.stringify(queryParams)}`);
                        }}
                        // shouldDisableDate={!['po', 'vietful'].includes(params?.type) ? false : combine(allowedMaxDays(31), afterToday())}
                        locale={{
                            sunday: 'CN',
                            monday: 'T2',
                            tuesday: 'T3',
                            wednesday: 'T4',
                            thursday: 'T5',
                            friday: 'T6',
                            saturday: 'T7',
                            ok: 'Đồng ý',
                            today: 'Hôm nay',
                            yesterday: 'Hôm qua',
                            hours: 'Giờ',
                            minutes: 'Phút',
                            seconds: 'Giây',
                            formattedMonthPattern: 'MM/yyyy',
                            formattedDayPattern: 'dd/MM/yyyy',
                            last7Days: '7 ngày qua'
                        }}
                    />
                </div>

                <div className='col-3' style={{ zIndex: 95 }}>
                    <ReSelectStandalone
                        placeholder={formatMessage({ defaultMessage: 'Kho chuyển' })}
                        isClearable
                        value={optionWarehouse?.filter(item => params?.warehouseIdOut?.split(',')?.includes(String(item?.value))) || []}
                        options={optionWarehouse}
                        isMulti
                        onChange={values => {
                            if (!values?.length) {
                                history.push(`/products/warehouse-routing/list?${queryString.stringify(
                                    _.omit({
                                        ...params,
                                    }, ['warehouseIdOut'])
                                )}`)
                                return
                            }
                            history.push(`/products/warehouse-routing/list?${queryString.stringify({
                                ...params,
                                page: 1,
                                warehouseIdOut: values.map(item => item?.value)?.join(',')
                            })}`.replaceAll('%2C', ','))
                        }}
                    />
                </div>
                <div className='col-3' style={{ zIndex: 95 }}>
                    <ReSelectStandalone
                        placeholder={formatMessage({ defaultMessage: 'Kho nhận' })}
                        isClearable
                        value={optionWarehouse?.filter(item => params?.warehouseIdIn?.split(',')?.includes(String(item?.value))) || []}
                        options={optionWarehouse}
                        isMulti
                        onChange={values => {
                            if (!values?.length) {
                                history.push(`/products/warehouse-routing/list?${queryString.stringify(
                                    _.omit({
                                        ...params,
                                    }, ['warehouseIdIn'])
                                )}`)
                                return
                            }
                            history.push(`/products/warehouse-routing/list?${queryString.stringify({
                                ...params,
                                page: 1,
                                warehouseIdIn: values.map(item => item?.value)?.join(',')
                            })}`.replaceAll('%2C', ','))
                        }}
                    />
                </div>
            </div>
            <div className='row mb-4'>
                <div className='col-2 pr-0' style={{ zIndex: 2 }}>
                    <ReSelectStandalone
                        value={SEARCH_OPTIONS?.find(item => item?.value == params?.search_type) || SEARCH_OPTIONS[0]}
                        options={SEARCH_OPTIONS}
                        onChange={value => {
                            history.push(`/products/warehouse-routing/list?${queryString.stringify({
                                ...params,
                                page: 1,
                                search_type: value.value
                            })}`)
                        }}
                        formatOptionLabel={(option) => {
                            return <div>{option.label}</div>
                        }}
                    />
                </div>
                <div className="col-4 p-0">
                    <Input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={_.find(SEARCH_OPTIONS, _bill => _bill.value == params?.search_type)?.placeholder || SEARCH_OPTIONS[0].placeholder}
                        leftIcon={
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="11" cy="11" r="8"></circle>
                                <path d="m21 21-4.35-4.35"></path>
                            </svg>
                        }
                        onBlur={(e) => {
                            history.push(`/products/warehouse-routing/list?${queryString.stringify({
                                ...params,
                                page: 1,
                                q: e.target.value
                            })}`)
                        }}
                        onKeyDown={e => {
                            if (e.keyCode == 13) {
                                history.push(`/products/warehouse-routing/list?${queryString.stringify({
                                    ...params,
                                    page: 1,
                                    q: e.target.value
                                })}`)
                            }
                        }}
                    />
                </div>
                <div className='col-3'>
                    <ReSelectStandalone
                        placeholder={formatMessage({ defaultMessage: 'Chọn nhãn quản lý' })}
                        isClearable
                        style={{ zIndex: 10 }}
                        value={currentBrands}
                        options={optionBrands}
                        isMulti
                        isLoading={loadingBrand}
                        onChange={values => {
                            if (values?.length) {
                                history.push(`/products/warehouse-routing/list?${queryString.stringify({
                                    ...params,
                                    page: 1,
                                    brands: values?.map(value => value.value)?.join(','),
                                })}`.replaceAll('%2C', '\,'))
                            } else {
                                history.push(`/products/warehouse-routing/list?${queryString.stringify(omit({
                                    ...params,
                                    page: 1,
                                }, ['brands']))}`)
                            }
                        }}
                        formatOptionLabel={(option) => {
                            return <div>{option.label}</div>
                        }}
                    />
                </div>
            </div>
        </Fragment>
    )
};

export default memo(WarehouseRoutingFilter);