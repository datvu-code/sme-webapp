import React, { Fragment, useLayoutEffect, useMemo } from "react";
import { Helmet } from "react-helmet";
import { useIntl } from "react-intl";
import { useSubheader } from "../../../../../_metronic/layout";
import Card from "../../../../../ui/common/Card";

import { HistoryDailyInfo, HistoryFilter, HistoryList } from "./components";
import { useHistoryFilter } from "./hooks";

const HistoryAdsRulePage = () => {
  const { setBreadcrumbs } = useSubheader();
  const { formatMessage } = useIntl();

  const title = useMemo(
    () => formatMessage({ defaultMessage: "Lịch sử thực thi quy tắc" }),
    [formatMessage]
  );

  useLayoutEffect(() => {
    setBreadcrumbs([{ title }]);
  }, [setBreadcrumbs, title]);

  const { formInitialValues, apiPayload, onFilter } = useHistoryFilter();

  return (
    <Fragment>
      <Helmet titleTemplate={`${title} - UpS`} defaultTitle={`${title} - UpS`}>
        <meta name="description" content={`${title} - UpS`} />
      </Helmet>

      <Card className="tw-mb-4">
        <HistoryDailyInfo payload={apiPayload} />
        <HistoryFilter initialValues={formInitialValues} onSubmit={onFilter} />
      </Card>
      <HistoryList payload={apiPayload} />
    </Fragment>
  );
};

export { HistoryAdsRulePage };
