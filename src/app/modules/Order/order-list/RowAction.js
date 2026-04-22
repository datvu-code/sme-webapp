import { useMutation } from '@apollo/client';
import React, { useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { useHistory } from 'react-router-dom';
import { useToasts } from 'react-toast-notifications';
import { DropdownWrapper } from '../../../../ui/common/Dropdown';
import mutate_coPrintInvoice from '../../../../graphql/mutate_coPrintInvoice';
import mutate_coPrintShipmentPackage from '../../../../graphql/mutate_coPrintShipmentPackage';
import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog';
import WarehouseImportDelivery from '../fail-delivery-order/WarehouseModal';
import ImportWarehouseDialog from '../order-detail/ImportWarehouseDialog';
import { SOURCE } from '../source';
import mutate_coConfirmOrders from '../../../../graphql/mutate_coConfirmOrders';
import { check_permission_cancel_order_with_pack_status, check_permission_edit_order_with_pack_status } from '../OrderUIHelpers';
import { useSelector } from 'react-redux';

const RowAction = ({
    addTag,
    coReloadOrder,
    onApproveOrder,
    onCancelOrder,
    onConfirmDelivery,
    onCreateLogisticOrder,
    onHandleBuyerCancellationPackage,
    onPrepareManualPackage,
    onReloadOrderShipmentParam,
    onRetryShipPackage,
    onSetPackageNotPackedProcessed,
    onSetSmeNote,
    onShipManualOrder,
    onUpdateTrackingNumber,
    orderPack,
    pack_status,
    params,
    refetch,
    setDataOrder,
    setHtml,
    setNamePrint,
    setOpenModal,
    setStoreDisconnect,
    _store
}) => {
    const { addToast } = useToasts();
    const { formatMessage } = useIntl();
    const [loading, setLoading] = useState(false)
    const history = useHistory();
    const user = useSelector((state) => state.auth.user);
    const [importWarehouseDialog, setImportWarehouseDialog] = useState(false)
    const [confirmOrders] = useMutation(mutate_coConfirmOrders, { awaitRefetchQueries: true, refetchQueries: ['scGetPackages', 'scPackageAggregate'] })
    const [_order, _source, _orderItems, packOrderId, packId, packStatus] = useMemo(() => {
        return [orderPack?.order, orderPack?.order?.source, orderPack?.orderItems, orderPack?.order?.id, orderPack?.id, orderPack?.pack_status]
    }, [orderPack?.order])

    const isOldOrder = params?.is_old_order;
    const isWeb = _source == SOURCE.WEB
    const isManual = _source == SOURCE.MANUAL
    const isManualOrSocial = isManual || _source == SOURCE.SOCIAL
    const approvable = _order?.status == 'PENDING' 
    const ediable = (isWeb || isManualOrSocial) && (packStatus == null || packStatus == "pending" || packStatus == "packing" || packStatus == "packed" || packStatus == "draft")
    const cancelable = (isWeb && (packStatus == "packing" || packStatus == "pending" || _order?.status == "PENDING" || packStatus == "packed")) ||
        (['pending', 'waiting_for_packing', 'packing', 'packed', 'draft'].includes(pack_status) && isManualOrSocial && !isOldOrder)
    const shipable = (isWeb && packStatus == "packed") || (['packed'].includes(pack_status) && isManualOrSocial && !isOldOrder)
    const shipConfirmable = (isWeb && packStatus == "shipping") || ['shipping'].includes(pack_status) && isManualOrSocial && !isOldOrder
    const prepareable = ['waiting_for_packing'].includes(pack_status) && params?.type != 'wait_shipping_carrier' && !isOldOrder
    const createableReturnOrder = ["shipped", "completed"].includes(pack_status)
    const importOrder = useMemo(() => {
        return _order?.returnOrder?.returnOrderItems?.flatMap(returnOrder => {
            const orderItem = _orderItems?.find(order => order?.id == returnOrder?.order_item_id) // _order?.orderItems
            return {
                ...returnOrder,
                orderItem
            }
        })
    }, [_order, _orderItems])

    const [mutatePrintInvoice, { loading: loadingPrintInvoice }] = useMutation(mutate_coPrintInvoice);
    const [mutate] = useMutation(mutate_coPrintShipmentPackage, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages'],
    });

    const coPrintInvoice = async () => {
        try {
            const { data } = await mutatePrintInvoice({
                variables: {
                    list_order_id: [_order?.id]
                }
            });

            if (data?.coPrintInvoice?.success) {
                setHtml(data?.coPrintInvoice?.html_hd);
                setNamePrint(formatMessage({ defaultMessage: 'Hóa_đơn_bán_hàng' }));
            } else {
                addToast(data?.coPrintInvoice?.message || 'In hóa đơn thất bại', { appearance: 'error' });
            }
        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Đã có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: 'error' });
        }
    }

    const coPrintShipmentPackage = async (type) => {
        setLoading(true)
        let variables = {
            list_package: [{ package_id: packId }],
            list_print_type: [type]
        }

        let { data } = await mutate({
            variables: variables
        })
        setLoading(false)
        if (data?.coPrintShipmentPackage?.data?.list_package_fail?.length == 0) {
            if (type == 1) {
                window.open(data?.coPrintShipmentPackage?.data?.doc_url);
            }

            if (type == 2) {
                setHtml(data?.coPrintShipmentPackage?.data?.html_phieu_xuat_kho);
                setNamePrint(formatMessage({ defaultMessage: 'Phiếu_xuất_kho' }))
            }

            if (type == 4) {
                setHtml(data?.coPrintShipmentPackage?.data?.html_bbbg);
                setNamePrint(formatMessage({ defaultMessage: 'Biên_bản_bàn_giao' }))
            }

            if (type == 8) {
                setHtml(data?.coPrintShipmentPackage?.data?.html_hd);
                setNamePrint(formatMessage({ defaultMessage: 'Hóa_đơn_bán_hàng' }))
            }

            if (type == 16) {
                setHtml(data?.coPrintShipmentPackage?.data?.html_phieu_tong_hop);
                setNamePrint(formatMessage({ defaultMessage: 'Phiếu_tổng_hợp' }))
            }

        } else {
            addToast(data?.coPrintShipmentPackage?.data?.list_package_fail[0]?.error_message, { appearance: 'error' });
        }
    }

    const dropdownOptions = useMemo(() => [
        { authKeys: ['order_detail_view'], label: formatMessage({ defaultMessage: 'Chi tiết' }), onClick: (e) => { e?.preventDefault?.(); window.open(`/orders/${packOrderId}`, '_blank'); } },
        { authKeys: ['order_list_order_retry_ship'], condition: params?.type == 'pickup_retry' && !isOldOrder, label: formatMessage({ defaultMessage: 'Tìm lại tài xế' }), onClick: () => onRetryShipPackage([packId]) },
        { authKeys: ['order_list_order_reload_shipment'], condition: packStatus == 'pending' && !!_order?.shipment_param_need_load && _source != SOURCE.MANUAL && !isOldOrder, label: formatMessage({ defaultMessage: 'Tải thông tin lấy hàng' }), onClick: () => onReloadOrderShipmentParam([packOrderId]) },
        { authKeys: ['order_list_order_handle_cancel'], condition: packStatus == 'in_cancel' && _source != SOURCE.MANUAL && !isOldOrder, label: formatMessage({ defaultMessage: 'Đồng ý huỷ' }), onClick: () => onHandleBuyerCancellationPackage([packId], 'ACCEPT') },
        { authKeys: ['order_list_order_handle_cancel'], condition: packStatus == 'in_cancel' && _source != SOURCE.MANUAL && !isOldOrder, label: formatMessage({ defaultMessage: 'Từ chối huỷ' }), onClick: () => onHandleBuyerCancellationPackage([packId], 'REJECT') },
        { authKeys: ['order_return_create'], condition: createableReturnOrder, label: formatMessage({ defaultMessage: 'Tạo đơn hoàn' }), onClick: () => history.push({ pathname: `/orders/create-return-order`, state: { order_id: packOrderId } }) },
        { authKeys: ['order_list_order_update_note'], condition: ['waiting_for_packing'].includes(pack_status) && isManualOrSocial && orderPack?.shipping_type != 2 && !isOldOrder, label: formatMessage({ defaultMessage: 'Cập nhật vận đơn' }), onClick: () => onUpdateTrackingNumber(_order) },
        { authKeys: ['order_list_order_prepare'], condition: prepareable, label: formatMessage({ defaultMessage: 'Chuẩn bị hàng' }), onClick: () => { if (isManualOrSocial) { onPrepareManualPackage([packId]); } else { setDataOrder(orderPack); setOpenModal('ModalPackPreparingGoods'); } } },
        { authKeys: ['order_list_order_ready_to_ship'], condition: ['packing'].includes(pack_status) && !isOldOrder, label: formatMessage({ defaultMessage: 'Sẵn sàng giao' }), onClick: () => { setDataOrder(orderPack); setOpenModal('ModalReadyToDeliver'); } },
        { authKeys: ['order_list_order_print_ticket'], condition: ['packing', 'packed', 'shipping', 'shipped', 'cancelled', 'in_cancel', 'completed'].includes(pack_status) && !isOldOrder, label: formatMessage({ defaultMessage: 'In vận đơn' }), onClick: () => coPrintShipmentPackage(1) },
        { authKeys: ['order_list_order_print_ticket'], condition: _source == SOURCE.POS && !isOldOrder, label: formatMessage({ defaultMessage: 'In hóa đơn' }), onClick: () => coPrintInvoice() },
        { authKeys: ['order_list_order_print_ticket'], condition: (['packed', 'completed', 'cancelled', 'waiting_for_packing', 'packing'].includes(pack_status) || ((pack_status == 'shipped' || pack_status == 'shipping') && _source != SOURCE.MANUAL)) && !isOldOrder, label: formatMessage({ defaultMessage: 'In phiếu xuất' }), onClick: () => coPrintShipmentPackage(2) },
        { authKeys: ['order_list_order_print_ticket'], condition: ((_source != SOURCE.MANUAL && ['packed', 'shipped', 'shipping', 'completed', 'cancelled'].includes(pack_status)) || (isManualOrSocial && ['completed', 'cancelled', 'shipping', 'shipped', 'packed'].includes(pack_status))) && !isOldOrder, label: formatMessage({ defaultMessage: 'In biên bản bàn giao' }), onClick: () => coPrintShipmentPackage(4) },
        { authKeys: ['order_list_add_tag'], condition: !orderPack?.tags?.length && packStatus == 'draft', label: formatMessage({ defaultMessage: 'Thêm tag' }), onClick: () => addTag([orderPack], true) },
        { condition: !isOldOrder && !isManualOrSocial, label: formatMessage({ defaultMessage: 'Tải lại' }), onClick: () => { if (_store?.status == 2) { setStoreDisconnect([_store?.name]); } else { coReloadOrder([{ scId: packOrderId, refId: _order?.ref_id }]); } } },
        { authKeys: ['order_list_order_update_note'], condition: !_order?.sme_note && packStatus == 'draft', label: formatMessage({ defaultMessage: 'Thêm ghi chú người bán' }), onClick: () => onSetSmeNote() },
        { authKeys: ['order_list_clone_order'], label: formatMessage({ defaultMessage: 'Sao chép đơn' }), onClick: () => window.open(`/order-sales-person/create-manual?ref-order-id=${packOrderId}`, '_blank') },
        { authKeys: ['order_list_after_sale_order'], label: formatMessage({ defaultMessage: 'Tạo đơn sau bán hàng' }), onClick: () => window.open(`/order-sales-person/create-manual?ref-order-id=${packOrderId}&is-sale=true`, '_blank') },
        { authKeys: ['refund_order_import_warehouse'], condition: ['shipping', 'shipped', 'completed', 'cancelled'].includes(pack_status) && !_order?.is_imported && !isOldOrder, label: formatMessage({ defaultMessage: 'Xử lý trả hàng' }), onClick: () => setImportWarehouseDialog(true) },
        { authKeys: ['order_list_create_logistic_order'], condition: (isManualOrSocial || isWeb) && (packStatus == 'packed' || packStatus == 'packing') && !orderPack?.tracking_number, label: formatMessage({ defaultMessage: 'Đẩy đơn qua ĐVVC' }), onClick: () => onCreateLogisticOrder({ variables: { package_id: packId } }) },
        { authKeys: ['order_list_process_warning_not_packed'], condition: orderPack?.warning_wh_step == 1, label: formatMessage({ defaultMessage: 'Xác nhận xử lý' }), onClick: () => onSetPackageNotPackedProcessed([packId]) },
        { authKeys: ['order_list_approve_order'], condition: approvable, label: formatMessage({ defaultMessage: 'Duyệt' }), onClick: () => onApproveOrder([packOrderId]) },
        { condition: ediable && check_permission_edit_order_with_pack_status(user, packStatus), label: formatMessage({ defaultMessage: 'Sửa đơn hàng' }), onClick: (e) => { e?.preventDefault?.(); const is_old_order = _order?.is_old_order; let checkShowLink = false; _orderItems?.forEach(_ => { checkShowLink = checkShowLink || (!is_old_order && !!_?.show_link); }); if (checkShowLink) addToast(formatMessage({ defaultMessage: 'Đơn hàng có sản phẩm sàn chưa được liên kết với sản phẩm kho. Vui lòng vào màn chi tiết đơn để cập nhật' }), { appearance: 'error' }); else { if (isManual) window.open(`/order-sales-person/manual/${packOrderId}`, '_blank'); else window.open(`/orders/edit/${packOrderId}`, '_blank'); } } },
        { condition: cancelable && check_permission_cancel_order_with_pack_status(user, packStatus), label: formatMessage({ defaultMessage: 'Huỷ đơn' }), onClick: (e) => { e?.preventDefault?.(); onCancelOrder([packId]); } },
        { authKeys: ['order_list_order_ship'], condition: shipable, label: formatMessage({ defaultMessage: 'Giao hàng' }), onClick: (e) => { e?.preventDefault?.(); onShipManualOrder([packId]); } },
        { authKeys: ['order_list_order_ship'], condition: shipConfirmable, label: formatMessage({ defaultMessage: 'Xác nhận giao hàng' }), onClick: (e) => { e?.preventDefault?.(); onConfirmDelivery([packId]); } },
    ], [
        packOrderId, packId, packStatus, pack_status, _order, _orderItems, _source, _store, orderPack, params?.type, isOldOrder, isManualOrSocial, isManual, isWeb,
        createableReturnOrder, prepareable, approvable, ediable, cancelable, shipable, shipConfirmable, user,
        onRetryShipPackage, onReloadOrderShipmentParam, onHandleBuyerCancellationPackage, onUpdateTrackingNumber, onPrepareManualPackage, setDataOrder, setOpenModal,
        coPrintShipmentPackage, coPrintInvoice, addTag, setStoreDisconnect, coReloadOrder, onSetSmeNote, setImportWarehouseDialog, onCreateLogisticOrder,
        onSetPackageNotPackedProcessed, onApproveOrder, onCancelOrder, onShipManualOrder, onConfirmDelivery, history, addToast, formatMessage
    ]);

    return (<>
        {<LoadingDialog show={loading || loadingPrintInvoice} />}
        <DropdownWrapper
            toggle={formatMessage({ defaultMessage: 'Chọn' })}
            options={dropdownOptions}
            variant="default"
            size="default"
            drop="down"
        />

        {!!importWarehouseDialog && (!!_order?.returnOrder ? (
            <ImportWarehouseDialog
                show={importWarehouseDialog}
                refetchDetail={refetch}
                onHide={() => {
                    setImportWarehouseDialog(false)
                }}
                order={{ order: _order, ..._order?.returnOrder, returnOrderItems: importOrder }}
            />
        ) : (
            <WarehouseImportDelivery
                dataOrder={_order}
                refetchDetail={refetch}
                dataOrderItems={_orderItems} // _order?.orderItems
                onHide={() => {
                    setImportWarehouseDialog(false)
                }}
            />
        ))}

    </>
    )
}

export default RowAction