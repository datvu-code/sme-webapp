/*
 * Created by dai15081999@gmail.com on 23/06/2023
 * Copyright (c) 2023 dai15081999@gmail.com
 */
import { cloneDeep, isEqual } from "lodash";
import { Helmet } from "react-helmet";
import SVG from "react-inlinesvg";
import { useSubheader } from "../../../../_metronic/layout";
import { useMutation, useQuery } from "@apollo/client";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import ModalReason from "./ModalReason";
import { MoreReason } from "./ModalReason/Reason/MoreReason/index";
import NoteWarehouse from "./ModalReason/Reason/NoteWarehouse";
import ReasonReturn from "./ModalReason/Reason/ReasonReturn";
import ExportOrders from "./OrderRefundFilter/components/ExportOrders";
import OrderRefundTable from "./OrderRefundTable/index";
import OrderRefundTabs from "./OrderRefundTabs";
import { Alert } from "@/ui/common";
import { DropdownWrapper } from "@/ui/common/Dropdown";
import React, { useLayoutEffect, useMemo, useState } from "react";
import { useDidUpdate } from "../../../../hooks/useDidUpdate";
import scGetReturnOrders from "../../../../graphql/query_scGetReturnOrders1";
import query_scReturnOrderAggregate from "../../../../graphql/query_scReturnOrderAggregate";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import { useIntl } from "react-intl";
import { useLocation } from "react-router-dom";
import queryString from "querystring";
import { DAMAGED_STATUS_DAMAGED, SEARCH_DATE_OPTIONS } from "./utils/contants";
import WarehouseModalDetail from "./ModalReason/WarehouseModalDetail";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "../../Products/product-new/LoadingDialog";
import mutate_coReloadReturnOrder from "../../../../graphql/mutate_coReloadReturnOrder";
import mutate_coUpdateInfoDisputeOrders from "../../../../graphql/mutate_coUpdateInfoDisputeOrders";
import dayjs from "dayjs";
import query_sme_catalog_stores from "../../../../graphql/query_sme_catalog_stores";
import WarehouseModal from "./ModalReason/WarehouseModal";
import OrderRefundFilter from "./OrderRefundFilter";
import DisputeFailedReasonModal from "./OrderRefundTable/components/ModalReason";
import mutate_coUpdateInfoDisputeReturnOrders from "../../../../graphql/mutate_coUpdateInfoDisputeReturnOrders";

const DISPUTE_CONNECTOR_CHANNELS = ["shopee", "tiktok"];
const DISPUTE_IN_PROGRESS = "in_progress";
const DISPUTE_NOT_ALLOWED = "not_allowed";
const DISPUTE_SUCCESS = "success";
const DISPUTE_FAILED = "failed";
const TOOLTIP_NO_DISPUTE =
  'Chỉ áp dụng khi tất cả đơn được chọn ở trạng thái "Chưa khiếu nại". Vui lòng kiểm tra lại danh sách đã chọn.';
const TOOLTIP_IN_PROGRESS =
  'Chỉ áp dụng khi tất cả đơn được chọn ở trạng thái "Đang khiếu nại". Vui lòng kiểm tra lại danh sách đã chọn.';

export function useDeepCopy(obj) {
  const [original, setOriginal] = useState(obj);

  return [
    cloneDeep(original),
    (newValue) => {
      if (!isEqual(original, newValue)) {
        setOriginal(newValue);
      }
    },
  ];
}
const ReturnOrder = () => {
  const [currentDateRangeTime, setCurrentDateRangeTime] = useState([]);
  const { formatMessage } = useIntl()
  const { addToast } = useToasts();
  const params = queryString.parse(useLocation().search.slice(1, 100000));

  useMemo(() => {
    if (!!params?.is_old_order) {
      setCurrentDateRangeTime([
        new Date(dayjs().subtract(119, "day").startOf("day")),
        new Date(dayjs().subtract(90, "day").endOf("day")),
      ]);
    } else {
      setCurrentDateRangeTime(null);
    }
  }, [params?.is_old_order]);

  const filter_map_sme = useMemo(
    () => {
      if (!params.filter_map_sme) return {};
      return { filter_map_sme: Number(params.filter_map_sme) }
    }, [params.filter_map_sme]
  );

  const range_time_orderAt = useMemo(() => {
    try {
      if (!params.gt_orderAt || !params.lt_orderAt) {
        if (currentDateRangeTime?.length > 0 && !!params?.is_old_order) {
          return [
            dayjs().subtract(119, "day").startOf("day").unix(),
            dayjs().subtract(90, "day").endOf("day").unix()
          ]
        } else {
          return []
        }
      };

      return [Number(params?.gt_orderAt), Number(params?.lt_orderAt)];
    } catch (error) {
      return [];
    }
  }, [params?.gt_orderAt, params?.lt_orderAt, params?.is_old_order, currentDateRangeTime]);

  const stores = useMemo(() => {
    if (!params.stores) return [];
    return {
      list_store: params.stores?.split(',')?.map(store => +store)
    }
  }, [params.stores]);

  const list_warehouse_import = useMemo(() => {
    if (!params.list_warehouse_import) return [];
    return {
      list_warehouse_import: params.list_warehouse_import?.split(',')?.map(wh => +wh)
    }
  }, [params.list_warehouse_import]);

  const list_warehouse_export = useMemo(() => {
    if (!params?.list_warehouse_export) return [];
    return {
      list_warehouse_export: params?.list_warehouse_export?.split(',')?.map(wh => +wh)
    }
  }, [params?.list_warehouse_export])

  const source = useMemo(() => {
    if (!params?.source) return null;
    return { source: params?.source }
  }, [params?.source])

  const [searchType, setSearchType] = useState();

  const q = useMemo(() => {
    setSearchType(params.search_type);
    if (!params.q) return ''
    return params.q;
  }, [params.q, params.search_type]);

  const channel = useMemo(() => {
    if (!params.channel) return {};
    return { connector_channel_code: params.channel?.split(',') }
  }, [params.channel]);

  const sme_reason_type = useMemo(() => {
    if (!params.reasontype) return [];
    return params.reasontype?.split(",").map(function (x) {
      return parseInt(x);
    });
  }, [params.reasontype]);

  const is_old_order = useMemo(() => {
    if (!params.is_old_order) return {};

    return { is_old_order: Number(params?.is_old_order) }
  }, [params.is_old_order]);

  const searchTypeDate = useMemo(() => {
    if (range_time_orderAt?.length == 0) return null
    if (!params?.search_type_date) {
      return SEARCH_DATE_OPTIONS[0].value
    }

    return params?.search_type_date
  }, [params?.search_type_date, range_time_orderAt])

  const process_status = useMemo(
    () => {
      if (!params.process_status) return null;
      return { process_status: params.process_status };
    }, [params.process_status]
  );

  const list_dispute_status = useMemo(
    () => {
      if (!params.list_dispute_status) return {};
      const parts = params.list_dispute_status.split(',').map((s) => s?.trim()).filter((s) => s !== '');
      if (!parts.length) return {};
      return {
        list_dispute_status: parts.map((v) => (v === 'not_dispute' ? null : v)),
      };
    },
    [params.list_dispute_status]
  );

  const damaged_status = useMemo(
    () => {
      if (!params.is_damaged && params.is_damaged != 0) return {};
      return {
        is_damaged: Number(params.is_damaged),
      };
    },
    [params.is_damaged]
  );

  const list_cancel_reason = useMemo(
    () => {
      if (!params?.reason_return) return {};
      return {
        list_cancel_reason: params.reason_return.split(',').map((s) => s?.trim()).filter(Boolean),
      };
    },
    [params.reason_return]
  );

  const near_dispute_deadlines = useMemo(() => {
    if (params?.near_dispute_deadlines === undefined || params?.near_dispute_deadlines === null || params?.near_dispute_deadlines === '') return {};
    return { near_dispute_deadlines: Number(params?.near_dispute_deadlines) };
  }, [params?.near_dispute_deadlines]);

  const list_condition_code = useMemo(() => {
    if (!params?.list_condition_code) return {};
    return {
      list_condition_code: params?.list_condition_code
        ?.split(',')
        ?.map((code) => code?.trim())
        ?.filter(Boolean),
    };
  }, [params?.list_condition_code]);

  const processed_warehouse_filter = useMemo(() => {
    if (!params?.processed_warehouse) return {};
    const arr = params.processed_warehouse
      .split(',')
      .map((x) => parseInt(x, 10))
      .filter((n) => !Number.isNaN(n));
    if (!arr.length) return {};
    return { processed_warehouse: arr };
  }, [params?.processed_warehouse]);

  let whereCondition = useMemo(() => {
    return {
      status: [],
      ...list_warehouse_import,
      ...list_warehouse_export,
      time_range: range_time_orderAt,
      search_time_type: searchTypeDate,
      ...stores,
      q: q,
      search_type: searchType ?? "ref_order_id",
      is_connected: 1,
      is_tracking_number: 1,
      ...channel,
      ...filter_map_sme,
      ...is_old_order,
      sme_reason_type: sme_reason_type,
      screen: "for_import_wh",
      ...process_status,
      ...source,
      ...list_dispute_status,
      ...damaged_status,
      ...list_cancel_reason,
      ...near_dispute_deadlines,
      ...list_condition_code,
      ...processed_warehouse_filter,
    };
  }, [sme_reason_type, list_warehouse_import, searchTypeDate, list_warehouse_export,
    filter_map_sme, range_time_orderAt, stores, is_old_order, searchType, channel, q, process_status, source, list_dispute_status, damaged_status, list_cancel_reason, near_dispute_deadlines, list_condition_code, processed_warehouse_filter]);
  //! Các biến phụ thuộc của modal
  const [openModal, setOpenModal] = useState({
    openMoreReason: false,
    openAddReason: false,
    openNoteWarehouse: false,
    openWarehouse: false,
    openWarehouseDetail: false,
    openReasonReturn: false,
    openAddNoteWarehouse: false,
    checkOpenModalElse: false,
    checkOpenModalWarehouseELse: false
  });

  useDidUpdate(() => {
    if (
      !openModal.openMoreReason &&
      !openModal.openAddReason &&
      openModal.checkOpenModalElse
    ) {
      setOpenModal({ ...openModal, checkOpenModalElse: false });
    }
    if (
      !openModal.openNoteWarehouse &&
      !openModal.openAddNoteWarehouse &&
      openModal.checkOpenModalWarehouseELse
    ) {
      setOpenModal({ ...openModal, checkOpenModalWarehouseELse: false });
    }
  }, [openModal]);

  //! Lọc tất cả các mảng trống ra ngoài của options search
  const checkSearchTypeEmpty = Object.entries(whereCondition)
    .map((elm) => {
      if (Array.isArray(elm.at(1))) {
        return elm.at(1)?.length > 0 ? elm : undefined;
      }
      return elm;
    })
    .filter((ob) => Array.isArray(ob));
  const convert = Object.fromEntries(checkSearchTypeEmpty);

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

  //! Query các kho và các kênh
  const { data: dataStore, loading: loadingStore } = useQuery(
    query_sc_stores_basic,
    {
      variables: {
        context: 'order'
      },
      fetchPolicy: "cache-and-network",
    }
  );
  //! Query các đơn hoàn trả 
  const { data, loading: loadingOrder, error, refetch } = useQuery(scGetReturnOrders, {
    variables: {
      page: page,
      per_page: limit,
      search: convert,
    },
    fetchPolicy: "cache-and-network",
  });

  //! Query lấy số lượng của các lần search
  const { data: orderAggregate } = useQuery(query_scReturnOrderAggregate, {
    variables: {
      search: convert,
    },
    fetchPolicy: "cache-and-network",
  });

  const { data: dataWarehouse } = useQuery(query_sme_catalog_stores, {
    fetchPolicy: "cache-and-network",
  });

  let totalRecord = orderAggregate?.scReturnOrderAggregate?.count || 0;
  let totalPage = Math.ceil(totalRecord / limit);

  // set Header title
  const { setBreadcrumbs } = useSubheader();
  useLayoutEffect(() => {
    setBreadcrumbs([
      {
        title: "Xử lý trả hàng",
      },
    ]);
  }, []);

  const [type, setType] = useState();  //! Option tab hoàn trả hoặc đơn huỷ
  const [ids, setIds] = useState([]); //! Kiểm tra checkbox 
  const [idOrder, setIdOrder] = useState(); //! ReturnOrder khi set
  const [showModalReason, setShowModalReason] = useState(false);
  const [modalReasonMode, setModalReasonMode] = useState(null); // 'set_failed' | 'edit_reason'
  const [reasonFailOption, setReasonFailOption] = useState(null);
  const bulkDisputeEligibility = useMemo(() => {
    const orders = ids || [];
    if (!orders.length) {
      return { allNoDispute: false, allInProgress: false };
    }
    const allShopeeOrTiktok = orders.every((o) => DISPUTE_CONNECTOR_CHANNELS.includes(o?.connector_channel_code));
    const allNoDispute = allShopeeOrTiktok && orders.every((o) => !o?.dispute_status);
    const allInProgress = allShopeeOrTiktok && orders.every((o) => o?.dispute_status === DISPUTE_IN_PROGRESS);
    return { allNoDispute, allInProgress };
  }, [ids]);
  const isNoDisputeDisabled = !bulkDisputeEligibility.allNoDispute;
  const isInProgressDisabled = !bulkDisputeEligibility.allInProgress;

  const [mutate, { loading: loadingCoReloadOrder }] = useMutation(mutate_coReloadReturnOrder, {
    awaitRefetchQueries: true,
    refetchQueries: ['scGetReturnOrders'],
    onCompleted: () => {
      setIds([]);
    }
  })


  const onCloseModalReason = () => {
    setShowModalReason(false);
    setModalReasonMode(null);
    setReasonFailOption(null);
  };

  const [mutateDispute, { loading: loadingUpdateDispute }] = useMutation(mutate_coUpdateInfoDisputeReturnOrders, {
    refetchQueries: ['scGetReturnOrders'],
    awaitRefetchQueries: true,
    onCompleted: (data) => {
      onCloseModalReason();
      if (data?.coUpdateInfoDisputeReturnOrders?.success) {
        setIds([]);
        addToast("Cập nhật trạng thái khiếu nại thành công", {
          appearance: "success",
        });
      } else {
        addToast("Cập nhật trạng thái khiếu nại thất bại", {
          appearance: "error",
        });
      }
    },
    onError: () => {
      onCloseModalReason();
    },
  });

  const onUpdateDisputeStatus = (disputeStatus) => {
    const orderIds = (ids || []).map((o) => Number(o?.id)).filter(Boolean);
    if (!orderIds.length) {
      addToast(formatMessage({ defaultMessage: "Vui lòng chọn đơn hàng" }), { appearance: "error" });
      return;
    }

    mutateDispute({
      variables: {
        return_order_ids: orderIds,
        dispute_status: disputeStatus,
      },
    });
  };

  const coReloadOrder = async (idsOrder) => {
    let variables = {
      list_return_order_id: idsOrder,
    }

    let { data } = await mutate({
      variables: variables
    })
    if (data?.coReloadReturnOrder?.success) {
      addToast(formatMessage({ defaultMessage: 'Đơn hàng tải lại thành công' }), { appearance: 'success' });
    } else {
      addToast(formatMessage({ defaultMessage: 'Đơn hàng tải lại thất bại' }), { appearance: 'error' });
    }
  }

  const [currentChannels, channelsActive, currentStores, optionsStores] = useMemo(() => {
    const channels = dataStore?.op_connector_channels
    const stores = dataStore?.sc_stores
    const channelsActive = channels?.filter(store => ({ channelsActive: stores?.some(sa => sa?.connector_channel_code === store?.code) }));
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



  return (
    <div className="tw-flex tw-flex-col">
      <Helmet
        titleTemplate={`${formatMessage({ defaultMessage: 'Xử lý trả hàng' })} - UpS`}
        defaultTitle={`${formatMessage({ defaultMessage: 'Xử lý trả hàng' })} - UpS`}
      >
        <meta name="description" content={`${formatMessage({ defaultMessage: 'Xử lý trả hàng' })} - UpS`} />
      </Helmet>
      <LoadingDialog show={loadingCoReloadOrder || loadingUpdateDispute} />
      {(openModal.openMoreReason || openModal.openAddReason) && (
        <ModalReason
          openModal={openModal}
          setOpenModal={setOpenModal}
          title={formatMessage({ defaultMessage: "Bổ sung nguyên nhân" })}
          iconx={"pen-to-square-solid"}
        >
          <MoreReason
            data={data?.scGetReturnOrders || []}
            refetch={refetch}
            openModal={openModal}
            setOpenModal={setOpenModal}
            idOrder={idOrder}
          />
        </ModalReason>
      )}
      {openModal.openReasonReturn && (
        <ModalReason
          openModal={openModal}
          setOpenModal={setOpenModal}
          title={formatMessage({ defaultMessage: "Nguyên nhân hoàn trả" })}
        >
          <ReasonReturn
            openModal={openModal}
            setOpenModal={setOpenModal}
            idOrder={idOrder}
          />
        </ModalReason>
      )}
      {openModal.openWarehouse && (
        <ModalReason
          openModal={openModal}
          setOpenModal={setOpenModal}
          title={formatMessage({ defaultMessage: "Xử lý trả hàng" })}
        >
          <WarehouseModal
            openModal={openModal}
            setOpenModal={setOpenModal}
            orderProcess={idOrder}
            refetch={refetch}
            dataStore={dataStore?.sc_stores}
          />
        </ModalReason>
      )}
      {openModal.openWarehouseDetail && (
        <ModalReason
          openModal={openModal}
          setOpenModal={setOpenModal}
          title={formatMessage({ defaultMessage: "Xử lý trả hàng" })}
        >
          <WarehouseModalDetail
            openModal={openModal}
            setOpenModal={setOpenModal}
            orderProcess={idOrder}
            refetch={refetch}
            dataStore={dataStore?.sc_stores}
          />
        </ModalReason>
      )}
      {(openModal.openNoteWarehouse || openModal.openAddNoteWarehouse) && (
        <ModalReason
          openModal={openModal}
          setOpenModal={setOpenModal}
          title={openModal.checkOpenModalWarehouseELse ? formatMessage({ defaultMessage: 'Thêm ghi chú nhập kho' }) : formatMessage({ defaultMessage: 'Ghi chú nhập kho' })}
          iconu={"pen-to-square-solid"}
        >
          <NoteWarehouse
            refetch={refetch}
            openModal={openModal}
            setOpenModal={setOpenModal}
            idOrder={idOrder}
            data={data?.scGetReturnOrders || []}
          />
        </ModalReason>
      )}
      <DisputeFailedReasonModal
        show={showModalReason}
        onHide={onCloseModalReason}
        reasonFailOption={reasonFailOption}
        setReasonFailOption={setReasonFailOption}
        onConfirm={(option) => {
          if (!option?.value) return;
          const orderIds = (ids || []).map((o) => Number(o?.id)).filter(Boolean);
          if (!orderIds.length) return;
          if (modalReasonMode !== "set_failed") return;
          mutateDispute({
            variables: {
              return_order_ids: orderIds,
              dispute_status: DISPUTE_FAILED,
              is_damaged: DAMAGED_STATUS_DAMAGED,
              dispute_fail_reason: option.value,
            },
          });
        }}
      />

      <div className="tw-mt-2 tw-mb-4">
        <Alert
          type="info"
          isNoBorder
          message={formatMessage({ defaultMessage: 'Các đơn hàng có thời gian hơn 90 ngày sẽ được chuyển vào Lịch sử và không thể xử lý được nữa.' })}
        />
      </div>

      <OrderRefundTabs />

      <div className="tw-my-4 tw-w-full tw-bg-white tw-rounded-lg tw-shadow-sm ">
        <div className="tw-p-4">
          <OrderRefundFilter
            dataWarehouse={dataWarehouse?.smeWarehouse?.data || []}
            dataChannelStores={{ currentChannels, channelsActive, currentStores, optionsStores, loadingStore }}
            currentDateRangeTime={currentDateRangeTime}
            setCurrentDateRangeTime={setCurrentDateRangeTime}
            dataChannel={dataStore?.op_connector_channels}
            dataStore={dataStore?.sc_stores}
            setIds={setIds}
            ids={ids}
            refetch={refetch}
            coReloadOrder={coReloadOrder}
            whereCondition={whereCondition}
            showActionBar={false}
          />
        </div>
      </div>

      <div className="tw-w-full tw-bg-white tw-rounded-lg tw-shadow-sm "
      style={{
        position: 'sticky',
        top: 60,
        zIndex: 93,
      }}>
        <div className="tw-p-4">
          <div className={`d-flex align-items-center ${!params?.is_old_order ? 'justify-content-between' : 'justify-content-end'}`} style={{ gap: 8 }}>
            <div className="d-flex align-items-center" style={{ gap: 8 }}>
              {!params?.is_old_order && (
                <>
                  <span>
                    {formatMessage({ defaultMessage: 'Đã chọn:' })} {ids?.length} {formatMessage({ defaultMessage: 'đơn hàng' })}
                  </span>
                  <DropdownWrapper
                    variant="secondary"
                    toggle={formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                    toggleProps={{
                      className: "btn-elevate",
                      disabled: ids?.length === 0 || loadingUpdateDispute,
                    }}
                    options={[
                      {
                        label: formatMessage({ defaultMessage: "Tải lại" }),
                        onClick: () => coReloadOrder(ids.map((_ord) => _ord?.id)),
                        className: "mb-1 d-flex",
                      },
                      {
                        label: formatMessage({ defaultMessage: "Đang khiếu nại" }),
                        authKeys: ["refund_order_dispute"],
                        onClick: () => onUpdateDisputeStatus(DISPUTE_IN_PROGRESS),
                        className: "mb-1 d-flex",
                        props: { disabled: isNoDisputeDisabled },
                        toolTipContent: isNoDisputeDisabled ? TOOLTIP_NO_DISPUTE : "",
                      },
                      {
                        label: formatMessage({ defaultMessage: "Không khiếu nại" }),
                        authKeys: ["refund_order_dispute"],
                        onClick: () => onUpdateDisputeStatus(DISPUTE_NOT_ALLOWED),
                        className: "mb-1 d-flex",
                        props: { disabled: isNoDisputeDisabled },
                        toolTipContent: isNoDisputeDisabled ? TOOLTIP_NO_DISPUTE : "",
                      },
                      {
                        label: formatMessage({ defaultMessage: "Khiếu nại thành công" }),
                        authKeys: ["refund_order_dispute"],
                        onClick: () => onUpdateDisputeStatus(DISPUTE_SUCCESS),
                        className: "mb-1 d-flex",
                        props: { disabled: isInProgressDisabled },
                        toolTipContent: isInProgressDisabled ? TOOLTIP_IN_PROGRESS : "",
                      },
                      {
                        label: formatMessage({ defaultMessage: "Khiếu nại thất bại" }),
                        authKeys: ["refund_order_dispute"],
                        onClick: () => {
                          setModalReasonMode('set_failed');
                          setReasonFailOption(null);
                          setShowModalReason(true);
                        },
                        className: "mb-1 d-flex",
                        props: { disabled: isInProgressDisabled },
                        toolTipContent: isInProgressDisabled ? TOOLTIP_IN_PROGRESS : "",
                      },
                    ]}
                  />
                </>
              )}
            </div>
            <ExportOrders
              params={params}
              refetch={refetch}
              whereCondition={whereCondition}
              ids={ids}
            />
          </div>
        </div>
      </div>
      

      <OrderRefundTable
        setIdOrder={setIdOrder}
        page={page}
        totalRecord={totalRecord}
        totalPage={totalPage}
        limit={limit}
        error={error}
        setOpenModal={setOpenModal}
        openModal={openModal}
        setType={setType}
        loading={loadingOrder}
        refetch={refetch}
        data={data?.scGetReturnOrders || []}
        type={type}
        dataStore={dataStore}
        setIds={setIds}
        ids={ids}
      />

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
    </div>
  );
};

export default ReturnOrder;

export const actionKeys = {
  "refund_order_list_view": {
    router: '/orders/refund-order',
    actions: ['scReturnOrderAggregate', 'scGetReturnOrders',
      'sc_stores', 'op_connector_channels', 'smeWarehouse', "coReloadReturnOrder", "coReloadOrder", "scGetFailDeliveryOrders", "scFailDeliveryOrderAggregate", "sme_catalog_product_variant_aggregate", "sme_catalog_product_variant"],
    name: 'Xem danh sách xử lý trả hàng (Bao gồm tải lại)',
    group_code: 'order_refund',
    group_name: 'Xử lý trả hàng',
    cate_code: 'order_service',
    cate_name: 'Quản lý đơn hàng',
  },
  "refund_order_detail_view": {
    router: '',
    actions: ["findOrderDetail", "sc_stores", "op_connector_channels", "sme_catalog_product_variant", "sme_catalog_product_variant_aggregate", "scGetWarehouses",
      "smeWarehouse", "detailFinanceOrder", "warehouse_bills", "warehouse_bills_aggregate", "scGetProduct", "sme_catalog_product_variant_by_pk", "sc_product_variant"],
    name: 'Xem chi tiết trả hàng',
    group_code: 'order_refund',
    group_name: 'Xử lý trả hàng',
    cate_code: 'order_service',
    cate_name: 'Quản lý đơn hàng',
  },
  "refund_order_import_warehouse": {
    router: '',
    actions: [
      'coImportWarehouse', "coUpdateImportNote", "sme_catalog_product_variant", "op_connector_channels", "sc_stores",
      "coGetReturnOrder", "smeWarehouse", "coMultipleImportWarehouse", "coGetPackage",
      "coValidateExcelImportWarehouse"
    ],
    name: 'Xử lý trả hàng',
    group_code: 'order_refund',
    group_name: 'Xử lý trả hàng',
    cate_code: 'order_service',
    cate_name: 'Quản lý đơn hàng',
  },
  "order_list_approve_order": {
    router: "",
    actions: ["CoApproveOrder"],
    name: "Danh sách đơn",
    group_code: "group_order_list",
    group_name: "Danh sách đơn",
    cate_code: "order_service",
    cate_name: "Quản lý đơn hàng"
  },
  "refund_order_export_file": {
    router: '',
    actions: ['scExportReturnOrder', "sc_stores", "op_connector_channels", "scRetryExportOrder", "scGetJobTrackingExportOrder"],
    name: 'Xuất file đơn trả hàng',
    group_code: 'order_refund',
    group_name: 'Xử lý trả hàng',
    cate_code: 'order_service',
    cate_name: 'Quản lý đơn hàng',
  },
};