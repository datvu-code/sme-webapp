import React, { memo } from "react";
import FilterDate from './components/FilterDate'
import FilterInput from "./components/FilterInput";
import ExportOrders from "./components/ExportOrders";
import TagsFilterAdvanced from "../OrderRefundTable/components/TagsFilterAdvanced";
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import { useIntl } from "react-intl";
import Tab from "@/ui/common/Tab";

const OrderRefundFilter = memo(({
  dataWarehouse,
  dataChannelStores,
  coReloadOrder,
  ids,
  currentDateRangeTime,
  setCurrentDateRangeTime,
  refetch,
  whereCondition,
  showActionBar = true,
}) => {
  const { formatMessage } = useIntl();
  const location = useLocation();
  const history = useHistory();
  const params = queryString.parse(location.search.slice(1, 100000));
  // const [showExportDialog, setshowExportDialog] = useState(false);

  return (
    <>
      <div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
        <Tab
          size="large"
          tabs={[
            { key: 1, title: formatMessage({ defaultMessage: 'Trong vòng 90 ngày' }) },
            { key: 2, title: formatMessage({ defaultMessage: 'Lịch sử' }) },
          ].map((tab) => ({
            label: tab.title,
            value: tab.key,
            isActive: () => (tab.key === 1 && !params?.is_old_order) || (tab.key === 2 && !!params?.is_old_order),
            onClick: () => {
              history.push(
                `${location.pathname}?${queryString.stringify({
                  page: 1,
                  ...(tab.key === 2 ? { is_old_order: 1 } : {}),
                })}`
              );
            },
          }))}
        />
      </div>
      <FilterDate
        dataChannelStores={dataChannelStores}
        currentDateRangeTime={currentDateRangeTime}
        setCurrentDateRangeTime={setCurrentDateRangeTime}
      />

      <FilterInput dataWarehouse={dataWarehouse} whereCondition={whereCondition} />
      <TagsFilterAdvanced dataWarehouse={dataWarehouse} />
      {showActionBar && (
        <div style={{ position: 'sticky', top: 45, zIndex: 35, background: '#fff' }} className={`col-12 d-flex align-items-center py-4 ${!params?.is_old_order ? 'justify-content-between' : 'justify-content-end'}`}>
          {!params?.is_old_order && <div className='d-flex align-items-center'>
            <div className="mr-4 tw-text-body tw-font-normal" style={{ fontSize: 14 }}>
              <span className="tw-text-body">{formatMessage({ defaultMessage: "Đã chọn:" })} </span>
              <span className={(ids?.length ?? 0) > 0 ? "tw-text-primary" : "tw-text-body"}>
                {ids?.length ?? 0} {formatMessage({ defaultMessage: "đơn hàng" })}
              </span>
            </div>
            <button
              type="button"
              onClick={() => coReloadOrder(ids.map(_ord => _ord?.id))}
              disabled={ids?.length === 0}
              className="btn btn-secondary mr-3 px-8"
              style={{ width: 120, background: ids?.length === 0 ? '#6c757d' : '', border: ids?.length === 0 ? '#6c757d' : '' }}
            >
              {formatMessage({ defaultMessage: 'Tải lại' })}
            </button>

          </div>}
          <ExportOrders
            params={params}
            refetch={refetch}
            whereCondition={whereCondition}
            ids={ids}
        // showExportDialog={showExportDialog} setshowExportDialog={setshowExportDialog} 
          />
        </div>
      )}
    </>
  );
}
);

export default OrderRefundFilter;