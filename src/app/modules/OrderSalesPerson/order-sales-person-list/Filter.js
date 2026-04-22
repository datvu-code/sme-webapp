import React, {
  Fragment,
  memo,
  useCallback,
  useMemo,
  useState,
} from "react";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import _, { omit, findIndex, sum } from "lodash";
import DateRangePicker from "rsuite/DateRangePicker";
import dayjs from "dayjs";
import { useIntl } from "react-intl";
import TreePicker from "rsuite/TreePicker";
import { HistoryRounded } from "@material-ui/icons";
import { useMutation } from "@apollo/client";
import { useSelector } from "react-redux";
import { useToasts } from "react-toast-notifications";
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import {
  KEYS_IN_BOX_SEARCH, OPTIONS_SEARCH,
  OPTIONS_SEARCH_BY_TIME, OPTIONS_TYPE_PARCEL,
  OPTIONS_WAREHOUSE_FILTER, TABS
} from "./Constant";
import query_listOrderCheckingQuantity from "../../../../graphql/query_listOrderCheckingQuantity";
import DrawerModal from "../../../../components/DrawerModal";
import OrderSalesPersonFilterDrawer from "./Dialogs/OrderSalesPersonFilterDrawer";
import OrderCount from "./OrderCount";
import { OPTIONS_AFTER_SALE_TYPE, OPTION_IS_PAID, STATUS_PACK_TAB, check_permission_cancel_order_with_pack_status, TYPE_MY_ORDER, TYPE_ORDER_PAYMENT_EXPORT } from "../../Order/OrderUIHelpers";
import { useQuery } from "@apollo/client";
import query_coGetPaymentMethods from "../../../../graphql/query_coGetPaymentMethods";
import mutate_scExportOrder from "../../../../graphql/mutate_scExportOrder";
import mutate_scExportTransOrder from "../../../../graphql/mutate_scExportTransOrder";
import LoadingDialog from "../../FrameImage/LoadingDialog";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import Tab from "../../../../ui/common/Tab";
import Card from "../../../../ui/common/Card";
import { Input } from "../../../../ui/common";
import Button from "../../../../ui/common/Button";
import DropdownWrapper from "../../../../ui/common/Dropdown";
import { Alert, ReSelectStandalone } from "../../../../ui/common";
import { Tooltip as TooltipUI } from "../../../../ui/common/Tooltip";
import { AlertTriangleIcon, ReloadIcon } from "../../Order/order-list-batch/icons";
import StoreLackOrderDialog from "../../Order/order-list/StoreLackOrderDialog";

const SearchIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const Filter = memo(({
  onShowImportDialog, onShowExportDialog, onOpenConfirmDialog, onConfirmOrder, searchType,
  setSearchType, valueRangeTime, setValueRangeTime,
  setTypeSearchTime, typeSearchTime, whereCondition,
  dataSelectedOrder, ids = [], setIds, dataSmeWarehouse, dataScWareHouse, onSetDataSmeNote,
  dataFilterStoreChannel, onApprovedManualOrder, addTag, dataStore,
  filterSectionRef,
}) => {
  const location = useLocation();
  const history = useHistory();
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();
  const user = useSelector((state) => state.auth.user);
  const params = queryString.parse(location.search.slice(1, 100000));

  const [mutate, { loading }] = useMutation(mutate_scExportOrder, {
    onCompleted: (data) => {
      if (data?.scExportOrder?.success == 1) {
        addToast(formatMessage({ defaultMessage: 'Gửi yêu cầu xuất đơn hàng thành công' }), { appearance: 'success' });
        history.push(`/order-sales-person/history-export-file-sales-person-order`);
      } else {
        addToast(data?.scExportOrder?.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công" }), { appearance: 'error' });
      }
    },
    onError: (e) => {
      addToast(e.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công." }), { appearance: 'error' });
    }
  });

  const [mutateExportTransOrder, { loading: loadingExportTransOrder }] = useMutation(mutate_scExportTransOrder, {
    onCompleted: (data) => {
      if (data?.scExportTransOrder?.success == 1) {
        addToast(formatMessage({ defaultMessage: 'Gửi yêu cầu xuất giao dịch thanh toán thành công' }), { appearance: 'success' });
        history.push(`/order-sales-person/history-export-file-sales-person-order`);
      } else {
        addToast(data?.scExportTransOrder?.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất giao dịch thanh toán không thành công" }), { appearance: 'error' });
      }
    },
    onError: (e) => {
      addToast(e.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất giao dịch thanh toán không thành công." }), { appearance: 'error' });
    }
  });
  const [currentStatus, setCurrentStatus] = useState(STATUS_PACK_TAB[0]?.title || "");
  const [search, setSearch] = useState(params?.q || "");
  const [dialogLackOrder, setDialogLackOrder] = useState(false);

  const { data: dataListOrderCheckingQuantity, loading: loadingListOrderChecking } = useQuery(query_listOrderCheckingQuantity, {
    fetchPolicy: "cache-and-network",
  });

  const listOrderCheckingQuantity = useMemo(() => {
    return dataListOrderCheckingQuantity?.listOrderCheckingQuantity?.map((item) => {
      const channelDetail = dataStore?.op_connector_channels?.find((cn) => cn?.code == item?.connector_channel_code);
      const storeDetail = dataStore?.sc_stores?.find((store) => store?.id == item?.store_id);
      return {
        ...item,
        img: channelDetail?.logo_asset_url,
        name: storeDetail?.name,
      };
    });
  }, [dataStore, dataListOrderCheckingQuantity]);

  // const listOrderCheckingView = useMemo(() => {
  //   const viewTick = !sum(listOrderCheckingQuantity?.map((order) => order?.local_quantity - order?.seller_quantity)) ? (
  //     <span className="mx-2">{formatMessage({ defaultMessage: "Tất cả đơn hàng đã được cập nhật" })}</span>
  //   ) : (
  //     <>
  //       <AlertTriangleIcon />
  //       <span className="mx-2" style={{ color: "#FF0000", fontWeight: "600" }}>
  //         {formatMessage(
  //           { defaultMessage: "Cập nhật thiếu đơn hàng ({amount})" },
  //           { amount: sum(listOrderCheckingQuantity?.map((order) => order?.local_quantity - order?.seller_quantity)) }
  //         )}
  //       </span>
  //     </>
  //   );
  //   return (
  //     <div className="tw-flex tw-items-center tw-gap-1">
  //       <span className="tw-flex tw-items-center tw-gap-1">
  //         <span className="tw-inline-block tw-w-2 tw-h-2 tw-rounded-full tw-bg-green-400"></span>
  //         {viewTick}
  //       </span>
  //       <span className="tw-text-gray-500 tw-font-medium">•</span>
  //       <span className="mx-1 d-flex align-items-center" style={{ color: "gray" }}>
  //         {listOrderCheckingQuantity?.length > 0
  //           ? dayjs(
  //             listOrderCheckingQuantity?.reduce((a, b) => (a?.updated_at?.localeCompare(b?.updated_at) > 0 ? a : b))?.updated_at
  //           ).format("HH:mm DD/MM/YYYY")
  //           : "--"}
  //       </span>
  //       <TooltipUI content={formatMessage({ defaultMessage: "Tải đơn hàng" })}>
  //         <span className="tw-inline-flex tw-cursor-pointer">
  //           <ReloadIcon className="tw-w-5 tw-h-5" onClick={() => setDialogLackOrder(true)} style={{ cursor: "pointer" }} />
  //         </span>
  //       </TooltipUI>
  //     </div>
  //   );
  // }, [listOrderCheckingQuantity, formatMessage]);

  const { afterToday } = DateRangePicker;
  const disabledFutureDate = (date) => {
    const today = new Date();
    if (params?.search_time_type === 'payment_due_date_at') {
      return false;
    }
    return date.getTime() > today.getTime() + 86400000;
  };

  const currentTreePicker = useMemo(() => {
    if (!!params?.warehouse_id) return Number(params?.warehouse_id);
    if (!!params?.warehouse_filter) return Number(params?.warehouse_filter);

    return null
  }, [params.warehouse_id, params.warehouse_filter]);

  const checkedFilterBoxOrders = useMemo(() => {
    return KEYS_IN_BOX_SEARCH?.some((_key) => _key in params);
  }, [location.search]);

  const [isOpenDrawer, setOpenDrawer] = useState(false);
  const onToggleDrawer = useCallback(() => setOpenDrawer((prev) => !prev), [setOpenDrawer]);

  useMemo(() => {
    if (!params.type) {
      setCurrentStatus(STATUS_PACK_TAB[0]?.title);
    }

    let findedStatus = _.find(STATUS_PACK_TAB, { status: params?.type }) || _.find(STATUS_PACK_TAB, (_status) => _status?.sub?.some((_sub) => _sub?.status === params?.type));

    setCurrentStatus(findedStatus?.title);
  }, [params?.type]);

  const { currentChannels, channelsActive, currentStores, optionsStores, loadingStore } = dataFilterStoreChannel || {}

  const { data: coGetPaymentMethods } = useQuery(query_coGetPaymentMethods, {
    fetchPolicy: 'cache-and-network'
  });

  const filterBlock = useMemo(() => {
    let parseParamsTypeParcel = params?.type_parcel?.split(",");

    let blockTypeParcel = OPTIONS_TYPE_PARCEL?.filter((_option) => parseParamsTypeParcel?.some((param) => param == _option?.value));

    let blockShippingUnit = params?.shipping_unit?.split("$");

    let blockPayments = params?.payments?.split(",");

    // Map payment_methods value (portal_id-method_id) sang label
    let blockPaymentMethods = [];
    if (params?.payment_methods && coGetPaymentMethods?.coGetPaymentMethods) {
      // Parse từ JSON hoặc comma-separated string
      let paymentMethodsValues = [];
      try {
        if (typeof params.payment_methods === 'string' && params.payment_methods.startsWith('[')) {
          // Nếu là JSON string
          let parsed = JSON.parse(params.payment_methods);
          paymentMethodsValues = Array.isArray(parsed)
            ? parsed.map(item => item?.value || `${item?.portal_id}-${item?.method_id}` || item).filter(Boolean)
            : [];
        } else {
          // Nếu là comma-separated string
          paymentMethodsValues = params.payment_methods.split(",");
        }
      } catch (e) {
        // Nếu parse JSON fail, thử split
        paymentMethodsValues = params.payment_methods.split(",");
      }

      blockPaymentMethods = paymentMethodsValues.map(value => {
        const parts = value.trim().split('-');
        if (parts.length === 2) {
          const portal_id = parseInt(parts[0]);
          const method_id = parseInt(parts[1]);
          const method = coGetPaymentMethods.coGetPaymentMethods.find(m =>
            m.portal_id === portal_id && m.method_id === method_id
          );
          return method ? (method.label || method.method_name) : value;
        }
        return value;
      }).filter(Boolean);
    }

    let parseParamAfterSaleType = params?.after_sale_type?.split("$");
    let blockAfterSaleType = OPTIONS_AFTER_SALE_TYPE?.filter((_option) => parseParamAfterSaleType?.some((param) => param == _option?.value));

    let is_paid = params?.is_paid
    let blockIsPaid = OPTION_IS_PAID.filter(_ => _?.value == is_paid);

    return (
      <div className="d-flex flex-wrap" style={{ gap: 10 }}>
        {blockAfterSaleType?.length > 0 && (
          <span
            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
            style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Lý do" })}: ${_.map(blockAfterSaleType, "label")?.join(", ")}`}</span>
            <i className="fas fa-times icon-md ml-4" style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "after_sale_type"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}

        {blockIsPaid?.length > 0 && (
          <span
            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
            style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Trạng thái thanh toán" })}: ${_.map(blockIsPaid, "label")?.join(", ")}`}</span>
            <i className="fas fa-times icon-md ml-4" style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ...omit(params, "is_paid"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}

        {blockTypeParcel?.length > 0 && (
          <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Loại kiện hàng", })}: ${_.map(blockTypeParcel, "label")?.join(", ")}`}</span>
            <i className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "type_parcel"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}

        {blockShippingUnit?.length > 0 && (
          <span className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center" style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}>
            <span>{`${formatMessage({ defaultMessage: "Đơn vị vận chuyển" })}: ${blockShippingUnit?.join(", ")}`}</span>
            <i className="fas fa-times icon-md ml-4" style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "shipping_unit") })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}


        {blockPaymentMethods?.length > 0 && (
          <span
            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
            style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)", }}
          >
            <span>{`${formatMessage({ defaultMessage: "Phương thức thanh toán" })}: ${blockPaymentMethods?.join(", ")}`}</span>
            <i className="fas fa-times icon-md ml-4"
              style={{ cursor: "pointer" }}
              onClick={() => {
                history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "payment_methods"), })}`.replaceAll("%2C", ","));
              }}
            />
          </span>
        )}
      </div>
    );
  }, [location?.search, coGetPaymentMethods]);
  return (
    <Fragment>
      <DrawerModal open={isOpenDrawer} onClose={onToggleDrawer} direction="right" size={500} enableOverlay={true}>
        <OrderSalesPersonFilterDrawer isOpenDrawer={isOpenDrawer} onToggleDrawer={onToggleDrawer} whereCondition={whereCondition} />
      </DrawerModal>

      <Card className="tw-mt-4 tw-pb-0">
        <Tab
          size="default"
          tabs={TABS.map((tab) => ({
            ...tab,
            label: tab.title,
            value: tab.key,
            isActive: () => (tab.key == 1 && !params?.is_old_order) || (tab.key == 2 && !!params?.is_old_order),
            onClick: () => {
              setSearch('');
              history.push(`/order-sales-person/list-order?${queryString.stringify({ page: 1, ...(tab.key == 2 ? { is_old_order: 1 } : {}) })}`);
            },
          }))}
        />
        <div className="tw-mt-4">
          <div className="row">
            <div className="col-2 mr-0 pr-0" style={{ zIndex: 95 }}>
              <ReSelectStandalone
                options={OPTIONS_SEARCH_BY_TIME}
                isFilter
                className="w-100 custom-select-order"
                style={{ padding: 0 }}
                value={OPTIONS_SEARCH_BY_TIME.find((_op) => _op.value == typeSearchTime)}
                onChange={(value) => {
                  if (!!value) {
                    setTypeSearchTime(value.value);
                    history.push(`/order-sales-person/list-order?${queryString.stringify({ ...params, search_time_type: value.value })}`);
                  }
                }}
                formatOptionLabel={(option) => <div>{option.label}</div>}
              />
            </div>
            <div className="col-4 ml-0 pl-0 tw-pr-2">
              <DateRangePicker
                style={{ float: "right", width: "100%" }}
                character={" - "}
                className="custome__style__input__date_filter"
                format={"HH:mm dd/MM/yyyy"}
                value={valueRangeTime}
                placeholder={"hh:mm dd/mm/yyyy - hh:mm dd/mm/yyyy"}
                placement={"bottomEnd"}
                disabledDate={disabledFutureDate}
                onChange={(values) => {
                  let queryParams = {};
                  setValueRangeTime(values);

                  if (!!values) {
                    let [gtCreateTime, ltCreateTime] = [dayjs(values[0]).unix(), dayjs(values[1]).unix(),];
                    queryParams = _.omit({ ...params, page: 1, gt: gtCreateTime, lt: ltCreateTime, }, ["shipping_unit", "payments"]);
                    let rangeTimeConvert = [gtCreateTime, ltCreateTime]?.map((_range) => new Date(_range * 1000));

                    setValueRangeTime(rangeTimeConvert);
                  } else {
                    queryParams = _.omit({ ...params, page: 1 }, ["shipping_unit", "payments", "gt", "lt"]);
                  }
                  history.push(`/order-sales-person/list-order?${queryString.stringify(queryParams)}`);
                }}
                locale={{
                  sunday: "CN",
                  monday: "T2",
                  tuesday: "T3",
                  wednesday: "T4",
                  thursday: "T5",
                  friday: "T6",
                  saturday: "T7",
                  ok: formatMessage({ defaultMessage: "Đồng ý" }),
                  today: formatMessage({ defaultMessage: "Hôm nay" }),
                  yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
                  hours: formatMessage({ defaultMessage: "Giờ" }),
                  minutes: formatMessage({ defaultMessage: "Phút" }),
                  seconds: formatMessage({ defaultMessage: "Giây" }),
                  formattedMonthPattern: "MM/yyyy",
                  formattedDayPattern: "dd/MM/yyyy",
                  // for DateRangePicker
                  last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
                }}
              />
            </div>
            <div className='col-3 tw-px-2' style={{ zIndex: 95 }}>
              <div className='d-flex align-items-center'>
                <ReSelectStandalone
                  options={channelsActive || []}
                  className='w-100 select-report-custom'
                  placeholder={formatMessage({ defaultMessage: 'Chọn sàn' })}
                  isClearable
                  isMulti
                  value={currentChannels}
                  isLoading={loadingStore}
                  onChange={values => {
                    const channelsPush = values?.length > 0 ? _.map(values, 'value')?.join(',') : undefined;
                    history.push(`/order-sales-person/list-order?${queryString.stringify(omit({ ...params, page: 1, channel: channelsPush }, ['stores']))}`.replaceAll('%2C', ','))
                  }}
                  formatOptionLabel={(option) => (
                    <div className="d-flex align-items-center">
                      {!!option.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                      <span>{option.label}</span>
                    </div>
                  )}
                />
              </div>
            </div>
            <div className='col-3 tw-px-2' style={{ zIndex: 95 }}>
              <div className='d-flex align-items-center'>
                <ReSelectStandalone
                  options={optionsStores || []}
                  className='w-100 select-report-custom'
                  placeholder={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
                  isClearable
                  isMulti
                  value={currentStores}
                  isLoading={loadingStore}
                  onChange={values => {
                    const stores = values?.length > 0 ? _.map(values, 'value')?.join(',') : undefined;
                    history.push(`/order-sales-person/list-order?${queryString.stringify({ ...params, page: 1, stores })}`.replaceAll('%2C', ','))
                  }}
                  formatOptionLabel={(option) => (
                    <div className="d-flex align-items-center">
                      {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} alt="" />}
                      <span>{option.label}</span>
                    </div>
                  )}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="form-group row mt-2 mb-0">
          <div className="col-2 pr-0 tw-pr-2" style={{ zIndex: 76 }}>
            <ReSelectStandalone
              options={OPTIONS_SEARCH}
              className="w-100 custom-select-order"
              style={{ borderRadius: 0 }}
              isFilter
              isLoading={loadingStore}
              value={OPTIONS_SEARCH.find((_op) => _op.value == searchType)}
              onChange={(value) => {
                if (!!value) {
                  setSearchType(value.value);
                  history.push(`/order-sales-person/list-order?${queryString.stringify({ ...params, page: 1, search_type: value.value })}`);
                } else {
                  setSearchType(undefined);
                  history.push(`/order-sales-person/list-order?${queryString.stringify({ ...params, page: 1, search_type: undefined })}`);
                }
              }}
              formatOptionLabel={(option) => <div>{option.label}</div>}
            />
          </div>
          <div className="col-4 pl-0 tw-pr-2">
            <Input
              type="text"
              isFilterWithSelect
              placeholder={formatMessage({ defaultMessage: "Tìm đơn hàng" })}
              leftIcon={SearchIcon}
              size="default"
              value={search || ""}
              onChange={(e) => setSearch(e.target.value)}
              onBlur={(e) => history.push(`/order-sales-person/list-order?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`)}
              onKeyDown={(e) => e.keyCode === 13 && history.push(`/order-sales-person/list-order?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`)}
            />
          </div>

          <div className="col-3 tw-px-2" style={{ zIndex: 2 }}>
            <TreePicker
              className="upbase-picker-tree"
              searchable={false}
              data={OPTIONS_WAREHOUSE_FILTER(dataScWareHouse, dataSmeWarehouse)}
              style={{ width: '100%', height: 32 }}
              showIndentLine
              defaultExpandAll
              menuStyle={{ marginTop: 6 }}
              value={currentTreePicker}
              placeholder={formatMessage({ defaultMessage: 'Chọn kho' })}
              onChange={(value) => {
                if (!value) {
                  history.push(`/order-sales-person/list-order?${queryString.stringify(_.omit({ ...params, page: 1 }, ['warehouse_id', 'warehouse_filter']))}`);
                }
              }}
              onSelect={(value) => {
                let queryBuilder;
                if (!!value?.children) {
                  return;
                  // queryBuilder = _.omit({
                  //   ...params,
                  //   page: 1,
                  //   warehouse_filter: value?.value
                  // }, ['warehouse_id'])
                } else {
                  queryBuilder = {
                    ...params,
                    page: 1,
                    warehouse_filter: value?.parent_value,
                    warehouse_id: value?.value
                  }
                }

                history.push(`/order-sales-person/list-order?${queryString.stringify(queryBuilder)}`)
              }}
              renderTreeNode={nodeData => {
                return (
                  <span className="d-flex align-items-center"
                    style={!!nodeData?.children ? { cursor: 'not-allowed' } : {}}
                    onClick={e => {
                      if (!!nodeData?.children) { e.stopPropagation() }
                    }}
                  >
                    {!!nodeData?.children && (
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" color="#ff5629" className="mr-4 bi bi-house-door" viewBox="0 0 16 16">
                        <path d="M8.354 1.146a.5.5 0 0 0-.708 0l-6 6A.5.5 0 0 0 1.5 7.5v7a.5.5 0 0 0 .5.5h4.5a.5.5 0 0 0 .5-.5v-4h2v4a.5.5 0 0 0 .5.5H14a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.146-.354L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293L8.354 1.146ZM2.5 14V7.707l5.5-5.5 5.5 5.5V14H10v-4a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5v4H2.5Z" />
                      </svg>
                    )}
                    <span style={!!nodeData?.children ? { pointerEvents: 'none', color: '#ff5629' } : {}}>{nodeData.label}</span>
                  </span>
                );
              }}
              renderValue={(value, selectedItems, selectedElement) => {
                let labels = [selectedElement];
                if (!!selectedItems?.parent) {
                  labels = [selectedItems?.parent?.label].concat(labels)
                }

                return <div className="d-flex align-items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="mr-4 bi bi-house-door" viewBox="0 0 16 16">
                    <path d="M8.354 1.146a.5.5 0 0 0-.708 0l-6 6A.5.5 0 0 0 1.5 7.5v7a.5.5 0 0 0 .5.5h4.5a.5.5 0 0 0 .5-.5v-4h2v4a.5.5 0 0 0 .5.5H14a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.146-.354L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293L8.354 1.146ZM2.5 14V7.707l5.5-5.5 5.5 5.5V14H10v-4a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5v4H2.5Z" />
                  </svg>
                  <span>{labels[0]}</span>
                  {!!labels[1] && (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" className="mx-2 bi bi-chevron-right" viewBox="0 0 16 16">
                        <path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z" />
                      </svg>
                      <span>{labels[1]}</span>
                    </>
                  )}
                </div>
              }}
            />
          </div>
          <div className="col-3 tw-px-2">
            <Button
              variant="secondary"
              leftIcon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: checkedFilterBoxOrders ? "#ff6d49" : "#40464D" }}>
                <path d="M14 17H5" />
                <path d="M19 7h-9" />
                <circle cx="17" cy="17" r="3" />
                <circle cx="7" cy="7" r="3" />
              </svg>}
              onClick={onToggleDrawer}
            >
              <span>{formatMessage({ defaultMessage: "Lọc nâng cao" })}</span>
            </Button>
          </div>
        </div>

        <div className="mt-1">{filterBlock}</div>
      </Card>

      <div ref={filterSectionRef} style={{ position: "sticky", top: 60, background: "#fff", zIndex: 54 }}>
      <Card className="tw-mt-4">
        <LoadingDialog show={loading || loadingExportTransOrder} />
        <div className="d-flex justify-content-end tw-items-center">
          {/* <div className="d-flex justify-content-start" style={{ gap: 10 }}>
            {loadingListOrderChecking ? (
              <div style={{ display: "flex", alignItems: "center" }}>
                <Skeleton style={{ width: 370, height: 40, borderRadius: 4 }} count={1} />
              </div>
            ) : (
              listOrderCheckingView
            )}
          </div> */}
          <div className="d-flex justify-content-end tw-items-center" style={{ gap: 10 }}>
            {!params?.is_old_order && (
              <AuthorizationWrapper keys={['order_sales_person_create_manual']}>
                <DropdownWrapper
                  variant="primary"
                  toggle={formatMessage({ defaultMessage: "Tạo đơn" })}
                  options={[
                    {
                      label: formatMessage({ defaultMessage: "Tạo đơn" }),
                      onClick: () => history.push({
                        pathname: '/order-sales-person/create-manual',
                        state: { urlRedirect: '/order-sales-person/list-order' }
                      }),
                      className: "mb-1 d-flex",
                    },
                    {
                      label: formatMessage({ defaultMessage: "Tải file đơn hàng" }),
                      onClick: (e) => {
                        e.preventDefault();
                        onShowImportDialog?.();
                      },
                      className: "mb-1 d-flex",
                    },
                  ]}
                />
              </AuthorizationWrapper>
            )}
            <AuthorizationWrapper keys={['order_sales_person_export_file']}>
              <DropdownWrapper
                variant="secondary"
                toggle={formatMessage({ defaultMessage: "Xuất đơn hàng" })}
                options={[
                  {
                    label: formatMessage({ defaultMessage: "Xuất theo bộ lọc" }),
                    onClick: () => mutate({
                      variables: {
                        person_in_charge: user?.email,
                        params_payload: whereCondition,
                        type: TYPE_MY_ORDER,
                      }
                    }),
                    className: "mb-1 d-flex",
                  },
                  {
                    label: formatMessage({ defaultMessage: "Xuất theo tuỳ chọn" }),
                    onClick: () => {
                      if (!ids?.length) {
                        addToast(formatMessage({ defaultMessage: 'Vui lòng chọn đơn hàng' }), { appearance: 'error' });
                      } else {
                        mutate({
                          variables: {
                            person_in_charge: user?.email,
                            type: TYPE_MY_ORDER,
                            object_ids: ids?.map(_ => _?.id),
                          }
                        });
                      }
                    },
                    className: "mb-1 d-flex",
                  },
                ]}
              />
              <DropdownWrapper
                variant="secondary"
                toggle={formatMessage({ defaultMessage: "Xuất giao dịch thanh toán" })}
                options={[
                  {
                    label: formatMessage({ defaultMessage: "Xuất theo bộ lọc" }),
                    onClick: () => mutateExportTransOrder({
                      variables: {
                        person_in_charge: user?.email,
                        params_payload: whereCondition,
                        type: TYPE_ORDER_PAYMENT_EXPORT,
                      }
                    }),
                    className: "mb-1 d-flex",
                  },
                  {
                    label: formatMessage({ defaultMessage: "Xuất theo tuỳ chọn" }),
                    onClick: () => {
                      if (!ids?.length) {
                        addToast(formatMessage({ defaultMessage: 'Vui lòng chọn đơn hàng' }), { appearance: 'error' });
                      } else {
                        mutateExportTransOrder({
                          variables: {
                            person_in_charge: user?.email,
                            type: TYPE_ORDER_PAYMENT_EXPORT,
                            object_ids: ids?.map(_ => _?.id),
                            is_multiple_sheets: null
                          }
                        });
                      }
                    },
                    className: "mb-1 d-flex",
                  },
                ]}
              />
              <Button
                variant="secondary"
                onClick={(e) => {
                  e.preventDefault();
                  history.push('/order-sales-person/history-export-file-sales-person-order');
                }}
              >
                <HistoryRounded />
              </Button>
            </AuthorizationWrapper>
          </div>
        </div>
        <div className="d-flex align-items-center tw-my-4">
          {params?.type === 'pending' && !params?.is_old_order && (
            <>
              <DropdownWrapper
                variant="secondary"
                toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                toggleProps={{ disabled: !ids?.length }}
                options={[
                  { label: formatMessage({ defaultMessage: "Duyệt" }), onClick: async () => await onApprovedManualOrder(ids?.map(_ => _?.order?.id)), className: "mb-1 d-flex", authKeys: ['order_list_approve_order'] },
                  { label: formatMessage({ defaultMessage: "Huỷ đơn" }), onClick: () => onOpenConfirmDialog(ids?.map(item => item?.id)), className: "mb-1 d-flex", condition: check_permission_cancel_order_with_pack_status(user, params?.type) },
                  { label: formatMessage({ defaultMessage: "Thêm ghi chú" }), onClick: () => onSetDataSmeNote?.(), className: "mb-1 d-flex", authKeys: ['order_sales_person_order_add_note'] },
                  { label: formatMessage({ defaultMessage: "Thêm tag" }), onClick: () => addTag?.(ids ?? [], true), className: "mb-1 d-flex", authKeys: ['order_list_add_tag'] },
                ]}
              />
              <div className="ml-4" style={{ fontSize: 14 }}>
                {formatMessage({ defaultMessage: "Đã chọn:" })}{' '}
                <span className={ids?.length > 0 ? 'text-primary' : ''}>{ids?.length || 0} {formatMessage({ defaultMessage: "kiện hàng" })}</span>
              </div>
            </>
          )}
          {params?.type === 'draft' && !params?.is_old_order && (
            <>              
              <DropdownWrapper
                variant="secondary"
                toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                toggleProps={{ disabled: !ids?.length }}
                options={[
                  { label: formatMessage({ defaultMessage: "Chốt đơn" }), onClick: async () => await onConfirmOrder?.(ids?.map(pack => pack?.order?.id ?? pack?.id)), className: "mb-1 d-flex", authKeys: ['confirm_order'] },
                ]}
              />
              <div className="ml-4" style={{ fontSize: 14 }}>
                {formatMessage({ defaultMessage: "Đã chọn:" })}{' '}
                <span className={ids?.length > 0 ? 'text-primary' : ''}>{ids?.length || 0} {formatMessage({ defaultMessage: "kiện hàng" })}</span>
              </div>
            </>
          )}
          {params?.type === 'packed' && !params?.is_old_order && (
            <>              
              {check_permission_cancel_order_with_pack_status(user, params?.type) && (
                <Button
                  variant="secondary"
                  disabled={!ids?.length}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenConfirmDialog(ids?.map(item => item?.id));
                  }}
                >
                  {formatMessage({ defaultMessage: "Huỷ đơn" })}
                </Button>
              )}
              <div className="ml-4" style={{ fontSize: 14 }}>
                {formatMessage({ defaultMessage: "Đã chọn:" })}{' '}
                <span className={ids?.length > 0 ? 'text-primary' : ''}>{ids?.length || 0} {formatMessage({ defaultMessage: "kiện hàng" })}</span>
              </div>
            </>
          )}
          {['ready_to_ship', 'pack_error', 'packing'].includes(params?.type) && !params?.is_old_order && (
            <>
              <DropdownWrapper
                variant="secondary"
                toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                toggleProps={{ disabled: !ids?.length }}
                options={[
                  { label: formatMessage({ defaultMessage: "Huỷ đơn" }), onClick: () => onOpenConfirmDialog(ids?.map(item => item?.id)), className: "mb-1 d-flex", condition: check_permission_cancel_order_with_pack_status(user, params?.type) },
                  { label: formatMessage({ defaultMessage: "Thêm ghi chú" }), onClick: () => onSetDataSmeNote?.(), className: "mb-1 d-flex", authKeys: ['order_sales_person_order_add_note'], condition: params?.type === 'ready_to_ship' },
                  { label: formatMessage({ defaultMessage: "Thêm tag" }), onClick: () => addTag?.(ids ?? [], true), className: "mb-1 d-flex", authKeys: ['order_list_add_tag'] },
                ]}
              />
              <div className="ml-4" style={{ fontSize: 14 }}>
                {formatMessage({ defaultMessage: "Đã chọn:" })}{' '}
                <span className={ids?.length > 0 ? 'text-primary' : ''}>{ids?.length || 0} {formatMessage({ defaultMessage: "kiện hàng" })}</span>
              </div>
            </>
          )}
        </div>

        <div className="d-flex w-100">
          <div style={{ flex: 1 }}>
            <Tab
              tabs={STATUS_PACK_TAB.map((_tab) => {
                const { title, status, sub } = _tab;
                let isActive = 0;
                if (!params.type && !status && sub.length == 0) isActive = 1;
                else if (params.type) {
                  if (status === params?.type) isActive = 1;
                  else {
                    const idx = sub?.findIndex((_sub) => _sub?.status === params?.type);
                    isActive = idx >= 0 ? idx + 1 : 0;
                  }
                }

                const label = !status && sub.length == 0
                  ? title
                  : status != 'NONE_MAP_WAREHOUSE'
                    ? (
                      <>
                        {title}
                        <span className="ml-1">
                          (<OrderCount
                            whereCondition={omit({ ...whereCondition, list_status: sub.length > 0 ? _.map(sub, "status") : [status] }, 'filter_need_map_warehouse')}
                          />)
                        </span>
                      </>
                    )
                    : (
                      <div className="d-flex align-items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="text-danger bi bi-exclamation-triangle-fill mr-2" viewBox="0 0 16 16">
                          <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
                        </svg>
                        <span>{title}</span>
                        <span className="ml-1">
                          (<OrderCount whereCondition={{ ...whereCondition, filter_need_map_warehouse: 1, list_status: [] }} />)
                        </span>
                      </div>
                    );

                return {
                  label,
                  value: status || `tab-${title}`,
                  isActive: () => !!isActive,
                  onClick: () => {
                    setCurrentStatus(title);
                    setIds?.([]);
                    const findedIndexOrderDefault = findIndex(sub, (_sub) => !!_sub?.default);
                    history.push(`/order-sales-person/list-order?${queryString.stringify({
                      ...params,
                      page: 1,
                      type: sub?.length > 0 ? sub[findedIndexOrderDefault]?.status : status,
                    })}`);
                  },
                };
              })}
            />
          </div>
        </div>

        {_.find(STATUS_PACK_TAB, { title: currentStatus })?.sub?.length > 0 && (
          <div
            className="d-flex flex-wrap py-2"
            style={{
              position: "sticky",
              top: 90,
              background: "#fff",
              zIndex: 1,
              gap: 20,
              marginBottom: "5px",
            }}
          >
            {_.find(STATUS_PACK_TAB, { title: currentStatus })?.sub?.map((sub_status, index) => (
              <span
                key={`sub-status-order-${index}`}
                className="py-2 px-6 d-flex justify-content-between align-items-center"
                style={{
                  borderRadius: 20,
                  background: sub_status?.status === params?.type ? "#ff6d49" : "#828282",
                  color: "#fff",
                  cursor: "pointer",
                }}
                onClick={() => {
                  setIds?.([]);
                  history.push(`/order-sales-person/list-order?${queryString.stringify({ ...params, page: 1, type: sub_status?.status })}`);
                }}
              >
                {sub_status?.status == 'connector_channel_error' ? formatMessage({ defaultMessage: 'Lỗi vận hành' }) : sub_status?.name}{' '}
                (<OrderCount
                  whereCondition={{
                    ...whereCondition,
                    list_status: [sub_status?.status],
                  }}
                />)
              </span>
            ))}
          </div>
        )}
      </Card>
      </div>
      <StoreLackOrderDialog
        listOrderCheckingQuantity={listOrderCheckingQuantity}
        show={dialogLackOrder}
        onHide={() => setDialogLackOrder(false)}
      />
    </Fragment>
  );
}
);

export default Filter;
