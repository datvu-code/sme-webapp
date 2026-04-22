import React, { Fragment, memo, useMemo, useState } from 'react';
import { useHistory, useLocation } from "react-router-dom";
import { useQuery } from "@apollo/client";
import _ from 'lodash';
import { useToasts } from "react-toast-notifications";
import queryString from 'querystring';
import DateRangePicker from 'rsuite/DateRangePicker';
import dayjs from 'dayjs';
import { useIntl } from 'react-intl';
import { map } from 'lodash';
import query_sme_brands from '../../../../../graphql/query_sme_brands';
import LoadingDialog from '../../../Products/product-new/LoadingDialog';
import { PROTOCOL_IN, SEARCH_OPTIONS_BILL_PO, SEARCH_OPTIONS_PO } from '../../WarehouseBillsUIHelper';
import query_smeWarehouse from '../../../../../graphql/query_smeWarehouse';
import { Card, CardBody } from '../../../../../_metronic/_partials/controls';
import { Input, ReSelectStandalone } from '@/ui/common';

const { allowedMaxDays, afterToday, combine } =
  DateRangePicker;

const POBillFilter = () => {
    const { formatMessage } = useIntl();
    const location = useLocation()
    const history = useHistory()
    const params = queryString.parse(location.search.slice(1, 100000));
    const [valueRangeTime, setValueRangeTime] = useState(null);
    const [inputValue, setInputValue] = useState(params.q || '');
    const { addToast } = useToasts();

    const { data: dataWarehouse, loading: loadingDataWh } = useQuery(query_smeWarehouse, {
        fetchPolicy: 'network-only',
        variables: {
            where: {
                status: {_eq: 10}
            }
        }
    });

    const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network'
    });

    const optionBrands = useMemo(() => {
        if(!dataBrand?.sme_brands?.length) return []
        let _options = dataBrand?.sme_brands?.map(brand => {
            return { label: brand.name, value: brand.id}
        })
        return _options
    }, [dataBrand])

    const currentBrands = useMemo(
        () => {
            let parseParamsBrands = params?.brands?.split(',');
            let _current = optionBrands?.filter(
                _option => parseParamsBrands?.some(param => Number(param) == _option?.value)
            );
            return _current || [];
        }, [params?.brands, optionBrands]
    );

    const optionsDateSearch = useMemo(() => _.map(SEARCH_OPTIONS_BILL_PO, _b => ({ value: _b.value, label: _b.label })), []);
    const optionsSearchType = useMemo(() => _.map(SEARCH_OPTIONS_PO, _b => ({ value: _b.value, label: _b.label })), []);
    const warehouseOptions = useMemo(() => {
        const list = params?.type === 'kiotviet'
            ? dataWarehouse?.smeWarehouse?.data?.filter(wh => wh?.fulfillment_by === 3) ?? []
            : dataWarehouse?.smeWarehouse?.data ?? [];
        return list.map(_item => ({ value: _item?.id, label: _item?.name }));
    }, [params?.type, dataWarehouse?.smeWarehouse?.data]);

    useMemo(
        () => {
            if (!params?.gt || !params?.lt) return;

            let rangeTimeConvert = [params?.gt, params?.lt]?.map(
                _range => new Date(_range * 1000)
            );
            setValueRangeTime(rangeTimeConvert);
        }, [params?.gt, params?.lt, params?.type]
    );

    const disabledFutureDate = (date) => {
        const today = new Date();
        return date > today;
    };

    return (
        <Fragment>
            <LoadingDialog show={loadingBrand || loadingDataWh} />
            <Card className="mb-0">
                <CardBody className="tw-p-4">
                    {/* Hàng 1: [Loại thời gian + DateRangePicker] (không gap) | 8px | Kho | 8px | Nhãn quản lý */}
                    <div className="tw-flex tw-flex-wrap tw-items-center tw-gap-2 tw-mb-4">
                        <div className="tw-flex tw-items-center tw-gap-0 tw-flex-1 tw-min-w-0">
                            <div style={{ width: 200, flexShrink: 0 }}>
                                <ReSelectStandalone
                                    isFilter
                                    value={optionsDateSearch.find(_b => _b?.value === params?.date_search_type) ?? optionsDateSearch[0]}
                                    options={optionsDateSearch}
                                    onChange={(opt) => {
                                        history.push(`/products/po-bill/list?${queryString.stringify({ ...params, page: 1, date_search_type: opt?.value ?? SEARCH_OPTIONS_BILL_PO[0]?.value })}`);
                                    }}
                                    placeholder={formatMessage({ defaultMessage: 'Loại thời gian' })}
                                    className="tw-rounded-r-none"
                                />
                            </div>
                            <div className="tw-flex-1 tw-min-w-[200px]" style={{ minWidth: 280 }}>
                                <DateRangePicker
                                className="custome__style__input__date tw-w-full tw-h-8"
                                style={{ width: '100%', height: 32 }}
                                character=" - "
                                format="dd/MM/yyyy HH:mm"
                                value={valueRangeTime}
                                disabledDate={disabledFutureDate}
                                placeholder="dd/MM/yyyy HH:mm - dd/MM/yyyy HH:mm"
                                placement="bottomEnd"
                                onChange={(values) => {
                                    if (!values) {
                                        setValueRangeTime(null);
                                        history.push(`/products/po-bill/list?${queryString.stringify(_.omit({ ...params }, ['gt', 'lt']))}`);
                                        return;
                                    }
                                    if (dayjs(values[0]).unix() > dayjs(values[1]).unix()) {
                                        addToast(formatMessage({ defaultMessage: 'Thời gian bắt đầu không được lớn hơn thời gian kết thúc' }), { appearance: 'error' });
                                        return;
                                    }
                                    setValueRangeTime(values);
                                    history.push(`/products/po-bill/list?${queryString.stringify({ ...params, gt: dayjs(values[0]).unix(), lt: dayjs(values[1]).unix() })}`);
                                }}
                                shouldDisableDate={combine(allowedMaxDays(31), afterToday())}
                                locale={{
                                    sunday: 'CN', monday: 'T2', tuesday: 'T3', wednesday: 'T4', thursday: 'T5', friday: 'T6', saturday: 'T7',
                                    ok: 'Đồng ý', today: 'Hôm nay', yesterday: 'Hôm qua', hours: 'Giờ', minutes: 'Phút', seconds: 'Giây',
                                    formattedMonthPattern: 'MM/yyyy', formattedDayPattern: 'dd/MM/yyyy', last7Days: '7 ngày qua'
                                }}
                            />
                            </div>
                        </div>
                        <div className="tw-flex-1 tw-min-w-[140px]" style={{ maxWidth: 220, zIndex: 95 }}>
                            <ReSelectStandalone
                                placeholder={formatMessage({ defaultMessage: 'Kho' })}
                                isClearable
                                value={warehouseOptions.find(_item => _item?.value == params?.warehouseId) ?? null}
                                options={warehouseOptions}
                                onChange={(opt) => {
                                    if (!opt) history.push(`/products/po-bill/list?${queryString.stringify(_.omit({ ...params }, ['warehouseId']))}`);
                                    else history.push(`/products/po-bill/list?${queryString.stringify({ ...params, page: 1, warehouseId: opt.value })}`);
                                }}
                                isLoading={loadingDataWh}
                            />
                        </div>
                        <div className="tw-flex-1 tw-min-w-[140px]" style={{ maxWidth: 220, zIndex: 10 }}>
                            <ReSelectStandalone
                                placeholder={formatMessage({ defaultMessage: 'Chọn nhãn quản lý' })}
                                isClearable
                                isMulti
                                value={currentBrands}
                                options={optionBrands}
                                onChange={(vals) => {
                                    const brandPush = vals?.length > 0 ? map(vals, 'value').join(',') : undefined;
                                    history.push(`/products/po-bill/list?${queryString.stringify({ ...params, page: 1, brands: brandPush })}`);
                                }}
                            />
                        </div>
                    </div>
                    {/* Hàng 2: [Loại tìm kiếm + Input] (không gap) | 8px | Hình thức */}
                    <div className="tw-flex tw-flex-wrap tw-items-center tw-gap-2">
                        <div className="tw-flex tw-items-center tw-gap-0 tw-flex-1 tw-min-w-0">
                            <div style={{ width: 200, flexShrink: 0, zIndex: 2 }}>
                                <ReSelectStandalone
                                    isFilter
                                    value={optionsSearchType.find(_b => _b?.value === params?.search_type) ?? optionsSearchType[0]}
                                    options={optionsSearchType}
                                    onChange={(opt) => {
                                        history.push(`/products/po-bill/list?${queryString.stringify({ ...params, page: 1, search_type: opt?.value ?? SEARCH_OPTIONS_PO[0]?.value })}`);
                                    }}
                                    placeholder={formatMessage({ defaultMessage: 'Loại tìm kiếm' })}
                                />
                            </div>
                            <div className="tw-flex-1 tw-min-w-[200px]" style={{ minWidth: 240 }}>
                                <Input
                                isFilterWithSelect
                                className="tw-rounded-l-none"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onBlurChange={(val) => {
                                    history.push(`/products/po-bill/list?${queryString.stringify({ ...params, page: 1, q: val ?? '' })}`);
                                }}
                                onKeyDown={(e) => {
                                    if (e.keyCode === 13) history.push(`/products/po-bill/list?${queryString.stringify({ ...params, page: 1, q: e.target.value ?? '' })}`);
                                }}
                                placeholder={formatMessage(_.find(SEARCH_OPTIONS_PO, _b => _b.value == params?.search_type)?.placeholder || SEARCH_OPTIONS_PO[0]?.placeholder)}
                                rightIcon={<i className="flaticon2-search-1 icon-md tw-text-text-secondary" />}
                            />
                            </div>
                        </div>
                        <div className="tw-flex-1 tw-min-w-[140px]" style={{ maxWidth: 220 }}>
                            <ReSelectStandalone
                                placeholder={formatMessage({ defaultMessage: 'Hình thức' })}
                                isClearable
                                value={_.find(PROTOCOL_IN, _item => _item?.value == params?.protocol) ?? null}
                                options={PROTOCOL_IN}
                                onChange={(opt) => {
                                    if (!opt) history.push(`/products/po-bill/list?${queryString.stringify(_.omit({ ...params }, ['protocol']))}`);
                                    else history.push(`/products/po-bill/list?${queryString.stringify({ ...params, page: 1, protocol: opt.value })}`);
                                }}
                            />
                        </div>
                    </div>
                </CardBody>
            </Card>
        </Fragment>
    )
};

export default memo(POBillFilter);