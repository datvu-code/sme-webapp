import React, { Fragment, memo, useCallback, useEffect, useMemo, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { useMutation } from "@apollo/client";
import queryString from "querystring";
import { OPTIONS_SOURCE_ORDER, STATUS_PACK_TAB, TYPE_OLD_ORDER, TYPE_ORDER_PAYMENT_EXPORT, OPTION_IS_PAID } from "../../OrderUIHelpers";
import OrderCount from "./OrderCount";
import { omit, find, map, findIndex } from "lodash";
import DateRangePicker from "rsuite/DateRangePicker";
import dayjs from "dayjs";
import { HistoryRounded } from "@material-ui/icons";
import DrawerModal from "../../../../../components/DrawerModal";
import OrderFilterDrawer from "./OrderFilterDrawer";
import { useIntl } from "react-intl";
import 'react-loading-skeleton/dist/skeleton.css'
import TreePicker from "rsuite/TreePicker";
import { useQuery } from "@apollo/client";
import query_coGetPaymentMethods from "../../../../../graphql/query_coGetPaymentMethods";
import { useSelector } from "react-redux";
import mutate_scExportOrder from "../../../../../graphql/mutate_scExportOrder";
import { useToasts } from "react-toast-notifications";
import ExportDialog2 from "../../refund-order/ExportDialog2";
import mutate_scExportTransOrder from "../../../../../graphql/mutate_scExportTransOrder";
import LoadingDialog from "../../../FrameImage/LoadingDialog";
import Tab from "../../../../../ui/common/Tab";
import Card from "../../../../../ui/common/Card";
import Button from "../../../../../ui/common/Button";
import DropdownWrapper from "../../../../../ui/common/Dropdown";
import { ReSelectStandalone, Input } from "../../../../../ui/common";

const SearchIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const OrderFilter = memo(
  ({
    dataScWareHouse,
    dataSmeWarehouse,
    dataStore,
    filterSectionRef,
    ids,
    loadingStore,
    setTypeSearchTime,
    setValueRangeTime,
    storesAndChannel,
    typeSearchTime,
    valueRangeTime,
    whereCondition,
  }) => {
    const location = useLocation();
    const history = useHistory();
    const { formatMessage } = useIntl();

    const { currentChannels, channelsActive, currentStores, optionsStores } = storesAndChannel ?? {}

    const params = queryString.parse(location.search.slice(1, 100000));
    const searchTimeType = params?.search_time_type;
    const disabledFutureDate = useCallback((date) => {
      const unixDate = dayjs(date).unix();
      const toDate = dayjs().endOf('day').add(-89, 'day').unix();

      if (searchTimeType === 'payment_due_date_at') return false;

      return unixDate > toDate;
    }, [searchTimeType]);

    const [showExportDialog, setShowExportDialog] = useState(false);

    const [currentStatus, setCurrentStatus] = useState(
      STATUS_PACK_TAB[0]?.title || ""
    );
    const [isOpenDrawer, setOpenDrawer] = useState(false);
    const onToggleDrawer = useCallback(() => setOpenDrawer((prev) => !prev), [setOpenDrawer]);

    const [search, setSearch] = useState("");
    const [searchType, setSearchType] = useState("ref_order_id");

    const { addToast } = useToasts()
    const user = useSelector((state) => state.auth.user);

    const { data: coGetPaymentMethods } = useQuery(query_coGetPaymentMethods, {
        fetchPolicy: 'cache-and-network'
    });
    const [mutate, { loading }] = useMutation(mutate_scExportOrder, {
      onCompleted: (data) => {
        if (data?.scExportOrder?.success == 1) {
          addToast(formatMessage({ defaultMessage: 'Gửi yêu cầu xuất đơn hàng thành công' }), { appearance: 'success' });
          history.push(`/orders/export-histories?${queryString.stringify({
            type: "old_order",
          })}`)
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
    useEffect(() => {
      setSearch(params.q);
    }, [params.q]);

    useEffect(() => {
      setSearchType(params.search_type || "ref_order_id");
    }, [params.search_type]);

    const checkedFilterBoxOrders = useMemo(() => {
      const KEYS_IN_BOX_SEARCH = [
        "shipping_unit",
        "payments",
        "type_parcel",
        "print_status",
      ];

      let checked = KEYS_IN_BOX_SEARCH?.some((_key) => _key in params);

      return checked;
    }, [location.search]);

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

    const OPTIONS_TYPE_PARCEL = [
      {
        value: 1,
        label: formatMessage({
          defaultMessage: "Sản phẩm đơn lẻ (Số lượng 1)",
        }),
      },
      {
        value: 2,
        label: formatMessage({
          defaultMessage: "Sản phẩm đơn lẻ (Số lượng nhiều)",
        }),
      },
      {
        value: 3,
        label: formatMessage({ defaultMessage: "Nhiều sản phẩm" }),
      },
      {
        value: 4,
        label: formatMessage({ defaultMessage: 'Có sản phẩm quà tặng' }),
      },

      {
        value: 5,
        label: formatMessage({ defaultMessage: 'Có ghi chú' }),
      },
    ];

    const OPTIONS_MAP_SME = [
      {
        value: '0',
        label: formatMessage({ defaultMessage: 'Kiện hàng chưa liên kết kho' })
      },
      {
        value: '1',
        label: formatMessage({ defaultMessage: 'Kiện hàng đã liên kết kho' })
      },
    ];

    const OPTIONS_PRINT_STATUS = [
      {
        value: "!1",
        label: formatMessage({ defaultMessage: "Chưa in vận đơn" }),
      },
      {
        value: 1,
        label: formatMessage({ defaultMessage: "Đã in vận đơn" }),
      },
      {
        value: "!2",
        label: formatMessage({ defaultMessage: "Chưa in phiếu xuất kho" }),
      },
      {
        value: 2,
        label: formatMessage({ defaultMessage: "Đã in phiếu xuất kho" }),
      },
      {
        value: "!4",
        label: formatMessage({ defaultMessage: "Chưa in biên bản bàn giao" }),
      },
      {
        value: 4,
        label: formatMessage({ defaultMessage: "Đã in biên bản bàn giao" }),
      },
    ];

    const optionsSearch = [
      {
        value: "ref_order_id",
        label: formatMessage({ defaultMessage: "Mã đơn hàng" }),
      },
      {
        value: "tracking_number",
        label: formatMessage({ defaultMessage: "Mã vận đơn" }),
      },
      {
        value: "sku",
        label: formatMessage({ defaultMessage: "SKU hàng hoá sàn" }),
      },
      {
        value: "product_name",
        label: formatMessage({ defaultMessage: "Tên sản phẩm" }),
      },
      {
        value: "print_code",
        label: formatMessage({ defaultMessage: "Mã phiếu in" }),
      },
      {
        value: "system_package_number",
        label: formatMessage({ defaultMessage: "Mã kiện hàng" }),
      },
    ];

    const optionsSearchByTimes = [
      {
        value: "order_at",
        label: formatMessage({ defaultMessage: "Thời gian tạo đơn hàng" }),
      },
      {
        value: "paid_at",
        label: formatMessage({ defaultMessage: "Thời gian thanh toán" }),
      },
      {
        value: "shipped_at",
        label: formatMessage({ defaultMessage: "Thời gian ĐVVC lấy hàng " }),
      },
      {
        value: "payment_due_date_at",
        label: formatMessage({ defaultMessage: "Hạn thanh toán" }),
      },
    ];

    useMemo(() => {
      setValueRangeTime([
        new Date(dayjs().subtract(119, "day").startOf("day")),
        new Date(dayjs().subtract(90, "day").startOf("day")),
      ]);

      history.push(
        `/orders/list-history?${queryString.stringify({ ...params, gt: dayjs().subtract(119, "day").startOf("day").unix(), lt: dayjs().subtract(90, "day").endOf("day").unix() })}`
      )
    }, [params?.is_old_order]);

    useMemo(() => {
      if (!params?.gt || !params?.lt) {
        setValueRangeTime(null);
        return;
      };

      let rangeTimeConvert = [params?.gt, params?.lt]?.map(
        (_range) => new Date(_range * 1000)
      );
      setValueRangeTime(rangeTimeConvert);
    }, [params?.gt, params?.lt]);

    useMemo(() => {
      if (!params.type) {
        setCurrentStatus(STATUS_PACK_TAB[0]?.title);
      }

      let findedStatus = find(STATUS_PACK_TAB, { status: params?.type }) ||
        find(STATUS_PACK_TAB, (_status) => _status?.sub?.some((_sub) => _sub?.status === params?.type));

      setCurrentStatus(findedStatus?.title);
    }, [params?.type])


    const filterBlock = useMemo(() => {

      let parseParamsTypeParcel = params?.type_parcel?.split(",");
      let blockTypeParcel = OPTIONS_TYPE_PARCEL?.filter((_option) =>
        parseParamsTypeParcel?.some((param) => param == _option?.value)
      );


      let parseParamsPrintStatus = params?.print_status?.split(",");
      let blockPrintStatus = OPTIONS_PRINT_STATUS?.filter((_option) =>
        parseParamsPrintStatus?.some((param) => param == _option?.value)
      );

      const blockListSource = OPTIONS_SOURCE_ORDER?.filter((_option) =>
        params?.list_source?.split(",")?.some((param) => param == _option?.value)
      );

      let parseParamsFilterMapSme = params?.filter_map_sme?.split(",");
      let blockFilterMapSme = OPTIONS_MAP_SME?.filter((_option) =>
        parseParamsFilterMapSme?.some((param) => param == _option?.value)
      );

      let blockShippingUnit = params?.shipping_unit?.split("$");

      let blockPayments = params?.payments?.split(",");

      let is_paid = params?.is_paid
      let blockIsPaid = OPTION_IS_PAID.filter(_ => _?.value == is_paid);

      // Map payment_methods value (portal_id-method_id) sang label
      let blockPaymentMethods = [];
      if (params?.payment_methods && coGetPaymentMethods?.coGetPaymentMethods) {
        let paymentMethodsValues = params.payment_methods.split(",");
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

      return (
        <div className="d-flex flex-wrap" style={{ gap: 10 }}>
          {blockIsPaid?.length > 0 && (
            <span
              className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
              style={{
                border: "1px solid #ff6d49",
                borderRadius: 20,
                background: "rgba(255,109,73, .1)",
              }}
            >
              <span>{`${formatMessage({
                defaultMessage: "Trạng thái thanh toán",
              })}: ${map(blockIsPaid, "label")?.join(", ")}`}</span>
              <i
                className="fas fa-times icon-md ml-4"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  history.push(
                    `${location.pathname}?${queryString.stringify({
                      ...omit(params, "is_paid"),
                    })}`.replaceAll("%2C", ",")
                  );
                }}
              />
            </span>
          )}
          {blockTypeParcel?.length > 0 && (
            <span
              className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
              style={{
                border: "1px solid #ff6d49",
                borderRadius: 20,
                background: "rgba(255,109,73, .1)",
              }}
            >
              <span>{`${formatMessage({
                defaultMessage: "Loại kiện hàng",
              })}: ${map(blockTypeParcel, "label")?.join(", ")}`}</span>
              <i
                className="fas fa-times icon-md ml-4"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  history.push(
                    `${location.pathname}?${queryString.stringify({
                      ...omit(params, "type_parcel"),
                    })}`.replaceAll("%2C", ",")
                  );
                }}
              />
            </span>
          )}
          {blockPrintStatus?.length > 0 && (
            <span
              className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
              style={{
                border: "1px solid #ff6d49",
                borderRadius: 20,
                background: "rgba(255,109,73, .1)",
              }}
            >
              <span>{`${formatMessage({
                defaultMessage: "Trạng thái in",
              })}: ${map(blockPrintStatus, "label")?.join(", ")}`}</span>
              <i
                className="fas fa-times icon-md ml-4"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  history.push(
                    `${location.pathname}?${queryString.stringify({
                      ...omit(params, "print_status"),
                    })}`.replaceAll("%2C", ",")
                  );
                }}
              />
            </span>
          )}
          {blockListSource?.length > 0 && (
            <span
              className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
              style={{
                border: "1px solid #ff6d49",
                borderRadius: 20,
                background: "rgba(255,109,73, .1)",
              }}
            >
              <span>{`${formatMessage({
                defaultMessage: "Loại đơn",
              })}: ${map(blockListSource, item => formatMessage(item.label))?.join(", ")}`}</span>
              <i
                className="fas fa-times icon-md ml-4"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  history.push(
                    `${location.pathname}?${queryString.stringify({
                      ...omit(params, "list_source"),
                    })}`.replaceAll("%2C", ",")
                  );
                }}
              />
            </span>
          )}

          {blockFilterMapSme?.length > 0 && (
            <span
              className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
              style={{
                border: "1px solid #ff6d49",
                borderRadius: 20,
                background: "rgba(255,109,73, .1)",
              }}
            >
              <span>{`${formatMessage({
                defaultMessage: "Trạng thái liên kết hàng hoá kho",
              })}: ${map(blockFilterMapSme, "label")?.join(", ")}`}</span>
              <i
                className="fas fa-times icon-md ml-4"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  history.push(
                    `${location.pathname}?${queryString.stringify({
                      ...omit(params, "filter_map_sme"),
                    })}`.replaceAll("%2C", ",")
                  );
                }}
              />
            </span>
          )}

          {blockShippingUnit?.length > 0 && (
            <span
              className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
              style={{
                border: "1px solid #ff6d49",
                borderRadius: 20,
                background: "rgba(255,109,73, .1)",
              }}
            >
              <span>{`${formatMessage({
                defaultMessage: "Đơn vị vận chuyển",
              })}: ${blockShippingUnit?.join(", ")}`}</span>
              <i
                className="fas fa-times icon-md ml-4"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  history.push(
                    `${location.pathname}?${queryString.stringify({
                      ...omit(params, "shipping_unit"),
                    })}`.replaceAll("%2C", ",")
                  );
                }}
              />
            </span>
          )}

          {blockPayments?.length > 0 && (
            <span
              className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
              style={{
                border: "1px solid #ff6d49",
                borderRadius: 20,
                background: "rgba(255,109,73, .1)",
              }}
            >
              <span>{`${formatMessage({
                defaultMessage: "Phương thức thanh toán sàn",
              })}: ${blockPayments?.join(", ")}`}</span>
              <i
                className="fas fa-times icon-md ml-4"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  history.push(
                    `${location.pathname}?${queryString.stringify({
                      ...omit(params, "payments"),
                    })}`.replaceAll("%2C", ",")
                  );
                }}
              />
            </span>
          )}

          {blockPaymentMethods?.length > 0 && (
            <span
              className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
              style={{
                border: "1px solid #ff6d49",
                borderRadius: 20,
                background: "rgba(255,109,73, .1)",
              }}
            >
              <span>{`${formatMessage({
                defaultMessage: "Phương thức thanh toán",
              })}: ${blockPaymentMethods?.join(", ")}`}</span>
              <i
                className="fas fa-times icon-md ml-4"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  history.push(
                    `${location.pathname}?${queryString.stringify({
                      ...omit(params, "payment_methods"),
                    })}`.replaceAll("%2C", ",")
                  );
                }}
              />
            </span>
          )}
        </div>
      );
    }, [location?.search, dataStore, coGetPaymentMethods]);

    const currentTreePicker = useMemo(() => {
      if (!!params?.warehouse_id) return Number(params?.warehouse_id);
      if (!!params?.warehouse_filter) return Number(params?.warehouse_filter);

      return null
    }, [params?.warehouse_id, params?.warehouse_filter]);


    return (
      <Fragment>
        <LoadingDialog show={ loading || loadingExportTransOrder} />
        <DrawerModal
          open={isOpenDrawer}
          onClose={onToggleDrawer}
          direction="right"
          size={500}
          enableOverlay={true}
        >
          <OrderFilterDrawer
            isOpenDrawer={isOpenDrawer}
            onToggleDrawer={onToggleDrawer}
            OPTIONS_PRINT_STATUS={OPTIONS_PRINT_STATUS}
            OPTIONS_MAP_SME={OPTIONS_MAP_SME}
            OPTIONS_TYPE_PARCEL={OPTIONS_TYPE_PARCEL}
            dataStore={dataStore}
            whereCondition={whereCondition}
          />
        </DrawerModal>

        <Card className="tw-mt-4 tw-pb-0">
          <div className="row">
            <div className="col-2 mr-0 pr-0" style={{ zIndex: 97 }}>
              <ReSelectStandalone
                options={optionsSearchByTimes}
                isFilter
                className="w-100 custom-select-order"
                isLoading={loadingStore}
                style={{ padding: 0 }}
                value={optionsSearchByTimes.find(
                  (_op) => _op.value == typeSearchTime
                )}
                onChange={(value) => {
                  if (!!value) {
                    history.push(`${location.pathname}?${queryString.stringify({ ...params, search_time_type: value.value, })}`);
                    setTypeSearchTime(value.value);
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
                    let [gtCreateTime, ltCreateTime] = [dayjs(values[0]).unix(), dayjs(values[1]).unix(),];
                    queryParams = omit({
                      ...params,
                      page: 1,
                      gt: gtCreateTime,
                      lt: ltCreateTime,
                    }, ["shipping_unit", "payments"]);
                    let rangeTimeConvert = [gtCreateTime, ltCreateTime]?.map((_range) => new Date(_range * 1000));
                    setValueRangeTime(rangeTimeConvert);
                  } else {
                    queryParams = omit({ ...params, page: 1 }, ["shipping_unit", "payments", "gt", "lt"]);
                  }
                  history.push(`/orders/list-history?${queryString.stringify(queryParams)}`);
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
                  options={channelsActive}
                  className='w-100 select-report-custom'
                  placeholder={formatMessage({ defaultMessage: 'Chọn sàn' })}
                  isClearable
                  isMulti
                  value={currentChannels}
                  isLoading={loadingStore}
                  onChange={values => {
                    const channelsPush = values?.length > 0 ? map(values, 'value')?.join(',') : undefined;
                    history.push(`/orders/list-history?${queryString.stringify(omit({ ...params, page: 1, channel: channelsPush }, ['stores']))}`.replaceAll('%2C', '\,'))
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
                  options={optionsStores}
                  className='w-100 select-report-custom'
                  placeholder={formatMessage({ defaultMessage: 'Chọn gian hàng' })}
                  isClearable
                  isMulti
                  value={currentStores}
                  isLoading={loadingStore}
                  onChange={values => {
                    const stores = values?.length > 0 ? map(values, 'value')?.join(',') : undefined;
                    history.push(`/orders/list-history?${queryString.stringify({ ...params, page: 1, stores: stores })}`.replaceAll('%2C', '\,'))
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

          <div className="form-group row mt-2 mb-0">
            <div className="col-2 pr-0 tw-pr-2" style={{ zIndex: 76 }}>
              <ReSelectStandalone
                options={optionsSearch}
                className="w-100 custom-select-order"
                style={{ borderRadius: 0 }}
                isFilter
                isLoading={loadingStore}
                value={optionsSearch.find((_op) => _op.value == searchType)}
                onChange={(value) => {
                  setSearchType(value);
                  if (!!value) {
                    history.push(
                      `/orders/list-history?${queryString.stringify({
                        ...params,
                        page: 1,
                        search_type: value.value,
                      })}`
                    );
                  } else {
                    history.push(
                      `/orders/list-history?${queryString.stringify({
                        ...params,
                        page: 1,
                        search_type: undefined,
                      })}`
                    );
                  }
                }}
                formatOptionLabel={(option, labelMeta) => {
                  return <div>{option.label}</div>;
                }}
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
                onBlur={(e) => history.push(`/orders/list-history?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`)}
                onKeyDown={(e) => e.keyCode === 13 && history.push(`/orders/list-history?${queryString.stringify({ ...params, page: 1, q: e.target.value })}`)}
              />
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
                    history.push(
                      `/orders/list-history?${queryString.stringify(omit({
                        ...params,
                        page: 1,
                      }, ['warehouse_id', 'warehouse_filter']))}`
                    );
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

                  history.push(`/orders/list-history?${queryString.stringify(queryBuilder)}`)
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

          <div className="mt-1">{filterBlock}</div>
        </Card>
        <div ref={filterSectionRef} style={{ position: "sticky", top: 60, background: "#fff", zIndex: 54 }}>
        <Card className="tw-mt-4">
          <div className="d-flex justify-content-end tw-items-center tw-mb-4" style={{ gap: 10 }}>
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
                      type: TYPE_OLD_ORDER,
                    });
                  },
                  className: "mb-1 d-flex",
                },
                {
                  label: formatMessage({ defaultMessage: "Xuất theo tuỳ chọn" }),
                  onClick: () => {
                    if (!ids?.length)
                      addToast(formatMessage({ defaultMessage: 'Vui lòng chọn đơn hàng' }), { appearance: 'error' });
                    else {
                      mutate({
                        variables: {
                          person_in_charge: user?.email,
                          type: TYPE_OLD_ORDER,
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
                    if (!ids?.length)
                      addToast(formatMessage({ defaultMessage: 'Vui lòng chọn đơn hàng' }), { appearance: 'error' });
                    else {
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
                  type: "old_order",
                })}`);
              }}
            >
              <HistoryRounded />
            </Button>
          </div>
          <div className="d-flex w-100">
            <div style={{ flex: 1 }}>
              <Tab
                tabs={STATUS_PACK_TAB.map((_tab) => {
                  const { title, status, sub } = _tab;
                  const isActiveTab = (!params.type && !status && sub.length == 0) ||
                    (params.type && (status === params?.type || sub?.some((_sub) => _sub?.status === params?.type)));

                  const label = !status && sub.length == 0 ? (
                    title
                  ) : status != 'NONE_MAP_WAREHOUSE' ? (
                    <>
                      {title}
                      <span className="ml-1">
                        (<OrderCount
                          whereCondition={omit({ ...whereCondition, list_status: sub.length > 0 ? map(sub, "status") : [status] }, 'filter_need_map_warehouse')}
                        />)
                      </span>
                    </>
                  ) : (
                    <div className="d-flex align-items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="text-danger bi bi-exclamation-triangle-fill mr-2" viewBox="0 0 16 16">
                        <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
                      </svg>
                      <span>{title}</span>
                      <span className="ml-1">
                        (<OrderCount
                          whereCondition={{
                            ...whereCondition,
                            filter_need_map_warehouse: 1,
                            list_status: [],
                          }}
                        />)
                      </span>
                    </div>
                  );

                  return {
                    label,
                    value: status || `tab-${title}`,
                    isActive: () => !!isActiveTab,
                    onClick: () => {
                      setCurrentStatus(title);
                      const findedIndexOrderDefault = findIndex(sub, (_sub) => !!_sub?.default);
                      history.push(`/orders/list-history?${queryString.stringify({ ...params, page: 1, type: sub?.length > 0 ? sub[findedIndexOrderDefault].status : status })}`);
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
          {find(STATUS_PACK_TAB, { title: currentStatus })?.sub?.length > 0 && (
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
              {find(STATUS_PACK_TAB, { title: currentStatus })?.sub?.map((sub_status, index) => (
                <span key={`sub-status-order-${index}`}
                  className="py-2 px-6 d-flex justify-content-between align-items-center"
                  style={{
                    borderRadius: 20, background: sub_status?.status === params?.type ? "#ff6d49" : "#828282",
                    color: "#fff",
                    cursor: "pointer",
                  }}
                  onClick={() => {
                    history.push(`/orders/list-history?${queryString.stringify({ ...params, page: 1, type: sub_status?.status, })}`);
                  }}
                >
                  {sub_status?.name} ({
                    <OrderCount
                      whereCondition={{
                        ...whereCondition,
                        list_status: [sub_status?.status],
                      }}
                    />
                  })
                </span>
              )
              )}
            </div>
          )}
        </Card>
        </div>

        {showExportDialog && <ExportDialog2
          show={showExportDialog}
          onHide={() => setShowExportDialog(false)}
          mutate={mutate}
          loading={loading}
        />}

      </Fragment>
    );
  }
);

export default OrderFilter;
