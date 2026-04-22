import React, { memo, useEffect, useMemo, useState, useCallback } from 'react'
import InformationLine from './components/InformationLine';
import { ManualReturnOrderActionCell, ManualReturnOrderProductCell, ManualReturnOrderCardFooter } from './components/RowTable';
import { useIntl } from "react-intl";
import queryString from 'querystring';
import { useLocation } from "react-router-dom";
import _ from 'lodash';
import mutate_coRefundReturnOrder from '../../../../../graphql/mutate_coRefundReturnOrder';
import mutate_coCreateLogistic from '../../../../../graphql/mutate_coCreateLogistic';
import { useMutation, useQuery } from '@apollo/client';
import ModalRefundOrder from '../components/ModalRefundOrder';
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog';
import { useToasts } from 'react-toast-notifications';
import { get_sme_and_sc_variant_by_ids_2 } from '../order/order-returned-init';
import { getScVariantAsset } from '../../order-v2/helpers';
import query_scCountReturnOrder from '../../../../../graphql/query_scCountReturnOrder';
import TableCard from "../../../../../ui/common/TableCard";
import dayjs from "dayjs";
import { formatNumberToCurrency } from "../../../../../utils";

const OrderReturnTableManual = memo(({
  data,
  dataStore,
  error,
  ids,
  limit,
  loading,
  openModal,
  page,
  refetch,
  setIdOrder,
  setIds,
  setOpenModal,
  whereCondition,
  onConfirm,
  onApprove,
  onCancel,
}) => {
  //! check switch tab
  const location = useLocation();
  const params = queryString.parse(location.search.slice(1, 100000));
  const { addToast } = useToasts()
  const [returnOrders, setReturnOrders] = useState([]);
  const { formatMessage } = useIntl()
  useEffect(() => {
    (async () => {
      const _returnOrders = data || [];
      const orders = JSON.parse(JSON.stringify(_returnOrders));
      const sc_variant_ids = [];
      const sme_variant_ids = [];

      for (let order of orders) {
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
            orderItem.combo_items = smeVariant?.combo_items
          }
        });
      }
      setReturnOrders(orders);
    })()
  }, [data])

  const { data: orderAggregate } = useQuery(query_scCountReturnOrder, {
    variables: {
      search: _.omit(whereCondition, ['status', 'has_logistic_provider_error']),
    },
    fetchPolicy: "network-only",
  });

  const totalRecord = orderAggregate?.scCountReturnOrder?.[`total${!!params?.status ? `_${params?.status?.toLowerCase()}` : ""}`] || 0;
  const totalPage = Math.ceil(totalRecord / limit);

  const [refund, { loading: loadingRefund }] = useMutation(mutate_coRefundReturnOrder, { awaitRefetchQueries: true, refetchQueries: ['scGetReturnOrders', 'scCountReturnOrder'] })
  const [createLogistic, { loading: loadingCreateLogistic }] = useMutation(mutate_coCreateLogistic, { awaitRefetchQueries: true, refetchQueries: ['scGetReturnOrders', 'scCountReturnOrder'] })
  const [openRefundModal, setOpenRefundModal] = useState(null)
  const onRefund = (return_order_id, reverse_request_time) => {
    setOpenRefundModal({ return_order_id, reverse_request_time })
  }

  const onHandleRefund = (payload) => {
    refund({ variables: payload }).then(({ data }) => {
      if (data?.coRefundReturnOrder?.success) {
        addToast(formatMessage({ defaultMessage: 'Xác nhận hoàn tiền thành công' }), { appearance: "success" })
      } else {
        addToast(data?.coRefundReturnOrder?.message || formatMessage({ defaultMessage: 'Xác nhận hoàn tiền thất bại' }), { appearance: "error" })
      }
    })
  }

  const onPushLogistic = useCallback((returnOrderData, isSingle) => {
    const { source_id, source_type } = returnOrderData
    createLogistic({ variables: { source_id, source_type } }).then(({ data }) => {
      if (data?.coCreateLogistic?.success) {
        addToast(data?.coCreateLogistic?.message || formatMessage({ defaultMessage: 'Đẩy đơn qua ĐVVC thành công' }), { appearance: "success" })
      } else {
        addToast(data?.coCreateLogistic?.message || formatMessage({ defaultMessage: 'Đẩy đơn qua ĐVVC thất bại' }), { appearance: "error" })
      }
    }).catch(() => {
      addToast(formatMessage({ defaultMessage: 'Đẩy đơn qua ĐVVC thất bại' }), { appearance: "error" })
    })
  }, [createLogistic, addToast, formatMessage])

  const columns = useMemo(() => [
    {
      title: formatMessage({ defaultMessage: 'Thông tin sản phẩm' }),
      key: 'product',
      render: (_, record) => (
        <ManualReturnOrderProductCell returnOrder={record} />
      ),
    },
    {
      title: formatMessage({ defaultMessage: 'Tổng tiền hoàn trả khách' }),
      key: 'customer_refund_total',
      width: '14%',
      render: (_, record) => (
        <div className="d-flex flex-column">
          <div className="pb-2">
            {formatNumberToCurrency(record?.customer_refund_total || 0)}đ
          </div>
        </div>
      ),
    },
    {
      title: formatMessage({ defaultMessage: 'Thời gian' }),
      key: 'time',
      width: '13%',
      render: (_, record) => (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span className="mb-2">
            {formatMessage({ defaultMessage: 'Thời gian tạo đơn' })}:{" "}
            {record?.order?.order_at
              ? dayjs(record?.order?.order_at * 1000).format("DD/MM/YYYY HH:mm")
              : "--"}
          </span>
          <span className="mb-2">
            {formatMessage({ defaultMessage: 'Thời gian tạo hoàn' })}:{" "}
            {record?.reverse_request_time
              ? dayjs(record?.reverse_request_time * 1000).format("DD/MM/YYYY HH:mm")
              : "--"}
          </span>
          {record?.returnWarehouseImport && (
            <span>
              {formatMessage({ defaultMessage: 'Thời gian xử lý trả hàng' })}:{" "}
              <br />
              {record?.returnWarehouseImport
                ? dayjs(record?.returnWarehouseImport?.created_at).format("DD/MM/YYYY HH:mm")
                : "--"}
            </span>
          )}
        </div>
      ),
    },
    {
      title: formatMessage({ defaultMessage: 'Thông tin đơn' }),
      key: 'order_info',
      width: '16%',
      render: (_, record) => (
        <div className="d-flex flex-column">
          <div className="d-flex flex-column mb-2">
            <p className="text-secondary-custom my-0">{formatMessage({ defaultMessage: 'Mã đơn hàng' })}:</p>
            <p className="my-0">{record?.order?.ref_id}</p>
            <p className="text-secondary-custom my-0">{formatMessage({ defaultMessage: 'Mã vận đơn trả hàng' })}:</p>
            <p className="my-0">{record?.tracking_number ? record?.tracking_number : "--"}</p>
            <p className="text-secondary-custom my-0">{formatMessage({ defaultMessage: 'Mã vận đơn - ĐVVC' })}:</p>
            <p className="my-0 d-flex">{record?.shipping_tracking_number || "--"}</p>
          </div>
        </div>
      ),
    },
    {
      title: formatMessage({ defaultMessage: 'Người mua' }),
      key: 'buyer',
      width: '10%',
      render: (_, record) => (
        <div className="d-flex flex-column">
          <p>{record?.order?.customer?.full_name || "--"}</p>
        </div>
      ),
    },
    {
      title: formatMessage({ defaultMessage: 'Thao tác' }),
      key: 'actions',
      width: '10%',
      align: 'center',
      render: (_, record) => (
        <div className="text-center">
          <ManualReturnOrderActionCell
            returnOrder={record}
            onConfirm={onConfirm}
            onApprove={onApprove}
            onCancel={onCancel}
            onRefund={onRefund}
            onPushLogistic={onPushLogistic}
          />
        </div>
      ),
    },
  ], [formatMessage, onConfirm, onApprove, onCancel, onPushLogistic])

  const renderCardTitle = useCallback((record) => (
    <InformationLine
      openModal={openModal}
      setOpenModal={setOpenModal}
      returnOrder={record}
      dataStore={dataStore}
      setIdOrder={setIdOrder}
    />
  ), [openModal, setOpenModal, dataStore, setIdOrder]);

  const renderCardFooter = useCallback((record) => (
    <ManualReturnOrderCardFooter returnOrder={record} params={params} />
  ), [params]);

  const selectedRowKeys = useMemo(() => ids.map(item => item.id), [ids]);

  const rowSelection = useMemo(() => ({
    selectedRowKeys,
    onChange: (keys) => {
      if (!setIds) return;
      setIds(returnOrders.filter(item => keys.includes(item.id)));
    },
  }), [selectedRowKeys, setIds, returnOrders]);

  return (
    <div style={{ minHeight: 300 }}>
      <LoadingDialog loading={loadingRefund || loadingCreateLogistic} />
      <TableCard
        columns={columns}
        data={returnOrders}
        rowKey="id"
        tableLayout="fixed"
        cardTitle={renderCardTitle}
        cardFooter={renderCardFooter}
        showHeader={true}
        stickyHeaderTop={179}
        rowSelection={rowSelection}
        loading={loading}
        error={error}
        style={{ minHeight: 300 }}
        errorContent={
          <div className="w-100 text-center mt-8" style={{ position: "absolute" }}>
            <div className="d-flex flex-column justify-content-center align-items-center">
              <i className="far fa-times-circle text-danger" style={{ fontSize: 48, marginBottom: 8 }}></i>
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
        }
        emptyText={
          <div className="tw-flex tw-flex-col tw-items-center tw-justify-center tw-py-10">
            <span className="tw-text-gray-400">
              {formatMessage({ defaultMessage: "Không tìm thấy đơn hàng phù hợp" })}
            </span>
          </div>
        }
        pagination={{
          page,
          totalPage,
          loading,
          limit,
          totalRecord,
          count: returnOrders?.length,
          basePath: "/orders/return-order",
        }}
      />
      {!!openRefundModal && <ModalRefundOrder
        show={openRefundModal}
        onHide={(payload) => {
          if (!!payload) {
            onHandleRefund(payload)
          }
          setOpenRefundModal(null)
        }}
      />}
    </div>
  )
})

export default OrderReturnTableManual