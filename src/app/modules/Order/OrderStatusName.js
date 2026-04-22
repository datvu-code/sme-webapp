import { defineMessages } from 'react-intl';
import { STATUS_ORDER_PACK } from './OrderUIHelpers';

const mss = defineMessages({
    orther: {
        defaultMessage: 'Khác'
    }
});

const PackStatusName = (packStatus, statusOrder, isWaitShippingCarrier = false) => {
    let pack_status = 'other'

    if (statusOrder == 'PENDING') {
        pack_status = 'pending'
    }

    if (packStatus == 'pending') {
        pack_status = 'waiting_for_packing'
    }

    if (packStatus == 'packing') {
        pack_status = 'packing'
    }

    if (packStatus == 'packed') {
        pack_status = 'packed'
    }

    if (packStatus == 'shipping') {
        pack_status = 'shipping'
    }

    if (packStatus == 'shipped') {
        pack_status = 'shipped'
    }

    if (packStatus == 'completed') {
        pack_status = 'completed'
    }

    if (packStatus == 'cancelled') {
        pack_status = 'cancelled'
    }

    if (packStatus == 'in_cancel') {
        pack_status = 'in_cancel'
    }

    if (packStatus == 'draft') {
        pack_status = 'draft'
    }

    if (isWaitShippingCarrier) {
        pack_status = 'wait_shipping_carrier'
    }

    let status = STATUS_ORDER_PACK[pack_status] || mss.orther;

    return { status: status, pack_status: pack_status };
};

export { PackStatusName };
