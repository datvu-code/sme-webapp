import React, { memo, useMemo, useState } from "react";
import _ from "lodash";
// import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
// import "react-loading-skeleton/dist/skeleton.css";
import FilterDate from './components/FilterDate'
import FilterInput from "./components/FilterInput";
import ExportOrders from "./components/ExportOrders";
import TagsFilterAdvanced from "../OrderReturnTable/components/TagsFilterAdvanced";
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import { useIntl } from "react-intl";
import { useQuery } from "@apollo/client";
import { RETURN_STATUS } from "../order/order-returned-helper";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { Button, DropdownWrapper, Tab } from "@/ui/common";
import Card from "@/ui/common/Card";
import query_scCountReturnOrder from "../../../../../graphql/query_scCountReturnOrder";
import TabLinkSourceManual from "../OrderReturnTableSourceManual/components/TabLinkSourceManual";

const OrderReturnFilterManual = memo(({
  currentDateRangeTime,
  dataChannelStores,
  ids,
  setIds,
  onApprove,
  onCancel,
  onConfirm,
  refetch,
  setCurrentDateRangeTime,
  whereCondition
}) => {
  const { formatMessage } = useIntl();
  const location = useLocation();
  const history = useHistory();
  const params = queryString.parse(location.search.slice(1, 100000));
  const [showExportDialog, setshowExportDialog] = useState(false);

  const { data: orderAggregate, refetch: refetchOrderAggregate } = useQuery(
    query_scCountReturnOrder,
    {
      variables: {
        search: _.omit(whereCondition, ['status', 'has_logistic_provider_error']),
      },
      fetchPolicy: "network-only",
    }
  );

  const renderAction = useMemo(() => {
    const showActionConfirm = params?.status == RETURN_STATUS.REQUESTED;
    const showActionApprove = params?.status == RETURN_STATUS.JUDGING;
    const showActionCancel = params?.status == RETURN_STATUS.REQUESTED || params?.status == RETURN_STATUS.JUDGING || params?.status == RETURN_STATUS.ACCEPTED;
    if (!showActionConfirm && !showActionApprove && !showActionCancel) {
      return null;
    }
    return (
      <DropdownWrapper
        variant="secondary"
        toggle={formatMessage({ defaultMessage: 'Thao tác hàng loạt' })}
        toggleProps={{ disabled: !ids?.length }}
        options={[
          {
            authKeys: ['order_return_confirm'],
            condition: showActionConfirm,
            label: formatMessage({ defaultMessage: 'Xác nhận đơn' }),
            onClick: () => onConfirm(ids?.map(_ => _?.id)),
          },
          {
            authKeys: ['order_return_approve'],
            condition: showActionApprove,
            label: formatMessage({ defaultMessage: 'Duyệt' }),
            onClick: () => onApprove(ids?.map(_ => _?.id)),
          },
          {
            authKeys: ['order_return_cancel'],
            condition: showActionCancel,
            label: formatMessage({ defaultMessage: 'Huỷ đơn hoàn' }),
            onClick: () => onCancel(ids?.map(_ => _?.id)),
          },
        ]}
      />
    );
  }, [params?.status, ids, formatMessage, onConfirm, onApprove, onCancel]);

  const TABS = [
    { key: 1, value: 1, label: formatMessage({ defaultMessage: 'Trong vòng 90 ngày' }) },
    { key: 2, value: 2, label: formatMessage({ defaultMessage: 'Lịch sử' }) },
  ]

  const tabs = TABS?.map((tab) => ({
    ...tab,
    isActive: () => (tab?.key == 1 && !params?.is_old_order) || (tab?.key == 2 && !!params?.is_old_order),
    onClick: () => {
      const baseParams = { ...params, page: 1 };
      const nextParams = tab?.key == 2
        ? { ...baseParams, is_old_order: 1 }
        : _.omit(baseParams, ['is_old_order']);
      history.push(`${location.pathname}?${queryString.stringify(nextParams)}`);
    },
  }));

  return (<>
    <Card className="tw-border-none tw-mb-4">
      <div className="tw-flex tw-w-full">
        <div className="tw-flex-1">
          <Tab tabs={tabs} />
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
          <div className="tw-flex tw-items-center tw-gap-4">
            {renderAction}
            <span>
              {formatMessage({ defaultMessage: 'Đã chọn:' })}
              <span className={ids?.length >= 1 ? 'tw-text-primary' : ''}> {ids?.length}{' '}{formatMessage({ defaultMessage: 'đơn hàng' })}</span>
            </span>
          </div>
        </div>}
        <div className="tw-flex tw-items-center tw-gap-2">
          <ExportOrders
            params={params}
            refetch={refetch}
            showExportDialog={showExportDialog}
            setshowExportDialog={setshowExportDialog}
            whereCondition={whereCondition}
            ids={ids}
          />
          <AuthorizationWrapper keys={['order_return_create']}>
            <Button variant="primary" onClick={() => {
              history.push(`/orders/create-return-order`)
            }}>
              {formatMessage({ defaultMessage: 'Tạo đơn hoàn' })}
            </Button>
          </AuthorizationWrapper>
        </div>
      </div>
      <TabLinkSourceManual
        setIds={setIds}
        aggregate={orderAggregate?.scCountReturnOrder}
        refetchOrderAggregate={refetchOrderAggregate}
      />
    </Card>
  </>
  );
});

export default OrderReturnFilterManual;