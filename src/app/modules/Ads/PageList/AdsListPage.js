import React, { useLayoutEffect } from "react";
import { AdsSummarySection, AdsFilterSection } from "./components";
import CampaignTable from "./components/CampaignTable";
import { Helmet } from "react-helmet";
import { useIntl } from "react-intl";
import { Fragment } from "react";
import { useSubheader } from "../../../../_metronic/layout";

const AdsListPage = () => {
  const { formatMessage } = useIntl();
  const { setBreadcrumbs } = useSubheader();
  const titleCrumb = formatMessage({ defaultMessage: "Chiến dịch" });

  useLayoutEffect(() => {
    setBreadcrumbs([
      {
        title: titleCrumb,
      },
    ])
  }, []);
  return (
    <Fragment>
      <Helmet
        titleTemplate={titleCrumb + " - UpS"}
        defaultTitle={titleCrumb + " - UpS"}
      >
        <meta name="description" content={titleCrumb + " - UpS"} />
      </Helmet>
      <AdsFilterSection />
      <AdsSummarySection />
      <CampaignTable />
    </Fragment>
  );
};

export { AdsListPage };
