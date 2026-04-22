import React from "react";
import { Switch } from "react-router-dom";
import { ContentRoute, useSubheader } from "../../../_metronic/layout";
import OrdersList from './order-list/index';
import OrdersListHistory from './order-list-history/index';
import FailDeliveryOrder from './fail-delivery-order/index';
import OrdersListBatch from './order-list-batch/index';
import OrderDetail from './order-detail/index';
import OrderExportHistories from './order-export-history';
import ReturnOrderExportHistories from './return-order-export-history';
import FailDeliveryOrderExportHistories from './fail-delivery-export-history';
import scanOrderDelivery from "./scan-order/scan-order-delivery";
import scanOrderPacking from "./scan-order/scan-order-packing";
import { useIntl } from "react-intl";
import RefundOrder from './refund-order';
import ReturnOrder from './return-order';
import OrderProcessFailDelivery from "./order-process-fail-delivery";
import ProcessOrderReturn from '../Order/process-order-return';
// import ProcessOrderReturnFail from "./process-order-return-fail";
// import OrderManualCreate from "./order-manual/order-manual-create";
import OrderManualDetail from "./order-manual/order-manual-detail"; // tạo đơn sau bán
// import OrderEdit from "./order-edit/order-manual-detail";
import OrderFulfillmentCreate from "./order-fulfillment/OrderFulfillmentCreate";
import OrderFulfillmentList from "./order-fulfillment/OrderFulfillmentList";
import OrderFulfillmentDetail from "./order-fulfillment/OrderFulfillmentDetail";
import OrderSessionDeliveryCreate from "./order-fulfillment/OrderSessionDeliveryCreate";
import OrderSessionDeliveryDetail from "./order-fulfillment/OrderSessionDeliveryDetail";
import OrderSessionReceivedCreate from "./order-fulfillment/OrderSessionReceivedCreate";
import OrderSessionReceivedDetail from "./order-fulfillment/OrderSessionReceivedDetail";
import OrderSessionHandover from "./order-fulfillment/OrderSessionHandover";
import OrderGiftGivingRules from "./order-gift-giving-rules";
import OrderGiftGivingRulesCreate from "./order-gift-giving-rules-create";
import OrderGiftGivingRulesEdit from "./order-gift-giving-rules-edit";
// import CreateOrderV2 from "./order-v2/create";
import EditOrderV2 from "./order-v2/edit";
import CreateOrderReturned from "./return-order/create";
import ReturnedOrderEdit from "./return-order/edit";
import DetailReturnOrder from "./return-order/detail";
import OrderDetailV2 from "./order-v2/detail/OrderDetailV2";

export default function OrdersPage() {
    const suhbeader = useSubheader();
    const { formatMessage } = useIntl()
    suhbeader.setTitle(formatMessage({ defaultMessage: 'Đơn hàng' }));

    return (
        <Switch>
            <ContentRoute path="/orders/list" component={OrdersList} roles={["order_list_view_reload", "order_pos", "order_list_history_view", "order_sales_person_list_view"]} />
            <ContentRoute path="/orders/list-history" component={OrdersListHistory} roles={["order_list_history_view"]} />
            <ContentRoute path="/orders/refund-order" component={RefundOrder} roles={["refund_order_list_view"]} />
            <ContentRoute path="/orders/return-order" component={ReturnOrder} roles={["order_return_list_view"]} />
            <ContentRoute path="/orders/create-return-order" component={CreateOrderReturned} roles={["order_return_create"]} />
            <ContentRoute path="/orders/edit-return-order/:id" component={ReturnedOrderEdit} roles={["order_return_edit"]} />
            <ContentRoute path="/orders/detail-return-order/:id" component={DetailReturnOrder} roles={["order_return_detail"]} />
            <ContentRoute path="/orders/fail-delivery-order" component={FailDeliveryOrder} roles={["refund_order_list_view"]} />
            <ContentRoute path="/orders/fail-delivery-order-process" component={OrderProcessFailDelivery} roles={["refund_order_import_warehouse"]} />
            <ContentRoute path="/orders/list-batch" component={OrdersListBatch} roles={["order_list_batch_view"]} />
            <ContentRoute path='/orders/export-histories' component={OrderExportHistories} roles={["order_list_order_export", "order_list_history_view"]} />
            <ContentRoute path='/orders/return-export-histories' component={ReturnOrderExportHistories} roles={["order_return_list_export_order", "refund_order_export_file"]} />
            <ContentRoute path='/orders/fail-delivery-export-histories' component={FailDeliveryOrderExportHistories} roles={["refund_order_export_file"]} />
            <ContentRoute path="/orders/scan-order-packing" component={scanOrderPacking} roles={["order_scan_packing_view"]} />
            <ContentRoute path="/orders/process-return-order" component={ProcessOrderReturn} roles={["refund_order_import_warehouse"]} />
            {/* <ContentRoute path="/orders/process-return-order-fail" component={ProcessOrderReturnFail} roles={["refund_order_import_warehouse"]} /> */}
            <ContentRoute path="/orders/scan-order-delivery" component={scanOrderDelivery} roles={["order_scan_delivery_view"]} />
            {/* <ContentRoute path="/orders/create-manual" component={OrderManualCreate} roles={["order_list_after_sale_order"]} /> */}
            <ContentRoute path="/orders/fulfillment/list" component={OrderFulfillmentList} roles={["order_session_pickup_view"]} />
            <ContentRoute path="/orders/fulfillment/create" component={OrderFulfillmentCreate} roles={["order_session_pickup_create"]} />
            <ContentRoute path="/orders/fulfillment/:id" component={OrderFulfillmentDetail} roles={["order_session_pickup_actions"]} />
            <ContentRoute path="/orders/manual/:id" component={OrderManualDetail} roles={["order_list_after_sale_order", "order_sales_person_create_manual"]} />{/* "order_detail_view", "refund_order_detail_view" */}
            <ContentRoute path="/orders/edit/:id" component={EditOrderV2} roles={["order_edit_pack_status_draft", "order_edit_pack_status_null", "order_edit_pack_status_pending", "order_edit_pack_status_packing", "order_edit_pack_status_packed"]} />
            <ContentRoute path="/orders/gift-giving-rules/list" component={OrderGiftGivingRules} roles={["order_gift_giving_rule_view"]} />
            <ContentRoute path="/orders/gift-giving-rules/create" component={OrderGiftGivingRulesCreate} roles={["order_gift_giving_rule_actions"]} />
            <ContentRoute path="/orders/gift-giving-rules/edit/:id" component={OrderGiftGivingRulesEdit} roles={["order_gift_giving_rule_actions"]} />
            <ContentRoute path="/orders/session-delivery/create" component={OrderSessionDeliveryCreate} roles={["order_session_handover_create"]} />
            <ContentRoute path="/orders/session-delivery/:id" component={OrderSessionDeliveryDetail} roles={["order_session_handover_actions"]} />
            <ContentRoute path="/orders/session-received/create" component={OrderSessionReceivedCreate} roles={["order_session_received_create"]} />
            <ContentRoute path="/orders/session-received/list" component={OrderSessionHandover} roles={["order_session_handover_view"]} />
            <ContentRoute path="/orders/session-received/:id" component={OrderSessionReceivedDetail} roles={["order_session_received_actions"]} />
            {/* <ContentRoute path="/orders/old-create-order" component={OrderManualCreate} roles={[]} /> */}
            {/* <ContentRoute path="/orders/old-edit-order/:id" component={OrderManualDetail} roles={[]} /> */}
            <ContentRoute path="/orders/v1/:id" component={OrderDetail} roles={["order_detail_view", "refund_order_detail_view", "order_sales_person_order_detail_view"]} />
            <ContentRoute path="/orders/:id" component={OrderDetailV2} roles={["order_detail_view", "refund_order_detail_view", "order_sales_person_order_detail_view"]} />
        </Switch>
    )
};