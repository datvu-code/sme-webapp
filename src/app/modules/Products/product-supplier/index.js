import React, { useLayoutEffect } from 'react'
import { useSubheader } from '../../../../_metronic/layout';
import { useIntl } from 'react-intl';
import { Helmet } from 'react-helmet';
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import TableSupplierList from './TableSupplierList';

const SupplierList = () => {
  const { setBreadcrumbs } = useSubheader();
  const { formatMessage } = useIntl()

  useLayoutEffect(() => {
    setBreadcrumbs([
      {
        title: formatMessage({ defaultMessage: " Nhà cung cấp" }),
      },
    ]);
  }, []);

  return (
    <>
      <Helmet titleTemplate={formatMessage({ defaultMessage: `Nhà cung cấp {key}` }, { key: " - UpS" })}
        defaultTitle={formatMessage(
          { defaultMessage: `Nhà cung cấp {key}` },
          { key: " - UpS" }
        )}>
        <meta name="description"
          content={formatMessage(
            { defaultMessage: `Nhà cung cấp {key}` },
            { key: " - UpS" }
          )} />
      </Helmet>

      <TableSupplierList />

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
        </span>{" "}
      </div>
    </>
  )
}

export default SupplierList
