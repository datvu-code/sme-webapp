import React, { memo, useMemo, useState, useCallback } from "react";
import { useQuery, useMutation } from "@apollo/client";
import queryString from "querystring";
import { useLocation } from "react-router-dom";
import { useIntl } from "react-intl";
import query_scGetFailDeliveryOrders from "../../../../../graphql/query_scGetFailDeliveryOrders";
import mutate_coUpdateInfoDisputeOrder from "../../../../../graphql/mutate_coUpdateInfoDisputeOrder";
import { useToasts } from "react-toast-notifications";
import TableCard from "../../../../../ui/common/TableCard";
import WarehouseModal from "../WarehouseModal";
import ModalCancellationReason from "../Dialog/ModalCancellationReason";
import ModalRepositoryNote from "../Dialog/ModalRepositoryNote";
import WarehouseModalDetail from "../WarehouseModalDetail";
import ModalUpsertReason from "../Dialog/UpsertReason.js/ModalUpsertReason";
import { queryGetSmeProductVariants } from "../../OrderUIHelpers";
import InformationLine from "./components/InformationLine";
import {
  FailDeliveryProductCell,
  FailDeliveryTotalCell,
  FailDeliveryPlatformStatusCell,
  FailDeliveryDisputeCell,
  FailDeliveryTimeCell,
  FailDeliveryShippingCell,
  FailDeliveryActionsCell,
} from "./components/RowTableCells";

const OrderTable = memo(
  ({ whereCondition, setIds, ids, coReloadOrder, dataStore, loadingStore }) => {
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();

    const [dataOrder, setDataOrder] = useState(null);
    const [dataOrderDetail, setDataOrderDetail] = useState(null);
    const [dataCancellationReason, setDataCancellationReason] = useState(null);
    const [dataRepositoryNote, setDataRepositoryNote] = useState(null);
    const [stateUpsertReason, setStateUpsertReason] = useState({ type: "", data: null });
    const [loadingSmeVariant, setLoadingSmeVariant] = useState(false);
    const [smeVariants, setSmeVariants] = useState([]);
    const [recordRowState, setRecordRowState] = useState({});

    const setRowStateForRecord = useCallback((recordId, patch) => {
      setRecordRowState((prev) => ({
        ...prev,
        [recordId]: { ...(prev[recordId] || {}), ...patch },
      }));
    }, []);

    const page = useMemo(() => {
      try {
        const _page = Number(params.page);
        return !Number.isNaN(_page) ? Math.max(1, _page) : 1;
      } catch {
        return 1;
      }
    }, [params.page]);

    const limit = useMemo(() => {
      try {
        const _value = Number(params.limit);
        return !Number.isNaN(_value) ? Math.max(25, _value) : 25;
      } catch {
        return 25;
      }
    }, [params.limit]);

    const { data, loading, error, refetch } = useQuery(query_scGetFailDeliveryOrders, {
      variables: {
        per_page: limit,
        page,
        search: whereCondition,
        context: "order",
      },
      fetchPolicy: "cache-and-network",
      onCompleted: async (res) => {
        setLoadingSmeVariant(true);
        const variants = await queryGetSmeProductVariants(
          res?.scGetFailDeliveryOrders?.flatMap((order) =>
            order?.orderItems?.map((item) => item?.sme_variant_id)
          )
        );
        setLoadingSmeVariant(false);
        setSmeVariants(variants || []);
      },
    });

    const [updateDisputeInfo, { loading: loadingUpdateDispute }] = useMutation(mutate_coUpdateInfoDisputeOrder, {
      refetchQueries: ["scGetFailDeliveryOrders"],
      awaitRefetchQueries: true,
      onCompleted: (mutData) => {
        const payload = mutData?.coUpdateInfoDisputeOrder;
        if (payload?.order_id && typeof coReloadOrder === "function") {
          coReloadOrder([payload.order_id]);
        }
        if (payload?.success) {
          addToast(payload?.message ?? "", { appearance: "success" });
        } else if (payload?.message) {
          addToast(payload?.message, { appearance: "error" });
        }
      },
    });

    const orders = data?.scGetFailDeliveryOrders ?? [];
    const totalRecord = data?.scFailDeliveryOrderAggregate?.count ?? 0;
    const totalPage = Math.ceil(totalRecord / limit) || 1;
    const op_connector_channels = data?.op_connector_channels ?? [];
    const sc_stores = data?.sc_stores ?? [];

    const selectedRowKeys = useMemo(() => ids.map((x) => x.id), [ids]);

    const rowSelection = useMemo(
      () => ({
        selectedRowKeys,
        onChange: (keys) => {
          setIds(orders.filter((o) => keys.includes(o.id)));
        },
        getCheckboxProps: () => ({ disabled: loading }),
      }),
      [selectedRowKeys, orders, setIds, loading]
    );

    const renderCardTitle = useCallback(
      (record) => (
        <InformationLine
          order={record}
          op_connector_channels={op_connector_channels}
          sc_stores={sc_stores}
          params={params}
          setDataOrderDetail={setDataOrderDetail}
          setDataCancellationReason={setDataCancellationReason}
          setStateUpsertReason={setStateUpsertReason}
          asCardTitle
        />
      ),
      [params, op_connector_channels, sc_stores]
    );

    const columns = useMemo(
      () => [
        {
          key: "product",
          title: formatMessage({ defaultMessage: "Thông tin sản phẩm" }),
          width: "23%",
          render: (_, record) => (
            <FailDeliveryProductCell
              order={record}
              rowState={recordRowState[record.id]}
              setRowState={(patch) => setRowStateForRecord(record.id, patch)}
              smeVariants={smeVariants}
              loadingSmeVariant={loadingSmeVariant}
              formatMessage={formatMessage}
            />
          ),
        },
        {
          key: "total",
          title: formatMessage({ defaultMessage: "Tổng tiền" }),
          width: "10%",
          render: (_, record) => <FailDeliveryTotalCell order={record} />,
        },
        {
          key: "platform_status",
          title: formatMessage({ defaultMessage: "Trạng thái sàn TMĐT" }),
          width: "10%",
          render: (_, record) => <FailDeliveryPlatformStatusCell order={record} />,
        },
        {
          key: "dispute",
          title: formatMessage({ defaultMessage: "Trạng thái khiếu nại" }),
          width: "18%",
          render: (_, record) => (
            <FailDeliveryDisputeCell
              order={record}
              rowState={recordRowState[record.id]}
              setRowState={(patch) => setRowStateForRecord(record.id, patch)}
              updateDisputeInfo={updateDisputeInfo}
              formatMessage={formatMessage}
            />
          ),
        },
        {
          key: "time",
          title: formatMessage({ defaultMessage: "Thời gian" }),
          width: "19%",
          render: (_, record) => (
            <FailDeliveryTimeCell order={record} formatMessage={formatMessage} />
          ),
        },
        {
          key: "shipping",
          title: formatMessage({ defaultMessage: "Vận chuyển" }),
          width: "10%",
          render: (_, record) => (
            <FailDeliveryShippingCell order={record} formatMessage={formatMessage} />
          ),
        },
        {
          key: "actions",
          title: formatMessage({ defaultMessage: "Thao tác" }),
          width: "9%",
          align: "center",
          render: (_, record) => (
            <FailDeliveryActionsCell
              order={record}
              params={params}
              rowState={recordRowState[record.id]}
              setRowState={(patch) => setRowStateForRecord(record.id, patch)}
              updateDisputeInfo={updateDisputeInfo}
              loadingUpdateDispute={loadingUpdateDispute}
              coReloadOrder={coReloadOrder}
              setDataOrder={setDataOrder}
              setDataOrderDetail={setDataOrderDetail}
              setDataCancellationReason={setDataCancellationReason}
              setDataRepositoryNote={setDataRepositoryNote}
              setStateUpsertReason={setStateUpsertReason}
              formatMessage={formatMessage}
            />
          ),
        },
      ],
      [
        formatMessage,
        params,
        recordRowState,
        setRowStateForRecord,
        smeVariants,
        loadingSmeVariant,
        updateDisputeInfo,
        coReloadOrder,
      ]
    );

    const emptyText = useMemo(
      () => (
        <div className="tw-flex tw-flex-col tw-items-center tw-justify-center tw-py-10">
          <span className="tw-text-gray-400">
            {formatMessage({ defaultMessage: "Không tìm thấy đơn hàng phù hợp" })}
          </span>
        </div>
      ),
      [formatMessage]
    );

    const errorContent = (
      <div className="w-100 text-center mt-8" style={{ position: "relative" }}>
        <div className="d-flex flex-column justify-content-center align-items-center">
          <i
            className="far fa-times-circle text-danger"
            style={{ fontSize: 48, marginBottom: 8 }}
          />
          <p className="mb-6">
            {formatMessage({ defaultMessage: "Xảy ra lỗi trong quá trình tải dữ liệu" })}
          </p>
          <button
            className="btn btn-primary btn-elevate"
            style={{ width: 100 }}
            onClick={(e) => {
              e.preventDefault();
              refetch();
            }}
          >
            {formatMessage({ defaultMessage: "Tải lại" })}
          </button>
        </div>
      </div>
    );

    return (
      <>
        <TableCard
          columns={columns}
          data={orders}
          rowKey="id"
          tableLayout="fixed"
          showHeader
          cardTitle={renderCardTitle}
          rowSelection={rowSelection}
          loading={loading}
          error={!!error}
          errorContent={errorContent}
          emptyText={emptyText}
          style={{ minHeight: 300 }}
          stickyHeaderTop={180}
          pagination={{
            page,
            totalPage,
            loading,
            limit,
            totalRecord,
            count: orders?.length,
            basePath: "/orders/fail-delivery-order",
            emptyTitle: formatMessage({ defaultMessage: "Không tìm thấy đơn hàng phù hợp" }),
          }}
        />
        {dataOrder && (
          <WarehouseModal
            dataOrder={dataOrder}
            onHide={() => setDataOrder(null)}
            dataOrderItems={dataOrder?.orderItems}
          />
        )}
        {dataCancellationReason && (
          <ModalCancellationReason
            dataCancellationReason={dataCancellationReason}
            onHide={() => setDataCancellationReason(null)}
          />
        )}
        {dataOrderDetail && (
          <WarehouseModalDetail
            orderProcess={dataOrderDetail}
            dataStore={dataStore?.sc_stores}
            dataChannels={dataStore?.op_connector_channels}
            onHide={() => setDataOrderDetail(null)}
          />
        )}
        {dataRepositoryNote && (
          <ModalRepositoryNote
            dataRepositoryNote={dataRepositoryNote}
            onHide={() => setDataRepositoryNote(null)}
          />
        )}
        {stateUpsertReason.data && (
          <ModalUpsertReason
            type={stateUpsertReason.type}
            data={stateUpsertReason.data}
            setStateUpsertReason={setStateUpsertReason}
            onHide={() => setStateUpsertReason({ type: "", data: null })}
          />
        )}
      </>
    );
  }
);

export default OrderTable;
