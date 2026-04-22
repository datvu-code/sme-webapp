import React from 'react';
import { useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import { DropdownWrapper } from '../../../../ui/common/Dropdown';
import { check_permission_cancel_order_with_pack_status, check_permission_edit_order_with_pack_status } from '../../Order/OrderUIHelpers';

const RowAction = ({
    addTag,
    onApproveOrder,
    onCancelOrder,
    onConfirmOrder,
    onSetSmeNote,
    orderPack,
    pack_status,
    params,
}) => {
    const { formatMessage } = useIntl();
    const user = useSelector((state) => state.auth.user);
    const _order = orderPack?.order;
    const packOrderId = _order?.id;
    const packId = orderPack?.id;
    const packStatus = orderPack?.pack_status;
    const isOldOrder = params?.is_old_order;
    const is_draft = packStatus == 'draft';
    const approvable = _order?.status == 'PENDING';
    const ediable = ['pending', 'packing', 'packed', 'draft'].includes(packStatus) && !isOldOrder;
    const cancelable = ['pending', 'waiting_for_packing', 'packing', 'packed', 'draft'].includes(pack_status) && !isOldOrder;

    const dropdownOptions = [
        { authKeys: ['order_sales_person_order_detail_view'], label: formatMessage({ defaultMessage: 'Chi tiết' }), onClick: (e) => { e?.preventDefault?.(); window.open(`/orders/${packOrderId}`, '_blank'); } },
        { condition: ediable && check_permission_edit_order_with_pack_status(user, packStatus), label: formatMessage({ defaultMessage: 'Sửa đơn hàng' }), onClick: (e) => { e?.preventDefault?.(); window.open(`/order-sales-person/manual/${packOrderId}`, '_blank'); } },
        { authKeys: ['confirm_order'], condition: is_draft && !isOldOrder, label: formatMessage({ defaultMessage: 'Chốt đơn' }), onClick: () => onConfirmOrder && onConfirmOrder([packOrderId]) },
        { condition: cancelable && check_permission_cancel_order_with_pack_status(user, packStatus), label: formatMessage({ defaultMessage: 'Huỷ đơn' }), onClick: (e) => { e?.preventDefault?.(); onCancelOrder && onCancelOrder([packId]); } },
        { authKeys: ['order_list_add_tag'], condition: !orderPack?.tags?.length && is_draft, label: formatMessage({ defaultMessage: 'Thêm tag' }), onClick: () => addTag && addTag([{ ...orderPack, id: packId }], true) },
        { authKeys: ['order_list_order_update_note'], condition: !_order?.sme_note && is_draft, label: formatMessage({ defaultMessage: 'Thêm ghi chú người bán' }), onClick: () => onSetSmeNote && onSetSmeNote() },
        { authKeys: ['order_sales_person_create_manual'], condition: !isOldOrder, label: formatMessage({ defaultMessage: 'Tạo đơn sau bán hàng' }), onClick: () => window.open(`/order-sales-person/create-manual?ref-order-id=${packOrderId}&is-sale=true`, '_blank') },
        { authKeys: ['order_list_clone_order'], label: formatMessage({ defaultMessage: 'Sao chép đơn' }), onClick: () => window.open(`/order-sales-person/create-manual?ref-order-id=${packOrderId}`, '_blank') },
        { authKeys: ['order_list_approve_order'], condition: approvable, label: formatMessage({ defaultMessage: 'Duyệt' }), onClick: () => onApproveOrder && onApproveOrder([packOrderId]) },
    ].filter(opt => opt.condition === undefined || opt.condition === true);

    return (
        <DropdownWrapper
            toggle={formatMessage({ defaultMessage: 'Chọn' })}
            options={dropdownOptions}
            variant="default"
            size="default"
            drop="down"
        />
    );
};

export default RowAction;
