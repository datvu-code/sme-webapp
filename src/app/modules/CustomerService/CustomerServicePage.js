import React from "react";
import { Switch } from "react-router-dom";
import { ContentRoute, useSubheader } from "../../../_metronic/layout";
import ManageRating from './manage-rating'
import AutoReplyRating from "./auto-reply-rating";
import CustomerInfoList from "./customer-info/CustomerInfoList";
import { useIntl } from "react-intl";
// import CustomerInfoDetail from "./customer-info/CustomerInfoDetail";
import CustomerExportHistory from "./customer-info/CustomerExportHistory";
import UnifiedCustomerInfoList from "./customer-info/UnifiedCustomerInfoList";
import UnifiedCustomerInfoDetail from "./customer-info/CustomerInfoDetail/UnifiedCustomerInfoDetail";
import CreateCustomerInfo from "./customer-info/create";
import EditCustomerInfo from "./customer-info/edit";

export default function OrdersPage() {
    const suhbeader = useSubheader();
    const { formatMessage } = useIntl()
    suhbeader.setTitle(formatMessage({ defaultMessage: 'Khách hàng' }));

    return (
        <Switch>
            <ContentRoute path="/customer-service/manage-rating" component={ManageRating} roles={["customer_service_rating_view"]} />
            <ContentRoute path="/customer-service/auto-reply-rating" component={AutoReplyRating} roles={["customer_service_auto_reply_rating_setting"]} />
            <ContentRoute path="/customer-service/customer-info/:id" component={UnifiedCustomerInfoDetail} roles={["customer_service_customer_info_update", "customer_service_customer_info_view"]} />
            <ContentRoute path="/customer-service/customer-info-2" component={CustomerInfoList} roles={["customer_service_customer_info_view"]} />
            <ContentRoute path="/customer-service/customer-info" component={UnifiedCustomerInfoList} roles={["customer_service_customer_info_view"]} />
            <ContentRoute path="/customer-service/create-customer-info" component={CreateCustomerInfo} roles={[]} />
            <ContentRoute path="/customer-service/edit-customer-info/:id" component={EditCustomerInfo} roles={[]} />
            <ContentRoute path="/customer-service/export-histories" component={CustomerExportHistory} roles={["customer_service_customer_info_export"]} />
        </Switch>
    )
};

let keys = {
    customer_service_customer_info_view: [
        "crmCreateSupport",
        "crmDeleteSupport",
        "crmFindCustomer",
        "crmFindCustomerUnified",
        "crmGetChannelCode",
        "crmGetConfigUnified",
        "crmGetCustomersByUnified",
        "crmGetCustomersUnified",
        "crmGetDistrict",
        "crmGetMergeHistory",
        "crmGetOptionSupport",
        "crmGetOrdersByUnified",
        "crmGetProductsByUnified",
        "crmGetProvince",
        "crmGetRatingsByUnified",
        "crmGetRecipientAddressByUnified",
        "crmGetReturnOrdersByUnified",
        "crmGetTag",
        "crmGetWards",
        "crmSaveCustomerTags",
        "crmSaveCustomerTagsUnified",
        "crmSupportByUnified",
        "crmUpdateCustomerRecipientAddress",
        "crmUpdateSupport",
        "op_connector_channels",
        "sc_stores",
        "scGetSmeProductByListId",
        "sme_catalog_product_variant_aggregate",
        "sme_catalog_product_variant",
        "userGetSubUsers",
    ],
    customer_service_customer_info_create: [
        "crmGetDistrict",
        "crmGetProvince",
        "crmGetTag",
        "crmGetWards",
        "crmSaveCustomer",
        "sc_stores_basic",
        "userGetSubUsers",
    ],
    customer_service_customer_info_update: [
        "crmCreateSupport",
        "crmDeleteSupport",
        "crmFindCustomerUnified",
        "crmFindCustomerUnified",
        "crmGetChannelCode",
        "crmGetCustomersByUnified",
        "crmGetDistrict",
        "crmGetOptionSupport",
        "crmGetOrdersByUnified",
        "crmGetProductsByUnified",
        "crmGetProvince",
        "crmGetRatingsByUnified",
        "crmGetRecipientAddressByUnified",
        "crmGetReturnOrdersByUnified",
        "crmGetTag",
        "crmGetWards",
        "crmSaveCustomer",
        "crmSaveCustomerTags",
        "crmSaveCustomerUnified",
        "crmSupportByUnified",
        "crmUpdateCustomerRecipientAddress",
        "crmUpdateSupport",
        "sc_stores_basic",
        "scGetSmeProductByListId",
        "sme_catalog_product_variant_aggregate",
        "sme_catalog_product_variant",
        "userGetSubUsers",
    ]
}