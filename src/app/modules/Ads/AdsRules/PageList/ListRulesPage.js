import React, { Fragment, useLayoutEffect, useMemo } from "react";
import { useIntl } from "react-intl";
import { useSubheader } from "../../../../../_metronic/layout";
import { Helmet } from "react-helmet";
import { FilterSection, TableSection } from "./components";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { Button, Tooltip } from "../../../../../ui/common";
import { ADS_ROUTES } from "../../../../../_metronic/layout/components/aside/routes";
import { HistoryIcon } from "../../icons";
import { useHistory } from "react-router-dom";

export const ListRulesPage = () => {
  const { formatMessage } = useIntl();
  const { setBreadcrumbs } = useSubheader();
  const history = useHistory();

  const title = useMemo(() => {
    return formatMessage({ defaultMessage: "Quy tắc tự động" });
  }, [formatMessage]);

  useLayoutEffect(() => {
    setBreadcrumbs([{ title: title }]);
  }, [setBreadcrumbs, title]);

  return (
    <Fragment>
      <Helmet titleTemplate={title + " - UpS"} defaultTitle={title + " - UpS"}>
        <meta name="description" content={title + " - UpS"} />
      </Helmet>
      <div className="tw-flex tw-items-center tw-justify-end tw-w-full tw-p-4 tw-gap-2">
        <AuthorizationWrapper keys={["list_rules_action"]}>
          <Button
            variant="primary"
            onClick={() => {
              window.open(`${ADS_ROUTES.RULES_CREATE}`, "_blank");
            }}
          >
            {formatMessage({ defaultMessage: "Tạo quy tắc" })}
          </Button>
        </AuthorizationWrapper>

        <AuthorizationWrapper keys={["list_rules_view"]}>
          <Tooltip content={"Lịch sử thực thi quy tắc"}>
            <Button
              variant="secondary"
              onClick={() => {
                history.push(ADS_ROUTES.RULES_HISTORY);
              }}
            >
              <HistoryIcon />
            </Button>
          </Tooltip>
        </AuthorizationWrapper>
      </div>
      <FilterSection />
      <TableSection />
    </Fragment>
  );
};
