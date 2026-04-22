import React, { Fragment, memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useHistory, useLocation } from "react-router-dom";
import DateRangePicker from 'rsuite/DateRangePicker';
import dayjs from 'dayjs';
import _ from 'lodash';
import queryString from 'querystring';
import { useMutation } from "@apollo/client";
import { OPTIONS_SOURCE_ORDER, STATUS_FAIL_DELIVERY_ORDER, TYPE_FAIL_DELIVERY, RETURN_PROCESS_STATUS } from '../../OrderUIHelpers';
import OrderCount from './OrderCount';
import { HistoryRounded } from '@material-ui/icons';
import DrawerModal from '../../../../../components/DrawerModal';
import OrderFilterDrawer from './OrderFilterDrawer';
import { useIntl } from "react-intl";
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import { Dropdown, OverlayTrigger, Tooltip } from 'react-bootstrap';
// import { Info } from '@material-ui/icons';
import { useSelector } from 'react-redux';
import { useToasts } from 'react-toast-notifications';
import mutate_scExportFailDeliveryOrder from '../../../../../graphql/mutate_scExportFailDeliveryOrder';
import ExportDialog2 from "../../refund-order/ExportDialog2";
import { DAMAGED_STATUS, DISPUTE_STATUS_OPTIONS, NEAR_DISPUTE_DEADLINES_OPTIONS } from "../../refund-order/utils/contants";
import { RETURN_TYPES } from "../Dialog/UpsertReason.js/constant";
import { Button, ReSelectStandalone, Tab } from '@/ui/common';
import useConditionCodeOptions from "./hooks/useConditionCodeOptions";

const Info = () => {
    return (
        <i className="fs-14 mx-1 fas fa-info-circle"></i>
    )
}

const OrderFilter = memo(({ dataWarehouse, channelAndStores, whereCondition, ids, coReloadOrder, pxSticky, dataStore, loadingStore, valueRangeTime, setValueRangeTime, showActionBar = true }) => {
    const { formatMessage } = useIntl();
    const { options: conditionCodeOptions } = useConditionCodeOptions();
    const { currentChannels, channelsActive, currentStores, optionsStores } = channelAndStores || {}
    const STATUS_WAREHOUSING = [
        {
            value: 0,
            label: formatMessage({ defaultMessage: "Chưa xử lý" })
        },
        {
            value: 1,
            label: formatMessage({ defaultMessage: "Không nhập kho" }),
        },
        {
            value: 2,
            label: formatMessage({ defaultMessage: "Nhập kho một phần" }),
        },
        {
            value: 3,
            label: formatMessage({ defaultMessage: "Nhập kho toàn bộ" }),
        },
    ];

    const SEARCH_DATE_OPTIONS = [
        { value: 'order_at', label: formatMessage({ defaultMessage: "Thời gian tạo đơn" }) },
        { value: 'reverse_request_time', label: formatMessage({ defaultMessage: "Thời gian bắt đầu hoàn về" }), tooltip: 'Thời điểm đơn vị vận chuyển xác nhận giao hàng không thành công' },
        { value: 'return_processing_time', label: formatMessage({ defaultMessage: "Thời gian xử lý trả hàng" }) },
        { value: 'dispute_deadline', label: formatMessage({ defaultMessage: "Hạn khiếu nại" }) },
        { value: 'returned_time', label: formatMessage({ defaultMessage: "Thời gian trở về" }) },
    ];
    const { addToast } = useToasts();
    const location = useLocation();
    const history = useHistory();
    const user = useSelector((state) => state.auth.user);
    const params = queryString.parse(location.search.slice(1, 100000));
    const [showExportDialog, setShowExportDialog] = useState(false);
    const [currentStatus, setCurrentStatus] = useState(STATUS_FAIL_DELIVERY_ORDER[0]?.title || '');
    const [isOpenDrawer, setOpenDrawer] = useState(false);
    const onToggleDrawer = useCallback(() => setOpenDrawer(prev => !prev), []);
    const [search, setSearch] = useState('');
    const [searchType, setSearchType] = useState('ref_order_id');

    const disabledFutureDate = useCallback((date) => {
        if (params?.search_type_date == 'dispute_deadline' || params?.search_type_date == 'returned_time' || params?.search_type_date == 'reverse_request_time') {
            const fromDate = dayjs().startOf('day').add(-90, 'day').unix();
            const unixDate = dayjs(date).unix();
            return unixDate < fromDate;
        }
        const unixDate = dayjs(date).unix();
        const fromDate = dayjs().startOf('day').add(-90, 'day').unix();
        const toDate = !!params?.is_old_order
            ? dayjs().endOf('day').add(-89, 'day').unix()
            : dayjs().endOf("day").add(1, 'day').unix();
        return !!params?.is_old_order
            ? unixDate > toDate
            : (unixDate < fromDate || unixDate > toDate);
    }, [params?.is_old_order, params?.search_type_date]);

    useEffect(() => {
        setSearch(params.q)
    }, [params.q]);

    useEffect(() => {
        setSearchType(params.search_type || 'ref_order_id')
    }, [params.search_type]);

    const checkedFilterBoxOrders = useMemo(
        () => {
            const KEYS_IN_BOX_SEARCH = ['import_type', 'payments', 'processed_warehouse', 'list_warehouse_export', 'filter_map_sme', 'list_source', 'list_dispute_status', 'is_damaged', 'reason_return', 'near_dispute_deadlines', 'sme_cancel_reason_types', 'list_condition_code'];

            let checked = KEYS_IN_BOX_SEARCH?.some(
                _key => _key in params
            );

            return checked;
        }, [location.search]
    );


    const optionsSearch = [
        {
            value: 'ref_order_id',
            label: formatMessage({ defaultMessage: 'Mã đơn hàng' })
        },
        {
            value: 'tracking_number',
            label: formatMessage({ defaultMessage: 'Mã vận đơn' })
        },
        {
            value: 'sku',
            label: formatMessage({ defaultMessage: 'SKU hàng hóa sàn' })
        },
        {
            value: 'product_name',
            label: formatMessage({ defaultMessage: 'Tên sản phẩm' })
        },
    ]

    const OPTIONS_MAP_SME = [
        {
            value: '0',
            label: formatMessage({ defaultMessage: 'Kiện hàng chưa liên kết kho' })
        },
        {
            value: '1',
            label: formatMessage({ defaultMessage: 'Kiện hàng đã liên kết kho' })
        },
    ];

    useMemo(() => {
        if (!params?.gt || !params?.lt) return;

        let rangeTimeConvert = [params?.gt, params?.lt]?.map(
            _range => new Date(_range * 1000)
        );
        setValueRangeTime(rangeTimeConvert)
    }, [params?.gt, params?.lt]
    );

    const [mutate, { loading }] = useMutation(mutate_scExportFailDeliveryOrder, {
        onCompleted: (data) => {
            if (data?.scExportFailDeliveryOrder?.success == 1) {
                addToast(formatMessage({ defaultMessage: 'Gửi yêu cầu xuất đơn hàng thành công' }), { appearance: 'success' });
                history.push("/orders/fail-delivery-export-histories")
            } else {
                addToast(data?.scExportFailDeliveryOrder?.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công" }), { appearance: 'error' });
            }
        },
        onError: (e) => {
            addToast(e.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công." }), { appearance: 'error' });
        }
    })

    const filterBlock = useMemo(() => {
        let blockPayments = params?.payments?.split(',')
        let parseParamsImportType = params?.import_type?.split(',')
        let blockImportType = STATUS_WAREHOUSING?.filter(
            _option => parseParamsImportType?.some(param => param == _option?.value)
        );

        let parseParamsFilterMapSme = params?.filter_map_sme?.split(",");
        let blockFilterMapSme = OPTIONS_MAP_SME?.filter((_option) =>
            parseParamsFilterMapSme?.some((param) => param == _option?.value)
        );

        let parseParamsSmeWarehouse = params?.processed_warehouse?.split(",");
        let blockSmeWarehouse = dataWarehouse?.filter((_option) => parseParamsSmeWarehouse?.some((param) => param == _option?.id));

        let parseParamsSmeWarehouseExport = params?.list_warehouse_export?.split(",");
        let blockSmeWarehouseExport = dataWarehouse?.filter((_option) => parseParamsSmeWarehouseExport?.some((param) => param == _option?.id));

        const blockListSource = OPTIONS_SOURCE_ORDER?.filter((_option) =>
            params?.list_source?.split(",")?.some((param) => param == _option?.value)
        );

        const parseParamsDisputeStatus = params?.list_dispute_status?.split(',');
        const blockDisputeStatus = DISPUTE_STATUS_OPTIONS?.filter((_option) =>
            parseParamsDisputeStatus?.some((param) => param == _option?.value || (param === '' && _option?.value === 'not_dispute'))
        ) || [];

        const blockDamagedStatus = DAMAGED_STATUS?.filter((_option) =>
            String(params?.is_damaged) === String(_option?.value)
        ) || [];

        const blockReasonReturn = params?.reason_return?.split(',')?.map(s => s?.trim())?.filter(Boolean);
        const labelReasonReturn = blockReasonReturn?.length > 0 ? blockReasonReturn.join(', ') : null;

        const nearDisputeDeadlinesLabel = (() => {
            const v = params?.near_dispute_deadlines;
            if (v === undefined || v === null || v === '') return null;
            const found = (NEAR_DISPUTE_DEADLINES_OPTIONS || []).find((opt) => String(opt?.value) === String(v));
            if (!found?.label) return v;
            return found.label;
        })();

        const parseSmeCancelReasonTypes = params?.sme_cancel_reason_types?.split(',')?.map(s => s?.trim())?.filter(Boolean);
        const blockSmeCancelReasonTypes = (RETURN_TYPES || []).filter((_option) =>
            parseSmeCancelReasonTypes?.some((param) => String(param) === String(_option?.value))
        ) || [];
        const parseConditionCodes = params?.list_condition_code?.split(',')?.map(s => s?.trim())?.filter(Boolean);
        const blockConditionCodes = (conditionCodeOptions || []).filter((_option) =>
            parseConditionCodes?.some((param) => String(param) === String(_option?.value))
        ) || [];

        return (
            <div className="d-flex flex-wrap" style={{ gap: 10 }}>

                {blockPayments?.length > 0 && (
                    <span
                        className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                        style={{ border: '1px solid #ff6d49', borderRadius: 20, background: 'rgba(255,109,73, .1)' }}
                    >
                        <span>{`${formatMessage({ defaultMessage: 'Hình thức thanh toán' })}: ${blockPayments?.join(', ')}`}</span>
                        <i
                            className="fas fa-times icon-md ml-4"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                                history.push(`${location.pathname}?${queryString.stringify({
                                    ..._.omit(params, 'payments')
                                })}`.replaceAll('%2C', '\,'));
                            }}
                        />
                    </span>
                )}

                {blockFilterMapSme?.length > 0 && (
                    <span
                        className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                        style={{
                            border: "1px solid #ff6d49",
                            borderRadius: 20,
                            background: "rgba(255,109,73, .1)",
                        }}
                    >
                        <span>{`${formatMessage({
                            defaultMessage: "Trạng thái liên kết hàng hoá kho",
                        })}: ${_.map(blockFilterMapSme, "label")?.join(", ")}`}</span>
                        <i
                            className="fas fa-times icon-md ml-4"
                            style={{ cursor: "pointer" }}
                            onClick={() => {
                                history.push(
                                    `${location.pathname}?${queryString.stringify({
                                        ..._.omit(params, "filter_map_sme"),
                                    })}`.replaceAll("%2C", ",")
                                );
                            }}
                        />
                    </span>
                )}

                {blockListSource?.length > 0 && (
                    <span
                        className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                        style={{
                            border: "1px solid #ff6d49",
                            borderRadius: 20,
                            background: "rgba(255,109,73, .1)",
                        }}
                    >
                        <span>{`${formatMessage({
                            defaultMessage: "Loại đơn",
                        })}: ${_.map(blockListSource, item => formatMessage(item.label))?.join(", ")}`}</span>
                        <i
                            className="fas fa-times icon-md ml-4"
                            style={{ cursor: "pointer" }}
                            onClick={() => {
                                history.push(
                                    `${location.pathname}?${queryString.stringify({
                                        ..._.omit(params, "list_source"),
                                    })}`.replaceAll("%2C", ",")
                                );
                            }}
                        />
                    </span>
                )}

                {blockImportType?.length > 0 && (
                    <span
                        className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                        style={{ border: '1px solid #ff6d49', borderRadius: 20, background: 'rgba(255,109,73, .1)' }}
                    >
                        <span>{`${formatMessage({ defaultMessage: 'Trạng thái nhập kho' })}: ${_.map(blockImportType, 'label')?.join(', ')}`}</span>
                        <i
                            className="fas fa-times icon-md ml-4"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                                history.push(`${location.pathname}?${queryString.stringify({
                                    ..._.omit(params, 'import_type')
                                })}`.replaceAll('%2C', '\,'));
                            }}
                        />
                    </span>
                )}

                {parseParamsSmeWarehouse?.length > 0 && (
                    <span
                        className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                        style={{ border: '1px solid #ff6d49', borderRadius: 20, background: 'rgba(255,109,73, .1)' }}
                    >
                        <span>{`${formatMessage({ defaultMessage: 'Kho nhập hàng' })}: ${_.map(blockSmeWarehouse, 'name')?.join(', ')}`}</span>
                        <i
                            className="fas fa-times icon-md ml-4"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, 'processed_warehouse') })}`.replaceAll('%2C', '\,'));
                            }}
                        />
                    </span>
                )}

                {parseParamsSmeWarehouseExport?.length > 0 && (
                    <span
                        className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                        style={{ border: '1px solid #ff6d49', borderRadius: 20, background: 'rgba(255,109,73, .1)' }}
                    >
                        <span>{`${formatMessage({ defaultMessage: 'Kho xử lý' })}: ${_.map(blockSmeWarehouseExport, 'name')?.join(', ')}`}</span>
                        <i
                            className="fas fa-times icon-md ml-4"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, 'list_warehouse_export') })}`.replaceAll('%2C', '\,'));
                            }}
                        />
                    </span>
                )}

                {blockDisputeStatus?.length > 0 && (
                    <span
                        className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                        style={{ border: '1px solid #ff6d49', borderRadius: 20, background: 'rgba(255,109,73, .1)' }}
                    >
                        <span>
                            {formatMessage({ defaultMessage: 'Trạng thái khiếu nại' })}:{' '}
                            {blockDisputeStatus.map((o, i) => (
                                <Fragment key={o?.value}>{i ? ', ' : ''}{o?.label}</Fragment>
                            ))}
                        </span>
                        <i
                            className="fas fa-times icon-md ml-4"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, 'list_dispute_status') })}`.replaceAll('%2C', '\,'));
                            }}
                        />
                    </span>
                )}

                {blockDamagedStatus?.length > 0 && (
                    <span
                        className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                        style={{ border: '1px solid #ff6d49', borderRadius: 20, background: 'rgba(255,109,73, .1)' }}
                    >
                        <span>
                            {formatMessage({ defaultMessage: 'Trạng thái thiệt hại' })}: {blockDamagedStatus[0]?.label}
                        </span>
                        <i
                            className="fas fa-times icon-md ml-4"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, 'is_damaged') })}`.replaceAll('%2C', '\,'));
                            }}
                        />
                    </span>
                )}

                {labelReasonReturn && (
                    <span
                        className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                        style={{ border: '1px solid #ff6d49', borderRadius: 20, background: 'rgba(255,109,73, .1)' }}
                    >
                        <span>{formatMessage({ defaultMessage: 'Nguyên nhân hoàn trả' })}: {labelReasonReturn}</span>
                        <i
                            className="fas fa-times icon-md ml-4"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, 'reason_return') })}`.replaceAll('%2C', '\,'));
                            }}
                        />
                    </span>
                )}

                {nearDisputeDeadlinesLabel && (
                    <span
                        className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                        style={{ border: '1px solid #ff6d49', borderRadius: 20, background: 'rgba(255,109,73, .1)' }}
                    >
                        <span>{formatMessage({ defaultMessage: 'Ưu tiên khiếu nại' })}: {nearDisputeDeadlinesLabel}</span>
                        <i
                            className="fas fa-times icon-md ml-4"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, 'near_dispute_deadlines') })}`.replaceAll('%2C', '\,'));
                            }}
                        />
                    </span>
                )}

                {blockSmeCancelReasonTypes?.length > 0 && (
                    <span
                        className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                        style={{ border: '1px solid #ff6d49', borderRadius: 20, background: 'rgba(255,109,73, .1)' }}
                    >
                        <span>{`${formatMessage({ defaultMessage: 'Lỗi do' })}: ${_.map(blockSmeCancelReasonTypes, 'label')?.join(', ')}`}</span>
                        <i
                            className="fas fa-times icon-md ml-4"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, 'sme_cancel_reason_types') })}`.replaceAll('%2C', '\,'));
                            }}
                        />
                    </span>
                )}
                {blockConditionCodes?.length > 0 && (
                    <span
                        className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                        style={{ border: '1px solid #ff6d49', borderRadius: 20, background: 'rgba(255,109,73, .1)' }}
                    >
                        <span>{`Trạng thái hàng hoá: ${_.map(blockConditionCodes, 'label')?.join(', ')}`}</span>
                        <i
                            className="fas fa-times icon-md ml-4"
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, 'list_condition_code') })}`.replaceAll('%2C', '\,'));
                            }}
                        />
                    </span>
                )}
            </div>
        )
    }, [location?.search, dataStore, conditionCodeOptions]);


    return (
        <Fragment>
            <DrawerModal
                open={isOpenDrawer}
                onClose={onToggleDrawer}
                direction="right"
                size={500}
                enableOverlay={true}
            >
                <OrderFilterDrawer
                    dataWarehouse={dataWarehouse}
                    isOpenDrawer={isOpenDrawer}
                    onToggleDrawer={onToggleDrawer}
                    dataStore={dataStore}
                    whereCondition={whereCondition}
                    OPTIONS_MAP_SME={OPTIONS_MAP_SME}
                    RETURN_PROCESS_STATUS={RETURN_PROCESS_STATUS}
                />
            </DrawerModal>

            <div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
                <Tab
                    size="large"
                    tabs={[
                        { key: 1, title: formatMessage({ defaultMessage: 'Trong vòng 90 ngày' }) },
                        { key: 2, title: formatMessage({ defaultMessage: 'Lịch sử' }) },
                    ].map((tab) => ({
                        label: tab.title,
                        value: tab.key,
                        isActive: () => (tab.key == 1 && !params?.is_old_order) || (tab.key == 2 && !!params?.is_old_order),
                        onClick: () => {
                            history.push(
                                `${location.pathname}?${queryString.stringify({
                                    page: 1,
                                    ...(tab.key == 2 ? { is_old_order: 1 } : {}),
                                })}`
                            );
                        },
                    }))}
                />
            </div>

            <div className="tw-my-2 tw-mt-7">
                <div className="row">
                    <div className="col-3 mr-0 pr-0" style={{ zIndex: 93 }}>
                        <ReSelectStandalone
                            options={SEARCH_DATE_OPTIONS}
                            className="w-100 custom-select-order tw-rounded-r-none"
                            style={{ padding: 0, marginBottom: 0 }}
                            value={_.find(SEARCH_DATE_OPTIONS, _option => _option?.value == params?.search_type_date) || SEARCH_DATE_OPTIONS[0]}
                            onChange={(value) => {
                                if (value) {
                                    history.push(`/orders/fail-delivery-order?${queryString.stringify({ ...params, page: 1, search_type_date: value.value })}`);
                                }
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return (
                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                        {option.label}
                                        {option.tooltip && (
                                            <OverlayTrigger
                                                popperConfig={{
                                                    modifiers: [{ name: 'zIndex', options: { zIndex: 10000 } }],
                                                }}
                                                overlay={
                                                    <Tooltip style={{ zIndex: 10000 }}>
                                                        <span>{option.tooltip}</span>
                                                    </Tooltip>
                                                }
                                            >
                                                <span className="ml-1" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
                                                    <Info style={{ fontSize: 16 }} />
                                                </span>
                                            </OverlayTrigger>
                                        )}
                                    </div>
                                );
                            }}
                        />
                    </div>
                    <div className="col-3 ml-0 pl-0 tw-pr-2">
                        <DateRangePicker
                            style={{ float: 'right', width: '100%' }}
                            character={' - '}
                            className="custome__style__input__date"
                            format={"HH:mm dd/MM/yyyy"}
                            value={valueRangeTime}
                            placeholder={"hh:mm dd/mm/yyyy - hh:mm dd/mm/yyyy"}
                            placement={'bottomEnd'}
                            disabledDate={disabledFutureDate}
                            onChange={(values) => {
                                setValueRangeTime(values);
                                if (!!values) {
                                    const [gtCreateTime, ltCreateTime] = [dayjs(values[0]).unix(), dayjs(values[1]).unix()];
                                    history.push(`/orders/fail-delivery-order?${queryString.stringify(_.omit({ ...params, gt: gtCreateTime, lt: ltCreateTime, page: 1 }, ['payments']))}`);
                                } else {
                                    history.push(`/orders/fail-delivery-order?${queryString.stringify(_.omit({ ...params, page: 1 }, ['payments', 'gt', 'lt']))}`);
                                }
                            }}
                            locale={{
                                sunday: 'CN',
                                monday: 'T2',
                                tuesday: 'T3',
                                wednesday: 'T4',
                                thursday: 'T5',
                                friday: 'T6',
                                saturday: 'T7',
                                ok: formatMessage({ defaultMessage: 'Đồng ý' }),
                                today: formatMessage({ defaultMessage: 'Hôm nay' }),
                                yesterday: formatMessage({ defaultMessage: 'Hôm qua' }),
                                hours: formatMessage({ defaultMessage: 'Giờ' }),
                                minutes: formatMessage({ defaultMessage: 'Phút' }),
                                seconds: formatMessage({ defaultMessage: 'Giây' }),
                                formattedMonthPattern: 'MM/yyyy',
                                formattedDayPattern: 'dd/MM/yyyy',
                                last7Days: formatMessage({ defaultMessage: '7 ngày qua' }),
                            }}
                        />
                    </div>
                    <div className="col-3 tw-px-2" style={{ zIndex: 95 }}>
                        <div className="d-flex align-items-center">
                            <ReSelectStandalone
                                options={channelsActive || []}
                                className="w-100 select-report-custom"
                                placeholder={formatMessage({ defaultMessage: 'Chọn sàn' })}
                                isClearable
                                isMulti
                                value={currentChannels || null}
                                isLoading={loadingStore}
                                onChange={(values) => {
                                    const channelsPush = values?.length > 0 ? _.map(values, 'value')?.join(',') : undefined;
                                    history.push(`/orders/fail-delivery-order?${queryString.stringify(_.omit({ ...params, page: 1, channel: channelsPush }, ['stores', 'shipping_unit', 'payments']))}`);
                                }}
                                formatOptionLabel={(option) => (
                                    <div className="d-flex align-items-center">
                                        {option?.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                                        <span>{option?.label}</span>
                                    </div>
                                )}
                            />
                        </div>
                    </div>
                    <div className="col-3 tw-px-2" style={{ zIndex: 95 }}>
                        <div className="d-flex align-items-center">
                            <ReSelectStandalone
                                options={optionsStores || []}
                                className="w-100 select-report-custom"
                                placeholder={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
                                isClearable
                                isMulti
                                value={currentStores || null}
                                isLoading={loadingStore}
                                onChange={(values) => {
                                    const stores = values?.length > 0 ? _.map(values, 'value')?.join(',') : undefined;
                                    history.push(`/orders/fail-delivery-order?${queryString.stringify(_.omit({ ...params, page: 1, stores }, ['shipping_unit', 'payments']))}`);
                                }}
                                formatOptionLabel={(option) => (
                                    <div className="d-flex align-items-center">
                                        {option?.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                                        <span>{option?.label}</span>
                                    </div>
                                )}
                            />
                        </div>
                    </div>
                </div>
            </div>
            <div className="row">
                <div className="col-3 pr-0" style={{ zIndex: 91 }}>
                    <ReSelectStandalone
                        options={optionsSearch}
                        className="w-100 custom-select-order tw-w-full"
                        style={{ borderRadius: 0, marginBottom: 0 }}
                        value={optionsSearch.find(_op => _op.value == searchType) || null}
                        onChange={(value) => {
                            if (value) {
                                history.push(`/orders/fail-delivery-order?${queryString.stringify({ ...params, page: 1, search_type: value.value })}`);
                            } else {
                                history.push(`/orders/fail-delivery-order?${queryString.stringify({ ...params, page: 1, search_type: undefined })}`);
                            }
                        }}
                        formatOptionLabel={(option) => <div>{option?.label}</div>}
                    />
                </div>
                <div className="col-3 input-icon pl-0 tw-pr-2" style={{ height: 'fit-content' }}>
                    <input
                        type="text"
                        aria-label="Tìm kiếm"
                        className="form-control"
                        placeholder={formatMessage({ defaultMessage: 'Tìm đơn hàng' })}
                        style={{ height: 33, borderRadius: 0, paddingLeft: '50px' }}
                        value={search || ''}
                        onBlur={(e) => {
                            history.push(`/orders/fail-delivery-order?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`);
                        }}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.keyCode == 13) {
                                history.push(`/orders/fail-delivery-order?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`);
                            }
                        }}
                    />
                    <span><i className="flaticon2-search-1 icon-md ml-6"></i></span>
                </div>
                <div className="col-3 tw-px-2" style={{ zIndex: 91 }}>
                    <ReSelectStandalone
                        placeholder={formatMessage({ defaultMessage: 'Chọn trạng thái trả hàng' })}
                        isClearable
                        value={RETURN_PROCESS_STATUS.find(x => x.value == params?.return_process_status) || null}
                        options={RETURN_PROCESS_STATUS}
                        onChange={(value) => {
                            history.push(`/orders/fail-delivery-order?${queryString.stringify(_.omit({
                                ...params,
                                return_process_status: value?.value ?? undefined,
                            }, ['payments']))}`);
                        }}
                        formatOptionLabel={(option) => <div>{option?.label}</div>}
                        style={{ marginBottom: 0 }}
                    />
                </div>
                <div className="col-3 tw-px-2">
                    <Button
                        variant="secondary"
                        className="tw-w-1/2"
                        leftIcon={
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'rgb(64, 70, 77)' }}>
                                <path d="M14 17H5"></path>
                                <path d="M19 7h-9"></path>
                                <circle cx="17" cy="17" r="3"></circle>
                                <circle cx="7" cy="7" r="3"></circle>
                            </svg>
                        }
                        onClick={(e) => {
                            e.preventDefault();
                            onToggleDrawer();
                        }}
                    >
                        {formatMessage({ defaultMessage: 'Lọc nâng cao' })}
                    </Button>
                </div>
            </div>
            <div className="tw-mt-2">
                {filterBlock}
            </div>
            {showActionBar && (
                <div style={{ position: 'sticky', top: 45, background: '#fff', zIndex: 2 }}>
                    <div className={`col-12 d-flex align-items-center py-4 ${!params?.is_old_order ? 'justify-content-between' : 'justify-content-end'}`}>
                        {!params?.is_old_order && <div className='d-flex align-items-center'>
                            <div className="mb-2 mr-4 tw-text-body tw-font-normal" style={{ fontSize: 14 }}>
                              <span className="tw-text-body">{formatMessage({ defaultMessage: "Đã chọn" })}: </span>
                              <span className={(ids?.length ?? 0) > 0 ? "tw-text-primary" : "tw-text-body"}>
                                {ids?.length ?? 0} {formatMessage({ defaultMessage: "đơn hàng" })}
                              </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => coReloadOrder(ids.map(_ord => _ord.id))}
                                className="btn btn-elevate btn-primary mr-3 px-8"
                                disabled={ids?.length == 0}
                                style={{ color: 'white', width: 120, background: ids?.length == 0 ? '#6c757d' : '', border: ids?.length == 0 ? '#6c757d' : '' }}
                            >
                                {formatMessage({ defaultMessage: 'Tải lại' })}
                            </button>
                        </div>}
                        <div className='d-flex justify-content-end'>
                            <div className='d-flex justify-content-center align-items-center'
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} >
                                <AuthorizationWrapper keys={['refund_order_import_warehouse']}>
                                    {!params?.is_old_order && <button
                                        className="btn btn-primary btn-elevate mr-2"
                                        onClick={e => {
                                            e.preventDefault();
                                            // history.push('/orders/process-return-order-fail') //
                                            history.push('/orders/process-return-order')
                                        }}
                                    >
                                        {formatMessage({ defaultMessage: 'Xử lý hàng loạt' })}
                                    </button>}
                                </AuthorizationWrapper>
                                <AuthorizationWrapper keys={['refund_order_export_file']}>
                                    <Dropdown drop='down'>
                                        <Dropdown.Toggle className={`btn-primary btn`} >
                                            {formatMessage({ defaultMessage: "Xuất đơn hàng" })}
                                        </Dropdown.Toggle>
                                        <Dropdown.Menu>
                                            <Dropdown.Item className="mb-1 d-flex" onClick={() => {
                                                setShowExportDialog({
                                                    person_in_charge: user?.email,
                                                    params_payload: whereCondition,
                                                    type: TYPE_FAIL_DELIVERY,
                                                })
                                            }} >
                                                {formatMessage({ defaultMessage: "Xuất theo bộ lọc" })}
                                            </Dropdown.Item>
                                            <Dropdown.Item className="mb-1 d-flex" onClick={() => {
                                                if (!ids?.length)
                                                    addToast(formatMessage({ defaultMessage: 'Vui lòng chọn đơn hàng' }), { appearance: 'error' });
                                                else {
                                                    mutate({
                                                        variables: {
                                                            person_in_charge: user?.email,
                                                            type: TYPE_FAIL_DELIVERY,
                                                            object_ids: ids?.map(_ => _?.id),
                                                            is_multiple_sheets: null
                                                        }
                                                    })
                                                }
                                            }} >
                                                {formatMessage({ defaultMessage: "Xuất theo tuỳ chọn" })}
                                            </Dropdown.Item>
                                        </Dropdown.Menu>
                                    </Dropdown>
                                    <button
                                        className="btn btn-secondary btn-elevate ml-1"
                                        onClick={e => {
                                            e.preventDefault();
                                            history.push('/orders/fail-delivery-export-histories')
                                        }}
                                        style={{}}
                                    >
                                        <HistoryRounded />
                                    </button>
                                </AuthorizationWrapper>
                            </div>
                        </div>
                    </div>
                    <div className='d-flex w-100 mt-3'>
                        <div style={{ flex: 1 }} >
                            <ul className="nav nav-tabs" id="myTab" role="tablist" style={{ borderBottom: 'none' }} >
                                {
                                    STATUS_FAIL_DELIVERY_ORDER.map((_tab, index) => {
                                        const { title, status, sub } = _tab;
                                        const isActive =
                                            (!params.logistic_fail && status == STATUS_FAIL_DELIVERY_ORDER[0].status)
                                            || (params.logistic_fail && (status === params?.logistic_fail || sub?.some(_sub => _sub?.status === params?.logistic_fail)))

                                        return (
                                            <li
                                                key={`tab-order-${index}`}
                                                className={`nav-item ${isActive ? 'active' : null} `}
                                            >
                                                <a className={`nav-link font-weight-normal ${isActive ? 'active' : ''}`}
                                                    style={{ fontSize: '13px', padding: '11px' }}
                                                    onClick={() => {
                                                        setCurrentStatus(title);

                                                        const findedIndexOrderDefault = _.findIndex(sub, _sub => !!_sub?.default);

                                                        history.push(`/orders/fail-delivery-order?${queryString.stringify({
                                                            ...params,
                                                            page: 1,
                                                            logistic_fail: sub?.length > 0
                                                                ? sub[findedIndexOrderDefault].status
                                                                : status
                                                        })}`)
                                                    }}
                                                >
                                                    {!status && sub.length == 0
                                                        ? <>{title}</>
                                                        : (
                                                            <>
                                                                {title} ({
                                                                    <OrderCount
                                                                        whereCondition={{
                                                                            ...whereCondition,
                                                                            logistic_fail: sub.length > 0 ? _.map(sub, 'status') : [status]

                                                                        }}
                                                                    />
                                                                })
                                                            </>
                                                        )}
                                                </a>
                                            </li>
                                        )
                                    })
                                }
                            </ul>
                        </div>
                    </div>
                    {_.find(STATUS_FAIL_DELIVERY_ORDER, { title: currentStatus })?.sub?.length > 0 && (
                        <div className="d-flex flex-wrap py-2" style={{ position: 'sticky', top: 90, background: '#fff', zIndex: 1, gap: 20, marginBottom: '5px' }}>
                            {
                                _.find(STATUS_FAIL_DELIVERY_ORDER, { title: currentStatus })
                                    ?.sub
                                    ?.map((sub_status, index) => (
                                        <span
                                            key={`sub-status-order-${index}`}
                                            className="py-2 px-6 d-flex justify-content-between align-items-center"
                                            style={{
                                                borderRadius: 20,
                                                background: sub_status?.status === params?.type ? '#ff6d49' : '#828282',
                                                color: '#fff',
                                                cursor: 'pointer'
                                            }}
                                            onClick={() => {
                                                history.push(`/orders/fail-delivery-order?${queryString.stringify({
                                                    ...params,
                                                    page: 1,
                                                    type: sub_status?.status
                                                })}`)
                                            }}
                                        >
                                            {sub_status?.name} ({
                                                <OrderCount
                                                    whereCondition={{
                                                        ...whereCondition,
                                                        status: [sub_status?.status]
                                                    }}
                                                />
                                            })
                                        </span>
                                    ))
                            }
                        </div>
                    )}
                </div>
            )}
            {showActionBar && (
                <ExportDialog2
                    show={showExportDialog}
                    onHide={() => setShowExportDialog(null)}
                    mutate={mutate}
                    loading={loading}
                />
            )}
        </Fragment>
    );
})

export default OrderFilter;
