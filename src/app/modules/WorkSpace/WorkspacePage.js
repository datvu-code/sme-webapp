import React from "react";
import { Switch, Redirect } from "react-router-dom";
import { ContentRoute, useSubheader } from "../../../_metronic/layout";
import { useIntl } from "react-intl";
import WorkspaceList from "./workspace-list";
import EditWorkspace from "./workspace-action/edit";
import CreateWorkspace from "./workspace-action/create";

export default function WorkspacePage() {
    const subHeader = useSubheader();
    const { formatMessage } = useIntl();
    subHeader.setTitle(formatMessage({ defaultMessage: "Quản lý Workspace" }));

    return (
        <Switch>
            <ContentRoute path="/workspace/list" component={WorkspaceList} />
            <ContentRoute path="/workspace/edit/:id" component={EditWorkspace} />
            <ContentRoute path="/workspace/create" component={CreateWorkspace} />
            <Redirect exact from="/workspace" to="/workspace/list" />
        </Switch>
    );
}