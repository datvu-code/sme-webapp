import React, { useMemo, useState } from "react";
import _ from "lodash";
import queryString from "querystring";
import { useHistory, useLocation } from "react-router-dom";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import { useSelector } from "react-redux";
import { useMutation } from "@apollo/client";
import { HistoryRounded } from "@material-ui/icons";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import mutate_scExportFailDeliveryOrder from "../../../../graphql/mutate_scExportFailDeliveryOrder";
import ExportDialog2 from "../refund-order/ExportDialog2";
import ModalReason from "../refund-order/OrderRefundTable/components/ModalReason";
import { STATUS_FAIL_DELIVERY_ORDER, TYPE_FAIL_DELIVERY } from "../OrderUIHelpers";
import OrderCount from "./filter/OrderCount";
import Button from "@/ui/common/Button";
import { DropdownWrapper } from "@/ui/common/Dropdown";
import Tab from "@/ui/common/Tab";
import mutate_coUpdateInfoDisputeOrders from "../../../../graphql/mutate_coUpdateInfoDisputeOrders";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import { DAMAGED_STATUS_DAMAGED } from "../refund-order/utils/contants";

const DISPUTE_CONNECTOR_CHANNELS = ["shopee", "tiktok"];
const DISPUTE_IN_PROGRESS = 'in_progress';   // Đang khiếu nại
const DISPUTE_NOT_ALLOWED = 'not_allowed';   // Không khiếu nại
const DISPUTE_SUCCESS = 'success';       // Khiếu nại thành công
const DISPUTE_FAILED = 'failed';  

const TOOLTIP_NO_DISPUTE =
  'Chỉ áp dụng khi tất cả đơn được chọn ở trạng thái "Chưa khiếu nại". Vui lòng kiểm tra lại danh sách đã chọn.';

const TOOLTIP_IN_PROGRESS =
  'Chỉ áp dụng khi tất cả đơn được chọn ở trạng thái "Đang khiếu nại". Vui lòng kiểm tra lại danh sách đã chọn.';

const FailDeliveryActionBar = ({
  ids,
  setIds,
  coReloadOrder,
  whereCondition,
}) => {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts();
  const history = useHistory();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const params = queryString.parse(location.search.slice(1, 100000));
  const [currentStatus, setCurrentStatus] = useState(STATUS_FAIL_DELIVERY_ORDER[0]?.title || "");
  const [showExportDialog, setShowExportDialog] = useState(null);
  const [showModalReason, setShowModalReason] = useState(false);
  const [modalReasonMode, setModalReasonMode] = useState(null);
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

  const [mutate, { loading }] = useMutation(mutate_scExportFailDeliveryOrder, {
    onCompleted: (data) => {
      if (data?.scExportFailDeliveryOrder?.success === 1) {
        addToast(formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng thành công" }), { appearance: "success" });
        history.push("/orders/fail-delivery-export-histories");
      } else {
        addToast(
          data?.scExportFailDeliveryOrder?.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công" }),
          { appearance: "error" }
        );
      }
    },
    onError: (e) => {
      addToast(e.message || formatMessage({ defaultMessage: "Gửi yêu cầu xuất đơn hàng không thành công." }), { appearance: "error" });
    },
  });

  const [mutateDispute, { loading: loadingUpdateDispute }] = useMutation(mutate_coUpdateInfoDisputeOrders, {
    refetchQueries: ['scGetFailDeliveryOrders'],
    awaitRefetchQueries: true,
    onCompleted: (data) => {
      onCloseModalReason();
      if (data?.coUpdateInfoDisputeOrders?.success) {
        if (setIds) {
          setIds([]);
        }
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

  const onUpdateDisputeStatus = async (disputeStatus) => {
    const orderIds = (ids || []).map((o) => Number(o?.id)).filter(Boolean);
    if (!orderIds.length) {
      addToast(formatMessage({ defaultMessage: "Vui lòng chọn đơn hàng" }), { appearance: "error" });
      return;
    }

    mutateDispute({
      variables: {
        order_ids: orderIds,
        dispute_status: disputeStatus,
      },
    });
  };

  const onCloseModalReason = () => {
    setShowModalReason(false);
    setModalReasonMode(null);
    setReasonFailOption(null);
  };

  return (
    <>
      <div className={`d-flex align-items-center ${!params?.is_old_order ? "justify-content-between" : "justify-content-end"}`} style={{ gap: 8 }}>
        <div className="d-flex align-items-center" style={{ gap: 8 }}>
          {!params?.is_old_order && (
            <>
              <span className="tw-text-body tw-font-normal">
                <span className="tw-text-body">{formatMessage({ defaultMessage: "Đã chọn" })}: </span>
                <span className={(ids?.length ?? 0) > 0 ? "tw-text-primary" : "tw-text-body"}>
                  {ids?.length ?? 0} {formatMessage({ defaultMessage: "đơn hàng" })}
                </span>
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
                    toolTipContent: isNoDisputeDisabled ? TOOLTIP_NO_DISPUTE : '',
                  },
                  {
                    label: formatMessage({ defaultMessage: "Không khiếu nại" }),
                    authKeys: ["refund_order_dispute"],
                    onClick: () => onUpdateDisputeStatus(DISPUTE_NOT_ALLOWED),
                    className: "mb-1 d-flex",
                    props: { disabled: isNoDisputeDisabled },
                    toolTipContent: isNoDisputeDisabled ? TOOLTIP_NO_DISPUTE : '',
                  },
                  {
                    label: formatMessage({ defaultMessage: "Khiếu nại thành công" }),
                    authKeys: ["refund_order_dispute"],
                    onClick: () => onUpdateDisputeStatus(DISPUTE_SUCCESS),
                    className: "mb-1 d-flex",
                    props: { disabled: isInProgressDisabled },
                    toolTipContent: isInProgressDisabled ? TOOLTIP_IN_PROGRESS : '',
                  },
                  {
                    label: formatMessage({ defaultMessage: "Khiếu nại thất bại" }),
                    authKeys: ["refund_order_dispute"],
                    onClick: () => {
                      setModalReasonMode("set_failed");
                      setReasonFailOption(null);
                      setShowModalReason(true);
                    },
                    className: "mb-1 d-flex",
                    props: { disabled: isInProgressDisabled },
                    toolTipContent: isInProgressDisabled ? TOOLTIP_IN_PROGRESS : '',
                  },
                ]}
              />
            </>
          )}
        </div>
        <div className="d-flex justify-content-end align-items-center" style={{ gap: 8 }}>
          <AuthorizationWrapper keys={["refund_order_export_file"]}>
            <DropdownWrapper
              variant="secondary"
              toggle={formatMessage({ defaultMessage: "Xuất đơn hàng" })}
              toggleProps={{ className: "btn-elevate" }}
              options={[
                {
                  label: formatMessage({ defaultMessage: "Xuất theo bộ lọc" }),
                  onClick: () => {
                    setShowExportDialog({
                      person_in_charge: user?.email,
                      params_payload: whereCondition,
                      type: TYPE_FAIL_DELIVERY,
                    });
                  },
                  className: "mb-1 d-flex",
                },
                {
                  label: formatMessage({ defaultMessage: "Xuất theo tuỳ chọn" }),
                  onClick: () => {
                    if (!ids?.length) {
                      addToast(formatMessage({ defaultMessage: "Vui lòng chọn đơn hàng" }), { appearance: "error" });
                    } else {
                      mutate({
                        variables: {
                          person_in_charge: user?.email,
                          type: TYPE_FAIL_DELIVERY,
                          object_ids: ids?.map((_) => _?.id),
                          is_multiple_sheets: null,
                        },
                      });
                    }
                  },
                  className: "mb-1 d-flex",
                },
              ]}
            />
            <Button
              variant="secondary"
              className="btn-elevate px-3"
              onClick={(e) => {
                e.preventDefault();
                history.push("/orders/fail-delivery-export-histories");
              }}
            >
              <HistoryRounded className="w-4 h-4" />
            </Button>
          </AuthorizationWrapper>
          <AuthorizationWrapper keys={["refund_order_import_warehouse"]}>
            {!params?.is_old_order && (
              <Button
                variant="primary"
                className="btn-elevate"
                onClick={(e) => {
                  e.preventDefault();
                  history.push("/orders/process-return-order");
                }}
              >
                {formatMessage({ defaultMessage: "Xử lý hàng loạt" })}
              </Button>
            )}
          </AuthorizationWrapper>
        </div>
      </div>
      <div className="d-flex w-100 tw-mt-4" style={{ background: "#fff", zIndex: 1, borderBottom: "none" }}>
        <div style={{ flex: 1 }}>
          <Tab
            tabs={STATUS_FAIL_DELIVERY_ORDER.map((_tab) => {
              const { title, status, sub } = _tab;
              const isAllStatus = status === STATUS_FAIL_DELIVERY_ORDER[0].status;

              return {
                label: isAllStatus ? (
                  <>{title}</>
                ) : (
                  <>
                    {title} (
                      <OrderCount
                        whereCondition={{
                          ...whereCondition,
                          logistic_fail: sub?.length > 0 ? _.map(sub, "status") : [status],
                        }}
                      />
                    )
                  </>
                ),
                value: status,
                isActive: () =>
                  (!params.logistic_fail && status === STATUS_FAIL_DELIVERY_ORDER[0].status) ||
                  (params.logistic_fail && (status === params?.logistic_fail || sub?.some((s) => s?.status === params?.logistic_fail))),
                onClick: () => {
                  setCurrentStatus(title);
                  const findedIndexOrderDefault = _.findIndex(sub, (s) => !!s?.default);
                  history.push(
                    `/orders/fail-delivery-order?${queryString.stringify({
                      ...params,
                      page: 1,
                      logistic_fail: sub?.length > 0 ? sub[findedIndexOrderDefault].status : status,
                    })}`
                  );
                },
              };
            })}
          />
        </div>
      </div>
      {_.find(STATUS_FAIL_DELIVERY_ORDER, { title: currentStatus })?.sub?.length > 0 && (
        <div
          className="d-flex flex-wrap py-2 mt-3"
          style={{ gap: 20, marginBottom: "5px", background: "#fff", zIndex: 1 }}
        >
          {_.find(STATUS_FAIL_DELIVERY_ORDER, { title: currentStatus })
            ?.sub?.map((sub_status, index) => {
              const isActiveSub = sub_status?.status === params?.type;
              return (
                <span
                  key={`sub-status-order-${index}`}
                  className="py-2 px-6 d-flex justify-content-between align-items-center mr-3"
                  style={{
                    borderRadius: 20,
                    background: isActiveSub ? "#ff6d49" : "#828282",
                    color: "#fff",
                    cursor: "pointer",
                  }}
                  onClick={() => {
                    history.push(
                      `/orders/fail-delivery-order?${queryString.stringify({
                        ...params,
                        page: 1,
                        type: sub_status?.status,
                      })}`
                    );
                  }}
                >
                  {sub_status?.name} (
                    <OrderCount
                      whereCondition={{
                        ...whereCondition,
                        status: [sub_status?.status],
                      }}
                    />
                  )
                </span>
              );
            })}
        </div>
      )}
      {<LoadingDialog show={loadingUpdateDispute} />}

      <ExportDialog2 show={showExportDialog} onHide={() => setShowExportDialog(null)} mutate={mutate} loading={loading} />
      <ModalReason
        show={showModalReason}
        onHide={onCloseModalReason}
        reasonFailOption={reasonFailOption}
        setReasonFailOption={setReasonFailOption}
        onConfirm={async (option) => {
          if (!option?.value) return;
          const orderIds = (ids || []).map((o) => Number(o?.id)).filter(Boolean);
          if (!orderIds.length) return;
          if (modalReasonMode !== "set_failed") return;
          mutateDispute({
            variables: {
              order_ids: orderIds,
              dispute_status: DISPUTE_FAILED,
              is_damaged: DAMAGED_STATUS_DAMAGED,
              dispute_fail_reason: option.value,
            },
          });
        }}
      />
    </>
  );
};

export default FailDeliveryActionBar;
