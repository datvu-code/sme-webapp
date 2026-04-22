import React, { memo, useMemo } from "react";
import { useSelector } from "react-redux";
import NewDashboard from "./NewDashboard";
import TemplateDashboard from "./TemplateDashboard";
import { useQuery } from "@apollo/client";
import query_obGetSmeWhiteListUseWorkspace from "../../../graphql/query_obGetSmeWhiteListUseWorkspace";
import LoadingDialog from "../ProductsStore/product-new/LoadingDialog";

const Dashboard = () => {
    const user = useSelector((state) => state.auth.user);

    const { data, loading } = useQuery(query_obGetSmeWhiteListUseWorkspace);

    if (loading) {
        return <LoadingDialog show={loading} />
    }

    const isInWhiteList =
        data?.obGetSmeWhiteListUseWorkspace?.includes(Number(user?.sme_id));

    const hasWorkspacePermission =
        !user?.is_subuser ||
        user?.permissions?.includes("workspace_management_view");
    
    console.log(isInWhiteList, hasWorkspacePermission, 'test')

    if (isInWhiteList && hasWorkspacePermission) {
        return <NewDashboard />;
    }

    return <TemplateDashboard />;
};


export default memo(Dashboard);
