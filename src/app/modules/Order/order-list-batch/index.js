import { useMutation, useQuery } from "@apollo/client";
import queryString from "querystring";
import React, { Fragment, memo, useLayoutEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import SVG from "react-inlinesvg";
import { useIntl } from "react-intl";
import { useLocation } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout";
import mutate_coReloadOrder from "../../../../graphql/mutate_coReloadOrder";
import query_coGetShippingCarrierFromListPackage from "../../../../graphql/query_coGetShippingCarrierFromListPackage";
import query_coGetSmeWarehousesFromListPackage from "../../../../graphql/query_coGetSmeWarehousesFromListPackage";
import query_coGetStoreFromListPackage from "../../../../graphql/query_coGetStoreFromListPackage";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import { queryGetSmeProductVariantsOrderList } from "../OrderUIHelpers";
import BatchPrinting from "./BatchPrinting";
import OrderTable from "./OrderTable";
import BlockExportOrderMulti from "./components/BlockExportOrderMulti";
import BlockLoadDocument from "./components/BlockLoadDocument";
import BlockLoadShipmentParam from "./components/BlockLoadShipmentParam";
import BlockPackPreparing from "./components/BlockPackPreparing";
import BlockPackProcess from "./components/BlockPackProcess";
import BlockPickupRetry from "./components/BlockPickupRetry";
import BlockReadyToDeliver from "./components/BlockReadyToDeliver";
import HandlingInventory from "./components/HandlingInventory";
import OrderFilter from "./filter/OrderFilter";
import query_scGetPackagesListBatch from "../../../../graphql/query_scGetPackagesListBatch";
import query_sme_warehouse_order_list from "../../../../graphql/query_sme_warehouse_order_list";
import Tab from "../../../../ui/common/Tab";
import { READY_TO_SHIP, STATUS } from "./constants/constant";
import { useHistory } from "react-router-dom";
import { omit } from "lodash";

export default memo(() => {
  const params = queryString.parse(useLocation().search.slice(1, 100000));
  const { setBreadcrumbs } = useSubheader();
  const [loadingSmeVariant, setLoadingSmeVariant] = useState(false);
  const [smeVariants, setSmeVariants] = useState([]);
  const { addToast } = useToasts();
  const { formatMessage } = useIntl()
  const history = useHistory();

  useLayoutEffect(() => {
    setBreadcrumbs([{ title: formatMessage({ defaultMessage: "Xử lý hàng loạt" }) }]);
  }, []);

  const [ids, setIds] = useState([]);
  const [total, setTotal] = useState();
  const [orderHandleBatch, setOrderHandleBatch] = useState(null);
  const [valueRangeTime, setValueRangeTime] = useState([]);
  const { data: dataStore, loading: loadingGetStore } = useQuery(query_sc_stores_basic, {
    variables: {
      context: 'order'
    },
    fetchPolicy: "cache-and-network",
  });

  const { data: dataSmeWarehouse, loading: loadingSmeWarehouse } = useQuery(query_sme_warehouse_order_list, {
    fetchPolicy: 'cache-and-network'
  });

  const type = useMemo(() => {
    try {
      return params?.type || "ready_to_ship";
    } catch (error) {
      return {};
    }
  }, [params.type]);

  const not_document = useMemo(() => {
    try {
      if (!params?.not_document) return {};
      return { not_document: 1 };
    } catch (error) {
      return {};
    }
  }, [params.not_document]);

  const have_sme_note = useMemo(() => {
    try {
      if (!params?.have_sme_note) return {};
      return { have_sme_note: 1 };
    } catch (error) {
      return {};
    }
  }, [params.have_sme_note]);

  const has_message_to_seller = useMemo(() => {
    try {
      if (!params?.has_message_to_seller) return {};
      return { has_message_to_seller: 1 };
    } catch (error) {
      return {};
    }
  }, [params.has_message_to_seller]);

  const range_time = useMemo(
    () => {
      if (params.gt && params.lt) {
        setValueRangeTime([
          new Date(params?.gt * 1000),
          new Date(params?.lt * 1000)
        ])
      } else {
        setValueRangeTime([])
        return []
      }
      return [
        Number(params?.gt),
        Number(params?.lt)
      ]

    }, [params?.gt, params?.lt]
  );

  const q = useMemo(() => {
    return params.q;
  }, [params.q]);

  const payments = useMemo(() => {
    if (!params.payments) return {};
    return { payments: params.payments?.split(",") };
  }, [params.payments]);

  const type_parcel = useMemo(() => {
    if (!params.type_parcel) return {};
    return {
      type_parcel: params.type_parcel?.split(",")?.filter(type => type != 5).map(function (x) {
        return parseInt(x);
      }),
    };
  }, [params.type_parcel]);

  const print_status = useMemo(() => {
    if (!params.print_status) return {};
    return { print_status: params.print_status?.split(",") };
  }, [params.print_status]);

  const typeSearchTime = useMemo(() => {
    return params?.search_time_type || 'order_at'
  }, [params?.search_time_type])

  const search_type = useMemo(() => {
    let _search_type = params.search_type || 'product_name';
    return _search_type;
  }, [params.search_type]);

  const check_status = useMemo(() => {
    let stt = params.is_check_status;
    if (stt) return +stt;
    return null
  }, [params.is_check_status]);

  const in_van_don = useMemo(() => {
    return { in_van_don: params.in_van_don };
  }, [params.in_van_don]);

  const in_phieu_xuat_kho = useMemo(() => {
    return { in_phieu_xuat_kho: params.in_phieu_xuat_kho };
  }, [params.in_phieu_xuat_kho]);

  const in_phieu_tong_hop = useMemo(() => {
    return { in_phieu_tong_hop: params.in_phieu_tong_hop };
  }, [params.in_phieu_tong_hop]);

  const status = useMemo(() => {
    try {
      if (!params.status) {
        return "not_error";
      }

      if (params?.status == 'wait_shipping_carrier') return "";

      return params?.status;
    } catch (error) {
      return {};
    }
  }, [params.status]);


  const [mutate, { loading: loadingReloadOrder }] = useMutation(mutate_coReloadOrder, {
    awaitRefetchQueries: true,
    refetchQueries: ["scGetPackages"],
  });

  const coReloadOrder = async (idsOrder) => {
    try {
      let variables = {
        list_sc_order_id: idsOrder,
      };

      let { data } = await mutate({
        variables: variables,
      });

      setIds([]);
      if (data?.coReloadOrder?.success) {
        addToast(formatMessage({ defaultMessage: "Đơn hàng tải lại thành công" }), { appearance: "success" });
      } else {
        addToast(formatMessage({ defaultMessage: "Đơn hàng tải lại thất bại" }), { appearance: "error" });
      }
    } catch (error) {
      addToast(formatMessage({ defaultMessage: "Đơn hàng tải lại thất bại" }), { appearance: "error" });
    }
  };

  const statusGetOrder = useMemo(() => {
    try {
      if (!!params?.not_document) return "";

      if (!params.status && params?.type != 'packed') {
        return "not_error";
      }

      if (params?.status == 'wait_shipping_carrier') return ""

      return params?.status;
    } catch (error) {
      return {};
    }
  }, [params.status, params?.not_document, params?.type]);

  const typeGetOrder = useMemo(() => {
    try {
      if (!params.type) {
        return "ready_to_ship";
      }

      if (params.type == "packed") {
        return "packed";
      }

      return params?.type;
    } catch (error) {
      return {};
    }
  }, [params.type]);

  const warehouse_id = useMemo(() => {
    let smeWarehouseDefault = dataSmeWarehouse?.smeWarehouse?.data?.find(wh => wh?.is_default);
    if (!smeWarehouseDefault && dataSmeWarehouse?.smeWarehouse?.data?.length) {
      smeWarehouseDefault = dataSmeWarehouse?.smeWarehouse?.data[0]
    } else if (!dataSmeWarehouse?.smeWarehouse?.data?.length) {
      smeWarehouseDefault = {}
    }
    if (!params?.warehouse_id) return {
      warehouse_id: smeWarehouseDefault?.id
    };
    return {
      warehouse_id: Number(params?.warehouse_id)
    }
  }, [params.warehouse_id, dataSmeWarehouse]);

  const { data: dataGetStoreFromListPackage, refetch: refetchGetStoreFromListOrder, loading: loadingGetStoreFromListPackage } = useQuery(query_coGetStoreFromListPackage, {
    fetchPolicy: 'cache-and-network',
    variables: {
      search: {
        warehouse_id: warehouse_id?.warehouse_id,
        list_status: [type],
        is_connected: 1,
        warehouse_filer: 2,
      }
    },
    skip: loadingSmeWarehouse
  });

  const [currentStore, optionStores] = useMemo(() => {
    let _options = dataGetStoreFromListPackage?.coGetStoreFromListPackage?.data.map((_store) => {
      let _channel = dataStore?.op_connector_channels?.find((_ccc) => _ccc.code == _store.connector_channel_code);
      return {
        ..._store,
        label: _store.name,
        value: _store.id,
        logo: _channel?.logo_asset_url,
        number_package: _store?.number_package,
      };
    }) || [];

    let parseParamsStores = params?.stores?.split(",");
    let _currentStore = _options?.filter((_option) => parseParamsStores?.some((param) => param == _option?.value));

    return [_currentStore, _options];

  }, [dataStore, dataGetStoreFromListPackage, params.stores]);

  const stores = useMemo(() => {
    if (!params.stores)
      return {
        list_store: [optionStores[0]?.value],
      };
    return {
      list_store: params?.stores?.split(",").map(function (x) {
        return parseInt(x);
      }),
    };
  }, [params.stores, optionStores]);

  const { data: dataShippingCarrierFromListPackage, refetch: refetchCoGetShippingCarrier, loading: loadingGetShippingCarrierFromListPackage } = useQuery(query_coGetShippingCarrierFromListPackage, {
    variables: {
      search: {
        list_status: [type],
        is_connected: 1,
        warehouse_id: warehouse_id?.warehouse_id,
        warehouse_filer: 2,
        ...stores,
      },
    },
    fetchPolicy: "cache-and-network",
    skip: loadingSmeWarehouse || loadingGetStoreFromListPackage || loadingGetStore // để tránh gọi api thừa
  });

  const shipping_unit = useMemo(() => {
    if (!params.shipping_unit && dataShippingCarrierFromListPackage?.coGetShippingCarrierFromListPackage?.data) {
      return {
        shipping_unit: dataShippingCarrierFromListPackage?.coGetShippingCarrierFromListPackage?.data?.[0]?.shipping_carrier,
      };
    }
    return { shipping_unit: params.shipping_unit };
  }, [params.shipping_unit, dataShippingCarrierFromListPackage]);

  const { data: dataSmeWarehouses, refetch: refetchSmeWareHouse } = useQuery(query_coGetSmeWarehousesFromListPackage, {
    variables: {
      search: {
        list_status: [type],
        is_connected: 1,
        warehouse_filer: 2,
      },
    },
    fetchPolicy: "cache-and-network"
  });

  const mappingSmeWarehouse = useMemo(() => {
    return dataSmeWarehouse?.smeWarehouse?.data?.map(wh => {
      const findWh = dataSmeWarehouses?.coGetSmeWarehousesFromListPackage?.data?.find(warehouse => warehouse?.sme_warehouse_id == wh?.id)
      return {
        ...wh,
        number_package: findWh?.number_package
      }
    })
  }, [dataSmeWarehouse, dataSmeWarehouses])

  const wait_shipping_carrier = useMemo(() => {
    if (params?.not_document) return {};
    if (!params?.type || params?.type == 'ready_to_ship') {
      return {
        wait_shipping_carrier: params?.status == 'wait_shipping_carrier' ? 1 : 2
      }
    }

    return {}
  }, [params?.status, params?.type]);

  const chooseTime = () => {
    if (typeSearchTime == 'order_at') {
      return { range_time: [...range_time] }
    }
    if (typeSearchTime == 'paid_at') {
      return { paid_at: [...range_time] }
    }
    if (typeSearchTime == 'shipped_at') {
      return { shipped_at: [...range_time] }
    }
    if (typeSearchTime == 'tts_expired') {
      return { tts_expired: [...range_time] }
    }
    return {}
  }

  let whereCondition = useMemo(() => {
    setIds([])
    return {
      list_status: type == "packed" ? [type] : [type, status],
      ...have_sme_note,
      ...has_message_to_seller,
      ...not_document,
      ...chooseTime(),
      ...shipping_unit,
      ...payments,
      ...type_parcel,
      ...print_status,
      ...stores,
      ...warehouse_id,
      ...wait_shipping_carrier,
      q: q,
      search_type: search_type,
      ...in_van_don,
      ...in_phieu_xuat_kho,
      ...in_phieu_tong_hop,
      is_connected: 1,
      warehouse_filer: 2,
      is_gsgn: 0
    };
  }, [
    have_sme_note, not_document, type, has_message_to_seller,
    status, stores, range_time,
    q, search_type, shipping_unit,
    warehouse_id, payments, type_parcel, wait_shipping_carrier,
    print_status, in_van_don, in_phieu_xuat_kho, in_phieu_tong_hop, params?.search_time_type
  ]);

  const [currentShippingUnit, optionsShippingUnit] = useMemo(() => {
    let parseParamsShippingUnit = params?.shipping_unit;
    let optionsShippingUnit = dataShippingCarrierFromListPackage?.coGetShippingCarrierFromListPackage?.data?.map((_ship) => {
      return { label: _ship.shipping_carrier, value: _ship.shipping_carrier, number_package: _ship?.number_package };
    });
    let currentShippingUnit = optionsShippingUnit?.filter((_option) => parseParamsShippingUnit == _option?.value);

    return [currentShippingUnit, optionsShippingUnit];
  }, [dataShippingCarrierFromListPackage, params]);

  const order_by = useMemo(() => {
    return params.order_by;
  }, [params.order_by]);

  const sort = useMemo(() => {
    return params.sort;
  }, [params.sort]);

  const page = useMemo(() => {
    try {
      let _page = Number(params.page);
      if (!Number.isNaN(_page)) {
        return Math.max(1, _page);
      } else {
        return 1;
      }
    } catch (error) {
      return 1;
    }
  }, [params.page]);

  const limit = useMemo(() => {
    try {
      let _value = Number(params.limit);
      if (!Number.isNaN(_value)) {
        return Math.max(25, _value);
      } else {
        return 25;
      }
    } catch (error) {
      return 25;
    }
  }, [params.limit]);

  const param_type = useMemo(() => {
    if (!!params?.type) return params?.type
    return READY_TO_SHIP
  }, [params?.type])


  const { data: dataPackages, loading: getOrderLoading, error, refetch } = useQuery(query_scGetPackagesListBatch, {
    variables: {
      per_page: limit,
      page: page,
      order_by: order_by,
      order_by_type: sort || 'desc',
      search: {
        ...whereCondition,
        is_check_status: check_status,
        list_status: [statusGetOrder, typeGetOrder]?.filter(Boolean)
      },
    },
    fetchPolicy: "cache-and-network",
    skip: loadingGetStoreFromListPackage || loadingSmeWarehouse || loadingGetStore || loadingGetShippingCarrierFromListPackage,
    onCompleted: async (data) => {
      setOrderHandleBatch(data?.scGetPackages?.[0]);
      const allIdsOrder = ids?.map(i => i.id)
      const filterLoaded = data?.scGetPackages?.map(el => {
        if (allIdsOrder.includes(el.id)) {
          return el
        }
      }).filter(el => el)
      setIds(filterLoaded)

      setLoadingSmeVariant(true);
      const _smeVariants = await queryGetSmeProductVariantsOrderList(data?.scGetPackages?.flatMap(order => order?.orderItems?.map(item => item?.sme_variant_id)));

      setLoadingSmeVariant(false);
      setSmeVariants(_smeVariants);
    },
  }
  );

  return (
    <Fragment>
      <Helmet
        titleTemplate={formatMessage({ defaultMessage: 'Xử lý hàng loạt' }) + " - UpS"}
        defaultTitle={formatMessage({ defaultMessage: 'Xử lý hàng loạt' }) + " - UpS"}
      >
        <meta name="description" content={formatMessage({ defaultMessage: 'Xử lý hàng loạt' }) + " - UpS"} />
      </Helmet>
      <LoadingDialog show={loadingReloadOrder} />
      <div className="d-flex w-100 mb-6 mt-6" style={{ zIndex: 1 }}>
        <Tab
          size="large"
          tabs={STATUS.map((_tab) => ({
            label: _tab.title,
            value: _tab.status,
            isActive: () => _tab.status == param_type,
            onClick: () => {
              history.push(`/orders/list-batch?${queryString.stringify(omit({ page: 1, type: _tab.status }))}`)
            }
          }))}
        />
      </div>

      <div className="row">
        <div className="col-9">
          {/* <Card>
            <CardBody> */}
          <OrderFilter
            ids={ids}
            mappingSmeWarehouse={mappingSmeWarehouse}
            getOrderLoading={getOrderLoading}
            whereCondition={whereCondition}
            orderHandleBatch={orderHandleBatch}
            optionStores={optionStores}
            currentStore={currentStore}
            optionsShippingUnit={optionsShippingUnit}
            currentShippingUnit={currentShippingUnit}
            coReloadOrder={coReloadOrder}
            type={type}
            dataStore={dataStore}
            setValueRangeTime={setValueRangeTime}
            typeSearchTime={typeSearchTime}
            valueRangeTime={valueRangeTime}
            skipCount={getOrderLoading || loadingGetStoreFromListPackage || loadingSmeWarehouse || loadingGetStore || loadingGetShippingCarrierFromListPackage}
          />
          <OrderTable
            dataPackages={dataPackages}
            dataSmeWarehouse={dataSmeWarehouse}
            stores={optionStores || []}
            error={error}
            getOrderLoading={getOrderLoading}
            ids={ids}
            dataChannel={dataStore?.op_connector_channels}
            limit={limit}
            loadingSmeVariant={loadingSmeVariant}
            page={page}
            refetch={refetch}
            setIds={setIds}
            setTotal={setTotal}
            smeVariants={smeVariants}
          />
          {/* </CardBody>
          </Card> */}
        </div>
        <div className="col-3" >
          {((["packing", "packed"].includes(type) && !["warehouse_error", "pickup_retry"].includes(status) && !params?.not_document)
            || (["ready_to_ship"].includes(type) && (["not_error", "connector_channel_error"].includes(status) || "wait_shipping_carrier" == params?.status)) // Tab Chờ đóng gói - sub Đơn hợp lệ + Lỗi sàn TMĐT + Chưa điều phối đVVC UT01-2189
          ) && (
              <BatchPrinting
                ids={ids}
                setIds={setIds}
                total={total}
                status={type}
                whereCondition={whereCondition}
              />
            )}
          {(["ready_to_ship"].includes(type) || !type) && params?.status != 'wait_shipping_carrier' && (
            <BlockPackProcess
              setIDs={setIds}
              refetch={() => {
                refetch();
                refetchSmeWareHouse();
                refetchCoGetShippingCarrier();
                refetchGetStoreFromListOrder();
              }}
              getOrderLoading={getOrderLoading}
              total={total}
            />
          )}
          {(["ready_to_ship"].includes(type) || !type) &&
            params?.status != 'wait_shipping_carrier' && !["warehouse_error"].includes(status) && (
              <BlockPackPreparing
                ids={ids}
                total={total}
                whereCondition={whereCondition}
                orderHandleBatch={orderHandleBatch}
                refetch={() => {
                  refetch();
                  refetchSmeWareHouse();
                  refetchCoGetShippingCarrier();
                  refetchGetStoreFromListOrder();
                }}
              />
            )}
          {type == 'packed' && (
            <BlockExportOrderMulti
              ids={ids}
              total={total}
              whereCondition={whereCondition}
              setIds={setIds} />
          )}
          {["packing"].includes(type) && !["warehouse_error", "pickup_retry"].includes(status) && !params?.not_document &&
            (<BlockReadyToDeliver
              ids={ids}
              setIds={setIds}
              total={total}
              status={type}
              refetch={refetch}
              whereCondition={whereCondition}
              from_url={`/orders/list-batch?${queryString.stringify({ ...params, _t: 1 })}`}
            />
            )}
          {["warehouse_error"].includes(status) && (
            <HandlingInventory
              ids={ids}
              setIds={setIds}
              total={total}
              status={type}
              whereCondition={whereCondition}
            />
          )}
          {params?.not_document &&
            <BlockLoadDocument
              ids={ids}
              setIds={setIds}
              orderHandleBatch={orderHandleBatch}
            />}
          {params?.status == 'pickup_retry' &&
            <BlockPickupRetry
              length={ids?.length}
              total={total}
            />}
          {params?.status == 'wait_shipping_carrier' &&
            <BlockLoadShipmentParam
              ids={ids}
              setIds={setIds}
            />}
        </div>
      </div>

      <div
        id="kt_scrolltop1"
        className="scrolltop"
        style={{ bottom: 80 }}
        onClick={() => {
          window.scrollTo({
            letf: 0,
            top: document.body.scrollHeight,
            behavior: "smooth",
          });
        }}
      >
        <span className="svg-icon">
          <SVG
            src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")}
            title={" "}
          ></SVG>
        </span>
      </div>
    </Fragment>
  );
});
export const actionKeys = {
  "order_list_batch_view": {
    router: '/orders/list-batch',
    actions: [
      "scGetWarehouses", "scGetPackages", "scPackageAggregate", "sc_stores", "op_connector_channels", "coGetSmeWarehousesFromListPackage", "coGetShippingCarrierFromListPackage",
      "coGetStoreFromListPackage", "smeWarehouse", "listOrderCheckingQuantity", "sme_warehouses_aggregate"
    ],
    name: 'Xem danh sách đơn xử lý hàng loạt',
    group_code: 'order_multiple',
    group_name: 'Xử lý hàng loạt',
    cate_code: 'order_service',
    cate_name: 'Quản lý đơn hàng',
  },
  "order_list_batch_order_prepare_multiple": {
    router: '',
    actions: [
      "coPreparePackage", 'scGetPackages', 'scPackageAggregate', "coGetPrepareParamViaFilter", "coActionPackageViaFilter"
    ],
    name: 'Chuẩn bị hàng hàng loạt',
    group_code: 'order_multiple',
    group_name: 'Xử lý hàng loạt',
    cate_code: 'order_service',
    cate_name: 'Quản lý đơn hàng',
  },
  "order_list_batch_ticket_print_multiple": {
    router: '',
    actions: [
      "coPrintShipmentPackage", "scGetPackages", "coActionPackageViaFilter"
    ],
    name: 'In các loại phiếu hàng loạt',
    group_code: 'order_multiple',
    group_name: 'Xử lý hàng loạt',
    cate_code: 'order_service',
    cate_name: 'Quản lý đơn hàng',
  },
  "order_list_batch_retry_package_multiple": {
    router: '',
    actions: [
      "coRetryWarehouseActionMultiPackage", "coRetryWarehousePackageViaFilter", "scGetPackages", 'coGetSmeWarehousesFromListPackage', 'coGetShippingCarrierFromListPackage'
    ],
    name: 'Xử lý tồn hàng loạt',
    group_code: 'order_multiple',
    group_name: 'Xử lý hàng loạt',
    cate_code: 'order_service',
    cate_name: 'Quản lý đơn hàng',
  },
  "order_list_batch_ready_to_ship_multiple": {
    router: '',
    actions: [
      "coReadyToShipPackage", "coActionPackageViaFilter", 'scGetPackages', 'coGetSmeWarehousesFromListPackage', 'coGetShippingCarrierFromListPackage', 'smeWarehouse'
    ],
    name: 'Sẵn sàng giao hàng loạt',
    group_code: 'order_multiple',
    group_name: 'Xử lý hàng loạt',
    cate_code: 'order_service',
    cate_name: 'Quản lý đơn hàng',
  },
  "order_list_batch_export_package_multiple": {
    router: '',
    actions: [
      "coExportPackageViaFilter", 'scGetPackages', 'coGetSmeWarehousesFromListPackage', 'coGetShippingCarrierFromListPackage', 'smeWarehouse'
    ],
    name: 'Xuất kiện hàng hàng loạt',
    group_code: 'order_multiple',
    group_name: 'Xử lý hàng loạt',
    cate_code: 'order_service',
    cate_name: 'Quản lý đơn hàng',
  },
  "order_list_batch_reload_shipment": {
    router: '',
    actions: [
      "coReloadOrderShipmentParam", 'scGetPackages', 'coGetSmeWarehousesFromListPackage', 'coGetShippingCarrierFromListPackage', 'smeWarehouse'
    ],
    name: 'Tải thông tin lấy hàng hàng loạt',
    group_code: 'order_multiple',
    group_name: 'Xử lý hàng loạt',
    cate_code: 'order_service',
    cate_name: 'Quản lý đơn hàng',
  },
};