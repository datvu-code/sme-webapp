import React, { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import queryString from 'querystring';
import { useLocation } from 'react-router-dom';
import OrderFilter from "./filter/OrderFilter";
import OrderTable from "./OrderTable";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import SVG from "react-inlinesvg";
import { Helmet } from 'react-helmet-async';
import { useSubheader } from "../../../../_metronic/layout";
import _ from "lodash";
import mutate_coReloadOrder from "../../../../graphql/mutate_coReloadOrder";
import { useToasts } from "react-toast-notifications";
import { useMutation, useQuery } from "@apollo/client";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import { useIntl } from 'react-intl'
import dayjs from "dayjs";
import query_sme_warehouse_order_list from "../../../../graphql/query_sme_warehouse_order_list";
import query_scGetWarehousesOrderList from "../../../../graphql/query_scGetWarehousesOrderList";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import ModalTrackingNumber from "../dialog/ModalTrackingNumber";
import mutate_coPreparePackage from "../../../../graphql/mutate_coPreparePackage";
import AddSmeNoteOrderDialog from "./AddSmeNoteOrderDialog";
import ModalConfirmDelivery from "../dialog/ModalConfirmDelivery";
import ModalConfirmCancel from "../dialog/ModalConfirmCancel";
import { OPTIONS_SOURCE_ORDER, queryGetSmeProductVariantsOrderList } from "../OrderUIHelpers";
import ModalResultMutiple from "../dialog/ModalResultMutiple";
import ModalDisconnectStore from "../dialog/ModalDisconnectStore";
import mutate_coRetryShipPackage from "../../../../graphql/mutate_coRetryShipPackage";
import mutate_coReloadOrderShipmentParam from "../../../../graphql/mutate_coReloadOrderShipmentParam";
import mutate_coHandleBuyerCancellationPackage from "../../../../graphql/mutate_coHandleBuyerCancellationPackage";
import mutate_coRetryWarehouseActionMultiPackage from "../../../../graphql/mutate_coRetryWarehouseActionMultiPackage";
import mutate_coAutoLinkOrder from "../../../../graphql/mutate_coAutoLinkOrder";
import mutate_CoApproveOrder from "../../../../graphql/mutate_CoApproveOrder";
import mutate_coCancelOrder from "../../../../graphql/mutate_coCancelOrder";
import mutate_coDeliveryToShippingCarrier from "../../../../graphql/mutate_coDeliveryToShippingCarrier";
import mutate_coCreateLogisticOrder from "../../../../graphql/mutate_coCreateLogisticOrder";
import query_scGetPackagesOrderList from "../../../../graphql/query_scGetPackagesOrderList";
import AddTagDialog from "./AddTagDialog";
import UpdateTagDialog from "./UpdateTagDialog";
import mutation_setPackageNotPackedProcessed from "../../../../graphql/mutation_setPackageNotPackedProcessed";
import ModalConfirmNotPackageProcessed from "./ModalConfirmNotPackageProcessed";
import ModalProcessResult from "../dialog/ModalProcessResult";
import { SOURCE } from "../source";
import OrderFilterHeader from "./filter/OrderFilterHeader";
import ImportFileMenual from "../../OrderSalesPerson/approved-manual-order/Dialogs/ImportFileMenual";
import { LoadManualOrderDialog } from "../../OrderSalesPerson/order-sales-person-list/Dialogs/LoadManualOrderDialog";
import OrderTableCard from "./OrderTableCard";
import { Fragment } from "react";
import { Alert } from "@/ui/common";

const OFSET = 5;
export default memo(() => {
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const currentChannel = params?.channel || '';
    const { setBreadcrumbs } = useSubheader()
    const [loadingReloadOrder, setLoading] = useState(false)
    const { addToast } = useToasts();
    const { formatMessage } = useIntl()
    const [currentOrderUpdate, setCurrentOrderUpdate] = useState(null);
    const [currentOrderDelivery, setCurrentOrderDelivery] = useState(null);
    const [currentOrderCancel, setCurrentOrderCancel] = useState(false);
    const [loadingSmeVariant, setLoadingSmeVariant] = useState(false);
    const [smeVariants, setSmeVariants] = useState([]);
    const [dataResults, setDataResults] = useState(null);
    const [isActionMutilple, setIsActionMutiple] = useState(false);
    const [orderAddTag, setOrderAddTag] = useState(null)
    const [notProcessedPkgIds, setNotProcessedPkgIds] = useState(null)
    const [resultObj, setResultObj] = useState(null)
    const typeSearchTime = useMemo(() => {
        return params?.search_time_type || 'order_at'
    }, [params?.search_time_type])

    const [storeDisconnect, setStoreDisconnect] = useState()
    const [valueRangeTime, setValueRangeTime] = useState([
        new Date(dayjs().subtract(6, "day").startOf("day")),
        new Date(dayjs().startOf("day")),
    ]);
    const [importFileDialog, setImportFileDialog] = useState(false)
    const [loadFileTrackingId, setLoadFileTrackingId] = useState(null)

    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'Tất cả' }),
            },
        ])
    }, []);

    const [ids, setIds] = useState([]);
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

    const [searchType, setSearchType] = useState();
    const [dataSmeNote, setDataSmeNote] = useState()

    const { data: dataScWareHouse } = useQuery(query_scGetWarehousesOrderList, {
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataSmeWarehouse } = useQuery(query_sme_warehouse_order_list, {
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order'
        },
        fetchPolicy: "cache-and-network",
    });

    const [mutate] = useMutation(mutate_coReloadOrder, {
        // awaitRefetchQueries: true,
        // refetchQueries: ['scGetPackages', 'scPackageAggregate'],
        // onCompleted: (data) => {
        //     setIds([])
        // }
    })

    const [mutateCancelOrder, { loading: loadingCancelManualOrder }] = useMutation(mutate_coCancelOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'scPackageAggregate'],
        onCompleted: () => setIds([])
    });

    const [coReloadOrderShipmentParam, { loading: loadingReloadOrderShipmentParam }] = useMutation(mutate_coReloadOrderShipmentParam, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'scPackageAggregate'],
        onCompleted: () => setIds([])
    });

    const [mutateRetryShipPackage, { loading: loadingRetryShipPackage }] = useMutation(mutate_coRetryShipPackage, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'scPackageAggregate'],
        onCompleted: () => setIds([])
    });

    const [setPackageNotPackedProcessed, { loading: loadingSetPackageNotPackedProcessed }] = useMutation(mutation_setPackageNotPackedProcessed, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'scPackageAggregate'],
        onCompleted: () => setIds([])
    })

    const [mutateCoAutoLinkOrder, { loading: loadingCoAutoLinkOrder }] = useMutation(
        mutate_coAutoLinkOrder,
        {
            awaitRefetchQueries: true,
            refetchQueries: ['scGetPackages', 'scPackageAggregate'],
            onCompleted: (data) => {
                const res = data?.coAutoLinkOrder;
                if (!res) {
                    addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra khi liên kết đơn' }), { appearance: 'error' });
                    setIds([]);
                    return;
                }

                if (res.success == 0) {
                    addToast(formatMessage(res?.message), { appearance: 'error' });
                    setIds([]);
                    return;
                }

                let result = {
                    type: 'link-order',
                    total_fail: res?.total_error,
                    total_success: res?.total_success,
                    list_fail: res?.list_error,
                };
                setDataResults(result);
            },
            onError: () => {
                addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra khi liên kết đơn' }), { appearance: 'error' });
                setIds([]);
            },
        }
    );


    const wait = (ms) => new Promise((res) => setTimeout(res, ms))
    const delayRefetchedQuery = async (observableQuery) => {
        await wait(3000) // 3s to make it super obvious if working or not
        observableQuery.refetch()
    }

    const [mutateHandleBuyerCancellationPackage, { loading: loadingHandleBuyerCancellationPackage }] = useMutation(mutate_coHandleBuyerCancellationPackage, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'scPackageAggregate'],
        onQueryUpdated: delayRefetchedQuery,
        onCompleted: () => setIds([]),
    });

    const [retryWarehouseActionMultiPackage, { loading: loadingActionMultiPackage }] = useMutation(mutate_coRetryWarehouseActionMultiPackage, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'scPackageAggregate'],
        onCompleted: () => setIds([]),
    });

    const [shipPackageManualOrder, { loading: loadingShipManualOrder }] = useMutation(mutate_coDeliveryToShippingCarrier, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'scPackageAggregate'],
        onCompleted: () => setIds([])
    });

    const [mutatePreparePackage, { loading: loadingPrepareOrder }] = useMutation(mutate_coPreparePackage, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'scPackageAggregate'],
        onCompleted: () => setIds([])
    });

    const [mutateApproveOrder, { loading: loadingApprovedManualOrder }] = useMutation(mutate_CoApproveOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'scPackageAggregate'],
        onCompleted: () => setIds([]),
    });

    const onRetryWarehouseActionMultiPackage = useCallback(async (idsOrder) => {
        let { data } = await retryWarehouseActionMultiPackage({
            variables: {
                list_package_id: idsOrder
            }
        });

        if (data?.coRetryWarehouseActionMultiPackage?.success == 0) {
            addToast(data?.coRetryWarehouseActionMultiPackage?.message || formatMessage({ defaultMessage: 'Đẩy lại đơn hàng loạt thất bại' }), { appearance: 'error' });
            return
        }

        if (!!data?.coRetryWarehouseActionMultiPackage) {
            setDataResults({
                ...(data?.coRetryWarehouseActionMultiPackage || {}),
                type: 'retry-package',
                total_success: (data?.coRetryWarehouseActionMultiPackage?.total ?? 0) - (data?.coRetryWarehouseActionMultiPackage?.total_fail ?? 0)
            });
        } else {
            addToast(formatMessage({ defaultMessage: 'Đẩy lại đơn hàng loạt thất bại' }), { appearance: 'error' });
        }
    }, []);

    const onCancelOrder = useCallback(async (idsOrder, isMutil = false) => {
        try {
            let { data } = await mutateCancelOrder({
                variables: {
                    list_package_id: idsOrder
                }
            })

            if (isMutil) {
                setDataResults({
                    ...(data?.coCancelOrder || {}),
                    type: 'cancel-manual'
                })
                return;
            }

            if (data?.coCancelOrder?.success) {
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

    const onHandleBuyerCancellationPackage = useCallback(async (idsOrder, type = "ACCEPT", isMutil = false) => {
        const nameAction = type == 'ACCEPT' ? formatMessage({ defaultMessage: 'Đồng ý huỷ' }) : formatMessage({ defaultMessage: 'Từ chối huỷ' });
        try {
            let { data } = await mutateHandleBuyerCancellationPackage({
                variables: {
                    list_package: idsOrder?.map(id => ({
                        package_id: id
                    })),
                    operation: type
                }
            })

            if (isMutil) {
                if (data?.coHandleBuyerCancellationPackage?.success) {
                    setDataResults({
                        ...(data?.coHandleBuyerCancellationPackage?.data || {}),
                        list_fail: data?.coHandleBuyerCancellationPackage?.data?.list_package_fail?.map(item => ({
                            ...item,
                            message: item?.error_message
                        })),
                        type: type == 'ACCEPT' ? 'accept-cancel-package' : 'reject-cancel-package'
                    })
                } else {
                    addToast(data?.coHandleBuyerCancellationPackage?.message || formatMessage({ defaultMessage: '{name} thất bại' }, { name: nameAction }), { appearance: 'error' });
                }
                return;
            }

            if (data?.coHandleBuyerCancellationPackage?.success) {
                if (data?.coHandleBuyerCancellationPackage?.data?.total_success > 0) {
                    addToast(formatMessage({ defaultMessage: '{name} thành công' }, { name: nameAction }), { appearance: 'success' });
                } else {
                    addToast(data?.coHandleBuyerCancellationPackage?.data?.list_package_fail?.[0]?.error_message || formatMessage({ defaultMessage: '{name} thất bại' }, { name: nameAction }), { appearance: 'error' });
                }
            } else {
                addToast(data?.coHandleBuyerCancellationPackage?.message || formatMessage({ defaultMessage: '{name} thất bại' }, { name: nameAction }), { appearance: 'error' });
            }
        } catch (error) {
            addToast(formatMessage({ defaultMessage: '{name} thất bại' }, { name: nameAction }), { appearance: "error" });
        }
    }, []);

    const onRetryShipPackage = useCallback(async (idsOrder, isMutil = false) => {
        try {
            let { data } = await mutateRetryShipPackage({
                variables: {
                    list_package: idsOrder?.map(id => ({
                        package_id: id
                    }))
                }
            })

            if (isMutil) {
                if (data?.coRetryShipPackage?.success) {
                    setDataResults({
                        ...(data?.coRetryShipPackage?.data || {}),
                        list_fail: data?.coRetryShipPackage?.data?.list_package_fail?.map(item => ({
                            ...item,
                            message: item?.error_message
                        })),
                        type: 'retry-ship-package'
                    })
                } else {
                    addToast(data?.coRetryShipPackage?.message || formatMessage({ defaultMessage: 'Tìm lại tài xế thất bại' }), { appearance: 'error' });
                }
                return;
            }

            if (data?.coRetryShipPackage?.success) {
                if (data?.coRetryShipPackage?.data?.total_success > 0) {
                    addToast(formatMessage({ defaultMessage: 'Tìm lại tài xế thành công' }), { appearance: 'success' });
                } else {
                    addToast(data?.coRetryShipPackage?.data?.list_package_fail?.[0]?.error_message || formatMessage({ defaultMessage: 'Tìm lại tài xế thất bại' }), { appearance: 'error' });
                }
            } else {
                addToast(data?.coRetryShipPackage?.message || formatMessage({ defaultMessage: 'Tìm lại tài xế thất bại' }), { appearance: 'error' });
            }
        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Tìm lại tài xế thất bại' }), { appearance: "error" });
        }
    }, []);

    const onReloadOrderShipmentParam = async (idsOrder) => {
        let variables = {
            list_sc_order_id: idsOrder,
        }

        let { data } = await coReloadOrderShipmentParam({
            variables: variables
        });

        setIds([]);
        if (!!data?.coReloadOrderShipmentParam?.success) {
            addToast(formatMessage({ defaultMessage: 'Hệ thống đang thực hiện lấy thông tin lấy hàng từ sàn. Vui lòng chờ trong ít phút sau đó tải lại trang' }), { appearance: 'success' });
        } else {
            addToast(formatMessage({ defaultMessage: 'Xử lý hàng hàng loạt thất bại' }), { appearance: 'error' });
        }
    }

    const onShipManualOrder = useCallback(async (idsOrder, isMutil = false) => {
        try {
            let { data } = await shipPackageManualOrder({
                variables: {
                    list_package_id: idsOrder
                }
            });

            if (isMutil) {
                setDataResults({
                    ...(data?.coDeliveryToShippingCarrier || {}),
                    type: 'ship-manual'
                })
                return;
            }

            if (data?.coDeliveryToShippingCarrier?.success) {
                if (data?.coDeliveryToShippingCarrier?.total_success > 0) {
                    addToast(formatMessage({ defaultMessage: 'Giao hàng thành công' }), { appearance: 'success' });
                } else {
                    addToast(data?.coDeliveryToShippingCarrier?.list_fail?.[0]?.message || formatMessage({ defaultMessage: 'Giao hàng thất bại' }), { appearance: 'error' });
                }
            } else {
                addToast(data?.coDeliveryToShippingCarrier?.message || formatMessage({ defaultMessage: 'Giao hàng thất bại.' }), { appearance: 'error' });
            }
        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Giao hàng thất bại!' }), { appearance: "error" });
        }
    }, []);

    const onPrepareManualPackage = useCallback(async (idsOrder) => {
        try {
            let { data } = await mutatePreparePackage({
                variables: {
                    list_package: idsOrder?.map(item => ({
                        package_id: item
                    }))
                }
            })

            if (data?.coPreparePackage?.success) {
                if (data?.coPreparePackage?.data?.total_success > 0) {
                    addToast(formatMessage({ defaultMessage: 'Chuẩn bị hàng thành công' }), { appearance: 'success' });
                } else {
                    addToast(data?.coPreparePackage?.data?.list_package_fail?.[0]?.error_message || formatMessage({ defaultMessage: 'Chuẩn bị hàng thất bại' }), { appearance: 'error' });
                }
            } else {
                addToast(data?.coPreparePackage?.message || formatMessage({ defaultMessage: 'Chuẩn bị hàng thất bại' }), { appearance: 'error' });
            }
        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Chuẩn bị hàng thất bại' }), { appearance: "error" });
        }
    }, []);

    const coReloadOrder = async (idsOrder, isMulti = false) => {
        if (isMulti) {
            let _resultObj = {
                total: idsOrder?.length,
                list_fail: [],
                total_success: 0,
                progress: 0,
            }
            setResultObj({ ..._resultObj })
            for (let i = 0; i < idsOrder?.length; i = i + OFSET) {
                let _idsOrder = idsOrder?.slice(i, i + OFSET)
                _resultObj.progress = i + _idsOrder?.length
                const results = await Promise.allSettled(_idsOrder?.map(_ => mutate({
                    variables: {
                        list_sc_order_id: [_?.scId],
                    }
                })))
                results.forEach((result, idx) => {
                    if (result.status === 'fulfilled') {
                        // console.log(idx, '✅ Thành công:', result.value?.data?.coReloadOrder);
                        if (!result.value?.data?.coReloadOrder?.success) _resultObj.list_fail.push({ refId: _idsOrder[idx]?.refId, reason: result.value?.data?.coReloadOrder?.message })
                        else _resultObj.total_success++;
                    } else {
                        // console.error(idx, '❌ Thất bại:', result.reason);
                        _resultObj.list_fail.push({ refId: _idsOrder[idx]?.refId, reason: result.reason })
                    }
                })
                setResultObj({ ..._resultObj })
            }
        }
        else {
            setLoading(true)
            let variables = {
                list_sc_order_id: idsOrder?.map(_ => _?.scId),
            }

            let { data } = await mutate({
                variables: variables
            })
            if (data?.coReloadOrder?.success) {
                addToast(formatMessage({ defaultMessage: 'Đơn hàng tải lại thành công' }), { appearance: 'success' });
            } else {
                addToast(data?.coReloadOrder?.message || formatMessage({ defaultMessage: 'Đơn hàng tải lại thất bại' }), { appearance: 'error' });
            }
            setLoading(false)
        }
        refetchGetOrders()
        setIds([])

    }

    const onSetPackageNotPackedProcessed = async (packageIds) => {
        let { data: _data } = await setPackageNotPackedProcessed({ variables: { list_package_id: packageIds } })
        if (_data?.setPackageNotPackedProcessed?.success) {
            addToast(formatMessage({ defaultMessage: 'Xử lý đơn thành công' }), { appearance: 'success' });
        } else {
            addToast(_data?.setPackageNotPackedProcessed?.message || formatMessage({ defaultMessage: 'Xử lý đơn thất bại' }), { appearance: 'error' });
        }
        setNotProcessedPkgIds(null)
    }

    const list_after_sale_type = useMemo(() => {
        if (!params.after_sale_type) return {};
        return { list_after_sale_type: params.after_sale_type?.split('$')?.map(v => +v) }
    }, [params.after_sale_type])

    const status = useMemo(() => {
        try {
            if (!params.type) return { list_status: [] }

            if (params?.type == "NONE_MAP_WAREHOUSE") {
                return { filter_need_map_warehouse: 1, list_status: [] }
            }

            if (params?.type == "not_process_wh_1") {
                return { not_process_wh: 1 }
            }
            if (params?.type == "not_process_wh_0") {
                return { not_process_wh: 0 }
            }

            // Status packing
            if (params?.type == 'ready_to_ship') {
                return { wait_shipping_carrier: 2, list_status: [params?.type] }
            }

            if (params?.type == "wait_shipping_carrier") {
                return { wait_shipping_carrier: 1, list_status: ['ready_to_ship'] }
            }

            return { list_status: [params?.type] }
        } catch (error) {
            return {}
        }
    }, [params.type]);


    const range_time = useMemo(
        () => {
            try {
                if (!params.gt || !params.lt) {
                    if (valueRangeTime?.length > 0) {
                        return [
                            dayjs().subtract(!!params?.is_old_order ? 119 : 6, "day").startOf("day").unix(),
                            dayjs().subtract(!!params?.is_old_order ? 90 : 0, "day").endOf("day").unix()
                        ]
                    } else {
                        return []
                    }
                };

                return [
                    Number(params?.gt),
                    Number(params?.lt)
                ]

            } catch (error) {
                return []
            }
        }, [params?.gt, params?.lt, params?.is_old_order, valueRangeTime]
    );

    const q = useMemo(() => {
        setSearchType(params.search_type)
        return params.q
    }, [params.q, params?.search_type]);

    const stores = useMemo(() => {
        if (!params.stores) return [];
        return {
            list_store: params.stores?.split(',')?.map(store => +store)
        }
    }, [params.stores]);

    const channel = useMemo(() => {
        if (!params.channel) return {};
        return { connector_channel_code: params.channel?.split(',') }
    }, [params.channel]);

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
        // Parse từ comma-separated string (portal_id-method_id)
        let paymentMethodsData = params.payment_methods?.split(',');

        if (Array.isArray(paymentMethodsData) && paymentMethodsData.length > 0) {
            // Format thành array of objects với portal_id và method_id
            let formattedPaymentMethods = paymentMethodsData.map(item => {
                const parts = item.trim().split('-');
                if (parts.length === 2) {
                    return {
                        portal_id: parseInt(parts[0]),
                        method_id: parseInt(parts[1])
                    };
                }
                return null;
            }).filter(Boolean);

            if (formattedPaymentMethods.length > 0) {
                return { payment_methods: formattedPaymentMethods };
            }
        }
        return {};
    }, [params.payment_methods]);

    const list_source = useMemo(() => {
        if (!params.list_source) return {
            list_source: [OPTIONS_SOURCE_ORDER[0].value]
        };

        if (params.list_source == SOURCE.MANUAL) {
            return { list_source: [SOURCE.MANUAL, SOURCE.POS, SOURCE.SOCIAL] }
        }

        return { list_source: params.list_source?.split(',') }
    }, [params.list_source]);

    const filter_map_sme = useMemo(() => {
        if (!params.filter_map_sme) return {};
        return { filter_map_sme: Number(params.filter_map_sme) }
    }, [params.filter_map_sme]);

    const processingDeadline = useMemo(() => {
        if (!params.deadline_status) return {};
        return { processing_deadline: params.deadline_status }
    }, [params.deadline_status]);

    const rtsSlaTime = useMemo(() => {
        if (!params.rts_sla_expired) return {};
        return { rts_sla_expired: params.rts_sla_expired }
    }, [params.rts_sla_expired]);

    const sfSessionPick = useMemo(() => {
        if (!params.in_session_pickup) return {};
        return { in_session_pickup: +params.in_session_pickup }
    }, [params.in_session_pickup]);

    const sfSessionHandover = useMemo(() => {
        if (!params.is_shipping) return {};
        return { is_shipping: +params.is_shipping }
    }, [params.is_shipping]);

    const is_old_order = useMemo(() => {
        if (!params.is_old_order) return {};

        return { is_old_order: Number(params?.is_old_order) }
    }, [params.is_old_order]);

    const warehouse_filter = useMemo(() => {
        return {
            warehouse_filer: !!params?.warehouse_filter ? Number(params?.warehouse_filter) : 2
        }
    }, [params?.warehouse_filter]);

    const warehouse_id = useMemo(() => {
        if (!params?.warehouse_id) return {};
        return {
            warehouse_id: Number(params?.warehouse_id)
        }
    }, [params?.warehouse_id]);

    const abnormal = useMemo(() => {
        return (params?.order_type == 0 || !!params?.order_type) ? +params?.order_type : null
    }, [params?.order_type])

    const filter_order_type = useMemo(() => {
        return !!params?.filter_order_type ? { filter_order_type: params?.filter_order_type } : {}
    }, [params?.filter_order_type])

    const type_parcel = useMemo(() => {
        if (!params.type_parcel) return {};
        return {
            type_parcel: params.type_parcel?.split(',')?.filter(type => type != 5 && type != 6).map(function (x) {
                return parseInt(x);
            })
        }
    }, [params.type_parcel]);

    const have_sme_note = useMemo(() => {
        try {
            if (!params.type_parcel?.split(',')?.find(type => type == 5)) return {};
            return { have_sme_note: 1 };
        } catch (error) {
            return {};
        }
    }, [params.type_parcel]);

    const has_message_to_seller = useMemo(() => {
        try {
            if (!params.type_parcel?.split(',')?.find(type => type == 6)) return {};
            return { has_message_to_seller: 1 };
        } catch (error) {
            return {};
        }
    }, [params.type_parcel]);

    const print_status = useMemo(() => {
        if (!params.print_status) return {};
        return { print_status: params.print_status?.split(',') }
    }, [params.print_status]);

    const chooseTime = () => {
        if (typeSearchTime == 'order_at') {
            return { range_time: [...range_time] }
        }
        if (typeSearchTime == 'paid_at') {
            return { paid_at: [...range_time] }
        }
        if (typeSearchTime == 'shipped_at') {
            return { shipped_at: [...range_time] }
        }
        if (typeSearchTime == 'tts_expired') {
            return { tts_expired: [...range_time] }
        }
        if (typeSearchTime == 'payment_due_date_at') {
            return { payment_due_date_at: [...range_time] }
        }
        return {}
    }

    const is_paid = useMemo(() => {
        if (params?.is_paid != null && params?.is_paid != undefined)
            return {
                is_paid: Number(params.is_paid)
            }
        return {}
    }, [params?.is_paid])

    const tags = useMemo(() => {
        if (!params?.tags) return []
        return { tags: params?.tags?.split(",")?.map(_ => Number(_)) }
    }, [params?.tags])

    const list_sales_person = useMemo(() => {
        if (!params?.list_sales_person) return {}
        return { list_sales_person: params?.list_sales_person?.split(",")?.map(_ => String(_?.trim())) }
    }, [params?.list_sales_person])

    let whereCondition = useMemo(() => {
        // setIds([])
        return {
            ...list_after_sale_type, ...list_source, ...shipping_unit,
            ...payments, ...payment_methods, ...is_old_order, ...filter_map_sme,
            ...type_parcel, ...print_status, ...stores,
            ...processingDeadline, ...status, ...warehouse_filter, ...warehouse_id,
            ...have_sme_note, ...sfSessionPick, ...sfSessionHandover,
            ...has_message_to_seller,
            ...is_paid, ...tags, ...list_sales_person,
            q: q,
            abnormal,
            search_type: searchType ?? 'ref_order_id',
            ...channel,
            is_connected: 1,
            ...chooseTime(),
            ...filter_order_type,
            ...rtsSlaTime
        }
    }, [
        list_after_sale_type, processingDeadline, sfSessionPick, sfSessionHandover,
        params?.search_time_type, stores, tags, list_sales_person,
        currentChannel, range_time, q, status, is_old_order,
        searchType, shipping_unit, payments, payment_methods, filter_map_sme,
        type_parcel, print_status, warehouse_filter, filter_order_type,
        warehouse_id, have_sme_note, list_source, abnormal, has_message_to_seller, is_paid,
        rtsSlaTime]);
    console.log("whereCondition", whereCondition);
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


    const { data: dataPackages, loading: loadingGetOrders, error, refetch: refetchGetOrders } = useQuery(query_scGetPackagesOrderList, {
        variables: {
            per_page: limit,
            page: page,
            search: whereCondition,
            context: 'order',
            order_by: params?.order_by || 'order_at',
            order_by_type: params.sort || 'desc'
        },
        fetchPolicy: 'cache-and-network',
        onCompleted: async (data) => {
            setLoadingSmeVariant(true);
            const _smeVariants = await queryGetSmeProductVariantsOrderList(data?.scGetPackages?.flatMap(order => order?.orderItems?.map(item => item?.sme_variant_id)));
            setLoadingSmeVariant(false);
            setSmeVariants(_smeVariants);
        }
    });

    const onApproveOrder = useCallback(async (idsOrder, isMulti) => {
        try {
            let { data } = await mutateApproveOrder({
                variables: {
                    list_order_id: idsOrder
                }
            })

            if (data?.CoApproveOrder?.success) {
                if (isMulti) {
                    setDataResults({
                        type: 'approved-order',
                        total: data?.CoApproveOrder?.total_fail + data?.CoApproveOrder?.total_success,
                        total_success: data?.CoApproveOrder?.total_success,
                        total_fail: data?.CoApproveOrder?.total_fail,
                        list_fail: data?.CoApproveOrder?.list_fail?.map(item => ({
                            message: item?.message,
                            order_ref_id: item?.order_ref_id
                        }))
                    })
                }

                if (data?.CoApproveOrder?.total_success > 0) {
                    addToast(formatMessage({ defaultMessage: 'Duyệt đơn hàng thành công' }), { appearance: 'success' });
                } else {
                    addToast(data?.CoApproveOrder?.list_fail?.[0]?.message || formatMessage({ defaultMessage: 'Duyệt đơn hàng thất bại.' }), { appearance: 'error' });
                }
            }
            else {
                addToast(data?.CoApproveOrder?.message || formatMessage({ defaultMessage: 'Duyệt đơn hàng thất bại!' }), { appearance: 'error' });
            }
        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Duyệt đơn hàng thất bại' }), { appearance: "error" });
        }
    }, []);

    const onAddTag = useCallback(async (idsOrder, add = false) => {
        ///
        setOrderAddTag({ idsOrder, add })
    }, []);

    const [onCreateLogisticOrder, { loading: loadingCreateLogisticOrder }] = useMutation(mutate_coCreateLogisticOrder, {
        awaitRefetchQueries: true,
        onCompleted: (data) => {
            if (data?.coCreateLogisticOrder?.success) {
                addToast(data?.coCreateLogisticOrder?.message || formatMessage({ defaultMessage: "Đẩy đơn qua ĐVVC thành công" }), { appearance: "success" })
            }
            else {
                addToast(data?.coCreateLogisticOrder?.message || formatMessage({ defaultMessage: "Đẩy đơn qua ĐVVC thất bại" }), { appearance: "error" })
            }
        },
        onError: (e) => {
            addToast(formatMessage({ defaultMessage: "Đẩy đơn qua ĐVVC thất bại." }), { appearance: "error" })
        }
    });

    return (
        <Fragment>
            <Helmet
                titleTemplate={formatMessage({ defaultMessage: "Tất cả đơn hàng" }) + ' - UpS'}
                defaultTitle={formatMessage({ defaultMessage: "Tất cả đơn hàng" }) + ' - UpS'}
            >
                <meta name="description" content={formatMessage({ defaultMessage: "Tất cả đơn hàng" }) + ' - UpS'} />
            </Helmet>

            <LoadingDialog show={loadingReloadOrder
                || loadingReloadOrderShipmentParam
                || loadingCancelManualOrder
                || loadingRetryShipPackage
                || loadingCreateLogisticOrder
                || loadingPrepareOrder
                || loadingShipManualOrder
                || loadingHandleBuyerCancellationPackage
                || loadingActionMultiPackage
                || loadingSetPackageNotPackedProcessed
                || loadingCoAutoLinkOrder} />

            {!!currentOrderCancel && <ModalConfirmCancel
                show={!!currentOrderCancel}
                onHide={() => {
                    setIsActionMutiple(false);
                    setCurrentOrderCancel(null)
                }
                }
                onConfirm={() => {
                    onCancelOrder(currentOrderCancel, isActionMutilple);
                    setCurrentOrderCancel(null);
                    setIsActionMutiple(false);
                }}
                title={formatMessage({ defaultMessage: 'Bạn có chắc chắn muốn huỷ đơn ?' })}
            />}

            {!!storeDisconnect &&
                <ModalDisconnectStore
                    storeDisconnect={storeDisconnect}
                    onHide={() => setStoreDisconnect()} />}

            {!!currentOrderUpdate && <ModalTrackingNumber
                currentOrder={currentOrderUpdate}
                onHide={() => setCurrentOrderUpdate(null)}
            />}

            {!!currentOrderDelivery && <ModalConfirmDelivery
                currentOrder={currentOrderDelivery}
                isActionMutilple={isActionMutilple}
                onResetIsActionMultiple={() => setIsActionMutiple(false)}
                setDataResults={setDataResults}
                onHide={() => {
                    setIsActionMutiple(false);
                    setCurrentOrderDelivery(null)
                }}
            />}

            {!!notProcessedPkgIds && <ModalConfirmNotPackageProcessed
                show={!!notProcessedPkgIds}
                onHide={() => { setNotProcessedPkgIds(null) }}
                onConfirm={() => { onSetPackageNotPackedProcessed(notProcessedPkgIds) }} />}

            <ModalResultMutiple
                dataResults={dataResults}
                onHide={() => {
                    setDataResults(null);
                    setIds([]);
                }}
            />

            {!!resultObj && <ModalProcessResult dataResults={resultObj} onHide={() => { setResultObj(null) }} />}
            <AddSmeNoteOrderDialog dataSmeNote={dataSmeNote} onHide={() => setDataSmeNote()} />
            {!!orderAddTag && !!orderAddTag?.add && <AddTagDialog orderAddTag={orderAddTag} onHide={() => setOrderAddTag(null)} />}
            {!!orderAddTag && !orderAddTag?.add && <UpdateTagDialog orderAddTag={orderAddTag} onHide={() => setOrderAddTag(null)} roles={['order_list_add_tag']} />}
            {loadFileTrackingId && <LoadManualOrderDialog loadFileTrackingId={loadFileTrackingId} setLoadFileTrackingId={setLoadFileTrackingId} />}
            {importFileDialog && <ImportFileMenual show={importFileDialog} onHide={() => setImportFileDialog(false)} setLoadFileTrackingId={setLoadFileTrackingId} />}
            <LoadingDialog show={loadingCancelManualOrder || loadingApprovedManualOrder} />

            {/* <Alert
                className="tw-mb-2"
                type="info"
                isNoBorder
                message={formatMessage({ defaultMessage: 'Các đơn hàng có thời gian hơn 90 ngày sẽ được chuyển vào Lịch sử và không thể xử lý được nữa.' })}
            /> */}
            <OrderFilterHeader setIds={setIds} />
            <OrderFilter
                filterSectionRef={filterSectionRef}
                coReloadOrder={coReloadOrder}
                dataScWareHouse={dataScWareHouse}
                dataSmeWarehouse={dataSmeWarehouse}
                dataStore={dataStore}
                ids={ids}
                onShowImportDialog={() => setImportFileDialog(true)}
                // onApprovedManualOrder={async () => await onApproveOrder(ids?.map(order => order?.id))}
                linkOrdersAutomatic={(packageIds) => {
                    // chỉ dùng cho Đơn từ sàn + Lỗi kho
                    mutateCoAutoLinkOrder({
                        variables: {
                            list_package_id: packageIds
                        }
                    })
                }}
                loadingStore={loadingStore}
                onApproveOrder={async (idsOrder) => { await onApproveOrder(idsOrder, true) }}
                onCancelManualOrder={(idsOrder) => {
                    setIsActionMutiple(true);
                    setCurrentOrderCancel(idsOrder)
                }}
                onConfirmDelivery={(idsOrder) => {
                    setIsActionMutiple(true);
                    setCurrentOrderDelivery(idsOrder)
                }}
                onHandleBuyerCancellationPackage={onHandleBuyerCancellationPackage}
                onReloadOrderShipmentParam={onReloadOrderShipmentParam}
                onRetryShipPackage={onRetryShipPackage}
                onRetryWarehouseActionMultiPackage={onRetryWarehouseActionMultiPackage}
                onShipManualOrder={onShipManualOrder}
                pendingLoadCount={!dataPackages || loadingGetOrders}
                setDataSmeNote={setDataSmeNote}
                setIds={setIds}
                setValueRangeTime={setValueRangeTime}
                typeSearchTime={typeSearchTime}
                valueRangeTime={valueRangeTime}
                whereCondition={whereCondition}
                addTag={onAddTag}
                onSetPackageNotPackedProcessed={(pkgs) => { setNotProcessedPkgIds(pkgs) }}
            />
            <OrderTableCard
                addTag={onAddTag}
                coReloadOrder={coReloadOrder}
                dataPackages={dataPackages}
                dataScWareHouse={dataScWareHouse}
                dataSmeWarehouse={dataSmeWarehouse}
                dataStore={dataStore}
                error={error}
                ids={ids}
                limit={limit}
                loading={loadingGetOrders}
                loadingSmeVariant={loadingSmeVariant}
                onApproveOrder={async (_ids) => { await onApproveOrder(_ids) }}
                onCancelOrder={(idsOrder) => setCurrentOrderCancel(idsOrder)}
                onConfirmDelivery={(order) => setCurrentOrderDelivery(order)}
                onCreateLogisticOrder={onCreateLogisticOrder}
                onHandleBuyerCancellationPackage={onHandleBuyerCancellationPackage}
                onPrepareManualPackage={onPrepareManualPackage}
                onReloadOrderShipmentParam={onReloadOrderShipmentParam}
                onRetryShipPackage={onRetryShipPackage}
                onShipManualOrder={onShipManualOrder}
                onSetPackageNotPackedProcessed={(pkgs) => { setNotProcessedPkgIds(pkgs) }}
                onUpdateTrackingNumber={(order) => setCurrentOrderUpdate(order)}
                page={page}
                refetch={refetchGetOrders}
                setDataSmeNote={setDataSmeNote}
                setIds={setIds}
                setStoreDisconnect={setStoreDisconnect}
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
    "order_list_view_reload": {
        router: '/orders/list',
        actions: [
            "scGetWarehouses", "scGetPackages", "scPackageAggregate", "sc_stores", "op_connector_channels", "listOrderCheckingQuantity", "smeWarehouse", "scGetTrackingLoadOrder", "coGetShippingCarrierFromListPackage", "coGetPaymentMethodFromListPackage",
            "coReloadOrder"
        ],
        name: 'Xem danh sách đơn hàng (Bao gồm cả quyền tải lại đơn hàng)',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_order_export": {
        router: '/orders/list',
        actions: [
            "sc_stores", "op_connector_channels", "scExportOrderAggregate", "cfGetTemplateExport", "coGetShippingCarrierFromListPackage", "scExportOrder", "co_get_job_tracking_export_order", "scGetJobTrackingExportOrder"
        ],
        name: 'Xuất đơn hàng',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_order_prepare": {
        router: '/orders/list',
        actions: [
            "coPreparePackage", 'scGetPackages', 'scPackageAggregate', "sme_catalog_product_variant"
        ],
        name: 'Thao tác Chuẩn bị hàng',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_order_ready_to_ship": {
        router: '/orders/list',
        actions: [
            "coReadyToShipPackage", 'scGetPackages'
        ],
        name: 'Thao tác Sẵn sàng giao',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_order_update_note": {
        router: '/orders/list',
        actions: [
            "coUpdateOrderNote", "scGetPackages"
        ],
        name: 'Thêm ghi chú người bán',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_order_print_ticket": {
        router: '/orders/list',
        actions: [
            "coPrintShipmentPackage", "scGetPackages", "coPrintInvoice"
        ],
        name: 'In các loại phiếu',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_after_sale_order": {
        router: '/orders/list',
        actions: [
            "sme_catalog_inventory_items", 'sme_catalog_inventory_items_aggregate', 'crmGetChannelCode', "crmGetCustomers", "crmSearchRecipientAddressByCustomer",
            "saveManualOrder"
        ],
        name: 'Tạo đơn sau bán hàng',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_order_cancel": {
        router: '/orders/list',
        actions: [
            "cancelManualOrder", 'scGetPackages', 'scPackageAggregate', "coCancelOrder"
        ],
        name: 'Huỷ đơn thủ công',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_order_ship": {
        router: '/orders/list',
        actions: [
            "shipPackageManualOrder",
            'scGetPackages',
            'scPackageAggregate',
            'coDeliveryToShippingCarrier',
            "coConfirmDeliveryPackage"
        ],
        name: 'Giao hàng đơn thủ công',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_order_retry_ship": {
        router: '/orders/list',
        actions: [
            "coRetryShipPackage", 'scGetPackages', 'scPackageAggregate'
        ],
        name: 'Thao tác Tìm lại tài xế',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_order_reload_shipment": {
        router: '/orders/list',
        actions: [
            "coReloadOrderShipmentParam", 'scGetPackages', 'scPackageAggregate'
        ],
        name: 'Tải thông tin lấy hàng',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_order_handle_cancel": {
        router: '/orders/list',
        actions: [
            "coHandleBuyerCancellationPackage", 'scGetPackages', 'scPackageAggregate'
        ],
        name: 'Xác nhận huỷ',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_retry_warehouse": {
        router: '/orders/list',
        actions: [
            "coRetryWarehouseActionMultiPackage", 'scGetPackages', 'scPackageAggregate'
        ],
        name: 'Đẩy lại đơn',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_auto_link": {
        router: '/orders/list',
        actions: [
            "coAutoLinkOrder", 'scGetPackages', 'scPackageAggregate'
        ],
        name: 'Tự động liên kết đơn',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_create_logistic_order": {
        router: '/orders/list',
        actions: [
            'coCreateLogisticOrder'
        ],
        name: 'Đẩy đơn sang ĐVVC',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
    "order_list_edit_order": {
        router: '/orders/list',
        actions: [],
        name: 'Sửa đơn',
        group_code: 'order_list',
        group_name: 'Danh sách đơn',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
};