import clsx from 'clsx';
import dayjs from 'dayjs';
import omit from 'lodash/omit';
import sum from 'lodash/sum';
import queryString from 'querystring';
import React, { Fragment, memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useIntl } from "react-intl";
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { useSelector } from 'react-redux';
import { useHistory, useLocation } from "react-router-dom";
import StoreLackOrderDialog from "../../order-list/StoreLackOrderDialog";
import OrderCount from './OrderCount';
import query_listOrderCheckingQuantity from '../../../../../graphql/query_listOrderCheckingQuantity';
import { useQuery } from '@apollo/client';
import DateRangePicker from "rsuite/DateRangePicker";
import { optionsSearchByTimes } from '../../OrderUIHelpers';
import { SOURCE } from '../../source';
import Card from '../../../../../ui/common/Card';
import Tab from '../../../../../ui/common/Tab';
import { Checkbox, Input, RadioButtonGroup, ReSelectStandalone, Tooltip as CommonTooltip, Button } from '../../../../../ui/common';
import {
    OPTION_ORDER_BY,
    OPTIONS_SEARCH,
    OPTIONS_TYPE_PARCEL,
    PICKING_LIST_PRINT_STATUS,
    PRINT_CODE_XK,
    SHIPPING_LABEL_PRINT_STATUS,
    STATUS_ORDER,
    WAREHOUSE_EXPORT_PRINT_STATUS,
    PACKING,
    PACKED,
    READY_TO_SHIP,
    PRODUCT_NAME,
    MULTI_VALUE_SEARCH_TYPES,
} from '../constants/constant';
import { AlertTriangleIcon, InfoCircleLineIcon, ReloadIcon, SortDownIcon, SortUpIcon } from '../icons';

const OrderFilter = memo(({
    type, whereCondition, ids, coReloadOrder, currentStore,
    optionStores, optionsShippingUnit, currentShippingUnit,
    mappingSmeWarehouse, orderHandleBatch, getOrderLoading,
    skipCount, dataStore, setValueRangeTime, typeSearchTime, valueRangeTime
}) => {
    const user = useSelector((state) => state.auth.user);
    const location = useLocation();
    const history = useHistory();
    const paramsquery = queryString.parse(location.search.slice(1, 100000));
    const { is_check_status, ...params } = paramsquery
    const [searchType, setSearchType] = useState(PRODUCT_NAME);
    const { formatMessage } = useIntl()


    const optionsSearchByType = useMemo(() => {
        if (params?.type == PACKING) {
            return OPTIONS_SEARCH?.filter(option => option?.value != PRINT_CODE_XK)
        }
        if (params?.type == PACKED) {
            return OPTIONS_SEARCH
        }
        return OPTIONS_SEARCH?.slice(0, -2)
    }, [OPTIONS_SEARCH, params?.type])

    const getSearchLabelLowercase = useCallback((searchValue) => {
        const searchOption = OPTIONS_SEARCH?.find(({ value }) => value == searchValue);
        const optionLabelText = searchOption?.labelText;
        const optionLabel = searchOption?.label;
        const rawLabelText = optionLabelText
            ?? (typeof optionLabel == 'string'
                ? optionLabel
                : optionLabel?.props?.defaultMessage);

        if (typeof rawLabelText == 'string') return rawLabelText.toLocaleLowerCase();
        if (typeof rawLabelText == 'number') return `${rawLabelText}`.toLocaleLowerCase();
        return '';
    }, []);

    const placeholderInput = useMemo(() => {
        const labelLowercase = getSearchLabelLowercase(searchType);
        return labelLowercase ? `Nhập ${labelLowercase}` : 'Nhập';
    }, [searchType, getSearchLabelLowercase])

    const [currentStatus, setCurrentStatus] = useState(STATUS_ORDER[0]?.value || ['not_error'])

    const [dialogLackOrder, setDialogLackOrder] = useState(false);

    const [search, setSearch] = useState('');

    const [inVanDon, setInVanDon] = useState(false);

    const [inPhieuXuat, setInPhieuXuat] = useState(false);

    const [inPhieuTongHop, setInPhieuTongHop] = useState(false);

    const [orderBy, setOrderBy] = useState(OPTION_ORDER_BY[0]);

    const [sort, setSort] = useState('asc');

    useEffect(() => {
        setSearch(params.q)
    }, [params.q]);

    useMemo(() => {
        setInVanDon(SHIPPING_LABEL_PRINT_STATUS.find(element => element.value == params?.in_van_don) || false)
    }, [params?.in_van_don]);


    useMemo(() => {
        setOrderBy(OPTION_ORDER_BY.find(element => element.value == params?.order_by) ?? OPTION_ORDER_BY[0])
    }, [params?.order_by]);


    useMemo(() => {
        setInPhieuXuat(WAREHOUSE_EXPORT_PRINT_STATUS.find(element => element.value == params?.in_phieu_xuat_kho) || false)
    }, [params?.in_phieu_xuat_kho]);

    useMemo(() => {
        setInPhieuTongHop(PICKING_LIST_PRINT_STATUS.find(element => element.value == params?.in_phieu_tong_hop) || false)
    }, [params?.in_phieu_tong_hop]);

    useMemo(() => {
        setSort(params?.sort ?? 'desc')
    }, [params?.sort]);

    useMemo(() => {
        if (!params.status) {
            setCurrentStatus(STATUS_ORDER[0]?.value)
            return
        }
        setCurrentStatus([params.status])
    }, [params?.status]);

    const param_type = useMemo(() => {
        if (!!params?.type) return params?.type
        return READY_TO_SHIP
    }, [params?.type])

    const { data: dataListOrderCheckingQuantity, loading: loadingListOrderChecking } = useQuery(query_listOrderCheckingQuantity, {
        fetchPolicy: 'cache-and-network'
    });

    const listOrderCheckingQuantity = useMemo(() => {
        return dataListOrderCheckingQuantity?.listOrderCheckingQuantity?.map(item => {
            const channelDetail = dataStore?.op_connector_channels?.find(cn => cn?.code == item?.connector_channel_code)
            const storeDetail = dataStore?.sc_stores?.find(store => store?.id == item?.store_id)
            return {
                ...item,
                img: channelDetail?.logo_asset_url,
                name: storeDetail?.name
            }
        })

    }, [dataStore, dataListOrderCheckingQuantity])

    const listOrderCheckingView = useMemo(() => {
        const viewTick = !sum(listOrderCheckingQuantity?.map(order => order?.local_quantity - order?.seller_quantity)) ? <>
            <span className="mx-2 tw-f">{formatMessage({ defaultMessage: 'Tất cả đơn hàng đã được cập nhật' })}</span>
        </> :
            <>
                {/* <AlertTriangleIcon /> */}
                <span className="mx-2" style={{ color: '#FF0000', fontWeight: '600' }}>{formatMessage({ defaultMessage: `Cập nhật thiếu đơn hàng ({amount})` }, { amount: sum(listOrderCheckingQuantity?.map(order => order?.local_quantity - order?.seller_quantity)) })}</span>
            </>
        return (
            <div className='tw-flex tw-items-center tw-gap-2'>
                <span className="tw-flex tw-items-center tw-gap-2">
                    <span className={`tw-inline-block tw-w-2 tw-h-2 tw-rounded-full ${!sum(listOrderCheckingQuantity?.map(order => order?.local_quantity - order?.seller_quantity)) ? 'tw-bg-green-600' : 'tw-bg-red-500'}`}></span>
                    {viewTick}
                </span>
                <span className='tw-text-gray-500 tw-font-medium'>•</span>
                <span className="mx-2 d-flex align-items-center" style={{ color: 'gray' }}>
                    {listOrderCheckingQuantity?.length > 0 ?
                        dayjs(listOrderCheckingQuantity?.reduce((a, b) => a?.updated_at?.localeCompare(b?.updated_at) > 0 ? a : b)?.updated_at).format('HH:mm DD/MM/YYYY')
                        : "--"}
                </span>
                <ReloadIcon onClick={() => setDialogLackOrder(true)} style={{ cursor: 'pointer' }} />
            </div>
        )
    }, [listOrderCheckingQuantity])

    const optionSelect = [
        { key: "order_scan_packing_view", value: 1, label: formatMessage({ defaultMessage: 'Quét đóng gói' }) },
        {
            key: "order_scan_delivery_view", value: 2, label: formatMessage({ defaultMessage: 'Quét xác nhận đóng gói' })
        }].filter(item => (!user?.is_subuser || [item?.key]?.some(key => user?.permissions?.includes(key))))
    const disabledFutureDate = useCallback((date) => {
        const unixDate = dayjs(date).unix();
        const fromDate = dayjs().startOf('day').add(-90, 'day').unix();
        const toDate = !!params?.is_old_order
            ? dayjs().endOf('day').add(-90, 'day').unix()
            : dayjs().endOf("day").add(1, 'day').unix();

        if (params?.search_time_type == 'tts_expired') return unixDate < fromDate
        return !!params?.is_old_order
            ? unixDate > toDate
            : (unixDate < fromDate || unixDate > toDate);
    }, [params?.is_old_order, params?.search_time_type]);

    const warehouseOptions = useMemo(() => {
        return (mappingSmeWarehouse || []).map((wh) => ({
            value: `${wh?.id}`,
            label: wh?.name,
            secondaryLabel: `(${wh?.number_package || 0})`
        }));
    }, [mappingSmeWarehouse]);

    const warehouseIdParam = params?.warehouse_id;

    const currentWarehouseId = useMemo(() => {
        if (!!warehouseIdParam) return `${warehouseIdParam}`;
        const defaultWarehouse = mappingSmeWarehouse?.find(wh => wh?.is_default);
        if (defaultWarehouse?.id != null) return `${defaultWarehouse.id}`;
        if (mappingSmeWarehouse?.[0]?.id != null) return `${mappingSmeWarehouse?.[0]?.id}`;
        return '';
    }, [warehouseIdParam, mappingSmeWarehouse]);

    const optionStoreSelect = useMemo(() => {
        return (optionStores || []).map((store) => ({
            value: `${store?.value}`,
            label: store?.label,
            secondaryLabel: `(${store?.number_package || 0})`,
            icon: store?.logo
        }));
    }, [optionStores]);

    const currentStoreId = useMemo(() => {
        const activeStore = currentStore?.[0]?.value ?? optionStores?.[0]?.value;
        if (activeStore == null) return '';
        return `${activeStore}`;
    }, [currentStore, optionStores]);

    const shippingUnitOptions = useMemo(() => {
        return (optionsShippingUnit || []).map((shippingUnit) => ({
            value: `${shippingUnit?.value}`,
            label: shippingUnit?.label,
            secondaryLabel: `(${shippingUnit?.number_package || 0})`
        }));
    }, [optionsShippingUnit]);

    const currentShippingUnitId = useMemo(() => {
        const activeShippingUnit = currentShippingUnit?.[0]?.value ?? optionsShippingUnit?.[0]?.value;
        if (activeShippingUnit == null) return '';
        return `${activeShippingUnit}`;
    }, [currentShippingUnit, optionsShippingUnit]);

    const pushListBatchQuery = useCallback((nextParams) => {
        history.push(`/orders/list-batch?${queryString.stringify(nextParams)}`);
    }, [history]);

    const searchTimeValue = useMemo(() => {
        return optionsSearchByTimes.find((_op) => _op.value == typeSearchTime);
    }, [optionsSearchByTimes, typeSearchTime]);

    const searchTypeValue = useMemo(() => {
        return !!params?.search_type ? optionsSearchByType.find((_op) => _op.value == searchType) : optionsSearchByType[0];
    }, [params?.search_type, optionsSearchByType, searchType]);

    const defaultSearchPlaceholder = useMemo(() => {
        return `Nhập ${getSearchLabelLowercase(optionsSearchByType[0]?.value)}`;
    }, [optionsSearchByType, getSearchLabelLowercase]);

    const searchInputPlaceholder = useMemo(() => {
        return !!params?.search_type ? placeholderInput : defaultSearchPlaceholder;
    }, [params?.search_type, placeholderInput, defaultSearchPlaceholder]);

    const searchTooltipContent = useMemo(() => {
        const shouldShowTooltip = MULTI_VALUE_SEARCH_TYPES.includes(params?.search_type);
        if (!shouldShowTooltip) return '';
        return formatMessage(
            { defaultMessage: 'Tìm 1 hoặc nhiều {option}, cách nhau bởi dấu "," hoặc dấu cách' },
            { option: OPTIONS_SEARCH.find(op => op.value == params?.search_type)?.label }
        );
    }, [params?.search_type, formatMessage]);

    const showPrintStatusSection = useMemo(() => {
        return param_type == PACKING || param_type == PACKED || param_type == READY_TO_SHIP;
    }, [param_type]);

    const showShippingLabelPrintSelect = useMemo(() => {
        return param_type != READY_TO_SHIP;
    }, [param_type]);

    const showReloadAction = useMemo(() => {
        return orderHandleBatch?.order?.source != SOURCE.MANUAL
            && orderHandleBatch?.order?.source != SOURCE.SOCIAL
            && !getOrderLoading;
    }, [orderHandleBatch?.order?.source, getOrderLoading]);

    const showScanOption = useMemo(() => {
        return param_type == PACKING && optionSelect?.length > 0;
    }, [param_type, optionSelect]);

    const selectedOrderIds = useMemo(() => {
        return ids.map(_ord => _ord?.order?.id);
    }, [ids]);

    const isReloadDisabled = useMemo(() => ids?.length == 0, [ids]);

    const showStatusTabs = useMemo(() => type != PACKED, [type]);

    const statusTabs = useMemo(() => {
        if (type !== READY_TO_SHIP) {
            return STATUS_ORDER.filter(
                (tb) =>
                    tb.value != 'wait_shipping_carrier' &&
                    tb.value != 'creating_shipping_label'
            );
        }

        return STATUS_ORDER.filter(
            (tb) =>
                tb.value != 'pickup_retry' &&
                tb.value != 'not_document'
        );
    }, [type]);

    const handleWarehouseChange = useCallback((warehouseId) => {
        pushListBatchQuery(omit({ ...params, page: 1, warehouse_id: warehouseId }, ['stores', 'shipping_unit']));
    }, [pushListBatchQuery, params]);

    const handleStoreChange = useCallback((storeId) => {
        pushListBatchQuery(omit({ ...params, page: 1, stores: storeId }, ['shipping_unit', 'payments']));
    }, [pushListBatchQuery, params]);

    const handleShippingUnitChange = useCallback((shippingUnitId) => {
        pushListBatchQuery(omit({ ...params, page: 1, shipping_unit: shippingUnitId }));
    }, [pushListBatchQuery, params]);

    const handleSearchTimeTypeChange = useCallback((value) => {
        if (!!value) {
            history.push(`${location.pathname}?${queryString.stringify({ ...params, search_time_type: value.value })}`);
        }
    }, [history, location.pathname, params]);

    const handleRangeTimeChange = useCallback((values) => {
        let queryParams = {};
        if (!!values) {
            let [gtCreateTime, ltCreateTime] = [
                dayjs(values[0]).second(0).unix(),
                dayjs(values[1]).second(59).unix(),
            ];
            queryParams = omit({ ...params, page: 1, gt: gtCreateTime, lt: ltCreateTime }, ["shipping_unit", "payments"]);
            let rangeTimeConvert = [gtCreateTime, ltCreateTime]?.map((_range) => new Date(_range * 1000));
            setValueRangeTime(rangeTimeConvert);
        } else {
            queryParams = omit({ ...params, page: 1 }, ["shipping_unit", "payments", "gt", "lt"]);
        }
        history.push(`${location.pathname}?${queryString.stringify(queryParams)}`);
    }, [history, location.pathname, params, setValueRangeTime]);

    const handleSearchTypeChange = useCallback((value) => {
        if (!!value) {
            history.push(`${location.pathname}?${queryString.stringify({ ...params, search_type: value.value })}`);
            setSearchType(value.value);
        }
    }, [history, location.pathname, params]);

    const handleSearchInputChange = useCallback((e) => {
        setSearch(e.target.value);
    }, []);

    const handleSearchInputSubmit = useCallback((inputValue) => {
        pushListBatchQuery({ ...params, page: 1, q: inputValue });
    }, [pushListBatchQuery, params]);

    const handleSearchInputBlur = useCallback((e) => {
        handleSearchInputSubmit(e.target.value);
    }, [handleSearchInputSubmit]);

    const handleSearchInputKeyDown = useCallback((e) => {
        if (e.key === 'Enter') {
            handleSearchInputSubmit(e.target.value);
        }
    }, [handleSearchInputSubmit]);

    const buildParcelTypeParams = useCallback((parsePrintStatus, optionValue, checked) => {
        const optionValueStr = `${optionValue}`;
        if (checked) {
            return {
                ...params,
                page: 1,
                type_parcel: parsePrintStatus.filter(_value => _value != optionValueStr).join(),
                ...(optionValue == 5 ? { have_sme_note: '' } : {}),
                ...(optionValue == 6 ? { has_message_to_seller: '' } : {})
            };
        }
        return {
            ...params,
            page: 1,
            type_parcel: parsePrintStatus.concat([optionValueStr]).join(),
            ...(optionValue == 5 ? { have_sme_note: true } : {}),
            ...(optionValue == 6 ? { has_message_to_seller: true } : {})
        };
    }, [params]);

    const handleParcelTypeChange = useCallback((optionValue, parsePrintStatus) => {
        const isChecked = !!parsePrintStatus?.find(element => element == optionValue);
        const nextParams = buildParcelTypeParams(parsePrintStatus, optionValue, isChecked);
        pushListBatchQuery(nextParams);
    }, [buildParcelTypeParams, pushListBatchQuery]);

    const handleShippingLabelPrintChange = useCallback((values) => {
        if (!values) {
            pushListBatchQuery(omit({ ...params, }, ['in_van_don']));
            return;
        }
        pushListBatchQuery({ ...params, page: 1, in_van_don: values.value });
    }, [pushListBatchQuery, params]);

    const handleWarehouseExportPrintChange = useCallback((values) => {
        if (!values) {
            pushListBatchQuery(omit({ ...params, }, ['in_phieu_xuat_kho']));
            return;
        }
        pushListBatchQuery({ ...params, page: 1, in_phieu_xuat_kho: values.value });
    }, [pushListBatchQuery, params]);

    const handlePickingListPrintChange = useCallback((values) => {
        if (!values) {
            pushListBatchQuery(omit({ ...params, }, ['in_phieu_tong_hop']));
            return;
        }
        pushListBatchQuery({ ...params, page: 1, in_phieu_tong_hop: values.value });
    }, [pushListBatchQuery, params]);

    const handleReloadOrders = useCallback(() => {
        coReloadOrder(selectedOrderIds);
    }, [coReloadOrder, selectedOrderIds]);

    const handleScanOptionChange = useCallback((e) => {
        if (e.value == 1) {
            history.push(`/orders/scan-order-packing`);
        } else {
            history.push(`/orders/scan-order-delivery`);
        }
    }, [history]);

    const handleOrderByChange = useCallback((values) => {
        pushListBatchQuery({
            ...params,
            page: 1,
            order_by: values.value
        });
    }, [pushListBatchQuery, params]);

    const handleSortDesc = useCallback(() => {
        pushListBatchQuery({ ...params, page: 1, sort: 'desc' });
    }, [pushListBatchQuery, params]);

    const handleSortAsc = useCallback(() => {
        pushListBatchQuery({ ...params, page: 1, sort: 'asc' });
    }, [pushListBatchQuery, params]);

    const sortDescBorder = useMemo(() => sort == 'desc' ? '1px solid #FE5629' : '1px solid #D9D9D9', [sort]);
    const sortAscBorder = useMemo(() => sort == 'asc' ? '1px solid #FE5629' : '1px solid #D9D9D9', [sort]);

    const getStatusTabActive = useCallback((value) => {
        return params?.not_document ? value == 'not_document' : currentStatus.toString() == value.toString();
    }, [params?.not_document, currentStatus]);

    const handleStatusTabClick = useCallback((value) => {
        pushListBatchQuery(omit({ ...params, page: 1, ...(value == 'not_document' ? { not_document: 1 } : { status: value.toString() }) }, value == 'not_document' ? ['status'] : ['not_document']));
    }, [pushListBatchQuery, params]);

    const getStatusTabWhereCondition = useCallback((value) => {
        return omit({
            ...whereCondition,
            ...(value == 'not_document'
                ? { not_document: 1, list_status: ['packing'] }
                : { list_status: [value.toString(), whereCondition?.list_status[0]] }),
            ...(value == 'not_document' || param_type == 'packing' ? {} : { wait_shipping_carrier: (param_type) && value == 'wait_shipping_carrier' ? 1 : 2 })
        }, value != 'not_document' ? ['not_document'] : []);
    }, [whereCondition, param_type]);

    const selectedCount = useMemo(() => ids?.length || 0, [ids]);

    const reloadButtonClassName = useMemo(() => {
        return clsx("tw-mr-4 tw-px-8", {
            'tw-bg-primary': selectedCount > 0,
            'tw-bg-gray-500': selectedCount == 0
        });
    }, [selectedCount]);

    const reloadButtonStyle = useMemo(() => {
        return { width: 120, color: '#fff', cursor: selectedCount > 0 ? 'pointer' : 'not-allowed' };
    }, [selectedCount]);

    const parcelTypeItems = useMemo(() => {
        const parsePrintStatus =
            params?.type_parcel?.split(',')?.filter(type => type) ?? [];

        return OPTIONS_TYPE_PARCEL?.map((_option) => {
            const isSelected = parsePrintStatus.includes(`${_option.value}`);

            return (
                <div
                    key={`parcel-${_option.value}`}
                    className="tw-flex tw-items-center tw-gap-2"
                >
                    <Checkbox
                        title={_option.label}
                        isSelected={isSelected}
                        onChange={() =>
                            handleParcelTypeChange(_option.value, parsePrintStatus)
                        }
                        size="checkbox-sm"
                    />

                    {!!_option.note && (
                        <CommonTooltip content={_option.note}>
                            <InfoCircleLineIcon style={{ marginLeft: '4px', cursor: 'pointer' }} />
                        </CommonTooltip>
                    )}
                </div>
            );
        });
    }, [params?.type_parcel, handleParcelTypeChange]);

    const statusTabsData = useMemo(() => {
        return statusTabs?.map((_tab, index) => {
            const { title, value } = _tab;
            return (
                {
                    value: `${value}-${index}`,
                    label: (
                        <span className='mr-1 tw-inline-flex tw-items-center tw-gap-1'>
                            <span>{title}</span>
                            <OrderCount
                                whereCondition={getStatusTabWhereCondition(value)}
                                isActive={getStatusTabActive(value)}
                                skipCount={skipCount}
                            />
                        </span>
                    ),
                    isActive: () => getStatusTabActive(value),
                    onClick: () => handleStatusTabClick(value)
                }
            );
        });
    }, [statusTabs, getStatusTabActive, handleStatusTabClick, getStatusTabWhereCondition, skipCount]);

    const handleDialogHide = useCallback(() => {
        setDialogLackOrder(false);
    }, []);

    return (
        <Fragment>
            <Card className='tw-border-none tw-mb-4'>
                <div className="tw-space-y-4">
                    <div className="tw-mb-4 tw-flex tw-items-start tw-gap-4 tw-justify-start">
                        <div className='tw-flex tw-items-center' style={{ height: '36px' }}><span>{formatMessage({ defaultMessage: 'Kho hàng' })}</span></div>
                        <div className="tw-flex-1">
                            <RadioButtonGroup
                                name="warehouse-filter"
                                options={warehouseOptions}
                                value={currentWarehouseId}
                                onChange={handleWarehouseChange}
                            />
                        </div>
                    </div>

                    <div className="tw-mb-4 tw-flex tw-items-start tw-gap-4 tw-justify-start">
                        <div className='tw-flex tw-items-center' style={{ height: '36px' }}><span>{formatMessage({ defaultMessage: 'Gian hàng' })}</span></div>
                        <div className="tw-flex-1">
                            <RadioButtonGroup
                                name="store-filter"
                                options={optionStoreSelect}
                                value={currentStoreId}
                                onChange={handleStoreChange}
                            />
                        </div>
                    </div>

                    <div className="tw-mb-4 tw-flex tw-items-start tw-gap-4 tw-justify-start">
                        <div className='tw-flex tw-items-center' style={{ height: '36px' }}><span>{formatMessage({ defaultMessage: 'Đơn vị vận chuyển' })}</span></div>
                        <div className="tw-flex-1">
                            <RadioButtonGroup
                                name="shipping-unit-filter"
                                options={shippingUnitOptions}
                                value={currentShippingUnitId}
                                onChange={handleShippingUnitChange}
                            />
                        </div>
                    </div>
                    <div className='mb-4 d-flex align-items-center'>
                        <div className="col-4 mr-0 p-0" style={{ zIndex: 100 }}>
                            <ReSelectStandalone
                                isFilter
                                options={optionsSearchByTimes}
                                className="w-100 custom-select-order"
                                // isLoading={loadingStore}
                                style={{ padding: 0 }}
                                value={searchTimeValue}
                                onChange={handleSearchTimeTypeChange}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div>{option.label}</div>;
                                }}
                            />
                        </div>
                        <div className="col-8 p-0">
                            <DateRangePicker
                                style={{ float: "right", width: "100%" }}
                                character={" - "}
                                className="custome__style__input__date_filter"
                                format={"HH:mm dd/MM/yyyy"}
                                value={valueRangeTime}
                                placeholder={"hh:mm dd/mm/yyyy - hh:mm dd/mm/yyyy"}
                                placement={"bottomEnd"}
                                disabledDate={disabledFutureDate}
                                onChange={handleRangeTimeChange}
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
                                    // for DateRangePicker
                                    last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
                                }}
                            />
                        </div>
                    </div>
                    <div className='mb-4 d-flex align-items-center'>
                        <div className="col-4 mr-0 p-0" style={{ zIndex: 97 }}>
                            <ReSelectStandalone
                                isFilter
                                options={optionsSearchByType}
                                className="w-100 custom-select-order"
                                style={{ padding: 0 }}
                                value={searchTypeValue}
                                onChange={handleSearchTypeChange}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div>{option.label}</div>;
                                }}
                            />
                        </div>

                        <div className="tw-w-2/3 tw-relative">
                            <Input
                                isFilterWithSelect
                                type="text"
                                value={search || ''}
                                placeholder={searchInputPlaceholder}
                                tooltip={searchTooltipContent}
                                leftIcon={<i className="flaticon2-search-1 tw-text-text-secondary" />}
                                onChange={handleSearchInputChange}
                                onBlur={handleSearchInputBlur}
                                onKeyDown={handleSearchInputKeyDown}
                                className="tw-w-full"
                            />
                        </div>
                    </div>

                    {/* ===== Loại kiện hàng ===== */}
                    <div className="tw-mt-6 tw-mb-6 tw-flex tw-justify-start tw-gap-8">
                        <div className=" tw-text-gray-700">
                            {formatMessage({ defaultMessage: 'Loại kiện hàng' })}
                        </div>
                        <div className="tw-grid tw-grid-cols-2 tw-gap-x-10 tw-gap-y-4">
                            {parcelTypeItems}
                        </div>
                    </div>


                    {/* ===== Trạng thái in ===== */}
                    {showPrintStatusSection && (
                        <div className="tw-flex tw-justify-start tw-gap-8">
                            <div className="tw-flex-1 tw-flex tw-flex-wrap tw-gap-4">
                                {showShippingLabelPrintSelect && (
                                    <div className="tw-flex-1 tw-min-w-[220px]">
                                        <ReSelectStandalone
                                            placeholder={formatMessage({ defaultMessage: "Trạng thái in vận đơn" })}
                                            isClearable
                                            className="tw-w-full"
                                            value={inVanDon}
                                            options={SHIPPING_LABEL_PRINT_STATUS}
                                            onChange={handleShippingLabelPrintChange}
                                        />
                                    </div>
                                )}

                                <div className="tw-flex-1 tw-min-w-[220px]">
                                    <ReSelectStandalone
                                        placeholder={formatMessage({ defaultMessage: "Trạng thái in phiếu xuất" })}
                                        isClearable
                                        className="tw-w-full"
                                        value={inPhieuXuat}
                                        options={WAREHOUSE_EXPORT_PRINT_STATUS}
                                        onChange={handleWarehouseExportPrintChange}
                                    />
                                </div>

                                <div className="tw-flex-1 tw-min-w-[220px]">
                                    <ReSelectStandalone
                                        placeholder={formatMessage({ defaultMessage: "Trạng thái in phiếu nhặt hàng" })}
                                        isClearable
                                        className="tw-w-full"
                                        value={inPhieuTongHop}
                                        options={PICKING_LIST_PRINT_STATUS}
                                        onChange={handlePickingListPrintChange}
                                    />
                                </div>

                            </div>
                        </div>
                    )}
                </div>
            </Card>

            <Card className="tw-border-none" style={{ position: 'sticky', top: 60, zIndex: 9 }}>
                <div style={{ flex: 1 }} >
                    <div className='tw-flex tw-items-center tw-gap-2'>
                        {loadingListOrderChecking ? <>
                            <div style={{ display: 'flex', marginLeft: 'auto', alignItems: 'center' }}>
                                <Skeleton style={{ width: 370, height: 40, borderRadius: 4 }} count={1} />
                            </div>
                        </> : listOrderCheckingView}
                    </div>
                </div>
                <div className='row d-flex justify-content-end py-4'>
                    <div className='col-6 d-flex align-items-center'>
                        {showReloadAction && <div className='tw-flex tw-items-center'>
                            <Button
                                disabled={isReloadDisabled}
                                onClick={handleReloadOrders}
                                className={reloadButtonClassName}
                                style={reloadButtonStyle}
                                variant="primary"
                            >
                                {formatMessage({ defaultMessage: 'Tải lại' })}
                            </Button>
                            <div className="tw-mr-5 tw-py-2 tw-px-1">{formatMessage({ defaultMessage: 'Đã chọn' })}: {selectedCount} {formatMessage({ defaultMessage: 'đơn hàng' })}</div>
                        </div>}
                        {showScanOption && <div style={{ flex: 1, zIndex: 10, maxWidth: 200 }}>
                            <ReSelectStandalone
                                placeholder={formatMessage({ defaultMessage: "Quét mã vạch" })}
                                className="w-100"
                                isClearable
                                options={optionSelect}
                                onChange={handleScanOptionChange}
                            />
                        </div>}
                    </div>
                    <div className="col-6">

                        <div className='d-flex justify-content-end align-items-center'>
                            <div className='mr-3' style={{ width: '130px', textAlign: 'right' }}>
                                {formatMessage({ defaultMessage: 'Sắp xếp theo' })}:
                            </div>
                            <div style={{ width: '230px' }} className="mr-3">
                                <ReSelectStandalone
                                    className="w-100"
                                    value={orderBy}
                                    options={OPTION_ORDER_BY}
                                    onChange={handleOrderByChange}
                                />
                            </div>

                            <div onClick={handleSortDesc} style={{ height: '34px', width: '34px', cursor: 'pointer', border: sortDescBorder, borderRadius: 4 }} className="justify-content-center d-flex align-items-center mr-3">
                                <SortDownIcon />
                            </div>

                            <div onClick={handleSortAsc} style={{ height: '34px', width: '34px', cursor: 'pointer', border: sortAscBorder, borderRadius: 4 }} className="justify-content-center d-flex align-items-center">
                                <SortUpIcon />
                            </div>
                        </div>
                    </div>
                </div>
                {showStatusTabs && <div style={{ position: 'sticky', top: 109, background: '#fff', zIndex: 9 }}>
                    <div className='d-flex w-100 mt-2'>
                        <div style={{ flex: 1 }} >
                            <Tab
                                tabs={statusTabsData}
                                className="tw-border-none"
                            />
                        </div>
                    </div>
                </div>}
            </Card>
            <StoreLackOrderDialog
                listOrderCheckingQuantity={listOrderCheckingQuantity}
                show={dialogLackOrder}
                onHide={handleDialogHide}
            />
            {/* {showExportDialog && <ExportDialog
                show={showExportDialog}
                onHide={() => setshowExportDialog(false)}
                onChoosed={_channel => {
                }} />} */}
        </Fragment>
    );
})

export default OrderFilter;



