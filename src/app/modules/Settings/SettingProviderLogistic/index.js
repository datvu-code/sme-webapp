import React, { useLayoutEffect, useMemo } from 'react'
import { useSubheader } from '../../../../_metronic/layout';
import { useIntl } from 'react-intl';
import { Helmet } from 'react-helmet';
import SVG from "react-inlinesvg";
import TableProviderProduct from './TableProviderProduct';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import { useHistory, useLocation, useParams } from "react-router-dom";
import { Card, CardBody } from '../../../../_metronic/_partials/controls';
import queryString from 'querystring'
import LoadingDialog from "../../FrameImage/LoadingDialog"


const SettingProviderLogistic = () => {
  const { setBreadcrumbs } = useSubheader();
  const { formatMessage } = useIntl()
  let { id } = useParams();
  const location = useLocation();
  const params = queryString.parse(location.search.slice(1, 100000));

  useLayoutEffect(() => {
    setBreadcrumbs([
      {
        title: formatMessage({ defaultMessage: "Cài đặt" }),
      },
      {
        title: formatMessage({ defaultMessage: "Danh sách cửa hàng" }),
      },
      {
        title: params?.provider_name
      },
    ]);
  }, []);




  return (
    <>
      <LoadingDialog show={false} />
      <Helmet titleTemplate={formatMessage({ defaultMessage: `Danh sách cửa hàng {key}` }, { key: " - UpS" })}
        defaultTitle={formatMessage({ defaultMessage: `Danh sách cửa hàng {key}` }, { key: " - UpS" })}>
        <meta name="description" content={formatMessage({ defaultMessage: `Danh sách cửa hàng {key}` }, { key: " - UpS" })} />
      </Helmet>
      <Card>
        <CardBody>
          <TableProviderProduct system_code={params?.system_code} />
        </CardBody>
      </Card>


      <div
        id="kt_scrolltop1"
        className="scrolltop"
        style={{ bottom: 80 }}
        onClick={() => {
          window.scrollTo({
            letf: 0,
            top: document.body.scrollHeight,
            behavior: "smooth",
          });
        }}
      >
        <span className="svg-icon">
          <SVG
            src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")}
            title={" "}
          ></SVG>
        </span>
      </div>
    </>
  )
}

export default SettingProviderLogistic