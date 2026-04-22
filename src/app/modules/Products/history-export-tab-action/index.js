import React, { useLayoutEffect } from 'react'
import { Card, CardBody } from '../../../../_metronic/_partials/controls';
import { Helmet } from 'react-helmet';
import { ArrowBackIos } from '@material-ui/icons';
import { useSubheader } from '../../../../_metronic/layout';
import { useIntl } from 'react-intl';
import Table from './Table';
import { useQuery } from '@apollo/client';
import query_smeWarehouse from '../../../../graphql/query_smeWarehouse';

const HistoryExportTabActions = () => {
  const { formatMessage } = useIntl()
  const { setBreadcrumbs } = useSubheader();
  useLayoutEffect(() => {
    setBreadcrumbs([
      {
        title: formatMessage({ defaultMessage: "Lịch sử xuất file" }),
      },
    ]);
  }, []);
  const { data: dataWarehouse } = useQuery(query_smeWarehouse, {
    fetchPolicy: "cache-and-network",
  });
  return (
    <>
      <a
        href="/products/warehouse-bill/history?tab=actions"
        className="mb-5"
        style={{ display: "block", color: "#ff5629" }}
      >
        {" "}
        <ArrowBackIos />
        {formatMessage({ defaultMessage: "Quay lại lịch sử thay đổi tồn" })}
      </a>
      <Card>
        <Helmet
          titleTemplate={formatMessage({ defaultMessage: "Lịch sử xuất file" }) + " - UpS"}
          defaultTitle={formatMessage({ defaultMessage: "Lịch sử xuất file" }) + " - UpS"}
        >
          <meta name="description" content={formatMessage({ defaultMessage: "Lịch sử xuất file" }) + "- UpS"} />
        </Helmet>

        <CardBody>
          <p className="text-info mb-2" style={{ fontStyle: 'italic', fontSize: 12, paddingLeft: 6 }}>{formatMessage({defaultMessage: 'Hệ thống chỉ lưu trữ dữ liệu file tải xuống trong vòng 7 ngày gần nhất.'})}</p>
          <Table dataWarehouse={dataWarehouse} />
        </CardBody>
      </Card>
    </>
  );
}

export default HistoryExportTabActions