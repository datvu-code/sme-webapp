import { useMutation, useQuery } from "@apollo/client";
import dayjs from "dayjs";
import queryString from 'querystring';
import React, { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, Fragment } from "react";
import { Helmet } from 'react-helmet-async';
import SVG from "react-inlinesvg";
import { useIntl } from 'react-intl';
import { useLocation } from 'react-router-dom';
import { useToasts } from "react-toast-notifications";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import {
    Card,
    CardBody
} from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout";
import query_scGetPackages from "../../../../graphql/query_scGetPackages";
import query_scGetWarehouses from "../../../../graphql/query_scGetWarehouses";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import query_sme_catalog_stores from "../../../../graphql/query_sme_catalog_stores";
import { queryGetSmeProductVariants } from "../../Order/OrderUIHelpers";
import Filter from "./Filter";
import OrderTableCard from "./OrderTableCard";
// import mutate_cancelManualOrder from "../../../../graphql/mutate_cancelManualOrder";
import { useSelector } from 'react-redux';
import mutate_coCancelOrder from "../../../../graphql/mutate_coCancelOrder";
import { SOURCE } from "../../Order/source";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import ImportFileMenual from "../approved-manual-order/Dialogs/ImportFileMenual";
import AddTagDialog from "../../Order/order-list/AddTagDialog";
import UpdateTagDialog from "../../Order/order-list/UpdateTagDialog";
import ConfirmDialog from "./Dialogs/ConfirmDialog";
import { LoadManualOrderDialog } from "./Dialogs/LoadManualOrderDialog";
import { ResultDialog } from './Dialogs/ResultDialog';
import SmeNoteDialog from "./Dialogs/SmeNoteDialog";
import mutate_coConfirmOrders from "../../../../graphql/mutate_coConfirmOrders";
import OrderFilterHeader from "../../Order/order-list/filter/OrderFilterHeader";
import mutate_CoApproveOrder from "../../../../graphql/mutate_CoApproveOrder";
import { Alert } from "@/ui/common";

export default memo(() => {
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { setBreadcrumbs } = useSubheader()
    const [typeSearchTime, setTypeSearchTime] = useState(params?.search_time_type || 'order_at');
    const [dataSelectedOrder, setDataSelectedOrder] = useState([])
    const [searchType, setSearchType] = useState(params?.search_type || "ref_order_id");
    const [loadingSmeVariant, setLoadingSmeVariant] = useState();
    const [smeVariants, setSmeVariants] = useState();
    const [result, setResult] = useState();
    const [dataSmeNote, setDataSmeNote] = useState()
    const [ids, setIds] = useState([])
    const [orderAddTag, setOrderAddTag] = useState(null)
    const [filterSectionHeight, setFilterSectionHeight] = useState(0);
    const filterSectionRef = useRef(null);

    useEffect(() => {
        const el = filterSectionRef.current;
        if (!el) return;
        const observer = new ResizeObserver((entries) => {
            const { height } = entries[0]?.contentRect ?? {};
            if (typeof height === 'number') setFilterSectionHeight(height);
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const handleSetIds = useCallback((newIds) => {
        setIds(newIds);
        setDataSelectedOrder(newIds);
    }, []);

    const [loadFileTrackingId, setLoadFileTrackingId] = useState(null)
    const [importFileDialog, setImportFileDialog] = useState(false)
    const [confirmDialog, setConfirmDialog] = useState({
        isOpen: false
    });
    const { addToast } = useToasts();
    const [valueRangeTime, setValueRangeTime] = useState([]);
    const { formatMessage } = useIntl()

    const user = useSelector((state) => state.auth.user);


    useLayoutEffect(() => {
        setBreadcrumbs([{ title: formatMessage({ defaultMessage: 'Đơn của tôi' }) }])
    }, []);

    const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order'
        },
        fetchPolicy: "cache-and-network",
    });

    const { data: dataScWareHouse } = useQuery(query_scGetWarehouses, {
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataSmeWarehouse } = useQuery(query_sme_catalog_stores, {
        fetchPolicy: 'cache-and-network',
    });

    // const [mutateCancelManualOrder, { loading: loadingCancelManualOrder }] = useMutation(mutate_cancelManualOrder, {
    //     awaitRefetchQueries: true,
    //     refetchQueries: ['scGetPackages', 'scPackageAggregate'],
    //     onCompleted: () => setDataSelectedOrder([])
    // });

    const [confirmOrders, { loading: loadingConfirmOrders }] = useMutation(mutate_coConfirmOrders, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'scPackageAggregate'],
        onCompleted: () => handleSetIds([])
    })

    
    const [mutateCancelManualOrder, { loading: loadingCancelManualOrder }] = useMutation(mutate_coCancelOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'scPackageAggregate'],
        onCompleted: () => handleSetIds([])
    });
    
    const [mutateApproveOrder, { loading: loadingApprovedManualOrder }] = useMutation(mutate_CoApproveOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'scPackageAggregate'],
        onCompleted: () => handleSetIds([]),
    });

    //======================mutation =======================
    const onCancelManualOrder = useCallback(async (idsOrder) => {
        try {
            let { data } = await mutateCancelManualOrder({
                variables: {
                    list_package_id: Array.isArray(idsOrder) ? idsOrder : [idsOrder]
                }
            })

            if (data?.coCancelOrder?.success) {
                if (Array.isArray(idsOrder)) {
                    setResult({
                        action: 'cancel-manual',
                        total: data?.coCancelOrder?.total_fail + data?.coCancelOrder?.total_success,
                        total_success: data?.coCancelOrder?.total_success,
                        total_error: data?.coCancelOrder?.total_fail,
                        list_error: data?.coCancelOrder?.list_fail?.map(item => ({
                            msg: item?.message,
                            id: item?.order_ref_id
                        }))
                    })
                }
                if (data?.coCancelOrder?.total_success > 0) {
                    addToast(formatMessage({ defaultMessage: 'Huỷ đơn hàng thành công' }), { appearance: 'success' });
                } else {
                    addToast(data?.coCancelOrder?.list_fail?.[0]?.message || formatMessage({ defaultMessage: 'Huỷ đơn hàng thất bại' }), { appearance: 'error' });
                }
            } else {
                addToast(data?.coCancelOrder?.message || formatMessage({ defaultMessage: 'Huỷ đơn hàng thất bại.' }), { appearance: 'error' });
            }
        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Huỷ đơn hàng thất bại!' }), { appearance: "error" });
        }
    }, []);

    const onConfirmOrder = useCallback(async (idsOrder) => {
        try {
            let { data } = await confirmOrders({
                variables: {
                    list_order_id: Array.isArray(idsOrder) ? idsOrder : [idsOrder]
                }
            })

            if (data?.coConfirmOrders?.success) {
                if (Array.isArray(idsOrder)) {
                    setResult({
                        action: 'confirm-order',
                        total: data?.coConfirmOrders?.total_fail + data?.coConfirmOrders?.total_success,
                        total_success: data?.coConfirmOrders?.total_success,
                        total_error: data?.coConfirmOrders?.total_fail,
                        list_error: data?.coConfirmOrders?.list_fail?.map(item => ({
                            msg: item?.message,
                            id: item?.order_ref_id
                        }))
                    })
                }

                if (data?.coConfirmOrders?.total_success > 0) {
                    addToast(formatMessage({ defaultMessage: 'Chốt đơn hàng thành công' }), { appearance: 'success' });
                } else {
                    addToast(data?.coConfirmOrders?.list_fail?.[0]?.message || formatMessage({ defaultMessage: 'Chốt đơn hàng thất bại.' }), { appearance: 'error' });
                }
            }
            else {
                addToast(data?.coConfirmOrders?.message || formatMessage({ defaultMessage: 'Chốt đơn hàng thất bại!' }), { appearance: 'error' });
            }
        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Chốt đơn hàng thất bại' }), { appearance: "error" });
        }
    }, []);

    const onApprovedManualOrder = useCallback(async (idsOrder) => {
        try {
            let { data } = await mutateApproveOrder({
                variables: {
                    list_order_id: Array.isArray(idsOrder) ? idsOrder : [idsOrder]
                }
            })

            if (data?.CoApproveOrder?.success) {
                if (Array.isArray(idsOrder)) {
                    setResult({
                        action: 'approved-manual',
                        total: data?.CoApproveOrder?.total_fail + data?.CoApproveOrder?.total_success,
                        total_success: data?.CoApproveOrder?.total_success,
                        total_error: data?.CoApproveOrder?.total_fail,
                        list_error: data?.CoApproveOrder?.list_fail?.map(item => ({
                            msg: item?.message,
                            id: item?.order_ref_id
                        }))
                    })
                }

                if (data?.CoApproveOrder?.total_success > 0) {
                    addToast(formatMessage({ defaultMessage: 'Duyệt đơn hàng thành công' }), { appearance: 'success' });
                } else {
                    addToast(data?.CoApproveOrder?.list_fail?.[0]?.message || formatMessage({ defaultMessage: 'Duyệt đơn hàng thất bại' }), { appearance: 'error' });
                }
            } else {
                addToast(data?.CoApproveOrder?.message || formatMessage({ defaultMessage: 'Duyệt đơn hàng thất bại.' }), { appearance: 'error' });
            }
        } catch (error) {
            console.log(error);
            addToast(formatMessage({ defaultMessage: 'Duyệt đơn hàng thất bại!' }), { appearance: "error" });
        }
    }, []);


    // ====================== varibales ========================
    const status = useMemo(() => {
        try {
            if (!params.type) return { list_status: [] }

            if (params?.type == "NONE_MAP_WAREHOUSE") {
                return { filter_need_map_warehouse: 1, list_status: [] }
            } else {
                return { list_status: [params?.type] }
            }
        } catch (error) {
            return {}
        }
    }, [params.type]);

    const shipping_unit = useMemo(() => {
        if (!params.shipping_unit) return [];
        return { shipping_unit: params.shipping_unit?.split('$') }
    }, [params.shipping_unit]);

    const payments = useMemo(() => {
        if (!params.payments) return [];
        return { payments: params.payments?.split(',') }
    }, [params.payments]);

    const payment_methods = useMemo(() => {
        if (!params.payment_methods) return {};
        try {
            let paymentMethodsData = typeof params.payment_methods === 'string'
                ? JSON.parse(params.payment_methods)
                : params.payment_methods;

            if (Array.isArray(paymentMethodsData) && paymentMethodsData.length > 0) {
                // Format thành array of objects với portal_id và method_id
                let formattedPaymentMethods = paymentMethodsData.map(item => {
                    if (typeof item === 'string') {
                        // Nếu là string dạng "portal_id-method_id", parse ra
                        const parts = item.split('-');
                        if (parts.length === 2) {
                            return {
                                portal_id: parseInt(parts[0]),
                                method_id: parseInt(parts[1])
                            };
                        }
                        return null;
                    } else if (item?.portal_id && item?.method_id) {
                        // Nếu đã là object, giữ nguyên
                        return { portal_id: item.portal_id, method_id: item.method_id };
                    } else if (item?.value) {
                        // Nếu có value (portal_id-method_id), parse ra
                        const parts = item.value.split('-');
                        if (parts.length === 2) {
                            return {
                                portal_id: parseInt(parts[0]),
                                method_id: parseInt(parts[1])
                            };
                        }
                        return null;
                    }
                    return null;
                }).filter(Boolean);

                if (formattedPaymentMethods.length > 0) {
                    return { payment_methods: formattedPaymentMethods };
                }
            }
        } catch (e) {
            console.error('Error parsing payment_methods:', e);
        }
        return {};
    }, [params.payment_methods]);

    const list_after_sale_type = useMemo(() => {
        if (!params.after_sale_type) return {};
        return { list_after_sale_type: params.after_sale_type?.split('$')?.map(v => +v) }
    }, [params.after_sale_type])

    const is_old_package = useMemo(() => {
        if (!params.is_old_order) return {};

        return { is_old_package: Number(params?.is_old_order) }
    }, [params.is_old_order]);

    const type_parcel = useMemo(() => {
        if (!params.type_parcel) return {};
        return {
            type_parcel: params.type_parcel?.split(',')?.filter(type => type != 5).map(function (x) {
                return parseInt(x);
            })
        }
    }, [params.type_parcel]);

    const stores = useMemo(() => {
        if (!params.stores) return [];
        return {
            list_store: params.stores?.split(',')?.map(store => +store)
        }
    }, [params.stores]);

    const warehouse_filter = useMemo(() => {
        return {
            warehouse_filer: !!params?.warehouse_filter ? Number(params?.warehouse_filter) : 2
        }
    }, [params.warehouse_filter]);

    const warehouse_id = useMemo(() => {
        if (!params?.warehouse_id) return {};
        return {
            warehouse_id: Number(params?.warehouse_id)
        }
    }, [params.warehouse_id]);

    const have_sme_note = useMemo(() => {
        try {
            if (!params.type_parcel?.split(',')?.find(type => type == 5)) return {};
            return { have_sme_note: 1 };
        } catch (error) {
            return {};
        }
    }, [params.type_parcel]);

    const q = useMemo(() => {
        return params.q
    }, [params.q, params.search_type]);

    const channel = useMemo(() => {
        if (!params.channel) return {};
        return { connector_channel_code: params.channel?.split(',') }
    }, [params.channel]);

    const range_time = useMemo(() => {
        try {
            if (!params.gt || !params.lt) {
                if (valueRangeTime?.length > 0) {
                    return [dayjs().startOf("day").unix(), dayjs().endOf("day").unix()]
                } else {
                    return []
                }
            };
            return [
                Number(params?.gt),
                Number(params?.lt)
            ]

        } catch (error) {
            return {}
        }
    }, [params?.gt, params?.lt, params?.is_old_order, valueRangeTime]);

    const chooseTime = useMemo(() => {
        if (typeSearchTime == 'order_at') {
            return { range_time: [...range_time] }
        }
        if (typeSearchTime == 'paid_at') {
            return { paid_at: [...range_time] }
        }
        if (typeSearchTime == 'shipped_at') {
            return { shipped_at: [...range_time] }
        }
        if (typeSearchTime == 'payment_due_date_at') {
            return { payment_due_date_at: [...range_time] }
        }
        return {}
    }, [typeSearchTime, range_time])


    const [currentChannels, channelsActive, currentStores, optionsStores] = useMemo(() => {
        const channels = dataStore?.op_connector_channels
        const stores = dataStore?.sc_stores
        const channelsActive = channels?.filter(store => ({ channelsActive: stores?.some(sa => sa?.connector_channel_code === store?.code) }));
        let _optionsChannel = channelsActive?.map(_channel => ({
            label: _channel?.name,
            logo: _channel?.logo_asset_url,
            value: _channel?.code
        })) || [];

        let __optionsStores = stores?.flatMap(_store => {
            const channelParams = params?.channel ? params?.channel?.split(',') : null
            const channel = _optionsChannel?.find(cn => cn?.value == _store?.connector_channel_code)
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
            return []
        })

        let _currentChannel = !!params?.channel ? _optionsChannel?.filter(_channel => !!_channel?.value && params?.channel?.split(',').some(_param => _param == _channel.value)) : [];
        let _currentStores = !!params?.stores ? __optionsStores?.filter(_stores => !!_stores?.value && params?.stores?.split(',').some(_param => _param == _stores.value)) : [];

        return [_currentChannel, _optionsChannel, _currentStores, __optionsStores];
    }, [dataStore, params.stores, params.channel]);

    const is_paid = useMemo(() => {
        if (params?.is_paid != null && params?.is_paid != undefined)
            return {
                is_paid: Number(params.is_paid)
            }
        return {}
    }, [params?.is_paid])

    let whereCondition = useMemo(() => {
        handleSetIds([])
        return {
            list_source: [SOURCE.MANUAL, SOURCE.SOCIAL],
            ...status,
            ...list_after_sale_type,
            ...shipping_unit,
            ...payments,
            ...payment_methods,
            ...is_old_package,
            ...type_parcel,
            ...stores,
            ...warehouse_filter,
            ...warehouse_id,
            ...have_sme_note,
            ...is_paid,
            list_person_in_charge: [user?.email],
            q: q,
            search_type: searchType ?? 'ref_order_id',
            ...channel,
            is_connected: 1,
            ...chooseTime,
        }
    }, [status, list_after_sale_type, stores, q, channel, user, chooseTime, is_old_package, searchType, shipping_unit, payments, payment_methods, type_parcel, warehouse_filter, warehouse_id, have_sme_note, is_paid]);

    const page = useMemo(() => {
        try {
            let _page = Number(params.page);
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page)
            } else {
                return 1
            }
        } catch (error) {
            return 1;
        }
    }, [params.page]);

    const limit = useMemo(() => {
        try {
            let _value = Number(params.limit)
            if (!Number.isNaN(_value)) {
                return Math.max(25, _value)
            } else {
                return 25
            }
        } catch (error) {
            return 25
        }
    }, [params.limit]);

    const { data, loading: loadingGetPacks, error, refetch: refetchGetPacks } = useQuery(query_scGetPackages, {
        variables: {
            per_page: limit,
            page: page,
            search: whereCondition,
            context: 'order',
            order_by: 'order_at',
            order_by_type: 'desc'
        },
        fetchPolicy: 'cache-and-network',
        onCompleted: async (data) => {
            setLoadingSmeVariant(true);
            const smeVariants = await queryGetSmeProductVariants(data?.scGetPackages?.flatMap(order => order?.orderItems?.map(item => item?.sme_variant_id)));
            setLoadingSmeVariant(false);
            setSmeVariants(smeVariants);
        }
    });

    return (
        <Fragment>
            <Helmet titleTemplate={formatMessage({ defaultMessage: "Đơn của tôi" }) + ' - UpS'} defaultTitle={formatMessage({ defaultMessage: "Đơn của tôi" }) + ' - UpS'}>
                <meta name="description" content={formatMessage({ defaultMessage: "Đơn của tôi" }) + ' - UpS'} />
            </Helmet>

            <LoadingDialog show={loadingCancelManualOrder || loadingApprovedManualOrder || loadingConfirmOrders} />
            {!!result && <ResultDialog onHide={() => setResult()} result={result} action={result?.action} />}
            {loadFileTrackingId && <LoadManualOrderDialog loadFileTrackingId={loadFileTrackingId} setLoadFileTrackingId={setLoadFileTrackingId} />}
            {importFileDialog && <ImportFileMenual show={importFileDialog} onHide={() => setImportFileDialog(false)} setLoadFileTrackingId={setLoadFileTrackingId} />}
            {confirmDialog?.isOpen &&
                <ConfirmDialog
                    title={formatMessage({ defaultMessage: 'Bạn có chắc chắn muốn huỷ đơn?' })}
                    show={confirmDialog?.isOpen}
                    onHide={() => setConfirmDialog({ isOpen: false })}
                    onConfirm={async () => {
                        const idsToCancel = confirmDialog?.ids || dataSelectedOrder?.map(pack => pack?.packId);
                        await onCancelManualOrder(idsToCancel);
                        setConfirmDialog({ isOpen: false });
                    }}
                />}

            {!!dataSmeNote &&
                <SmeNoteDialog
                    dataSmeNote={dataSmeNote}
                    onHide={() => setDataSmeNote()}
                />}
            {!!orderAddTag && !!orderAddTag?.add && <AddTagDialog orderAddTag={orderAddTag} onHide={() => setOrderAddTag(null)} />}
            {!!orderAddTag && !orderAddTag?.add && <UpdateTagDialog orderAddTag={orderAddTag} onHide={() => setOrderAddTag(null)} roles={['order_sales_person_order_add_note']} />}

            {/* <Alert
                className="tw-mb-2"
                type="info"
                isNoBorder
                message={formatMessage({ defaultMessage: 'Các đơn hàng có thời gian hơn 90 ngày sẽ được chuyển vào Lịch sử và không thể xử lý được nữa.' })}
            /> */}
            <OrderFilterHeader setIds={handleSetIds} />
            <Filter
                onShowImportDialog={() => setImportFileDialog(true)}
                onOpenConfirmDialog={(idsOrId) => setConfirmDialog({ isOpen: true, ids: Array.isArray(idsOrId) ? idsOrId : idsOrId ? [idsOrId] : undefined })}
                onApprovedManualOrder={onApprovedManualOrder}
                searchType={searchType}
                setSearchType={setSearchType}
                valueRangeTime={valueRangeTime}
                setValueRangeTime={setValueRangeTime}
                setTypeSearchTime={setTypeSearchTime}
                typeSearchTime={typeSearchTime}
                whereCondition={whereCondition}
                dataSelectedOrder={dataSelectedOrder}
                onConfirmOrder={onConfirmOrder}
                dataSmeWarehouse={dataSmeWarehouse}
                dataScWareHouse={dataScWareHouse}
                dataStore={dataStore}
                onSetDataSmeNote={() => setDataSmeNote(() => ({ id: ids?.filter(pack => ['READY_TO_SHIP', 'PENDING']?.includes(pack?.order?.status))?.map(item => item?.order?.id) || [], smeNote: '' }))}
                dataFilterStoreChannel={{ currentChannels, channelsActive, currentStores, optionsStores, loadingStore }}
                filterSectionRef={filterSectionRef}
                ids={ids}
                setIds={handleSetIds}
                addTag={(idsOrder, add) => setOrderAddTag({ idsOrder, add })}
            />
            <OrderTableCard
                addTag={(idsOrder, add) => setOrderAddTag({ idsOrder, add })}
                dataPackages={data}
                dataScWareHouse={dataScWareHouse}
                dataSmeWarehouse={dataSmeWarehouse}
                dataStore={dataStore}
                error={error}
                ids={ids}
                limit={limit}
                loading={loadingGetPacks}
                loadingSmeVariant={loadingSmeVariant}
                onApproveOrder={async (orderIds) => await onApprovedManualOrder(orderIds)}
                onCancelOrder={(packIds) => setConfirmDialog({ isOpen: true, ids: packIds })}
                onConfirmOrder={onConfirmOrder}
                page={page}
                refetch={refetchGetPacks}
                setDataSmeNote={setDataSmeNote}
                setIds={handleSetIds}
                smeVariants={smeVariants}
                stickyHeaderTop={60 + filterSectionHeight}
            />
            <div
                id="kt_scrolltop1"
                className="scrolltop"
                style={{ bottom: 80 }}
                onClick={() => {
                    window.scrollTo({
                        letf: 0,
                        top: document.body.scrollHeight,
                        behavior: 'smooth'
                    });
                }}
            >
                <span className="svg-icon">
                    <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title={' '}></SVG>
                </span>
            </div>
        </Fragment>
    )
});

export const actionKeys = {
    "order_sales_person_list_view": {
        router: '/order-sales-person/list-order',
        actions: [
            "scGetPackages", "scPackageAggregate", "smeWarehouse", "sc_stores", "op_connector_channels",
            "coGetShippingCarrierFromListPackage", "coGetPaymentMethodFromListPackage", "coCancelOrder"
        ],
        name: 'Xem danh sách',
        group_code: 'order_sales_person',
        group_name: 'Đơn của tôi',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_sales_person_create_manual": {
        router: '/orders/create-manual',
        actions: [
            "sme_catalog_inventory_items", 'sme_catalog_inventory_items_aggregate', 'crmGetChannelCode', "crmGetCustomers", "crmSearchRecipientAddressByCustomer",
            "saveManualOrder", "crmGetWards",
            "crmGetProvince", "crmGetDistrict", "prvListProvider", "scGetShippingUnit", "coGetLogisticServices"
        ],
        name: 'Tạo đơn thủ công',
        group_code: 'order_sales_person',
        group_name: 'Đơn của tôi',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_sales_person_export_file": {
        router: '',
        actions: [
            "scExportOrderAggregate", "coGetShippingCarrierFromListPackage", "sc_stores", "op_connector_channels", "scExportOrder", "scGetJobTrackingExportOrder", "co_get_job_tracking_export_order"
        ],
        name: 'Xuất file đơn của tôi',
        group_code: 'order_sales_person',
        group_name: 'Đơn của tôi',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_sales_person_order_detail_view": {
        router: '/order-sales-person/manual/:id',
        actions: [
            "findOrderDetail", "sc_stores", "op_connector_channels", "crmFindCrmCustomerRecipientAddress", "crmFindCustomer", "sme_catalog_inventory_items", "sme_catalog_inventory_items_aggregate"
        ],
        name: 'Xem chi tiết đơn của tôi',
        group_code: 'order_sales_person',
        group_name: 'Đơn của tôi',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_sales_person_order_cancel": {
        router: '/orders/create-manual',
        actions: [
            "cancelManualOrder", 'scGetPackages', 'scPackageAggregate', 'coCancelOrder'
        ],
        name: 'Huỷ đơn',
        group_code: 'order_sales_person',
        group_name: 'Đơn của tôi',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_sales_person_order_add_note": {
        router: '/orders/create-manual',
        actions: [
            "coUpdateOrderNote", 'scGetPackages', 'scPackageAggregate', 'sme_catalog_product_variant', 'scGetWarehouses'
        ],
        name: 'Thêm ghi chú',
        group_code: 'order_sales_person',
        group_name: 'Đơn của tôi',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
};