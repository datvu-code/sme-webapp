import React, { Fragment } from "react";
import { useCampaignHistoryColumn, useListHistoryCampaign } from "../hooks";
import Table from "rc-table";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { useIntl } from "react-intl";
import Pagination from "../../../../components/Pagination";
import { useLocation } from "react-router-dom";
const ListHistoryCampaign = () => {
  const location = useLocation();
  const { formatMessage } = useIntl();
  const { columns } = useCampaignHistoryColumn();
  const {
    dataListRule,
    loading,
    page,
    limit,
    total,
    totalPage,
  } = useListHistoryCampaign();

  return (
    <Fragment>
      <Table
        className="upbase-table upbase-table--row-border upbase-table--outer-border"
        columns={columns}
        data={dataListRule || []}
        emptyText={
          loading ? (
            <div className="d-flex flex-column align-items-center justify-content-center my-10">
              <span className="spinner spinner-primary" />
            </div>
          ) : (
            <div className="d-flex flex-column align-items-center justify-content-center my-10">
              <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
              <span className="mt-4">
                {formatMessage({
                  defaultMessage: "Chưa có thông tin danh sách lịch sử điều chỉnh quảng cáo",
                })}
              </span>
            </div>
          )
        }
      />

      {dataListRule?.length > 0 && (
        <div style={{ marginLeft: "-0.75rem", marginRight: "-0.75rem" }}>
          <Pagination
            page={page}
            totalPage={totalPage}
            loading={loading}
            limit={limit}
            totalRecord={total}
            count={dataListRule?.length}
            basePath={location.pathname}
            isShowEmpty={false}
          />
        </div>
      )}
    </Fragment>
  );
};

export { ListHistoryCampaign };
