import React from "react";
import { useIntl } from "react-intl";
import { ContentRoute, useSubheader } from "../../../_metronic/layout";
import { Switch } from "react-router-dom";
import LoyaltyConfiguration from "./loyalty-configuration";
import LoyaltyCustomerList from "./loyalty-customer-list";
import ProgramEdit from "./loyalty-program-edit";
import { PROGRAM_TYPES } from "./const";
import CreateProgram from "./loyalty-create-program";
import ProgramDetail from "./loyalty-program-detail";
import LoyaltyProgramList from "./loyalty-program-list";
import LoyaltyRanks from "./loyalty-ranks";
const CreateEarningProgram = () => <CreateProgram type={PROGRAM_TYPES.earn} />

const CreateRedeemingProgram = () => <CreateProgram type={PROGRAM_TYPES.redeem} />

const LoyaltyManagementPage = () => {
  const suhbeader = useSubheader();
  const { formatMessage } = useIntl();
  suhbeader.setTitle(formatMessage({ defaultMessage: "Tích điểm" }));

  return (
    <Switch>
      <ContentRoute
        path="/loyalty/config"
        exact
        component={LoyaltyConfiguration}
        roles={["loyalty_management_view"]}
      />
      <ContentRoute
        path="/loyalty/customer-list"
        exact
        component={LoyaltyCustomerList}
        roles={["loyalty_management_view"]}
      />
      <ContentRoute
        path="/loyalty/program-list"
        exact
        component={LoyaltyProgramList}
        roles={["loyalty_management_view"]}
      />
      <ContentRoute
        path="/loyalty/create-earning-program"
        exact
        component={CreateEarningProgram}
        roles={["loyalty_management_view"]}
      />
      <ContentRoute
        path="/loyalty/program-detail/:id"
        exact
        component={ProgramDetail}
        roles={["loyalty_management_view"]}
      />
      <ContentRoute
        path="/loyalty/program-edit/:id"
        exact
        component={ProgramEdit}
        roles={["loyalty_management_view"]}
      />
      <ContentRoute
        path="/loyalty/create-redeeming-program"
        exact
        component={CreateRedeemingProgram}
        roles={["loyalty_management_view"]}
      />
      <ContentRoute
        path="/loyalty/ranks"
        exact
        component={LoyaltyRanks}
        roles={["loyalty_management_view"]}
      />
    </Switch>
  );
};

export default LoyaltyManagementPage;
