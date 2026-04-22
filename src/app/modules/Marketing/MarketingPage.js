import React from "react";
import { Switch } from "react-router-dom";
import { ContentRoute, useSubheader } from "../../../_metronic/layout";
import { useIntl } from "react-intl";
import SaleList from './sale-list'
import SaleDetail from "./sale-detail";
import CampaignDetail2 from "./sale-detail/CampaignDetail2";
import CampaignCreateList from './campaign-create'
import CampaignCreate from './campaign-create/CamPaignCreate'
import CampaignCreateV2 from './campaign-create/CamPaignCreateV2'
import CampaignTemplateStep1 from "./campaign-template-create/CampaignTemplateStep1";
import CamPaignCreateTemplate from "./campaign-template-create";
import CamPaignEditTemplate from "./campaign-template-edit";
import VoucherCreate from "./voucher-create";
import VoucherEdit from "./voucher-edit";
import VoucherCreateTemplate from "./voucher-create-template";
import VoucherEditTemplate from "./voucher-edit-template";
import DealCreate from "./deal-create";
import DealEdit from "./deal-edit";
import DealCreateTemplate from "./deal-create-template";
import DealEditTemplate from "./deal-edit-template";
import WarningPrice from "./warning-price/index";
import PromotionList from "./promotion/list";
import PromotionCreate from "./promotion/create";
import SelectPromotionCreate from "./promotion/list/SelectPromotionCreate";
import PromotionEdit from "./promotion/edit";
import PromotionDetail from "./promotion/detail";
import CreateGiftCampaign from "./gift-campaign-create/create";
import EditGiftCampaign from "./gift-campaign-create/edit";
import DetailGiftCampaign from "./gift-campaign-create/detail";
export default function OrdersPage() {
    const suhbeader = useSubheader();
    const { formatMessage } = useIntl()
    suhbeader.setTitle(formatMessage({ defaultMessage: 'Khuyễn mãi' }));

    return (
        <Switch>
            <ContentRoute path="/marketing/sale-list" component={SaleList} roles={["marketing_list_view"]} />
            <ContentRoute path="/marketing/flashsale/:id" component={SaleDetail} roles={["marketing_list_update", "marketing_list_approved", "marketing_list_view"]} />
            <ContentRoute path="/marketing/sale/:id" component={SaleDetail} roles={["marketing_list_update", "marketing_list_approved", "marketing_list_view"]} />
            <ContentRoute path="/marketing/sale-v2/:id" component={CampaignDetail2} roles={["marketing_list_update", "marketing_list_approved", "marketing_list_view"]} />
            <ContentRoute path="/marketing/campaign-create" component={CampaignCreateList} roles={["marketing_list_update"]} />
            <ContentRoute path="/marketing/campaign-create-new" component={CampaignCreate} roles={["marketing_list_update"]} />
            <ContentRoute path="/marketing/campaign-create-new-v2" component={CampaignCreateV2} roles={["marketing_list_update"]} />
            <ContentRoute path="/marketing/campaign-template-create" component={CampaignTemplateStep1} roles={["marketing_list_update"]} />
            <ContentRoute path="/marketing/campaign-template/:id" component={CamPaignEditTemplate} roles={["marketing_list_update", "marketing_list_approved", "marketing_list_view"]} />
            <ContentRoute path="/marketing/campaign-template-flashsale/:id" component={CamPaignEditTemplate} roles={["marketing_list_update", "marketing_list_approved", "marketing_list_view"]} />
            <ContentRoute path="/marketing/campaign-template-create-new" component={CamPaignCreateTemplate} roles={["marketing_list_update"]} />
            <ContentRoute path="/marketing/voucher-create" component={VoucherCreate} roles={["marketing_list_update"]} />
            <ContentRoute path="/marketing/voucher-template-create" component={VoucherCreateTemplate} roles={["marketing_list_update"]} />
            <ContentRoute path="/marketing/voucher/:id" component={VoucherEdit} roles={["marketing_list_update", "marketing_list_approved", "marketing_list_view"]} />
            <ContentRoute path="/marketing/voucher-template/:id" component={VoucherEditTemplate} roles={["marketing_list_update", "marketing_list_approved", "marketing_list_view"]} />
            <ContentRoute path="/marketing/gift-create" component={DealCreate} roles={["marketing_list_update"]} />
            <ContentRoute path="/marketing/gift/:id" component={DealEdit} roles={["marketing_list_update", "marketing_list_approved", "marketing_list_view"]} />
            <ContentRoute path="/marketing/gift-template-create" component={DealCreateTemplate} roles={["marketing_list_update"]} />
            <ContentRoute path="/marketing/gift-template/:id" component={DealEditTemplate} roles={["marketing_list_update", "marketing_list_approved", "marketing_list_view"]} />
            <ContentRoute path="/marketing/warning-price-list" component={WarningPrice} roles={["warning_price_view"]} />
            <ContentRoute path="/marketing/warning-price-config" component={WarningPrice} roles={["warning_price_config"]} />
            <ContentRoute path="/marketing/promotion/list" component={PromotionList} roles={["ups_marketing_list_view"]} />
            <ContentRoute path="/marketing/promotion/select-promotion-create" component={SelectPromotionCreate} roles={["ups_marketing_list_view"]} />
            <ContentRoute path="/marketing/promotion/create-voucher" component={PromotionCreate} roles={["ups_marketing_list_update"]} />
            <ContentRoute path="/marketing/promotion/edit-voucher/:id" component={PromotionEdit} roles={["ups_marketing_list_update"]} />
            <ContentRoute path="/marketing/promotion/detail-voucher/:id" component={PromotionDetail} roles={["ups_marketing_list_update"]} />
            <ContentRoute path="/marketing/promotion/create-gift-campaign" component={CreateGiftCampaign} roles={["ups_marketing_list_update"]} />
            <ContentRoute path="/marketing/promotion/edit-gift-campaign/:id" component={EditGiftCampaign} roles={["ups_marketing_list_update"]} />
            <ContentRoute path="/marketing/promotion/gift-campaign/:id" component={DetailGiftCampaign} roles={["ups_marketing_list_update"]} />
        </Switch>
    )
};
