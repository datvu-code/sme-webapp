import React, { memo, useMemo, useCallback } from 'react'
import InformationLine from './components/InformationLine';
import { ReturnOrderProductCell, ReturnOrderActionCell, ReturnOrderCardFooter } from './components/RowTable';
import { useIntl } from "react-intl";
import queryString from 'querystring';
import { useLocation } from "react-router-dom";
import query_scReturnOrderAggregate from '../../../../../graphql/query_scReturnOrderAggregate';
import { useQuery } from '@apollo/client';
import TableCard from "../../../../../ui/common/TableCard";
import dayjs from "dayjs";
import EditVertical from "../EditVertical";
import { formatNumberToCurrency } from '@/utils';

const OrderReturnTable = memo(({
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
  whereCondition
}) => {
  const location = useLocation();

  const checkSearchTypeEmpty = Object.entries(whereCondition)
    .map((elm) => {
      if (Array.isArray(elm.at(1))) {
        return elm.at(1)?.length > 0 ? elm : undefined;
      }
      return elm;
    })
    .filter((ob) => Array.isArray(ob));
  const convert = Object.fromEntries(checkSearchTypeEmpty);

  //! Query lấy số lượng của các lần search
  const { data: orderAggregate } = useQuery(query_scReturnOrderAggregate, {
    variables: {
      search: convert,
    },
    fetchPolicy: "cache-and-network",
  });

  const totalRecord = orderAggregate?.scReturnOrderAggregate?.count || 0;
  const totalPage = Math.ceil(totalRecord / limit);

  const { formatMessage } = useIntl()

  const dataSource = data || [];

  const columns = useMemo(() => [
    {
      title: formatMessage({ defaultMessage: 'Thông tin sản phẩm' }),
      key: 'product',
      render: (_, record) => (
        <ReturnOrderProductCell returnOrder={record} />
      ),
    },
    {
      title: formatMessage({ defaultMessage: 'Tổng tiền hoàn' }),
      key: 'refund_total',
      width: '11%',
      render: (_, record) => {
        const totalPriceOrder = record?.returnOrderItems
          ?.map((orIt) => orIt?.return_quantity)
          ?.reduce((accumulator, currentValue) => accumulator + currentValue, 0);

        if (!totalPriceOrder || totalPriceOrder <= 0) return null;

        return (
          <div className="d-flex flex-column">
            <div className="pb-2">
              {formatNumberToCurrency(record?.customer_refund_total || 0)}đ
            </div>
          </div>
        );
      },
    },
    {
      title: formatMessage({ defaultMessage: 'Trạng thái sàn TMĐT' }),
      key: 'platform_status',
      width: '10%',
      render: (_, record) => (
        <div className="">
          {record?.platform_status_text}
        </div>
      ),
    },
    {
      title: formatMessage({ defaultMessage: 'Thời gian' }),
      key: 'time',
      width: '12%',
      render: (_, record) => (
        <div className="" style={{ display: "flex", flexDirection: "column" }}>
          <span className="mb-2">
            {formatMessage({ defaultMessage: 'Thời gian tạo đơn' })}:{" "}
            {record?.order.order_at
              ? dayjs(record?.order.order_at * 1000).format("DD/MM/YYYY HH:mm")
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
                ? dayjs(record?.returnWarehouseImport.created_at).format(
                  "DD/MM/YYYY HH:mm"
                )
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
      render: (_, record) => {
        const params = queryString.parse(location.search.slice(1, 100000));

        return (
          <div className="d-flex flex-column">
            <div className="d-flex flex-column mb-2">
              <p className="text-secondary-custom my-0">
                {formatMessage({ defaultMessage: 'Mã đơn hàng' })}:
              </p>
              <p className="my-0">{record?.order.ref_id}</p>
              <p className="text-secondary-custom my-0">
                {formatMessage({ defaultMessage: 'Mã vận đơn trả hàng' })}:
              </p>
              <p className="my-0">
                {record?.tracking_number ? record?.tracking_number : "--"}
              </p>
              <p className="text-secondary-custom my-0">
                {formatMessage({ defaultMessage: 'Mã vận đơn - ĐVVC' })}:
              </p>
              <p className="my-0 d-flex">
                {record?.shipping_tracking_number || "--"}
                {!params?.is_old_order && (
                  <EditVertical
                    varibles={{
                      id: record?.id,
                      shipping_tracking_number:
                        record?.shipping_tracking_number || "",
                    }}
                    title={formatMessage({ defaultMessage: 'Mã vận đơn - ĐVVC' })}
                  />
                )}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      title: formatMessage({ defaultMessage: 'Người mua' }),
      key: 'buyer',
      width: '10%',
      render: (_, record) => (
        <div className="d-flex flex-column">
          <p>{record?.order.customer.user_name || "X"}</p>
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
          <ReturnOrderActionCell
            returnOrder={record}
            openModal={openModal}
            setOpenModal={setOpenModal}
            setIdOrder={setIdOrder}
          />
        </div>
      ),
    },
  ], [formatMessage, location.search, openModal, setOpenModal, setIdOrder]);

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
    <ReturnOrderCardFooter returnOrder={record} />
  ), []);

  const selectedRowKeys = useMemo(() => ids.map(item => item.id), [ids]);

  const rowSelection = useMemo(() => ({
    selectedRowKeys,
    onChange: (keys) => {
      if (!setIds) return;
      setIds(dataSource.filter(item => keys.includes(item.id)));
    },
  }), [selectedRowKeys, setIds, dataSource]);

  return (
    <div style={{ minHeight: 300 }}>
      <TableCard
        columns={columns}
        data={dataSource}
        rowKey="id"
        tableLayout="fixed"
        cardTitle={renderCardTitle}
        cardFooter={renderCardFooter}
        rowSelection={rowSelection}
        showHeader={true}
        stickyHeaderTop={176}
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
          count: dataSource?.length,
          basePath: "/orders/return-order",
        }}
      />
    </div>
  )
})

export default OrderReturnTable