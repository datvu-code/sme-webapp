import React, { memo, useEffect, useState, useMemo, useCallback } from 'react';
import InformationLine from './components/InformationLine';
import queryString from 'querystring';
import { useIntl } from "react-intl";
import { useLocation } from "react-router-dom";
import { get_sme_and_sc_variant_by_ids_2 } from '../../return-order/order/order-returned-init';
import { getScVariantAsset } from '../../order-v2/helpers';
import { SOURCE } from '../../source';
import TableCard from '../../../../../ui/common/TableCard';
import {
  RefundOrderProductCell,
  RefundOrderTotalCell,
  RefundOrderPlatformStatusCell,
  RefundOrderDisputeCell,
  RefundOrderTimeCell,
  RefundOrderOrderInfoCell,
  RefundOrderActionsCell,
} from './components/RowTableCells';

const OrderReturnTable = memo(({
  data,
  loading,
  error,
  refetch,
  setOpenModal,
  openModal,
  page,
  dataStore,
  limit,
  totalPage,
  totalRecord,
  ids,
  setIds,
  setIdOrder,
}) => {
  //! check switch tab
  const location = useLocation();
  const params = queryString.parse(location.search.slice(1, 100000));
  const { formatMessage } = useIntl()
  const [returnOrders, setReturnOrders] = useState([]);
  useEffect(() => {
    (async () => {
      const _returnOrders = data || [];
      const list_ids = _returnOrders?.map(order => order?.id);
      const manualOrders = _returnOrders?.filter(order => order?.source == SOURCE.MANUAL);
      const otherOrders = _returnOrders?.filter(order => order?.source != SOURCE.MANUAL);
      const orders = JSON.parse(JSON.stringify(manualOrders));
      const sc_variant_ids = [];
      const sme_variant_ids = [];

      for (let order of orders) {
        // eslint-disable-next-line
        // eslint-disable-next-line
        (order?.returnOrderItems || [])?.forEach(item => {
          const orderItem = item?.orderItem;
          if (!!orderItem?.sc_variant_id) {
            sc_variant_ids.push(orderItem?.sc_variant_id);
          }
          else if (!!orderItem?.sme_variant_id) {
            sme_variant_ids.push(orderItem?.sme_variant_id);
          }
        });
      }

      const { _scVariant, _smeVariants } = await get_sme_and_sc_variant_by_ids_2(sc_variant_ids, sme_variant_ids)

      for (let order of orders) {
        // eslint-disable-next-line
        // eslint-disable-next-line
        (order?.returnOrderItems || [])?.forEach(item => {
          const orderItem = item?.orderItem;
          if (!!orderItem?.sc_variant_id) {
            const scVariant = _scVariant?.find(variant => variant?.id == orderItem?.sc_variant_id);
            const __assets = getScVariantAsset(scVariant)?.sme_url
            orderItem.variant_image_handled = __assets
          }
          else if (!!orderItem?.sme_variant_id) {
            const smeVariant = _smeVariants?.find(variant => variant?.id == orderItem?.sme_variant_id);
            let imgAssets = null;
            if (smeVariant?.sme_catalog_product_variant_assets?.[0]?.asset_url) {
              imgAssets = smeVariant?.sme_catalog_product_variant_assets[0]
            }
            orderItem.variant_image_handled = imgAssets?.asset_url
          }
        });
      }
      const __ = [];
      const _orders = [...orders, ...otherOrders]
      for (let id of list_ids) {
        const _order = _orders?.find(order => order?.id == id);
        // eslint-disable-next-line
        // eslint-disable-next-line
        __?.push(_order);
      }
      setReturnOrders(__);
    })()
  }, [data]);

  const selectedRowKeys = useMemo(() => ids.map((x) => x.id), [ids]);

  /** State theo từng đơn cho Product (showOrHide), Dispute (date picker, modal), Actions (trigger modal). */
  const [recordRowState, setRecordRowState] = useState({});
  const setRowStateForRecord = useCallback((recordId, patch) => {
    setRecordRowState((prev) => ({
      ...prev,
      [recordId]: { ...(prev[recordId] || {}), ...patch },
    }));
  }, []);

  const rowSelection = useMemo(
    () => ({
      selectedRowKeys,
      onChange: (keys) => {
        setIds(returnOrders.filter((r) => keys.includes(r.id)));
      },
      getCheckboxProps: () => ({ disabled: loading }),
    }),
    [selectedRowKeys, returnOrders, setIds, loading]
  );

  const renderCardTitle = useCallback(
    (record) => (
      <InformationLine
        params={params}
        openModal={openModal}
        setOpenModal={setOpenModal}
        returnOrder={record}
        dataStore={dataStore}
        setIds={setIds}
        isSelected={ids.some((_id) => _id.id === record.id)}
        setIdOrder={setIdOrder}
        asCardTitle
      />
    ),
    [params, openModal, setOpenModal, dataStore, setIds, ids, setIdOrder]
  );

  const columns = useMemo(
    () => [
      {
        key: 'product',
        title: formatMessage({ defaultMessage: 'Thông tin sản phẩm' }),
        width: '23%',
        render: (_, record) => (
          <RefundOrderProductCell
            returnOrder={record}
            rowState={recordRowState[record.id]}
            setRowState={(patch) => setRowStateForRecord(record.id, patch)}
            formatMessage={formatMessage}
          />
        ),
      },
      {
        key: 'total_refund',
        title: formatMessage({ defaultMessage: 'Tổng tiền hoàn' }),
        width: '12%',
        render: (_, record) => <RefundOrderTotalCell returnOrder={record} />,
      },
      {
        key: 'platform_status',
        title: formatMessage({ defaultMessage: 'Trạng thái sàn TMĐT' }),
        width: '10%',
        render: (_, record) => <RefundOrderPlatformStatusCell returnOrder={record} />,
      },
      {
        key: 'dispute_status',
        title: formatMessage({ defaultMessage: 'Trạng thái khiếu nại' }),
        width: '15%',
        render: (_, record) => (
          <RefundOrderDisputeCell
            returnOrder={record}
            params={params}
            loading={loading}
            rowState={recordRowState[record.id]}
            setRowState={(patch) => setRowStateForRecord(record.id, patch)}
            refetch={refetch}
          />
        ),
      },
      {
        key: 'time',
        title: formatMessage({ defaultMessage: 'Thời gian' }),
        width: '15%',
        render: (_, record) => (
          <RefundOrderTimeCell returnOrder={record} formatMessage={formatMessage} />
        ),
      },
      {
        key: 'order_info',
        title: formatMessage({ defaultMessage: 'Thông tin đơn' }),
        width: '15%',
        render: (_, record) => (
          <RefundOrderOrderInfoCell
            returnOrder={record}
            params={params}
            formatMessage={formatMessage}
          />
        ),
      },
      {
        key: 'actions',
        title: formatMessage({ defaultMessage: 'Thao tác' }),
        width: '10%',
        overflowVisible: true,
        render: (_, record) => (
          <RefundOrderActionsCell
            returnOrder={record}
            params={params}
            openModal={openModal}
            setOpenModal={setOpenModal}
            setIdOrder={setIdOrder}
            rowState={recordRowState[record.id]}
            setRowState={(patch) => setRowStateForRecord(record.id, patch)}
            refetch={refetch}
          />
        ),
      },
    ],
    [
      formatMessage,
      params,
      loading,
      refetch,
      openModal,
      setOpenModal,
      setIdOrder,
      recordRowState,
      setRowStateForRecord,
    ]
  );

  const emptyText = useMemo(
    () => (
      <div className="tw-flex tw-flex-col tw-items-center tw-justify-center tw-py-10">
        <span className="tw-text-gray-400">{formatMessage({ defaultMessage: 'Chưa có đơn hoàn' })}</span>
      </div>
    ),
    [formatMessage]
  );

  const errorContent = (
    <div className="w-100 text-center mt-8" style={{ position: 'relative' }}>
      <div className="d-flex flex-column justify-content-center align-items-center">
        <i className="far fa-times-circle text-danger" style={{ fontSize: 48, marginBottom: 8 }} />
        <p className="mb-6">{formatMessage({ defaultMessage: 'Xảy ra lỗi trong quá trình tải dữ liệu' })}</p>
        <button
          className="btn btn-primary btn-elevate"
          style={{ width: 100 }}
          onClick={(e) => {
            e.preventDefault();
            refetch();
          }}
        >
          {formatMessage({ defaultMessage: 'Tải lại' })}
        </button>
      </div>
    </div>
  );

  return (
    <TableCard
      columns={columns}
      data={returnOrders}
      rowKey="id"
      tableLayout="fixed"
      showHeader={true}
      cardTitle={renderCardTitle}
      rowSelection={rowSelection}
      loading={loading}
      error={error}
      errorContent={errorContent}
      emptyText={emptyText}
      style={{ minHeight: 300 }}
      stickyHeaderTop={126}
      pagination={{
        page,
        totalPage,
        loading,
        limit,
        totalRecord,
        count: returnOrders?.length,
        basePath: '/orders/refund-order',
        emptyTitle: 'Chưa có đơn hoàn',
      }}
    />
  );
})

export default OrderReturnTable