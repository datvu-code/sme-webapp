import React from "react";
import { Switch } from "react-router-dom";
import { ContentRoute, useSubheader } from "../../../_metronic/layout";
import { useIntl } from "react-intl";
import OrderSalesPersonList from './order-sales-person-list/index'
import ApprovedManualOrder from './approved-manual-order'
import HistoryExportFileApprovedOrder from './history-export-file-approved-order'
import HistoryExportFileSalesPersonOrder from './history-export-file-sales-person-order'
// import OrderManualCreate from '../Order/order-manual/order-manual-create'
// import OrderManualDetail from '../Order/order-manual/order-manual-detail'
import OrderPos from "./order-pos";
import EditOrderV2 from "../Order/order-v2/edit";
import CreateOrderV2 from "../Order/order-v2/create";


export default function OrdersPage() {
    const suhbeader = useSubheader();
    const { formatMessage } = useIntl()
    suhbeader.setTitle(formatMessage({ defaultMessage: 'Quản lý đơn hàng' }));

    return (
        <Switch>
            <ContentRoute path="/order-sales-person/list-order" component={OrderSalesPersonList} roles={["order_sales_person_list_view"]} />
            <ContentRoute path="/order-sales-person/history-export-file-approved-order" component={HistoryExportFileApprovedOrder} roles={["order_sales_person_export_file"]} />
            <ContentRoute path="/order-sales-person/history-export-file-sales-person-order" component={HistoryExportFileSalesPersonOrder} roles={["order_sales_person_export_file"]} />
            {/* <ContentRoute path="/order-sales-person/approved-order" component={ApprovedManualOrder} roles={["order_list_approve_order"]} /> */}
            <ContentRoute path="/order-sales-person/create-manual" component={CreateOrderV2} roles={["order_sales_person_create_manual", "order_list_clone_order"]} />
            <ContentRoute path="/order-sales-person/create-pos" component={OrderPos} roles={["order_pos"]} />
            <ContentRoute path="/order-sales-person/manual/:id" component={EditOrderV2} roles={["order_edit_pack_status_draft", "order_edit_pack_status_null", "order_edit_pack_status_pending", "order_edit_pack_status_packing", "order_edit_pack_status_packed"]} />
        </Switch>
    )
};