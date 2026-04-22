import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import { HistoryRounded } from "@material-ui/icons";
import dayjs from "dayjs";
import find from "lodash/find";
import findIndex from "lodash/findIndex";
import map from "lodash/map";
import omit from "lodash/omit";
import sum from "lodash/sum";
import queryString from "querystring";
import React, {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useIntl } from "react-intl";
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { useSelector } from "react-redux";
import { useHistory, useLocation } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import DateRangePicker from "rsuite/DateRangePicker";
import TreePicker from "rsuite/TreePicker";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import DrawerModal from "../../../../../components/DrawerModal";
import mutate_getShipmentLabel from "../../../../../graphql/mutate_getShipmentLabel";
import mutate_scExportOrder from "../../../../../graphql/mutate_scExportOrder";
import LoadingDialog from "../../../FrameImage/LoadingDialog";
import {
  STATUS_PACK_MAIN_ORDER_TAB,
  TYPE_ORDER,
  TYPE_ORDER_MANUAL,
  TYPE_ORDER_PAYMENT_EXPORT,
  check_permission_cancel_order_with_pack_status,
  optionsSearch,
  optionsSearchByTimes
} from "../../OrderUIHelpers";
import { ModalResultShippingFile } from "../../dialog/ModalResultShippingFile";
import StoreLackOrderDialog from "../StoreLackOrderDialog";
import UploadFileShipping from "../../dialog/UploadFileShipping";
import { OPTIONS_ORDER_BY } from "../../order-fulfillment/OrderFulfillmentHelper";
import FilterBlock from "./FilterBlock";
import OrderCountOptm from "./OrderCountOptm";
import OrderFilterDrawer from "./OrderFilterDrawer";
import query_scGetTags from "../../../../../graphql/query_scGetTags";
import query_userGetSubUsers from "../../../../../graphql/query_userGetSubUsers";
import ExportDialog2 from "../../refund-order/ExportDialog2";
import { SOURCE } from "../../source";
import mutate_scExportTransOrder from "../../../../../graphql/mutate_scExportTransOrder";
import query_listOrderCheckingQuantity from "../../../../../graphql/query_listOrderCheckingQuantity";
import Tab from "../../../../../ui/common/Tab";
import Card from "../../../../../ui/common/Card";
import Button from "../../../../../ui/common/Button";
import DropdownWrapper from "../../../../../ui/common/Dropdown";
import { Alert, ReSelectStandalone, Input, RadioButtonGroup } from "../../../../../ui/common";
import { Tooltip as TooltipUI } from "../../../../../ui/common/Tooltip";
import { AlertTriangleIcon, ReloadIcon, SortDownIcon, SortUpIcon } from "../../order-list-batch/icons";
import useTrackingGA4 from "../../../../../hooks/useTrackingGA4";

const SearchIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const OrderFilter = memo(
  ({
    coReloadOrder,
    dataScWareHouse,
    dataSmeWarehouse,
    dataStore,
    ids,
    linkOrdersAutomatic,
    loadingStore,
    onApproveOrder,
    onCancelManualOrder,
    onConfirmDelivery,
    onHandleBuyerCancellationPackage,
    onReloadOrderShipmentParam,
    onRetryShipPackage,
    onRetryWarehouseActionMultiPackage,
    onShipManualOrder,
    pendingLoadCount,
    setDataSmeNote,
    setIds,
    setValueRangeTime,
    typeSearchTime,
    valueRangeTime,
    whereCondition,
    addTag,
    onSetPackageNotPackedProcessed,
    onShowImportDialog,
    filterSectionRef,

  }) => {
    const { trackView } = useTrackingGA4("order_list");
    const location = useLocation();
    const history = useHistory();
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const user = useSelector((state) => state.auth.user);
    const [showExportDialog, setShowExportDialog] = useState(null)

    const params = queryString.parse(location.search.slice(1, 100000));
    const tabManual = params?.list_source == SOURCE.MANUAL;

    const [currentChannels, channelsActive, currentStores, optionsStores] = useMemo(() => {
      const channels = dataStore?.op_connector_channels
      const stores = dataStore?.sc_stores
      const channelsActive = channels?.filter(store => {
        return {
          channelsActive: stores?.some(sa => sa?.connector_channel_code === store?.code)
        }
      });
      let _optionsChannel = channelsActive?.map(_channel => ({
        label: _channel?.name,
        logo: _channel?.logo_asset_url,
        value: _channel?.code
      })) || [];

      let __optionsStores = stores?.flatMap(_store => {
        const channelParams = params?.channel ? params?.channel?.split(',') : null
        const channel = _optionsChannel?.find(cn => cn?.value == _store?.connector_channel_code)
        if (!channelParams) {

          return {
            label: _store?.name,
            logo: channel?.logo,
            value: _store?.id,
            channel: channel?.value
          }
        }
        if (channelParams?.includes(_store?.connector_channel_code)) {
          return {
            label: _store?.name,
            logo: channel?.logo,
            value: _store?.id,
            channel: channel?.value
          }
        }
        return []
      })

      let _currentChannel = !!params?.channel ? _optionsChannel?.filter(_channel => !!_channel?.value && params?.channel?.split(',').some(_param => _param == _channel.value)) : [];
      let _currentStores = !!params?.stores ? __optionsStores?.filter(_stores => !!_stores?.value && params?.stores?.split(',').some(_param => _param == _stores.value)) : [];

      return [_currentChannel, _optionsChannel, _currentStores, __optionsStores];
    }, [dataStore, params.stores, params.channel]);

    const disabledFutureDate = useCallback((date) => {
      const unixDate = dayjs(date).unix();
      const fromDate = dayjs().startOf('day').add(-90, 'day').unix();
      const toDate = !!params?.is_old_order
        ? dayjs().endOf('day').add(-90, 'day').unix()
        : dayjs().endOf("day").add(1, 'day').unix();

      if (params?.search_time_type == 'tts_expired' || params?.search_time_type == 'payment_due_date_at') return unixDate < fromDate
      return !!params?.is_old_order
        ? unixDate > toDate
        : (unixDate < fromDate || unixDate > toDate);
    }, [params?.is_old_order, params?.search_time_type]);

    const [dataImportShipping, setDataImportShipping] = useState();
    const [currentStatus, setCurrentStatus] = useState(STATUS_PACK_MAIN_ORDER_TAB[0]?.title || "");
    const [isOpenDrawer, setOpenDrawer] = useState(false);
    const onToggleDrawer = useCallback(() => {
      trackView({
        page_title: formatMessage({ defaultMessage: 'Tất cả đơn hàng' }) + ' - UpS',
      });
      setOpenDrawer((prev) => !prev)
    }, [setOpenDrawer, trackView, formatMessage]);

    const handleSortDesc = useCallback(() => {
      history.push(`/orders/list?${queryString.stringify({ ...params, page: 1, sort: "desc" })}`);
    }, [history, params]);

    const handleSortAsc = useCallback(() => {
      history.push(`/orders/list?${queryString.stringify({ ...params, page: 1, sort: "asc" })}`);
    }, [history, params]);

    const sortDescBorder = useMemo(
      () => ((!params?.sort || params?.sort == "desc") ? "1px solid #FE5629" : "1px solid #D9D9D9"),
      [params?.sort]
    );
    const sortAscBorder = useMemo(
      () => (params?.sort == "asc" ? "1px solid #FE5629" : "1px solid #D9D9D9"),
      [params?.sort]
    );
    const [search, setSearch] = useState("");
    const [searchType, setSearchType] = useState("ref_order_id");
    const [dialogUploadFileShipping, setDialogUploadFileShipping] = useState(false);
    const [dialogLackOrder, setDialogLackOrder] = useState(false);

    const { data: dataTags } = useQuery(query_scGetTags, { skip: !isOpenDrawer && !params?.tags, })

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

    // Load sub users
    const [optionSubUsers, setOptionSubUsers] = useState([]);
    const [loadingSubUser, setLoadingSubUser] = useState(false);
    const [getSubUsers] = useLazyQuery(query_userGetSubUsers);

    useEffect(() => {
      const onGetSubUser = async () => {
        if (optionSubUsers.length > 0) return;
        const pageSize = 10000;
        let page = 1;
        setLoadingSubUser(true);
        try {
          const { data: dataSubUser } = await getSubUsers({
            variables: {
              page, pageSize
            }
          });
          const _ = dataSubUser?.userGetSubUsers?.items || [];
          setOptionSubUsers(_.map(su => ({ value: su?.username, label: su?.username })));
        } catch (error) {
          console.error('Error loading sub users:', error);
        } finally {
          setLoadingSubUser(false);
        }
      };
      onGetSubUser();
    }, []);

    useEffect(() => {
      setSearch(params.q);
    }, [params.q]);

    useEffect(() => {
      setSearchType(params.search_type || "ref_order_id");
    }, [params.search_type]);

    const checkedFilterBoxOrders = useMemo(() => {
      const KEYS_IN_BOX_SEARCH = ["shipping_unit", "payments", "type_parcel", "print_status", "order_type"];
      let checked = KEYS_IN_BOX_SEARCH?.some((_key) => _key in params);
      return checked;
    }, [location.search]);

    const listOrderCheckingView = useMemo(() => {
      const viewTick = !sum(listOrderCheckingQuantity?.map((order) => order?.local_quantity - order?.seller_quantity)) ? (
        <span className="mx-2">{formatMessage({ defaultMessage: "Tất cả đơn hàng đã được cập nhật" })}</span>
      ) : (
        <>
          <AlertTriangleIcon />
          <span className="mx-2" style={{ color: "#FF0000", fontWeight: "600" }}>
            {formatMessage(
              { defaultMessage: "Cập nhật thiếu đơn hàng ({amount})" },
              { amount: sum(listOrderCheckingQuantity?.map((order) => order?.local_quantity - order?.seller_quantity)) }
            )}
          </span>
        </>
      );
      return (
        <div className="tw-flex tw-items-center tw-gap-1 tw-ml-2">
          <span className="tw-flex tw-items-center">
            <span className="tw-inline-block tw-w-2 tw-h-2 tw-rounded-full tw-bg-green-400"></span>
            {viewTick}
          </span>
          <span className="tw-text-gray-500 tw-font-medium">•</span>
          <span className="mx-1 d-flex align-items-center" style={{ color: "gray" }}>
            {listOrderCheckingQuantity?.length > 0
              ? dayjs(
                listOrderCheckingQuantity?.reduce((a, b) => (a?.updated_at?.localeCompare(b?.updated_at) > 0 ? a : b))?.updated_at
              ).format("HH:mm DD/MM/YYYY")
              : "--"}
          </span>
          <TooltipUI content={formatMessage({ defaultMessage: "Tải đơn hàng" })}>
            <span className="tw-inline-flex tw-cursor-pointer">
              <ReloadIcon className="tw-w-5 tw-h-5" onClick={() => setDialogLackOrder(true)} style={{ cursor: "pointer" }} />
            </span>
          </TooltipUI>
        </div>
      );
    }, [listOrderCheckingQuantity, formatMessage]);

    const OPTIONS_WAREHOUSE_FILTER = [
      {
        value: 1,
        label: formatMessage({ defaultMessage: 'Kho kênh bán' }),
        children: dataScWareHouse?.scGetWarehouses?.filter(wh => wh?.warehouse_type == 1)?.map(wh => ({
          value: wh?.id,
          label: wh?.warehouse_name,
          parent_value: 1
        }))
      },
      {
        value: 2,
        label: formatMessage({ defaultMessage: 'Kho vật lý' }),
        children: dataSmeWarehouse?.smeWarehouse?.data?.map(wh => ({
          value: wh?.id,
          label: wh?.name,
          parent_value: 2
        }))
      },
    ];

    const [getShipmentLabel, { loading: loadingGetShipmentLabel }] = useMutation(mutate_getShipmentLabel);
    const [mutate, { loading: loadingExportOrder }] = useMutation(mutate_scExportOrder, {
      onCompleted: (data) => {
        if (data?.scExportOrder?.success == 1) {
          addToast(formatMessage({ defaultMessage: 'Gửi yêu cầu xuất đơn hàng thành công' }), { appearance: 'success' });
          history.push(`/orders/export-histories?type=${params?.list_source || "platform"}`)
        } else {
          addToast(data?.scExportOrder?.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công" }), { appearance: 'error' });
        }
      },
      onError: (e) => {
        addToast(e.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công." }), { appearance: 'error' });
      }
    })

    const [mutateExportTransOrder, { loading: loadingExportTransOrder }] = useMutation(mutate_scExportTransOrder, {
      onCompleted: (data) => {
        if (data?.scExportTransOrder?.success == 1) {
          addToast(formatMessage({ defaultMessage: 'Gửi yêu cầu xuất giao dịch thanh toán thành công' }), { appearance: 'success' });
          history.push(`/orders/export-histories`)
        } else {
          addToast(data?.scExportTransOrder?.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất giao dịch thanh toán không thành công" }), { appearance: 'error' });
        }
      },
      onError: (e) => {
        addToast(e.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất giao dịch thanh toán không thành công." }), { appearance: 'error' });
      }
    })

    useMemo(() => {
      setValueRangeTime([new Date(dayjs().subtract(6, "day").startOf("day")), new Date(dayjs().startOf("day"))]);
      history.push(`/orders/list?${queryString.stringify({ ...params, gt: dayjs().subtract(6, "day").startOf("day").unix(), lt: dayjs().endOf("day").unix() })}`)
    }, [params?.list_source]);

    useMemo(() => {
      if (!params?.gt || !params?.lt) {
        setValueRangeTime(null);
        return;
      };

      let rangeTimeConvert = [params?.gt, params?.lt]?.map((_range) => new Date(_range * 1000));
      setValueRangeTime(rangeTimeConvert);
    }, [params?.gt, params?.lt]);

    useMemo(() => {
      if (!params.type) {
        setCurrentStatus(STATUS_PACK_MAIN_ORDER_TAB[0]?.title);
      }

      let findedStatus = find(STATUS_PACK_MAIN_ORDER_TAB, { status: params?.type }) || find(STATUS_PACK_MAIN_ORDER_TAB, (_status) => _status?.sub?.some((_sub) => _sub?.status === params?.type));
      setCurrentStatus(findedStatus?.title);
    }, [params?.type]);

    const currentTreePicker = useMemo(() => {
      if (!!params?.warehouse_id) return Number(params?.warehouse_id);
      if (!!params?.warehouse_filter) return Number(params?.warehouse_filter);

      return null
    }, [params?.warehouse_id, params?.warehouse_filter]);

    const onGetShipmentLabel = async () => {
      let variables = {
        list_package_id: ids?.map(_id => _id?.id),
        connector_channel_code: ids?.[0]?.connector_channel_code,
        store_id: ids?.[0]?.store_id
      }

      let { data } = await getShipmentLabel({
        variables: variables
      });

      setIds([]);
      if (!!data?.getShipmentLabel?.success) {
        addToast(formatMessage({ defaultMessage: 'Hệ thống đang thực hiện lấy vận đơn từ sàn. Vui lòng chờ trong ít phút sau đó tải lại trang' }), { appearance: 'success' });
      } else {
        addToast(formatMessage({ defaultMessage: 'Xử lý hàng hàng loạt thất bại' }), { appearance: 'error' });
      }
    }

    return (
      <Fragment>
        <LoadingDialog show={loadingGetShipmentLabel || loadingExportOrder || loadingExportTransOrder} />
        <DrawerModal
          open={isOpenDrawer}
          onClose={onToggleDrawer}
          direction="right"
          size={500}
          enableOverlay={true}
        >
          {isOpenDrawer && <OrderFilterDrawer
            isOpenDrawer={isOpenDrawer}
            onToggleDrawer={onToggleDrawer}
            dataStore={dataStore}
            whereCondition={whereCondition}
            dataTags={dataTags}
            optionSubUsers={optionSubUsers}
            loadingSubUser={loadingSubUser}
          />}
        </DrawerModal>

        <Card className="tw-mt-2 tw-pb-0">
          <div className="row">
            <div className="col-2 mr-0 pr-0" style={{ zIndex: 95 }}>
              <ReSelectStandalone
                isFilter
                options={optionsSearchByTimes}
                className="w-100 custom-select-order"
                isLoading={loadingStore}
                style={{ padding: 0 }}
                value={optionsSearchByTimes.find(
                  (_op) => _op.value == typeSearchTime
                )}
                onChange={(value) => {
                  if (!!value) {
                    history.push(`${location.pathname}?${queryString.stringify({ ...params, search_time_type: value.value })}`);
                  }
                }}
                formatOptionLabel={(option, labelMeta) => {
                  return <div>{option.label}</div>;
                }}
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
                    let [gtCreateTime, ltCreateTime] = [
                      dayjs(values[0]).second(0).unix(),
                      dayjs(values[1]).second(59).unix(),
                    ];
                    queryParams = omit({ ...params, page: 1, gt: gtCreateTime, lt: ltCreateTime }, ["shipping_unit", "payments"]);
                    let rangeTimeConvert = [gtCreateTime, ltCreateTime]?.map((_range) => new Date(_range * 1000));
                    setValueRangeTime(rangeTimeConvert);
                  } else {
                    queryParams = omit({ ...params, page: 1 }, ["shipping_unit", "payments", "gt", "lt"]);
                  }
                  history.push(`/orders/list?${queryString.stringify(queryParams)}`);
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
                  options={channelsActive?.filter(cn => tabManual || cn?.value != 'other')}
                  className='w-100 select-report-custom'
                  placeholder={formatMessage({ defaultMessage: 'Chọn sàn' })}
                  isClearable
                  isMulti
                  value={currentChannels}
                  isLoading={loadingStore}
                  onChange={values => {
                    const channelsPush = values?.length > 0 ? map(values, 'value')?.join(',') : undefined;
                    history.push(`/orders/list?${queryString.stringify(omit({ ...params, page: 1, channel: channelsPush }, ['stores']))}`.replaceAll('%2C', '\,'))
                  }}
                  formatOptionLabel={(option, labelMeta) => {
                    return <div className="d-flex align-items-center">
                      {!!option.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                      <span>{option.label}</span>
                    </div>
                  }}
                />
              </div>
            </div>
            <div className='col-3 tw-px-2' style={{ zIndex: 95 }}>
              <div className='d-flex align-items-center'>
                <ReSelectStandalone
                  options={optionsStores?.filter(store => tabManual || store?.channel != 'other')}
                  className='w-100 select-report-custom'
                  placeholder={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
                  isClearable
                  isMulti
                  value={currentStores}
                  isLoading={loadingStore}
                  onChange={values => {
                    const stores = values?.length > 0 ? map(values, 'value')?.join(',') : undefined;
                    history.push(`/orders/list?${queryString.stringify({ ...params, page: 1, stores: stores })}`.replaceAll('%2C', '\,'))
                  }}
                  formatOptionLabel={(option, labelMeta) => {
                    return <div className="d-flex align-items-center">
                      {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                      <span>{option.label}</span>
                    </div>
                  }}
                />
              </div>
            </div>
          </div>

          <div className="form-group row mt-2 tw-mb-1">
            <div className="col-2 pr-0 tw-pr-2" style={{ zIndex: 76 }}>
              <ReSelectStandalone
                isFilter
                options={optionsSearch}
                className="w-100 custom-select-order"
                style={{ borderRadius: 0 }}
                isLoading={loadingStore}
                value={optionsSearch.find((_op) => _op.value == searchType)}
                onChange={(value) => {
                  setSearchType(value);
                  if (!!value) {
                    history.push(`/orders/list?${queryString.stringify({ ...params, page: 1, search_type: value.value, })}`);
                  } else {
                    history.push(`/orders/list?${queryString.stringify({ ...params, page: 1, search_type: undefined, })}`);
                  }
                }}
                formatOptionLabel={(option, labelMeta) => {
                  return <div>{option.label}</div>;
                }}
              />
            </div>
            <div className="col-4 pl-0 tw-pr-2">
              {['ref_order_id', 'tracking_number', 'sku', 'system_package_number'].includes(searchType) ? (
                <TooltipUI
                  content={formatMessage(
                    { defaultMessage: "Tìm 1 hoặc nhiều {option}, cách nhau bởi dấu \",\" hoặc dấu cách" },
                    { option: optionsSearch.find(op => op.value == searchType)?.label || '' }
                  )}
                >
                  <span className="tw-inline-block tw-w-full">
                    <Input
                      type="text"
                      isFilterWithSelect
                      placeholder={formatMessage({ defaultMessage: "Tìm đơn hàng" })}
                      leftIcon={SearchIcon}
                      size="default"
                      value={search || ""}
                      onChange={(e) => setSearch(e.target.value)}
                      onBlur={(e) => history.push(`/orders/list?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`)}
                      onKeyDown={(e) => e.keyCode === 13 && history.push(`/orders/list?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`)}
                    />
                  </span>
                </TooltipUI>
              ) : (
                <Input
                  type="text"
                  isFilterWithSelect
                  placeholder={formatMessage({ defaultMessage: "Tìm đơn hàng" })}
                  leftIcon={SearchIcon}
                  size="default"
                  value={search || ""}
                  onChange={(e) => setSearch(e.target.value)}
                  onBlur={(e) => history.push(`/orders/list?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`)}
                  onKeyDown={(e) => e.keyCode === 13 && history.push(`/orders/list?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`)}
                />
              )}
            </div>

            <div className="col-3 tw-px-2" style={{ zIndex: 2 }}>
              <TreePicker
                className="upbase-picker-tree"
                searchable={false}
                data={OPTIONS_WAREHOUSE_FILTER}
                style={{ width: '100%', height: 32 }}
                showIndentLine
                defaultExpandAll
                menuStyle={{ marginTop: 6 }}
                value={currentTreePicker}
                placeholder={formatMessage({ defaultMessage: 'Chọn kho' })}
                onChange={(value) => {
                  if (!value) {
                    history.push(`/orders/list?${queryString.stringify(omit({ ...params, page: 1, }, ['warehouse_id', 'warehouse_filter']))}`);
                  }
                }}
                onSelect={(value) => {
                  let queryBuilder;
                  if (!!value?.children) {
                    return;
                  } else {
                    queryBuilder = {
                      ...params,
                      page: 1,
                      warehouse_filter: value?.parent_value,
                      warehouse_id: value?.value
                    }
                  }

                  history.push(`/orders/list?${queryString.stringify(queryBuilder)}`)
                }}
                renderTreeNode={nodeData => {
                  return (
                    <span
                      className="d-flex align-items-center"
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

          <div className="mt-4"><FilterBlock dataTags={dataTags} optionSubUsers={optionSubUsers} /></div>
        </Card>
        <div ref={filterSectionRef} style={{ position: "sticky", top: 60, background: "#fff", zIndex: 54 }}>
          <Card className="tw-mt-4" hideScrollbar>
            <div className="d-flex justify-content-between tw-items-center">
              <div className="d-flex justify-content-start" style={{ gap: 10 }}>
                {loadingListOrderChecking ? (
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <Skeleton style={{ width: 370, height: 40, borderRadius: 4 }} count={1} />
                  </div>
                ) : (
                  listOrderCheckingView
                )}
              </div>
              <div className="d-flex justify-content-end tw-items-center" style={{ gap: 10 }}>
                {tabManual && ['ready_to_ship', 'pending'].includes(params?.type) && (
                  <Button
                    variant="secondary"
                    onClick={() => setDialogUploadFileShipping(true)}
                  >
                    {formatMessage({ defaultMessage: 'Tải file vận chuyển' })}
                  </Button>
                )}
                {!params?.is_old_order && tabManual && (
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
                            onShowImportDialog();
                          },
                          className: "mb-1 d-flex",
                        },
                      ]}
                    />
                  </AuthorizationWrapper>
                )}
                <AuthorizationWrapper keys={['order_list_order_export']}>
                  <DropdownWrapper
                    variant="secondary"
                    toggle={formatMessage({ defaultMessage: "Xuất đơn hàng" })}
                    options={[
                      {
                        label: formatMessage({ defaultMessage: "Xuất theo bộ lọc" }),
                        onClick: () => {
                          setShowExportDialog({
                            person_in_charge: user?.email,
                            params_payload: whereCondition,
                            type: tabManual ? TYPE_ORDER_MANUAL : TYPE_ORDER,
                          });
                        },
                        className: "mb-1 d-flex",
                      },
                      {
                        label: formatMessage({ defaultMessage: "Xuất theo tuỳ chọn" }),
                        onClick: () => {
                          if (!ids?.length) {
                            addToast(formatMessage({ defaultMessage: 'Vui lòng chọn đơn hàng' }), { appearance: 'error' });
                          } else {
                            const storeIds = Array.from(new Set(
                              ids?.map(_ => _?.store_id)?.filter(id => id != null && id != undefined)
                            ));
                            mutate({
                              variables: {
                                person_in_charge: user?.email,
                                type: tabManual ? TYPE_ORDER_MANUAL : TYPE_ORDER,
                                object_ids: ids?.map(_ => _?.id),
                                ...(storeIds && { params_payload: { list_store: storeIds || [] } }),
                                is_multiple_sheets: null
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
                        onClick: () => {
                          mutateExportTransOrder({
                            variables: {
                              person_in_charge: user?.email,
                              params_payload: whereCondition,
                              type: TYPE_ORDER_PAYMENT_EXPORT,
                            }
                          });
                        },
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
                      history.push(`/orders/export-histories?${queryString.stringify({
                        type: params?.list_source || "platform",
                      })}`);
                    }}
                  >
                    <HistoryRounded />
                  </Button>
                </AuthorizationWrapper>
                {!params?.is_old_order && !tabManual && (
                  <AuthorizationWrapper keys={['refund_order_import_warehouse']}>
                    <span
                      className="tw-mx-1 tw-flex-shrink-0 tw-self-stretch tw-h-5 tw-mt-2"
                      style={{ width: 1, backgroundColor: 'rgba(0,0,0,0.25)' }}
                      aria-hidden
                    />
                    <Button
                      onClick={(e) => {
                        e.preventDefault();
                        history.push("/orders/list-batch");
                      }}
                    >
                      {formatMessage({ defaultMessage: "Xử lý hàng loạt" })}
                    </Button>
                  </AuthorizationWrapper>
                )}
              </div>
            </div>
            <div className={`d-flex align-items-center py-4 justify-content-between`}>
              {!tabManual && <div className="d-flex align-items-center">
                <div>
                  {(['pending', 'ready_to_ship', 'shipment_pending', 'pickup_retry', 'wait_shipping_carrier', 'in_cancel', 'warehouse_error']?.includes(params?.type)
                    || !params?.type) && (
                      <DropdownWrapper
                        variant="secondary"
                        toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                        toggleProps={{
                          disabled: !ids.length,
                        }}
                        options={[
                          {
                            label: formatMessage({ defaultMessage: "Tải lại" }),
                            onClick: () => coReloadOrder(ids.map((_ord) => ({ scId: _ord?.order?.id, refId: _ord?.order?.ref_id })), true),
                            className: "mb-1 d-flex",
                          },
                          {
                            label: formatMessage({ defaultMessage: "Đẩy lại đơn" }),
                            onClick: () => onRetryWarehouseActionMultiPackage(ids.map((_ord) => _ord?.id)),
                            className: "mb-1 d-flex",
                            authKeys: ['order_list_retry_warehouse'],
                            condition: params?.type == 'warehouse_error',
                          },
                          {
                            label: formatMessage({ defaultMessage: "Đồng ý huỷ" }),
                            onClick: () => onHandleBuyerCancellationPackage(ids.map((_ord) => _ord?.id), 'ACCEPT', true),
                            className: "mb-1 d-flex",
                            authKeys: ['order_list_order_handle_cancel'],
                            condition: params?.type == 'in_cancel',
                          },
                          {
                            label: formatMessage({ defaultMessage: "Từ chối huỷ" }),
                            onClick: () => onHandleBuyerCancellationPackage(ids.map((_ord) => _ord?.id), 'REJECT', true),
                            className: "mb-1 d-flex",
                            authKeys: ['order_list_order_handle_cancel'],
                            condition: params?.type == 'in_cancel',
                          },
                          {
                            label: formatMessage({ defaultMessage: "Tải lại vận đơn" }),
                            onClick: onGetShipmentLabel,
                            className: "mb-1 d-flex",
                            condition: params?.type == 'shipment_pending',
                          },
                          {
                            label: formatMessage({ defaultMessage: "Tìm lại tài xế" }),
                            onClick: () => onRetryShipPackage(ids.map((_ord) => _ord?.id), true),
                            className: "mb-1 d-flex",
                            authKeys: ['order_list_order_retry_ship'],
                            condition: params?.type == 'pickup_retry',
                          },
                          {
                            label: formatMessage({ defaultMessage: "Tải thông tin lấy hàng" }),
                            onClick: () => onReloadOrderShipmentParam(ids.map((_ord) => _ord?.order?.id), true),
                            className: "mb-1 d-flex",
                            authKeys: ['order_list_order_reload_shipment'],
                            condition: params?.type == 'wait_shipping_carrier',
                          },
                          {
                            label: formatMessage({ defaultMessage: "Tự động liên kết đơn" }),
                            onClick: () => linkOrdersAutomatic((ids ?? []).map(_ => _?.id)?.filter(_ => !!_)),
                            className: "mb-1 d-flex",
                            authKeys: ['order_list_auto_link'],
                            condition: !params?.type,
                          },
                          {
                            label: formatMessage({ defaultMessage: "Thêm tag" }),
                            onClick: () => addTag(ids ?? [], true),
                            className: "mb-1 d-flex",
                            authKeys: ['order_list_add_tag'],
                          },
                          {
                            label: formatMessage({ defaultMessage: "Thêm ghi chú" }),
                            onClick: () => setDataSmeNote(() => ({
                              id: ids.filter(id => ['READY_TO_SHIP', 'PENDING']?.includes(id?.order?.status))?.map(item => item?.order?.id),
                              smeNote: ''
                            })),
                            className: "mb-1 d-flex",
                            authKeys: ['order_list_order_update_note'],
                            condition: !['shipment_pending', 'pickup_retry', 'wait_shipping_carrier', 'warehouse_error'].includes(params?.type) && !!params?.type,
                          },
                          {
                            label: formatMessage({ defaultMessage: "Duyệt" }),
                            onClick: async () => await onApproveOrder(ids?.map(_ => _?.order?.id)),
                            className: "mb-1 d-flex",
                            authKeys: ['order_list_approve_order'],
                            condition: params?.type == "pending" && !tabManual,
                          },
                        ]}
                      />
                    )}
                </div>
                {!['pending', 'ready_to_ship', 'shipment_pending', 'pickup_retry', 'wait_shipping_carrier', 'in_cancel', 'warehouse_error', 'warning_not_packed']?.includes(params?.type) && !!params?.type && (
                  <Button
                    variant="secondary"
                    onClick={() => coReloadOrder(ids.map((_ord) => ({ scId: _ord?.order?.id, refId: _ord?.order?.ref_id })), true)}
                    disabled={ids?.length == 0}
                  >
                    {formatMessage({ defaultMessage: "Tải lại" })}
                  </Button>
                )}
                {['warning_not_packed']?.includes(params?.type) && !!params?.type && (
                  <AuthorizationWrapper keys={['order_list_process_warning_not_packed']}>
                    <Button
                      variant="secondary"
                      onClick={() => onSetPackageNotPackedProcessed(ids.map((_ord) => _ord?.id))}
                      disabled={ids?.length == 0}
                    >
                      {formatMessage({ defaultMessage: "Xác nhận xử lý" })}
                    </Button>
                  </AuthorizationWrapper>
                )}
                <div className="ml-4 tw-text-body tw-font-normal" style={{ fontSize: 14 }}>
                  <span className="tw-text-body">{formatMessage({ defaultMessage: "Đã chọn:" })} </span>
                  <span className={(ids?.length ?? 0) > 0 ? "tw-text-primary" : "tw-text-body"}>
                    {ids?.length ?? 0} {formatMessage({ defaultMessage: "kiện hàng" })}
                  </span>
                </div>
              </div>}

              {tabManual && <div className="d-flex align-items-center">
                <div>
                  {['pending', 'ready_to_ship', 'pack_error', 'packing', 'packed']?.includes(params?.type) && (
                    <DropdownWrapper
                      variant="secondary"
                      toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                      toggleProps={{
                        disabled: !ids.length,
                      }}
                      options={[
                        {
                          label: formatMessage({ defaultMessage: "Duyệt" }),
                          onClick: async () => await onApproveOrder(ids?.map(_ => _?.order?.id)),
                          className: "mb-1 d-flex",
                          authKeys: ['order_list_approve_order'],
                          condition: ['pending']?.includes(params?.type),
                        },
                        {
                          label: formatMessage({ defaultMessage: "Huỷ đơn" }),
                          onClick: () => onCancelManualOrder(ids?.map(item => item?.id)),
                          className: "mb-1 d-flex",
                          condition: check_permission_cancel_order_with_pack_status(user, params?.type),
                        },
                        {
                          label: formatMessage({ defaultMessage: "Thêm ghi chú" }),
                          onClick: () => setDataSmeNote(() => ({
                            id: ids.filter(id => ['READY_TO_SHIP', 'PENDING']?.includes(id?.order?.status))?.map(item => item?.order?.id),
                            smeNote: ''
                          })),
                          className: "mb-1 d-flex",
                          authKeys: ['order_list_order_update_note'],
                          condition: ['pending', 'ready_to_ship']?.includes(params?.type),
                        },
                        {
                          label: formatMessage({ defaultMessage: "Giao hàng" }),
                          onClick: () => onShipManualOrder(ids?.map(item => item?.id), true),
                          className: "mb-1 d-flex",
                          authKeys: ['order_list_order_ship'],
                          condition: ['packed']?.includes(params?.type),
                        },
                      ]}
                    />
                  )}
                </div>
                {['warning_not_packed']?.includes(params?.type) && !!params?.type && (
                  <AuthorizationWrapper keys={['order_list_process_warning_not_packed']}>
                    <Button
                      onClick={() => onSetPackageNotPackedProcessed(ids.map((_ord) => _ord?.id))}
                      disabled={ids?.length == 0}
                      className="mr-3"
                    >
                      {formatMessage({ defaultMessage: "Xác nhận xử lý" })}
                    </Button>
                  </AuthorizationWrapper>
                )}
                {params?.type == 'warehouse_error' && (
                  <AuthorizationWrapper keys={['order_list_retry_warehouse']}>
                    <Button
                      onClick={() => onRetryWarehouseActionMultiPackage(ids?.map(item => item?.id))}
                      disabled={ids?.length == 0}
                      className="mr-3"
                    >
                      {formatMessage({ defaultMessage: "Đẩy lại đơn" })}
                    </Button>
                  </AuthorizationWrapper>
                )}
                {params?.type == 'pickup_retry' && (
                  <AuthorizationWrapper keys={['order_list_order_retry_ship']}>
                    <Button
                      onClick={() => onRetryShipPackage(ids?.map(item => item?.id))}
                      disabled={ids?.length == 0}
                      className="mr-3"
                    >
                      {formatMessage({ defaultMessage: "Tìm lại tài xế" })}
                    </Button>
                  </AuthorizationWrapper>
                )}
                <AuthorizationWrapper keys={["order_list_order_ship"]}>
                  {['shipping']?.includes(params?.type) && (
                    <Button
                      onClick={() => onConfirmDelivery(ids?.map(item => item?.id))}
                      disabled={ids?.length == 0}
                      className="mr-3"
                    >
                      {formatMessage({ defaultMessage: "Xác nhận giao hàng" })}
                    </Button>
                  )}
                </AuthorizationWrapper>
                {['pending', 'ready_to_ship', 'shipping', 'packed', 'pack_error', 'packing', 'pickup_retry', 'warehouse_error', 'warning_not_packed']?.includes(params?.type) &&
                  <div className="ml-4 tw-text-body tw-font-normal" style={{ fontSize: 14 }}>
                    <span className="tw-text-body">{formatMessage({ defaultMessage: "Đã chọn:" })} </span>
                    <span className={(ids?.length ?? 0) > 0 ? "tw-text-primary" : "tw-text-body"}>
                      {ids?.length ?? 0} {formatMessage({ defaultMessage: "kiện hàng" })}
                    </span>
                  </div>}
              </div>}

              <div className="d-flex justify-content-end align-items-center">
                <div className='mr-3' style={{ width: '130px', textAlign: 'right' }}>
                  {formatMessage({ defaultMessage: 'Sắp xếp theo' })}:
                </div>
                <div style={{ width: '250px' }} className="mr-3">
                  <ReSelectStandalone
                    className="w-100"
                    value={OPTIONS_ORDER_BY?.find(item => item?.value == (params?.order_by || 'order_at'))}
                    options={OPTIONS_ORDER_BY}
                    onChange={value => {
                      history.push(`/orders/list?${queryString.stringify({
                        ...params,
                        page: 1,
                        order_by: value?.value
                      })}`)
                    }}
                  />
                </div>
                <div onClick={handleSortDesc} style={{ height: '34px', width: '34px', cursor: 'pointer', border: sortDescBorder, borderRadius: 4 }} className="justify-content-center d-flex align-items-center mr-3">
                  <SortDownIcon />
                </div>

                <div onClick={handleSortAsc} style={{ height: '34px', width: '34px', cursor: 'pointer', border: sortAscBorder, borderRadius: 4 }} className="justify-content-center d-flex align-items-center">
                  <SortUpIcon />
                </div>
              </div>
            </div>
            <div className="d-flex w-100">
              <div style={{ flex: 1 }}>
                <Tab
                  tabs={STATUS_PACK_MAIN_ORDER_TAB
                    .filter(_tab => tabManual || _tab.status != 'draft')
                    .map((_tab, idx) => {
                      const { title, status, sub } = _tab;
                      const tabValue = status !== undefined && status !== '' ? status : `tab-${idx}`;
                      let isActive = 0;
                      if (!params.type && !status && sub.length == 0) isActive = 1;
                      else if (params.type) {
                        if (status === params?.type) isActive = 1;
                        else {
                          isActive = 1 + sub?.findIndex((_sub) => _sub?.status === params?.type);
                        }
                      }

                      const label = !status && sub.length == 0
                        ? title
                        : status != 'NONE_MAP_WAREHOUSE'
                          ? (
                            <OrderCountOptm
                              title={title}
                              whereCondition={omit({ ...whereCondition, list_status: sub.length > 0 ? map(sub, "status") : [status] }, ['filter_need_map_warehouse', 'wait_shipping_carrier', "not_process_wh"])}
                              pending={pendingLoadCount}
                              isActive={isActive}
                            />
                          )
                          : (
                            <div className="d-flex align-items-center">
                              <OrderCountOptm
                                icon={true}
                                title={title}
                                whereCondition={omit({ ...whereCondition, filter_need_map_warehouse: 1, list_status: [] }, ['wait_shipping_carrier', 'not_process_wh'])}
                                pending={pendingLoadCount}
                                isActive={isActive}
                              />
                            </div>
                          );

                      return {
                        label,
                        value: tabValue,
                        isActive: () => !!isActive,
                        onClick: () => {
                          setCurrentStatus(title);
                          const findedIndexOrderDefault = findIndex(sub, (_sub) => !!_sub?.default);
                          if (!isActive) { setIds([]) }
                          history.push(`/orders/list?${queryString.stringify({
                            ...params,
                            page: 1,
                            type: sub?.length > 0 ? sub[findedIndexOrderDefault].status : status,
                          })}`);
                        },
                      };
                    })}
                />
              </div>
            </div>
            {params?.type == 'NONE_MAP_WAREHOUSE' && (
              <div
                className="d-flex align-items-center flex-wrap py-2"
                style={{
                  position: "sticky",
                  top: 90,
                  background: "#fff",
                  zIndex: 1,
                  marginBottom: "5px",
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" color="#00DB6D" width="16" height="16" fill="currentColor" className="bi bi-lightbulb mr-2" viewBox="0 0 16 16">
                  <path d="M2 6a6 6 0 1 1 10.174 4.31c-.203.196-.359.4-.453.619l-.762 1.769A.5.5 0 0 1 10.5 13a.5.5 0 0 1 0 1 .5.5 0 0 1 0 1l-.224.447a1 1 0 0 1-.894.553H6.618a1 1 0 0 1-.894-.553L5.5 15a.5.5 0 0 1 0-1 .5.5 0 0 1 0-1 .5.5 0 0 1-.46-.302l-.761-1.77a1.964 1.964 0 0 0-.453-.618A5.984 5.984 0 0 1 2 6zm6-5a5 5 0 0 0-3.479 8.592c.263.254.514.564.676.941L5.83 12h4.342l.632-1.467c.162-.377.413-.687.676-.941A5 5 0 0 0 8 1z" />
                </svg>
                <span className="fs-14" style={{ color: '#00DB6D' }}>
                  {formatMessage({ defaultMessage: 'Tiến hành cấu hình liên kết kho vật lý tương ứng rồi tải lại đơn hàng, hệ thống sẽ tự động thiết lập kho xử lý cho đơn hàng' })}
                </span>
              </div>
            )}
            {(() => {
              const subStatuses = find(STATUS_PACK_MAIN_ORDER_TAB, { title: currentStatus })?.sub
                ?.filter(item => !tabManual || !['cancelled', 'in_cancel'].includes(item?.status))
                ?.filter(item => tabManual ? item?.status != 'wait_shipping_carrier' : true) || [];
              if (subStatuses.length === 0) return null;
              const subStatusOptions = subStatuses.map((sub_status) => {
                const isStatusPack = ['wait_shipping_carrier', 'ready_to_ship'].includes(sub_status?.status);
                const is_not_process_wh = ['not_process_wh_0', 'not_process_wh_1'].includes(sub_status?.status);
                const isActive = sub_status?.status == params?.type ? 1 : 0;
                return {
                  value: sub_status?.status,
                  label: tabManual && sub_status?.status == 'connector_channel_error'
                    ? formatMessage({ defaultMessage: 'Lỗi vận hành' }) : sub_status?.name,
                  secondaryLabel: (
                    <OrderCountOptm
                      isActive={isActive}
                      title=""
                      pending={pendingLoadCount}
                      whereCondition={omit({
                        ...whereCondition,
                        ...(isStatusPack ? {
                          wait_shipping_carrier: sub_status?.status == 'wait_shipping_carrier' ? 1 : 2,
                        } : {}),
                        ...(sub_status?.status == "not_process_wh_0" ? { not_process_wh: 0, filter_need_map_warehouse: 1 } : {}),
                        ...(sub_status?.status == "not_process_wh_1" ? { not_process_wh: 1, filter_need_map_warehouse: 1 } : {}),
                        list_status: is_not_process_wh ? [] : [sub_status?.status == 'wait_shipping_carrier' ? 'ready_to_ship' : sub_status?.status],
                      }, [isStatusPack ? '' : 'wait_shipping_carrier', is_not_process_wh ? '' : "not_process_wh"])}
                    />
                  ),
                };
              });
              return (
                <div
                  className="py-2"
                  style={{
                    position: "sticky",
                    top: 90,
                    background: "#fff",
                    zIndex: 1,
                    marginBottom: "5px",
                  }}
                >
                  <RadioButtonGroup
                    name="order-sub-status"
                    options={subStatusOptions}
                    value={params?.type}
                    gap="20px"
                    onChange={(newType) => {
                      if (newType !== params?.type) setIds([]);
                      history.push(`/orders/list?${queryString.stringify({ ...params, page: 1, type: newType })}`);
                    }}
                  />
                </div>
              );
            })()}
          </Card>
        </div>
        {showExportDialog && <ExportDialog2
          show={showExportDialog}
          onHide={() => setShowExportDialog(null)}
          mutate={mutate}
          loading={loadingExportOrder}
        />}
        <ModalResultShippingFile onHide={() => setDataImportShipping(null)} dataImport={dataImportShipping} />
        <StoreLackOrderDialog
          listOrderCheckingQuantity={listOrderCheckingQuantity}
          show={dialogLackOrder}
          onHide={() => setDialogLackOrder(false)}
        />
        <UploadFileShipping setDataImportShipping={setDataImportShipping} show={dialogUploadFileShipping} onHide={() => setDialogUploadFileShipping(false)} />
      </Fragment>
    );
  }
);

export default OrderFilter;