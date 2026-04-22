import React from "react";
import { Switch } from "react-router-dom";
import { ContentRoute, useSubheader } from "../../../_metronic/layout";
import PaymentReconciliation from './payment-reconciliation';
import HistoryExportFileSettlementPending from "./history-exportfile-settlement-pending";
import HistoryExportFileSettlementProcessed from "./history-exportfile-settlement-processed";
import HistoryExportFileFinanceOrder from "./history-exportfile-finance-order";
import ManageFinanceOrders from './manage-finance-orders'
import { useIntl } from "react-intl";
import TradingReport from "./trading-report";
import TradingReportV2 from "./trading-report-v2";
import Cost from "./cost";
import DetailFinanceOrder from "./detail-finance-order";
import ManagerCostPrice from "./manager-cost-price";
import ProductUpdatePriceVat from "./manager-cost-price/product-update-price-vat";
import moneyToWallet from "./money-to-wallet";
import HistoryExportFileMoneyToWallet from "./history-export-file-money-to-wallet";
import ManageInputInvoice from "./manage-input-invoice";
import HistoryImportFileServiceFeeProcessed from "./history-importfile-servicefee-processed";
import CoinsManagement from "./coins-management";

export default function FinancePage() {
    const suhbeader = useSubheader();
    const { formatMessage } = useIntl()
    suhbeader.setTitle(formatMessage({ defaultMessage: 'Tài chính' }));

    return (
        <Switch>
            <ContentRoute path="/finance/payment-reconciliation" component={PaymentReconciliation} roles={["finance_settlement_order_view"]} />
            <ContentRoute path="/finance/exportfile-settlement-pending" component={HistoryExportFileSettlementPending} roles={["finance_order_manage_export", "finance_settlement_order_export"]} />
            <ContentRoute path="/finance/exportfile-settlement-processed" component={HistoryExportFileSettlementProcessed} roles={["finance_order_manage_export", "finance_settlement_order_export"]} />
            <ContentRoute path="/finance/importfile-servicefee-processed" component={HistoryImportFileServiceFeeProcessed} />
            <ContentRoute path="/finance/exportfile-money-to-wallet" component={HistoryExportFileMoneyToWallet} roles={["finance_money_to_wallet"]} />
            <ContentRoute path="/finance/exportfile-finance-order" component={HistoryExportFileFinanceOrder} roles={["finance_order_manage_view", "finance_settlement_order_export", "finance_order_manage_export"]} />
            <ContentRoute path="/finance/manage-finance-order" component={ManageFinanceOrders} roles={["finance_order_manage_view"]} />
            <ContentRoute path="/finance/manage-input-invoice" component={ManageInputInvoice} roles={[ 'finance_partner_invoice']} />
            <ContentRoute path="/finance/cost" component={Cost} roles={["finance_cost_period_view"]} />
            {/* <ContentRoute path="/finance/trading-report" component={TradingReport} roles={["finance_trading_report_view"]} /> */}
            <ContentRoute path="/finance/trading-report-v2" component={TradingReportV2} roles={["finance_trading_report_view"]} />
            <ContentRoute path="/finance/coins-management" component={CoinsManagement} />
            <ContentRoute path="/finance/money-to-wallet" component={moneyToWallet} roles={["finance_money_to_wallet"]} />
            <ContentRoute path="/finance/manage-cost-price" component={ManagerCostPrice} roles={["finance_cost_price_manage_view"]} />
            <ContentRoute path="/finance/update-cost-price-vat" component={ProductUpdatePriceVat} roles={["finance_update_price_vat"]} />
            <ContentRoute path="/finance/:id" component={DetailFinanceOrder} roles={["finance_detail_order_view"]} />
        </Switch>
    )
};