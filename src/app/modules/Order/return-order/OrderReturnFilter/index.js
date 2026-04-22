import React, { memo, useState } from "react";

// import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
// import "react-loading-skeleton/dist/skeleton.css";
import FilterDate from './components/FilterDate'
import FilterInput from "./components/FilterInput";
import ExportOrders from "./components/ExportOrders";
import TagsFilterAdvanced from "../OrderReturnTable/components/TagsFilterAdvanced";
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import { useIntl } from "react-intl";
import { Button, Tab } from "@/ui/common";
import Card from "@/ui/common/Card";
import TabLink from "../OrderReturnTable/components/TabLink";

const OrderRefundFilter = memo(({
  dataChannelStores,
  currentDateRangeTime,
  setCurrentDateRangeTime,
  setIds,
  ids,
  coReloadOrder,
  refetch,
  whereCondition
}) => {
  const { formatMessage } = useIntl();
  const location = useLocation();
  const history = useHistory();
  const params = queryString.parse(location.search.slice(1, 100000));
  const [showExportDialog, setshowExportDialog] = useState(false);
  const TABS = [
    { key: 1, value: 1, label: formatMessage({ defaultMessage: 'Trong vòng 90 ngày' }) },
    { key: 2, value: 2, label: formatMessage({ defaultMessage: 'Lịch sử' }) },
  ];
  const tabs = TABS?.map((tab) => ({
    ...tab,
    isActive: () => {
      if (tab.key === 1) { return !params?.is_old_order }
      if (tab.key === 2) { return !!params?.is_old_order }
      return false;
    },
    onClick: () => {
      const nextParams = { ...params, page: 1 };
      if (tab.key === 1) { delete nextParams.is_old_order }
      if (tab.key === 2) { nextParams.is_old_order = 1 }
      history.push(`${location.pathname}?${queryString.stringify(nextParams)}`);
    },
  }));

  return (
    <>
      <Card className="tw-mb-4 tw-border-none">
        <div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
          <div style={{ flex: 1 }}>
            <Tab
              tabs={tabs}
            />
          </div>
        </div>
        <FilterDate
          dataChannelStores={dataChannelStores}
          currentDateRangeTime={currentDateRangeTime}
          setCurrentDateRangeTime={setCurrentDateRangeTime}
        />
        <FilterInput />
        <TagsFilterAdvanced />
      </Card>

      <Card className="tw-border-none" style={{ position: 'sticky', top: 60, zIndex: 1 }}>
        <div className={`tw-flex tw-items-center ${!params?.is_old_order ? 'tw-justify-between' : 'tw-justify-end'}`}>
          {!params?.is_old_order && <div className='tw-flex tw-items-center'>
            <Button
              onClick={() => coReloadOrder(ids.map(_ord => _ord?.id))}
              disabled={ids?.length == 0}
              variant="secondary"
              className="tw-mr-3 tw-px-8"
            >
              {formatMessage({ defaultMessage: 'Tải lại' })}
            </Button>
            <div className="tw-mr-4" style={{ fontSize: 14 }}>{formatMessage({ defaultMessage: 'Đã chọn:' })} {ids?.length} {formatMessage({ defaultMessage: 'đơn hàng' })}</div>
          </div>}
          <ExportOrders
            params={params}
            refetch={refetch}
            showExportDialog={showExportDialog}
            setshowExportDialog={setshowExportDialog}
            whereCondition={whereCondition}
            ids={ids}
          />
        </div>
        <TabLink
          setIds={setIds}
          whereCondition={whereCondition}
        />
      </Card>
    </>
  );
}
);

export default OrderRefundFilter;