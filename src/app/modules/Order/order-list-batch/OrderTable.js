import React, { memo, useState, useEffect, useMemo, useCallback } from "react";
import { useLocation } from "react-router-dom";
import queryString from "querystring";
import {
  OrderCardFooter,
  OrderCardHeader,
  OrderHandleCell,
  OrderProductCell,
  OrderShippingCell,
  OrderWarehouseCell
} from "./OrderRow";
import { useIntl } from 'react-intl'
import AddSmeNoteOrderDialog from "../order-list/AddSmeNoteOrderDialog";
import { useQuery } from "@apollo/client";
import query_scGetWarehousesListBatch from "../../../../graphql/query_scGetWarehousesListBatch";
import TableCard from "../../../../ui/common/TableCard";

const OrderTable = memo(({
  page, refetch, getOrderLoading, error, stores,
  limit, dataPackages, setIds, ids, setTotal,
  dataSmeWarehouse, loadingSmeVariant, smeVariants,
  dataChannel
}) => {
  const { formatMessage } = useIntl()
  const params = queryString.parse(useLocation().search.slice(1, 100000));
  const [dataSmeNote, setDataSmeNote] = useState(null);
  const { data: dataScWareHouse } = useQuery(query_scGetWarehousesListBatch, {
    fetchPolicy: 'cache-and-network'
  });
  useEffect(() => {
    setTotal(dataPackages?.scPackageAggregate?.count || 0);
  }, [dataPackages, setTotal]);

  let totalRecord = dataPackages?.scPackageAggregate?.count || 0;
  let totalPage = Math.ceil(totalRecord / limit);

  const data = dataPackages?.scGetPackages || [];

  const selectedRowKeys = useMemo(() => ids.map(item => item.id), [ids]);

  const columns = useMemo(() => [
    {
      title: formatMessage({ defaultMessage: 'Thông tin sản phẩm' }),
      dataIndex: 'orderItems',
      key: 'product',
      render: (_, record) => (
        <OrderProductCell
          orderPack={record}
          smeVariants={smeVariants}
          loadingSmeVariant={loadingSmeVariant}
        />
      ),
    },
    {
      title: formatMessage({ defaultMessage: 'Kho xử lý' }),
      key: 'warehouse',
      width: 140,
      render: (_, record) => (
        <OrderWarehouseCell
          orderPack={record}
          stores={stores}
          dataScWareHouse={dataScWareHouse}
          dataSmeWarehouse={dataSmeWarehouse}
        />
      ),
    },
    {
      title: formatMessage({ defaultMessage: 'Xử lý' }),
      key: 'handle',
      width: 160,
      render: (_, record) => <OrderHandleCell orderPack={record} />,
    },
    {
      title: formatMessage({ defaultMessage: 'Vận chuyển' }),
      key: 'shipping',
      width: 170,
      render: (_, record) => <OrderShippingCell orderPack={record} />,
    },
  ], [formatMessage, smeVariants, loadingSmeVariant, stores, dataScWareHouse, dataSmeWarehouse]);

  const renderCardTitle = useCallback((record) => (
    <OrderCardHeader
      orderPack={record}
      params={params}
      channels={dataChannel || []}
      stores={stores}
      onSetSmeNote={(edit = false, isView = false) => setDataSmeNote({
        id: record?.order?.id,
        smeNote: record?.order?.sme_note,
        edit,
        isView
      })}
    />
  ), [params, dataChannel, stores]);

  const renderCardFooter = useCallback((record) => (
    <OrderCardFooter orderPack={record} params={params} />
  ), [params]);

  const rowSelection = useMemo(() => ({
    selectedRowKeys,
    onChange: (keys) => {
      if (!setIds) return;
      setIds(data.filter(item => keys.includes(item.id)));
    },
    getCheckboxProps: () => ({
      disabled: getOrderLoading,
    }),
  }), [selectedRowKeys, setIds, data, getOrderLoading]);

  return (
    <div style={{ minHeight: 300 }}>
      <TableCard
        columns={columns}
        data={data}
        rowKey="id"
        tableLayout="fixed"
        cardTitle={renderCardTitle}
        stickyHeaderTop={222}
        cardFooter={renderCardFooter}
        rowSelection={rowSelection}
        loading={getOrderLoading}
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
          loading: getOrderLoading,
          limit,
          totalRecord,
          count: data?.length,
          basePath: "/orders/list-batch",
        }}
      />

      {!!dataSmeNote && <AddSmeNoteOrderDialog dataSmeNote={dataSmeNote} onHide={() => setDataSmeNote()} />}

      {/* {openModal == 'ModalPackPreparingGoods' && <ModalPackPreparingGoods
        dataOrder={dataOrder}
        openModal={openModal}
        onHide={() => {
          setDataOrder(null);
          setOpenModal(null);
        }}
      />} */}

      {/* {openModal == 'ModalReadyToDeliver' && <ModalReadyToDeliver
        dataOrder={dataOrder}
        openModal={openModal}
        onHide={() => {
          setDataOrder(null);
          setOpenModal(null);
        }}
        from_url={`/orders/list-batch?${JSON.stringify({ ...params, _t: 2 })}`}
      />} */}
    </div>
  );
}
);

export default OrderTable;
