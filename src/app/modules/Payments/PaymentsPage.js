import React from "react";
import { Switch } from "react-router-dom";
import { ContentRoute, useSubheader } from "../../../_metronic/layout";
// import { WarehouseBillsUIProvider } from "./WarehouseBillsUIContext";
import { useIntl } from 'react-intl';
import Payments from "./PaymentSetting";
import ManageTransaction from "./ManageTransaction";
import HistoryExportTransaction from "./HistoryExportTransaction";

export default function PaymentsPage({ history }) {
  const { formatMessage } = useIntl();
  const suhbeader = useSubheader();
  suhbeader.setTitle(formatMessage({ defaultMessage: 'Quản lý thanh toán' }));

  const productsUIEvents = {
  };  

  return (
    // <WarehouseBillsUIProvider >
      <Switch>
        <ContentRoute path="/payment/payment-setting" component={Payments} roles={["payment_setting"]} />
        <ContentRoute path="/payment/manage-transaction" component={ManageTransaction} roles={["transaction_management_view"]}/>
        <ContentRoute path="/payment/history-export-file" component={HistoryExportTransaction} roles={["transaction_management_view"]}/>
      </Switch>
    // </WarehouseBillsUIProvider>
  );
}
