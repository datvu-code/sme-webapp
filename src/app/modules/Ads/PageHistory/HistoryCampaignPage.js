import React, { Fragment, useCallback, useLayoutEffect, useMemo } from "react";
import { Helmet } from "react-helmet";
import { useIntl } from "react-intl";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout";
import { DetailSection } from "./DetailSection";
import FilterSection from "./FilterSection";
import { useListHistoryCampaign } from "../hooks";
import { ListHistoryCampaign } from "./ListHistoryCampaign";

const HistoryCampaignPage = () => {
  const { setBreadcrumbs } = useSubheader();
  const { formatMessage } = useIntl();
  const { onSearch, initialValues } = useListHistoryCampaign();

  const title = useMemo(() => {
    return formatMessage({ defaultMessage: "Lịch sử điều chỉnh quảng cáo" });
  }, [formatMessage]);

  useLayoutEffect(() => {
    setBreadcrumbs([{ title: title }]);
  }, [setBreadcrumbs, title]);

  const handleSearch = useCallback(
    (values) => {
      onSearch(values);
    },
    [onSearch]
  );

  
  return (
    <Fragment>
      <Helmet titleTemplate={title + " - UpS"} defaultTitle={title + " - UpS"}>
        <meta name="description" content={title + " - UpS"} />
      </Helmet>

      <Card>
        <CardBody>
          <DetailSection />
          <FilterSection
            onFilter={handleSearch}
            initialValues={initialValues}
          />
          <ListHistoryCampaign />
        </CardBody>
      </Card>
    </Fragment>
  );
};

export { HistoryCampaignPage };
