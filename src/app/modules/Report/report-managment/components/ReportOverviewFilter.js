import React, { memo, useMemo, useState } from 'react';
import {
    Card,
    CardBody,
} from "../../../../../_metronic/_partials/controls";
import Select from "react-select";
import _ from 'lodash';
import queryString from 'querystring';
import { useLocation, useHistory } from "react-router-dom";
import makeAnimated from 'react-select/animated';
import { useIntl, FormattedMessage } from 'react-intl';
import dayjs from 'dayjs';
import { useReportManagementUIContext } from '../ReportManagementContext';
import { REPORT_OPTIONS } from '../ReportManagementUIHelper';

const animatedComponents = makeAnimated();

export default memo(() => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const {dataStore, loadingStore, dataMonthYear, loadingDataMonthYear} = useReportManagementUIContext()
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const currentYear = dayjs().year();
    const currentMonth = dayjs().month();

    const [currentStore, optionsStore] = useMemo(() => {
        let _options = dataStore?.sc_stores?.map(_store => {
                let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
                return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url }
            }) || [];

        let _current = !!params?.stores
            ? _options.filter(_store => !!_store?.value && params?.stores?.split(',')?.map(st => +st)?.includes(_store.value))
            : [];

        return [_current, _options]
    }, [dataStore, params]);

    const yearOptions = useMemo(() => {
        if (!loadingDataMonthYear && dataMonthYear?.dimReportDateOption?.success) {
            const uniqueYears = Array.from(new Set(dataMonthYear?.dimReportDateOption?.options?.map(option => option.year)));
            return uniqueYears.map(year => ({
                label: year,
                value: year
            }));
        }
        return [];
    }, [loadingDataMonthYear, dataMonthYear]);

    const monthOptions = useMemo(() => {
        if (!loadingDataMonthYear && dataMonthYear?.dimReportDateOption?.success) {
            const uniqueMonths = Array.from(new Set(dataMonthYear?.dimReportDateOption?.options?.map(option => option.month)));
            return uniqueMonths.map(month => ({
                label: `Tháng ${month}`,
                value: month
            }));
        }
        return [];
    }, [loadingDataMonthYear, dataMonthYear]);

    return (
        <Card>
            <CardBody>
                <div className='row mt-3'>
                    <div className={'col-5'}>
                        <div className='d-flex align-items-center'>
                            <span className="mr-4" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Gian hàng' })}</span>
                            <Select
                                value={currentStore}
                                options={optionsStore}
                                components={animatedComponents}
                                className='w-100 select-report-custom'
                                placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                                isLoading={loadingStore}
                                isClearable
                                isMulti
                                onChange={values => {
                                    const stores = values?.length > 0 ? _.map(values, 'value')?.join(',') : undefined;

                                    history.push(`/report/managment?${queryString.stringify({ ...params, stores: stores })}`.replaceAll('%2C', '\,'))
                                }}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div>
                                        {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                        {option.label}
                                    </div>
                                }}
                            />
                        </div>
                    </div>
                    <div className={'col-2'}>
                        <div className='d-flex align-items-center'>
                            <span className="mr-4" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Năm' })}</span>
                            <Select
                                value={!!params?.year ? yearOptions?.find(
                                    year => {
                                        return year?.value == params?.year
                                    }
                                ) : {label: currentYear, value: currentYear}}
                                options={yearOptions}
                                components={animatedComponents}
                                className='w-100 select-report-custom'
                                placeholder={formatMessage({ defaultMessage: 'Năm' })}
                                onChange={value => {
                                    let queryParams
                                    if (value?.value == currentYear) {
                                        queryParams = {...params, year: currentYear, month: currentMonth + 1};
                                    } else {
                                        queryParams = {...params, year: value?.value};
                                    }
                                    history.push(`/report/managment?${queryString.stringify(queryParams)}`)
                                }}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div>
                                        {option.label}
                                    </div>
                                }}
                            />
                        </div>
                    </div>
                    <div className={'col-2'}>
                        <div className='d-flex align-items-center'>
                            <span className="mr-4" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Tháng' })}</span>
                            <Select
                                value={!!params?.month ? monthOptions?.find(
                                    month => {
                                        return month?.value == params?.month
                                    }
                                ) : {label: `Tháng ${currentMonth + 1}`, value: currentMonth + 1}}
                                options={monthOptions}
                                components={animatedComponents}
                                className='w-100 select-report-custom'
                                placeholder={formatMessage({ defaultMessage: 'Tháng' })}
                                onChange={value => {            
                                    let queryParams = {...params, month: value?.value};
                                    history.push(`/report/managment?${queryString.stringify(queryParams)}`)
                                }}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div>
                                        {option.label}
                                    </div>
                                }}
                            />
                        </div>
                    </div>
                    <div className={'col-3'}>
                        <div className='d-flex align-items-center'>
                            <span className="mr-4" style={{ minWidth: 'fit-content' }}>{formatMessage({ defaultMessage: 'Loại' })}</span>
                            <Select
                                value={!!params?.type ? REPORT_OPTIONS?.find(
                                    opt => {
                                        return opt?.value == params?.type
                                    }
                                ) : {
                                    value: 1,
                                    label: 'Tuần'
                                }}
                                options={REPORT_OPTIONS}
                                components={animatedComponents}
                                className='w-100 select-report-custom'
                                placeholder={formatMessage({ defaultMessage: 'Loại' })}
                                onChange={value => {            
                                    let queryParams = {...params, type: value?.value};
                                    history.push(`/report/managment?${queryString.stringify(queryParams)}`)
                                }}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div>
                                        {option.label}
                                    </div>
                                }}
                            />
                        </div>
                    </div>
                </div>
            </CardBody>
        </Card>
    )
});
