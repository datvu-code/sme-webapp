import React, { memo, useLayoutEffect } from "react";
import { Helmet } from 'react-helmet-async';
import SVG from "react-inlinesvg";
import { useIntl } from 'react-intl';
import { useHistory } from 'react-router-dom';
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../../_metronic/layout";
import { OPTIONS_TYPE_PROMOTION } from "../promotion-helper";

export default memo(() => {
  const { setBreadcrumbs } = useSubheader()
  const { formatMessage } = useIntl()
  const history = useHistory();

  useLayoutEffect(() => {
    setBreadcrumbs([{ title: formatMessage({ defaultMessage: 'Tạo chương trình khuyến mãi UpS' }) }])
  }, []);

  return (
    <Card>
      <Helmet titleTemplate={'UpS - ' + formatMessage({ defaultMessage: "Tạo chương trình khuyến mãi UpS" })} defaultTitle={'UpS - ' + formatMessage({ defaultMessage: "Tạo chương trình khuyến mãi UpS" })}>
        <meta name="description" content={'UpS - ' + formatMessage({ defaultMessage: "Tạo chương trình khuyến mãi UpS" })} />
      </Helmet>
      <CardBody>
        <div className="mb-4">
          <div className="mb-4" style={{ marginLeft: 0 }}>
            <div className="row mb-4">
              {OPTIONS_TYPE_PROMOTION.map(item => {
                return <div className="col-3 mb-4 ">
                  <div
                    className="d-flex align-items-center p-4"
                    style={{ backgroundColor: '#EAEAEA', cursor: 'pointer', minHeight: 110, position: "relative" }}
                    onClick={() => {
                      history.push(item.basePath)
                    }}>
                    <div style={{ padding: '10px', marginRight: '10px', backgroundColor: '#D9D9D9', borderRadius: '50%' }}>
                      <SVG style={{ width: 50, height: 50 }} src={toAbsoluteUrl(item.sourceIcon)} />
                    </div>
                    <div><span style={{ fontWeight: 'bold' }}>{item.title}</span></div>
                  </div>
                </div>
              })}
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  )
});
