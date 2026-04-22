import React from "react";
import { useSubheader, ContentRoute } from "../../../_metronic/layout";
import { useIntl } from "react-intl";
import { Switch, Redirect } from "react-router-dom";
import { AdsListPage } from "./PageList";
import { ADS_ROUTES } from "../../../_metronic/layout/components/aside/routes";
import BulkEdit from "./BulkEdit/BulkEdit";
import { EditCampaignPage } from "./PageEdit";
import DetailCampaignPage from "./PageDetail/DetailCampaignPage";
import {
  CreateAdsRulePage,
  EditAdsRulePage,
  PageAdsRuleCopy,
  HistoryAdsRulePage,
} from "./AdsRules";
import { ListRulesPage } from "./AdsRules/PageList";
import { HistoryCampaignPage } from "./PageHistory/HistoryCampaignPage";

const AdsPage = () => {
  const subHeader = useSubheader();
  const { formatMessage } = useIntl();
  subHeader.setTitle(formatMessage({ defaultMessage: "Quảng cáo" }));

  return (
    <Switch>
      <Switch>
        <ContentRoute
          path={ADS_ROUTES.LIST}
          component={AdsListPage}
          roles={["list_campaign_view"]}
        />
        <ContentRoute
          path={ADS_ROUTES.BULK_EDIT}
          component={BulkEdit}
          roles={["list_campaign_edit"]}
        />
        <ContentRoute
          path={ADS_ROUTES.RULES_CREATE}
          component={CreateAdsRulePage}
          roles={["list_rules_action"]}
        />
        <ContentRoute
          path={ADS_ROUTES.RULES_COPY}
          component={PageAdsRuleCopy}
          roles={["list_rules_action"]}
        />
        <ContentRoute
          path={ADS_ROUTES.RULES_HISTORY}
          component={HistoryAdsRulePage}
          roles={[]}
        />
        <ContentRoute
          path={ADS_ROUTES.HISTORY}
          component={HistoryCampaignPage}
          roles={["list_campaign_change_history"]}
        />
        <ContentRoute
          path={ADS_ROUTES.RULES_EDIT}
          component={EditAdsRulePage}
          roles={["list_rules_action"]}
        />
        <ContentRoute
          path={ADS_ROUTES.EDIT}
          component={EditCampaignPage}
          roles={["list_campaign_edit"]}
        />
        <ContentRoute
          path={ADS_ROUTES.RULES}
          component={ListRulesPage}
          roles={["list_rules_view"]}
        />
        <ContentRoute
          path={ADS_ROUTES.DETAIL}
          component={DetailCampaignPage}
          roles={["list_campaign_view", "list_campaign_detaiil"]}
        />

        <Redirect exact from={ADS_ROUTES.BASE} to={ADS_ROUTES.LIST} />
      </Switch>
    </Switch>
  );
};

export default AdsPage;
