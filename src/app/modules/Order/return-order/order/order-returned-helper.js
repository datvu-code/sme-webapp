import dayjs from "dayjs";
import { FormattedMessage } from "react-intl";
import {
  get_sc_variant_id_from_item,
  get_sme_variant_id_from_item,
} from "../../order-v2/helpers";
import { SOURCE } from "../../source";
import { have_transport, key_item_return_id, key_quantity_return, key_quantity, key_price_return, ORDER_RETURNED_SCRIPT } from "./order-returned-script";

export const RETURN_STATUS = {
  REQUESTED: "REQUESTED", // Yêu cầu hoàn - gold
  JUDGING: "JUDGING", // Đang xử lý - sky blue
  ACCEPTED: "ACCEPTED", // Đồng ý hoàn - green
  PROCESSING: "PROCESSING", // Đang tiến hành hoàn - gray
  REFUND_PAID: "REFUND_PAID", // Đã hoàn tiền - teal
  COMPLETED: "COMPLETED", // Hoàn thành công - blue
  CANCELLED: "CANCELLED", // Hủy yêu cầu - red
};

export const LOGISTICS_STATUS = {
  LOGISTICS_PENDING: 'LOGISTICS_PENDING',      // Chờ tạo vận đơn
  LOGISTICS_CREATED: 'LOGISTICS_CREATED',      // Đã tạo vận đơn
  LOGISTICS_CANCELED: 'LOGISTICS_CANCELED',    // Đã hủy
  LOGISTICS_PICKUP_DONE: 'LOGISTICS_PICKUP_DONE',   // Đã lấy hàng
  LOGISTICS_PICKUP_FAILED: 'LOGISTICS_PICKUP_FAILED', // Lấy hàng thất bại
  LOGISTICS_READY: 'LOGISTICS_READY',          // Đang xử lý
  LOGISTICS_LOST: 'LOGISTICS_LOST',            // Mất hàng
  LOGISTICS_DELIVERY_DONE: 'LOGISTICS_DELIVERY_DONE',      // Giao thành công
  LOGISTICS_DELIVERY_FAILED: 'LOGISTICS_DELIVERY_FAILED',  // Giao thất bại
  LOGISTICS_RETURING: 'LOGISTICS_RETURING',                // Đang hoàn hàng
  LOGISTICS_RETURNING_FAILED: 'LOGISTICS_RETURNING_FAILED',// Hoàn hàng thất bại
  LOGISTICS_RETURNED: 'LOGISTICS_RETURNED',                // Hoàn hàng thành công
}

export const PAYMENT = {
  CASH: "CASH",
  BANKING: "BANKING",
};

export const PAYMENT_METHOD = [
  {
    label: <FormattedMessage defaultMessage="Tiền mặt" />,
    value: PAYMENT.CASH,
  },
  {
    label: <FormattedMessage defaultMessage="Chuyển khoản" />,
    value: PAYMENT.BANKING,
  }
]

export const PROCESS_STATUS = {
  returning: "returning", // Đang trở về - orange
  returned_logistic: "returned_logistic", // ĐVVC đã giao-chưa xử lý - purple
  processed: "processed", // Đã xử lý - cyan
  returned_wh: "returned_wh", // Kho đã nhận-chưa xử lý - orange
};

export const REFUND_STATUS = {
  WAITING_REFUND: "WAITING_REFUND", // Chưa hoàn tiền - amber
  REFUND_PAID: "REFUND_PAID", // Đã hoàn tiền - green
};

// Helper to map status to color
export const STATUS_COLORS = {
  // return_status
  [RETURN_STATUS.REQUESTED]: "#797979", // Yêu cầu hoàn - gold
  [RETURN_STATUS.JUDGING]: "#87CEEB", // Đang xử lý - sky blue
  [RETURN_STATUS.ACCEPTED]: "#007bff", // Đồng ý hoàn - green
  [RETURN_STATUS.PROCESSING]: "#fd7e14", // Đang tiến hành hoàn - gray
  [RETURN_STATUS.REFUND_PAID]: "#20c997", // Đã hoàn tiền - teal
  [RETURN_STATUS.COMPLETED]: "#28a745", // Hoàn thành công - blue
  [RETURN_STATUS.CANCELLED]: "#ff162c", // Hủy yêu cầu - red

  // return_process
  [PROCESS_STATUS.returning]: "#fd7e14", // Đang trở về - orange
  [PROCESS_STATUS.returned_logistic]: "#6f42c1", // ĐVVC đã giao-chưa xử lý - purple
  [PROCESS_STATUS.processed]: "#17a2b8", // Đã xử lý - cyan
  [PROCESS_STATUS.returned_wh]: "#28a745", // Kho đã nhận-chưa xử lý - orange

  // refund_process
  [REFUND_STATUS.WAITING_REFUND]: "#ff162c", // Chưa hoàn tiền - amber
  [REFUND_STATUS.REFUND_PAID]: "#28a745", // Đã hoàn tiền - green
};

export const statusMap = {
  [RETURN_STATUS.REQUESTED]: <FormattedMessage defaultMessage="Yêu cầu hoàn" />,
  [RETURN_STATUS.JUDGING]: <FormattedMessage defaultMessage="Đang xử lý" />,
  [RETURN_STATUS.ACCEPTED]: <FormattedMessage defaultMessage="Đồng ý hoàn" />,
  [RETURN_STATUS.PROCESSING]: (
    <FormattedMessage defaultMessage="Đang tiến hành hoàn" />
  ),
  [RETURN_STATUS.REFUND_PAID]: (
    <FormattedMessage defaultMessage="Đã hoàn tiền" />
  ),
  [RETURN_STATUS.COMPLETED]: (
    <FormattedMessage defaultMessage="Hoàn thành công" />
  ),
  [RETURN_STATUS.CANCELLED]: <FormattedMessage defaultMessage="Hủy yêu cầu" />,
};

export const processMap = {
  [PROCESS_STATUS.returning]: <FormattedMessage defaultMessage="Đang trở về" />,
  [PROCESS_STATUS.returned_logistic]: (
    <FormattedMessage defaultMessage="ĐVVC đã giao - chưa xử lý" />
  ),
  [PROCESS_STATUS.processed]: <FormattedMessage defaultMessage="Đã xử lý" />,
  [PROCESS_STATUS.returned_wh]: (
    <FormattedMessage defaultMessage="Kho đã nhận-chưa xử lý" />
  ),
};

export const refundMap = {
  [REFUND_STATUS.WAITING_REFUND]: (
    <FormattedMessage defaultMessage="Chưa hoàn tiền" />
  ),
  [REFUND_STATUS.REFUND_PAID]: (
    <FormattedMessage defaultMessage="Đã hoàn tiền" />
  ),
};

export const MESSAGE_OUT_OF_STOCK = (
  <FormattedMessage defaultMessage="Số lượng hoàn không vượt quá số lượng mua" />
);
export const MESSAGE_INVALID_TIME = (
  <FormattedMessage defaultMessage="Ngày phát sinh đơn hoàn phải trong vòng 3 tháng gần đây" />
);
export const MAX_CHAR = 500;
export const NHAP_TAY = 1;
export const HE_THONG_TU_DONG_TAO = 2;
export const OPTIONS_GEN_ID = [
  { value: NHAP_TAY, label: <FormattedMessage defaultMessage="Nhập tay" /> },
  {
    value: HE_THONG_TU_DONG_TAO,
    label: <FormattedMessage defaultMessage="Hệ thống tự động tạo" />,
  },
];

export const TYPE_RETURN_MONEY_ONLY = "REFUND";
export const TYPE_RETURN_MONEY_AND_PRODUCT = "RETURN_AND_REFUND";
// Return type options
export const RETURN_TYPE_OPTIONS = [
  {
    value: TYPE_RETURN_MONEY_ONLY,
    label: <FormattedMessage defaultMessage="Chỉ hoàn tiền" />,
  },
  {
    value: TYPE_RETURN_MONEY_AND_PRODUCT,
    label: <FormattedMessage defaultMessage="Hoàn hàng & hoàn tiền" />,
  },
];

// Return reason options
export const REASON_PRODUCT = 1;
export const REASON_ORDER_PROCESSING = 2;
export const REASON_SHIPPING_UNIT = 3;
export const REASON_BUYER = 4;
export const RETURN_REASON_OPTIONS = [
  {
    value: REASON_PRODUCT,
    label: <FormattedMessage defaultMessage="Sản phẩm" />,
  },
  {
    value: REASON_ORDER_PROCESSING,
    label: <FormattedMessage defaultMessage="Xử lý đơn hàng" />,
  },
  {
    value: REASON_SHIPPING_UNIT,
    label: <FormattedMessage defaultMessage="Người vận chuyển" />,
  },
  {
    value: REASON_BUYER,
    label: <FormattedMessage defaultMessage="Người mua" />,
  },
];

export const BY_SELLER = "SELLER";
export const BY_BUYER = "BUYER";
export const BY_SHIPPING_CARRIER = "SHIPPING_CARRIER";
export const OPTIONS_SHIPPING_CHOOSEN_BY = [
  {
    value: BY_SELLER,
    label: <FormattedMessage defaultMessage="Người bán tự giao" />,
  },
  {
    value: BY_BUYER,
    label: <FormattedMessage defaultMessage="Người mua tự vận chuyển" />,
  },
  {
    value: BY_SHIPPING_CARRIER,
    label: <FormattedMessage defaultMessage="Giao hàng bởi đơn vị vận chuyển" />,
  },
];

export const OPTIONS_SHIPPING_FEE_BY = [
  {
    value: 1,
    label: <FormattedMessage defaultMessage="Người mua" />,
  },
  {
    value: 2,
    label: <FormattedMessage defaultMessage="Người bán" />,
  },
  
];

// Initialize form values from API data
export const initializeOrderReturnedValues = (user) => {
  return {
    [ORDER_RETURNED_SCRIPT.buyer_videos]: [],
    [ORDER_RETURNED_SCRIPT.created_staff]: {
      value: user?.id,
      label: user?.email,
    },
    [ORDER_RETURNED_SCRIPT.images]: [],
    [ORDER_RETURNED_SCRIPT.sme_reason_text]: "",
    [ORDER_RETURNED_SCRIPT.sme_reason_type]: null,
    [ORDER_RETURNED_SCRIPT.return_type]: TYPE_RETURN_MONEY_AND_PRODUCT,
    [ORDER_RETURNED_SCRIPT.source]: SOURCE.MANUAL,
    [ORDER_RETURNED_SCRIPT.is_auto_gen_ref_id]: HE_THONG_TU_DONG_TAO,
    [ORDER_RETURNED_SCRIPT.refund_total]: 0,
    [ORDER_RETURNED_SCRIPT.message_to_seller]: "",
    [ORDER_RETURNED_SCRIPT.sme_note]: "",
    [ORDER_RETURNED_SCRIPT.shipping_fee_by]: OPTIONS_SHIPPING_FEE_BY[1],
    [ORDER_RETURNED_SCRIPT.shipping_original_fee]: 0,
    [ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee]: 0,
  };
};

const get_order_at_and_reverse_request_time = (values) => {
  return [
    values[ORDER_RETURNED_SCRIPT.reverse_request_time]
      ? dayjs(values[ORDER_RETURNED_SCRIPT.reverse_request_time]).unix()
      : dayjs().unix(),
  ];
};

export const pre_check_createReturnedOrder = (values, items) => {
  let mess = null
  const customer = values[ORDER_RETURNED_SCRIPT.customer_unit];
  let totalQuantityReturn = 0;
  for (const item of items) {
    const variant = item?.variant
    const _is_gift = variant?.is_gift
    const _id = variant?.id
    const quantity = values[key_quantity(_is_gift, _id, item?.id)]
    const quantity_return = values[key_quantity_return(_is_gift, _id, item?.id)]
    totalQuantityReturn += quantity_return
    if (quantity_return > quantity) {
      mess = MESSAGE_OUT_OF_STOCK;
      break;
    }
  }
  if (!!values[ORDER_RETURNED_SCRIPT.order_id] && totalQuantityReturn == 0 && values[ORDER_RETURNED_SCRIPT.return_type] == TYPE_RETURN_MONEY_AND_PRODUCT) {
    mess = <FormattedMessage defaultMessage="Tổng số lượng hoàn của sản phẩm phải lớn hơn 0" />;
    return mess;
  }
  const [reverse_request_time] = get_order_at_and_reverse_request_time(values)
  const last3Month = dayjs().subtract(89, 'day').unix()
  if (!!reverse_request_time && reverse_request_time < last3Month) {
    mess = MESSAGE_INVALID_TIME;
  }

  if(!customer){
    return <FormattedMessage defaultMessage="Vui lòng chọn khách hàng" />;
  }

  if (customer && !customer?.name) {
    return <FormattedMessage defaultMessage="Vui lòng nhập họ và tên khách hàng" />;
  }
  return mess
}

export const get_createReturnedOrder_order_info = (values) => {
  const [reverse_request_time] = get_order_at_and_reverse_request_time(values)
  return {
    return_order_info: {
      id: values?.id,
      [ORDER_RETURNED_SCRIPT.order_id]: values[ORDER_RETURNED_SCRIPT.order_id],
      [ORDER_RETURNED_SCRIPT.images]: JSON.stringify((values[ORDER_RETURNED_SCRIPT.images] || [])?.map(image => image?.source) || []),
      [ORDER_RETURNED_SCRIPT.buyer_videos]: JSON.stringify((values[ORDER_RETURNED_SCRIPT.buyer_videos] || [])?.map(video => video?.source) || []),
      [ORDER_RETURNED_SCRIPT.sme_note]: values[ORDER_RETURNED_SCRIPT.sme_note],
      [ORDER_RETURNED_SCRIPT.message_to_seller]: values[ORDER_RETURNED_SCRIPT.message_to_seller],
      [ORDER_RETURNED_SCRIPT.return_type]: values[ORDER_RETURNED_SCRIPT.return_type],
      [ORDER_RETURNED_SCRIPT.sme_reason_type]: values[ORDER_RETURNED_SCRIPT.sme_reason_type]?.value,
      [ORDER_RETURNED_SCRIPT.sme_reason_text]: values[ORDER_RETURNED_SCRIPT.sme_reason_text],
      [ORDER_RETURNED_SCRIPT.reverse_request_time]: reverse_request_time,
      [ORDER_RETURNED_SCRIPT.utm]: values[ORDER_RETURNED_SCRIPT.utm],
      [ORDER_RETURNED_SCRIPT.created_staff]: (values[ORDER_RETURNED_SCRIPT.created_staff]?.value || "") + "",
      [ORDER_RETURNED_SCRIPT.is_auto_gen_ref_id]: +values[ORDER_RETURNED_SCRIPT.is_auto_gen_ref_id],
      [ORDER_RETURNED_SCRIPT.ref_return_id]: values[ORDER_RETURNED_SCRIPT.ref_return_id],
      [ORDER_RETURNED_SCRIPT.source]: values[ORDER_RETURNED_SCRIPT.source],
      [ORDER_RETURNED_SCRIPT.shipping_fee_by]: values[ORDER_RETURNED_SCRIPT.shipping_fee_by]?.value || OPTIONS_SHIPPING_FEE_BY[1].value,
      ...(!!values[ORDER_RETURNED_SCRIPT.order_id] ? {
        [ORDER_RETURNED_SCRIPT.connector_channel_code]: values[ORDER_RETURNED_SCRIPT.connector_channel_code]?.value || null,
        [ORDER_RETURNED_SCRIPT.sme_warehouse_id]: values[ORDER_RETURNED_SCRIPT.sme_warehouse_id]?.value || null,
        [ORDER_RETURNED_SCRIPT.store_id]: values[ORDER_RETURNED_SCRIPT.store_id]?.value || null,
        [ORDER_RETURNED_SCRIPT.refund_total]: values[ORDER_RETURNED_SCRIPT.refund_total] || 0,
        // [ORDER_RETURNED_SCRIPT.loyalty_point]: values[ORDER_RETURNED_SCRIPT.loyalty_point],
        ...(!!values[have_transport] ? {
          [ORDER_RETURNED_SCRIPT.shipping_chosen_by]: values[ORDER_RETURNED_SCRIPT.shipping_chosen_by],
          ...(values[ORDER_RETURNED_SCRIPT.shipping_chosen_by] == BY_SELLER || values[ORDER_RETURNED_SCRIPT.shipping_chosen_by] == BY_SHIPPING_CARRIER ? {
            [ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee]: values[ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee],
            [ORDER_RETURNED_SCRIPT.height]: values[ORDER_RETURNED_SCRIPT.height],
            [ORDER_RETURNED_SCRIPT.length]: values[ORDER_RETURNED_SCRIPT.length],
            [ORDER_RETURNED_SCRIPT.width]: values[ORDER_RETURNED_SCRIPT.width],
            [ORDER_RETURNED_SCRIPT.weight]: values[ORDER_RETURNED_SCRIPT.weight],
            [ORDER_RETURNED_SCRIPT.shipping_rule_check]: values[ORDER_RETURNED_SCRIPT.shipping_rule_check]?.value || null,
            [ORDER_RETURNED_SCRIPT.p_delivery_method]: !!values[ORDER_RETURNED_SCRIPT.p_delivery_method]?.value ? (values[ORDER_RETURNED_SCRIPT.p_delivery_method]?.value + "") : null,
            [ORDER_RETURNED_SCRIPT.shipping_carrier]: values[ORDER_RETURNED_SCRIPT.shipping_carrier]?.value || null,
            [ORDER_RETURNED_SCRIPT.tracking_number]: values[ORDER_RETURNED_SCRIPT.tracking_number],
            [ORDER_RETURNED_SCRIPT.shipping_original_fee]: values[ORDER_RETURNED_SCRIPT.shipping_original_fee],
            [ORDER_RETURNED_SCRIPT.shipping_note]: values[ORDER_RETURNED_SCRIPT.shipping_note],
            [ORDER_RETURNED_SCRIPT.s3_document]: values[ORDER_RETURNED_SCRIPT.s3_document],
          } : {
            [ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee]: values[ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee],
            [ORDER_RETURNED_SCRIPT.shipping_original_fee]: values[ORDER_RETURNED_SCRIPT.shipping_original_fee],
          })
        } : {})
      } : {}),
    }
  };
};

export const get_createReturnedOrder_order_items = (values, items) => {
  return {
    return_order_items: items
      ?.map((variant, index) => {
        const _variant = variant?.variant;
        const isSc = !!variant?.is_sc;
        const _smeVariant = isSc ? variant?._sme_variant_linked : _variant;
        const _is_gift = !!_smeVariant?.is_gift;
        const orderItemId = variant?.order_item_id
        const variantPrice = values[key_price_return(_is_gift, _variant?.id, orderItemId)];
        const quantity = values[key_quantity(_is_gift, _variant?.id, orderItemId)];
        const quantityReturn =
          values[key_quantity_return(_is_gift, _variant?.id, orderItemId)];
        const itemReturnId = values[key_item_return_id(_is_gift, _variant?.id, orderItemId)];

        const sc_variant_id = get_sc_variant_id_from_item(variant);
        const sme_variant_id = get_sme_variant_id_from_item(variant);
        if (!quantityReturn) return;
        return {
          id: itemReturnId,
          item_price: variantPrice,
          order_item_id: orderItemId,
          original_price: variantPrice * quantity,
          quantity: quantity,
          ref_product_id: _variant?.product?.ref_id,
          ref_variant_id: isSc ? _variant?.ref_id : null,
          return_quantity: quantityReturn,
          sc_variant_id,
          sme_variant_id,
          sme_variant_sku: _smeVariant?.sku,
        };
      })
      ?.filter(Boolean),
  };
};

export const get_createReturnedOrder_logistic_provider = (values) => {
  const hasTransport = values[have_transport];
  const shippingChosenBy = values[ORDER_RETURNED_SCRIPT.shipping_chosen_by];
  
  // Chỉ tạo logistic_provider khi có transport và là BY_SELLER hoặc BY_SHIPPING_CARRIER
  if (!hasTransport || (shippingChosenBy !== BY_SHIPPING_CARRIER)) {
    return { logistic_provider: null };
  }

  const service_logistic = values['service_logistic'];
  const insuranceFee = values['insuranceFee'];
  const pick_shift = values['pick_shift'];
  const delivery_appointment = values['delivery_appointment'];

  if (service_logistic) {
    const logisticProvider = {
      // id: service_logistic?.logisticId || null,
      package_weight: values[ORDER_RETURNED_SCRIPT.weight] || null,
      package_length: values[ORDER_RETURNED_SCRIPT.length] || null,
      package_width: values[ORDER_RETURNED_SCRIPT.width] || null,
      package_height: values[ORDER_RETURNED_SCRIPT.height] || null,
      shipping_rule_check: values[ORDER_RETURNED_SCRIPT.shipping_rule_check]?.value || null,
      p_delivery_method: values[ORDER_RETURNED_SCRIPT.p_delivery_method]?.value || null,
      shipping_carrier: values[ORDER_RETURNED_SCRIPT.shipping_chosen_by] == BY_SHIPPING_CARRIER ?
        service_logistic?.name + " " + service_logistic?.serviceName || null : values[ORDER_RETURNED_SCRIPT.shipping_carrier]?.value || null,
      shipping_service: service_logistic?.code || null,
      tracking_number: values[ORDER_RETURNED_SCRIPT.tracking_number] || null,
      s3_document: values[ORDER_RETURNED_SCRIPT.s3_document] || null,
      logistic_provider_connected_id: service_logistic?.logisticId || null,
      logistic_provider_shop_id: service_logistic?.shop_id || null,
      shipping_service_adds: insuranceFee ? [{
        price: insuranceFee?.price,
        service: insuranceFee?.code
      }] : [],
      cod: 0, // Return order không có COD
      ...(pick_shift ? {
        pick_shift_id: pick_shift?.id,
        date_pick_shift: pick_shift?.date,
        pick_work_shift: pick_shift?.pick_work_shift,
      } : {}),
      ...(delivery_appointment ? {
        date_delivery_shift: delivery_appointment?.date,
        delivery_work_shift: delivery_appointment?.delivery_work_shift,
        date_delivery_id: delivery_appointment?.id,
      } : {}),
    };
    return { logistic_provider: logisticProvider };
  }

  return { logistic_provider: null };
};

export const parse_warehouse_item = (whData) => {
  return {
    value: whData?.id,
    label: whData?.name,
    isDefault: whData?.is_default,
    ...whData,
  };
};

export const checkHasPermission = (user, keys) => {
  return !user?.is_subuser || keys?.some(key => user?.permissions?.includes(key))
}

export const handleGetStoreAndChannel = (dataStoreAndChannel) => {
  if (!dataStoreAndChannel) return null
  const sc_stores = [...(dataStoreAndChannel?.sc_stores || [])]
  const op_connector_channels = dataStoreAndChannel?.op_connector_channels || [];
  return {
    stores: sc_stores.sort((s1, s2) => s1.connector_channel_code.localeCompare(s2.connector_channel_code))
      .map(s => ({
        value: s?.id,
        label: s?.name,
        logo: op_connector_channels?.find(channel => channel?.code == s?.connector_channel_code)?.logo_asset_url,
        connector_channel_code: s?.connector_channel_code,
        sale_type: s?.sale_type,
      })),
    channels: op_connector_channels.map(c => ({ value: c?.code, label: c?.name, logo: c?.logo_asset_url }))
  }
}