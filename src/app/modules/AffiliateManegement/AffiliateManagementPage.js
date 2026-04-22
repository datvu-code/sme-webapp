import React from "react";
import { useIntl } from "react-intl";
import { ContentRoute, useSubheader } from "../../../_metronic/layout";
import CreateCampaginPage from "./create-campagin";
import CampaginManagement from "./campagin-management";
import { Switch } from "react-router-dom";
import GenerateAffiliateLink from "./generate-link-affiliate";
import CampaignEdit from "./edit";
import CampaignAffiliateDetail from "./campaign-details";

const AffiliateManagementPage = () => {
  const suhbeader = useSubheader();
  const { formatMessage } = useIntl();

  suhbeader.setTitle(formatMessage({ defaultMessage: "Quản lý Affiliate" }));

  return (
    <Switch>
      <ContentRoute
        path="/affiliate/generate-link-affiliate"
        exact
        component={GenerateAffiliateLink}
        roles={["campagin_management_view"]}
      />
      <ContentRoute
        path="/affiliate/create-campaign"
        exact
        component={CreateCampaginPage}
        roles={["create_campagin_view"]}
      />
      <ContentRoute
        path="/affiliate/campagin-management"
        exact
        component={CampaginManagement}
        roles={["campagin_management_view"]}
      />

      <ContentRoute
        path="/affiliate/edit"
        exact
        component={CampaignEdit}
        roles={["campagin_management_view"]}
      />
      <ContentRoute
        path="/affiliate/campagin-detail"
        exact
        component={CampaignAffiliateDetail}
        roles={["campagin_management_view"]}
      />
    </Switch>
  );
};

export default AffiliateManagementPage;
