import queryString from 'querystring';
import React, { useEffect } from "react";
import 'react-bootstrap-table-next/dist/react-bootstrap-table2.min.css';
import { Helmet } from 'react-helmet-async';
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import { useSubheader } from "../../../../_metronic/layout";
import BrandTable from "./components/BrandTable";

export default function Channels() {
  const location = useLocation();
  const history = useHistory();
  const params = queryString.parse(location.search.slice(1, 100000));
  const { formatMessage } = useIntl();
  const { appendBreadcrumbs } = useSubheader();
  const { addToast } = useToasts();

  useEffect(() => {
    appendBreadcrumbs({
      title: formatMessage({ defaultMessage: 'Cài đặt' }),
      pathname: `/setting`,
    });
    appendBreadcrumbs({
      title: formatMessage({ defaultMessage: 'Quản lý nhãn hàng' }),
      pathname: `/setting/brands`,
    });
  }, [location.pathname, appendBreadcrumbs, formatMessage]);

  return (
    <>
      <Helmet
        titleTemplate={formatMessage({ defaultMessage: "Quản lý nhãn hàng" }) + "- UpS"}
        defaultTitle={formatMessage({ defaultMessage: "Quản lý nhãn hàng" }) + "- UpS"}
      >
        <meta name="description" content={formatMessage({ defaultMessage: "Quản lý nhãn hàng" }) + "- UpS"} />
      </Helmet>
      <BrandTable />
    </>
  );
}

