import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { useSubheader } from "../../../../_metronic/layout";
import { FormattedMessage, useIntl } from "react-intl";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import { Helmet } from "react-helmet";
import { Card, CardBody, LoadingDialog } from "../../../../_metronic/_partials/controls";
import Table from "./Table";
import query_affCampaign from "../../../../graphql/query_affCampaign";
import { useQuery } from "@apollo/client";
const GenerateAffiliateLink = () => {
  const params = queryString.parse(useLocation().search.slice(1, 100000));
  const { setBreadcrumbs } = useSubheader();
  const { formatMessage } = useIntl();
  const [campaignId, setCampaignId] = useState(params?.campaignId);

  useEffect(() => {
    setCampaignId(params.campaignId);
  }, [params.campaignId]);
  const {
    data: dataCampaignDetailRaw,
    loading: loadingCampaignDetail,
    refetch: refetchCampaignDetail,
    error: errorCampaignDetail,
  } = useQuery(query_affCampaign, {
    variables: {
      id: params?.campaignId ? String(params?.campaignId) : undefined,
    },
    fetchPolicy: "cache-and-network",
  });

  // Memo hóa kết quả trả về nếu success
  const dataCampaignDetail = useMemo(() => {
    if (dataCampaignDetailRaw?.affCampaign.success) {
      return dataCampaignDetailRaw?.affCampaign?.data;
    }
    return null;
  }, [dataCampaignDetailRaw]);

  useEffect(() => {
    setBreadcrumbs([
      {
        title: formatMessage({
          defaultMessage: "Chiến dịch",
        }),
      },

      {
        title: dataCampaignDetail?.name,
      }
    ]);
  }, [dataCampaignDetail]);

  return (
    <>
      <Card>
        <Helmet
          titleTemplate={
            "UpS - " +
            formatMessage({
              defaultMessage: "Chiến dịch Affiliate-Generate Link",
            })
          }
          defaultTitle={
            "UpS - " +
            formatMessage({
              defaultMessage: "Chiến dịch Affiliate-Generate Link",
            })
          }
        >
          <meta
            name="description"
            content={
              "UpS - " +
              formatMessage({
                defaultMessage: "Chiến dịch Affiliate-Generate Link",
              })
            }
          />
        </Helmet>

        <CardBody>
          <Table
            idCampaign={dataCampaignDetail?.id}
            statusCampaign={dataCampaignDetail?.status}
            loadingCampaignDetail={loadingCampaignDetail}
            errorCampaignDetail={errorCampaignDetail}
            dataListProduct={dataCampaignDetail?.campaignItems}
          />
        </CardBody>
      </Card>
      <LoadingDialog show={loadingCampaignDetail} />
    </>
  );
};

export default GenerateAffiliateLink;
