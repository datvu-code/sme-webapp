// /*eslint-disable*/
import dayjs from "dayjs";
import React, { memo, useMemo, useState } from "react";
import { Dropdown, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useIntl } from 'react-intl';
import { useMutation } from "@apollo/client";
import AuthorizationWrapper from "../../../../../../components/AuthorizationWrapper";
import HoverImage from "../../../../../../components/HoverImage";
import InfoProduct from "../../../../../../components/InfoProduct";
import EditVertical from "../../../return-order/EditVertical";
import { detailsOrderSeller } from "./InformationLine";
import { SOURCE } from "../../../source";
import { DAMAGED_STATUS, DAMAGED_STATUS_DAMAGED, DISPUTE_DEADLINE_STATUS_EXPIRED, DISPUTE_FAILED, DISPUTE_IN_PROGRESS, DISPUTE_NOT_ALLOWED, DISPUTE_SUCCESS, REASON_DISPUTE_FAIL_DETAIL } from "../../utils/contants";
import ModalReason from "./ModalReason";
import ModalUpdateComplaintDeadline from "./ModalUpdateComplaintDeadline";
import mutate_coUpdateInfoDisputeReturnOrder from "../../../../../../graphql/mutate_coUpdateInfoDisputeReturnOrder";
import { useToasts } from "react-toast-notifications";
// import { Info } from "@material-ui/icons";
import { InfoIcon } from "../../../order-v2/Icon";
const Info = () => {
  return (
    <i className="fs-14 mx-1 fas fa-info-circle"></i>
  )
}

const RowTable = memo(({ returnOrder, openModal, setOpenModal, setIdOrder, params, refetch, loading, asInnerTable = false, columnWidths }) => {
  const { formatMessage } = useIntl()
  const { addToast } = useToasts()
  const isManual = returnOrder?.source == SOURCE.MANUAL
  const [updateDisputeInfo, { loading: loadingUpdateDispute }] = useMutation(mutate_coUpdateInfoDisputeReturnOrder, {
    onCompleted: (data) => {
      if (typeof refetch == 'function') {
        refetch();
      }
      if (data?.coUpdateInfoDisputeReturnOrder?.success) {
        addToast(data?.coUpdateInfoDisputeReturnOrder?.message, {
          appearance: "success",
        });
      } else {
        addToast(data?.coUpdateInfoDisputeReturnOrder?.message, {
          appearance: "error",
        });
      }
    },
  });
  const openFloorProducts = (
    connector_channel_code,
    ref_store_id,
    refProductId,
    ref_variant_id
  ) => {
    let url = "";
    switch (connector_channel_code) {
      case "shopee":
        if (!ref_store_id || !refProductId) return
        url = `https://shopee.vn/product/${ref_store_id}/${refProductId}`;
        break;

      case "lazada":
        if (!refProductId || !ref_variant_id) return
        url = `https://www.lazada.vn/-i${refProductId}-s${ref_variant_id}.html`;
        break;

      case "tiktok":
        if (!refProductId) return;
        url = `https://oec-api.tiktokv.com/view/product/${refProductId}`;
        break;

      default:
        break;
    }
    window.open(url || "", "_blank");
  };

  const orderInreturnOrderItems = returnOrder?.returnOrderItems.map((or) => or?.orderItem);
  const returnOrderItems = returnOrder?.returnOrderItems
  const totalPriceOrder = returnOrderItems
    .map((orIt) => orIt?.return_quantity)
    .reduce((accumulator, currentValue) => accumulator + currentValue, 0);
  const [showOrHide, setShowOrHide] = useState(false)
  const [showModalComplaintDeadline, setShowModalComplaintDeadline] = useState(false)
  const [showModalReason, setShowModalReason] = useState(false)
  const [modalReasonMode, setModalReasonMode] = useState(null) // 'set_failed' | 'edit_reason'
  const [reasonFailOption, setReasonFailOption] = useState(null)
  let getThreeProduct = []
  let allProducts = []
  if (orderInreturnOrderItems) {
    const length = orderInreturnOrderItems?.length;
    if (length > 3) {
      getThreeProduct = [...orderInreturnOrderItems?.slice(0, 3)]
      allProducts = [...orderInreturnOrderItems]
    }
  }

  const complaintStatus = returnOrder?.dispute_status_text != (null || undefined || "")
    ? returnOrder?.dispute_status_text
    : formatMessage({ defaultMessage: "Chưa khiếu nại" });

  const complaintDeadline = useMemo(() => {
    if (returnOrder?.dispute_deadline) {
      return dayjs(returnOrder?.dispute_deadline * 1000)
    }
    return null
  }, [returnOrder?.dispute_deadline])

  const complaintTime = useMemo(() => {
    if (!complaintDeadline) return "--"
    return complaintDeadline.format("DD/MM/YYYY HH:mm")
  }, [complaintDeadline])

  const complaintTimeRemaining = useMemo(() => {
    if (!complaintDeadline) return null
    const now = dayjs()
    if (complaintDeadline.isBefore(now)) return null

    const diffMs = complaintDeadline.valueOf() - now.valueOf()
    const totalMinutes = Math.floor(diffMs / 60000)
    const days = Math.floor(totalMinutes / (60 * 24))
    const hours = Math.floor((totalMinutes - days * 60 * 24) / 60)
    const minutes = totalMinutes - days * 60 * 24 - hours * 60

    const parts = []
    if (days > 0) parts.push(`${days} ${formatMessage({ defaultMessage: 'ngày' })}`)
    if (hours > 0) parts.push(`${hours} ${formatMessage({ defaultMessage: 'giờ' })}`)
    if (days === 0 && hours === 0 && minutes > 0) {
      parts.push(`${minutes} ${formatMessage({ defaultMessage: 'phút' })}`)
    }

    if (parts.length === 0) return null
    return parts.join(' ')
  }, [complaintDeadline, formatMessage])

  // Check if complaint deadline is expired (either by system-calculated time or backend status)
  const isComplaintExpired = useMemo(() => {
    if (!complaintDeadline) return false;
    if (returnOrder?.dispute_deadline_status == DISPUTE_DEADLINE_STATUS_EXPIRED) return true;
    return complaintDeadline.isBefore(dayjs());
  }, [complaintDeadline, returnOrder?.dispute_deadline_status]);

  // Calculate remaining days to check if < 2 days
  const complaintDaysRemaining = useMemo(() => {
    if (!complaintDeadline) return null;
    const now = dayjs();
    if (complaintDeadline.isBefore(now)) return null;

    const diffMs = complaintDeadline.valueOf() - now.valueOf();
    const totalMinutes = Math.floor(diffMs / 60000);
    const days = Math.floor(totalMinutes / (60 * 24));
    return days;
  }, [complaintDeadline]);

  // Combined display text: "Hết hạn sau: {data}"
  const complaintExpiryText = useMemo(() => {
    if (!complaintTimeRemaining) return null;
    return `${formatMessage({ defaultMessage: "Hết hạn sau" })}: ${complaintTimeRemaining}`;
  }, [complaintTimeRemaining, formatMessage]);

  const currentReasonFailOption = useMemo(() => {
    if (!returnOrder?.dispute_fail_reason) return null;
    return REASON_DISPUTE_FAIL_DETAIL?.find(o => o?.value == returnOrder?.dispute_fail_reason) || null;
  }, [returnOrder?.dispute_fail_reason]);

  const renderDamagedCard = () => {
    if (
      returnOrder?.dispute_status !== DISPUTE_FAILED ||
      returnOrder?.is_damaged !== DAMAGED_STATUS_DAMAGED
    ) {
      return null;
    }

    const damagedLabel = DAMAGED_STATUS.find(
      (status) => status.value === DAMAGED_STATUS_DAMAGED
    )?.label;

    return (
      <div
        style={{
          border: "1px solid #FFA800",
          padding: "5px 10px",
          borderRadius: "5px",
          background: "#FFF7E6",
          color: "#D48806",
          fontWeight: 500,
          display: "inline-block",
        }}
      >
        {damagedLabel}
      </div>
    );
  };


  const renderAction = useMemo(() => {
    return (
      <Dropdown drop="down">
        <Dropdown.Toggle className="btn-outline-secondary">
          {formatMessage({ defaultMessage: 'Chọn' })}
        </Dropdown.Toggle>

        <Dropdown.Menu>
          {!isManual && <Dropdown.Item
            onClick={() =>
              detailsOrderSeller(
                {
                  lazadaAndTiktokOrderId: returnOrder?.order.ref_id,
                  shoppeOrderId: returnOrder?.ref_return_id,
                },
                returnOrder?.connector_channel_code
              )
            }
            className="mb-1 d-flex"
          >
            {formatMessage({ defaultMessage: 'Chi tiết trên sàn' })}
            {returnOrder?.connector_channel_code === "shopee" && (
              <InfoIcon
                text={formatMessage({
                  defaultMessage: "Chỉ điều hướng đến màn danh sách đơn hàng",
                })}
              />
            )}
          </Dropdown.Item>}
          <AuthorizationWrapper keys={['refund_order_import_warehouse']}>
            {!returnOrder?.returnWarehouseImport?.import_type && !params?.is_old_order && (
              <Dropdown.Item
                onClick={() => {
                  setIdOrder(returnOrder);
                  setOpenModal({ ...openModal, openWarehouse: true });
                }}
                className="mb-1 d-flex"
              >
                {formatMessage({ defaultMessage: 'Xử lý trả hàng' })}
              </Dropdown.Item>
            )}
          </AuthorizationWrapper>
          {!isManual && <AuthorizationWrapper keys={['refund_order_add_note']}>
            {!params?.is_old_order && <Dropdown.Item
              onClick={() => {
                setOpenModal({ ...openModal, openAddReason: true, openMoreReason: false, checkOpenModalElse: true });
                setIdOrder(returnOrder);
              }}
              className="mb-1 d-flex"
            >
              {formatMessage({ defaultMessage: 'Bổ sung nguyên nhân' })}
            </Dropdown.Item>}
          </AuthorizationWrapper>}

          {/* Khiếu nại */}
          {["shopee", "tiktok"].includes(returnOrder?.connector_channel_code) &&
            <>
              {["tiktok", "shopee"].includes(returnOrder?.connector_channel_code) && !returnOrder.dispute_status && <AuthorizationWrapper keys={['refund_order_dispute']}>
                <Dropdown.Item
                  onClick={() => setShowModalComplaintDeadline(true)}
                  className="mb-1 d-flex"
                >
                  {formatMessage({ defaultMessage: 'Cập nhật hạn khiếu nại' })}
                </Dropdown.Item>
              </AuthorizationWrapper>}
              {!returnOrder?.dispute_status &&
                <>
                  <AuthorizationWrapper keys={['refund_order_dispute']}>
                    <Dropdown.Item
                      onClick={() => {
                        updateDisputeInfo({
                          variables: {
                            return_order_id: returnOrder.id,
                            dispute_status: DISPUTE_IN_PROGRESS,
                          },
                        });
                      }}
                      className="mb-1 d-flex"
                    >
                      {formatMessage({ defaultMessage: 'Đang khiếu nại' })}
                    </Dropdown.Item>
                  </AuthorizationWrapper>
                  <AuthorizationWrapper keys={['refund_order_dispute']}>
                    <Dropdown.Item
                      onClick={() => {
                        updateDisputeInfo({
                          variables: {
                            return_order_id: returnOrder.id,
                            dispute_status: DISPUTE_NOT_ALLOWED,
                          },
                        });
                      }}
                      className="mb-1 d-flex"
                    >
                      {formatMessage({ defaultMessage: 'Không khiếu nại' })}
                    </Dropdown.Item>
                  </AuthorizationWrapper>
                </>
              }
            </>}
          {returnOrder?.dispute_status == DISPUTE_IN_PROGRESS &&
            <>
              <AuthorizationWrapper keys={['refund_order_dispute']}>
                <Dropdown.Item
                  onClick={() => {
                    updateDisputeInfo({
                      variables: {
                        return_order_id: returnOrder.id,
                        dispute_status: DISPUTE_SUCCESS,
                      },
                    });
                  }}
                  className="mb-1 d-flex"
                >
                  {formatMessage({ defaultMessage: 'Khiếu nại thành công' })}
                </Dropdown.Item>
              </AuthorizationWrapper>
              <AuthorizationWrapper keys={['refund_order_dispute']}>
                <Dropdown.Item
                  onClick={() => {
                    setModalReasonMode('set_failed');
                    setReasonFailOption(null);
                    setShowModalReason(true);
                  }}
                  className="mb-1 d-flex"
                >
                  {formatMessage({ defaultMessage: 'Khiếu nại thất bại' })}
                </Dropdown.Item>
              </AuthorizationWrapper>
            </>
          }
          {returnOrder?.dispute_status == DISPUTE_FAILED && !returnOrder?.dispute_fail_reason &&
            <AuthorizationWrapper keys={['refund_order_dispute']}>
              <Dropdown.Item
                onClick={() => {
                  setModalReasonMode('edit_reason');
                  setReasonFailOption(currentReasonFailOption ?? null);
                  setShowModalReason(true);
                }}
              >
                {formatMessage({ defaultMessage: 'Cập nhật lý do thất bại' })}
              </Dropdown.Item>
            </AuthorizationWrapper>
          }
        </Dropdown.Menu>
      </Dropdown>
    );
  }, [returnOrder, params?.is_old_order, currentReasonFailOption]);

  const rowContent = (
    <>
      <tr className="borderRight" style={{ borderBottom: '1px solid #d9d9d9' }}>
        {/* //colum1 */}
        <td style={{ height: 0 }} className="p-0">
          {(getThreeProduct.at(2) ? !showOrHide ?
            getThreeProduct : allProducts : orderInreturnOrderItems)?.map((orderItem, index, arr) => {
              return <div
                className="d-flex row w-100 m-0 p-3"
                key={index}
                style={{
                  borderBottom: arr?.length > 1 ?
                    arr.at(arr.length - 1) == arr.at(index) ?
                      'none' : "0.5px solid #d9d9d9" : "none",
                  height: orderInreturnOrderItems?.length > 1 || getThreeProduct?.length > 1 ? "auto" : "100%",
                }}
              >
                <div
                  className="col-11"
                  style={{
                    verticalAlign: "top",
                    display: "flex",
                    flexDirection: "row",
                    height: "100%",
                  }}
                >
                  <div
                    style={{
                      backgroundColor: "#F7F7FA",
                      width: 40,
                      height: 40,
                      borderRadius: 8,
                      overflow: "hidden",
                      minWidth: 40,
                      cursor: "pointer",
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                    }}
                    className="mr-6"
                  >
                    <HoverImage size={{ width: 320, height: 320 }} defaultSize={{ width: 40, height: 40 }} url={orderItem?.variant_image || orderItem?.variant_image_handled} />
                  </div>
                  <div>
                    <InfoProduct
                      short={true}
                      name={orderItem?.product_name}
                      sku={orderItem?.variant_sku}
                      url={() => {
                        openFloorProducts(
                          orderItem?.connector_channel_code,
                          returnOrder?.order?.ref_store_id,
                          orderItem?.ref_product_id,
                          orderItem?.ref_variant_id
                        );
                      }}
                      productOrder={true}
                    />
                    <div style={{ width: "max-content" }}>
                      {(orderItem?.variant_name || '').localeCompare(orderItem?.product_name || "") != 0 && <>{orderItem?.variant_name}</>}
                    </div>
                  </div>
                </div>
                <div
                  style={{ verticalAlign: "center" }}
                  className="col-1 px-0 mt-4"
                >
                  <span style={{ fontSize: 12 }} className="mr-1">
                    x
                  </span>
                  {returnOrderItems[index]?.return_quantity}
                </div>
              </div>
            })}
        </td>
        {/* //colum2 */}
        <td
          style={{ verticalAlign: "top" }}
          className="pt-4 pb-1"
        >
          <div className="d-flex flex-column">
            <div className="pb-2">
              {totalPriceOrder > 0
                && new Intl.NumberFormat("vi-VN", {
                  style: "currency",
                  currency: "VND",
                }).format(returnOrder.refund_total)}{" "}
            </div>
          </div>
        </td>
        {/* //colum3 */}
        <td
          style={{ verticalAlign: "top" }}
          className="pt-4 pb-1"
        >
          {returnOrder?.platform_status_text}
        </td>
        {/* //colum6 */}
        <td style={{ verticalAlign: "top" }} className="pt-4 pb-1">
          {loading && <span className="spinner spinner-primary"></span>}
          {["shopee", "tiktok"].includes(returnOrder?.connector_channel_code) && (
            <div className="d-flex flex-column">
              {/* <p>{COMPLAINT_STATUS.find(status => status.value == returnOrder?.complaint_status)?.label}</p> */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  display: 'inline-block',
                  backgroundColor: '#fff',
                  border: '1px solid #e0e0e0',
                  borderRadius: '5px',
                  padding: '5px 10px',
                  color: '#333',
                  fontSize: '13px',
                  marginBottom: 4,
                }}>
                  {complaintStatus}
                </span>
                {returnOrder?.dispute_status == DISPUTE_FAILED && (
                  <OverlayTrigger
                    overlay={
                      <Tooltip>
                        <span>{formatMessage({ defaultMessage: 'Lý do' })}: {currentReasonFailOption?.label ?? returnOrder?.dispute_fail_reason ?? '--'}</span>
                      </Tooltip>
                    }
                  >
                    <span className="mr-2"><Info /></span>
                  </OverlayTrigger>
                )}
              </div>

              {!returnOrder?.dispute_status && (complaintExpiryText || isComplaintExpired) && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <p style={{
                    display: 'flex',
                    alignItems: 'center',
                    whiteSpace: 'nowrap',
                    gap: 4,
                    margin: 0,
                    color: (isComplaintExpired || (complaintDaysRemaining !== null && complaintDaysRemaining < 2)) ? '#ff5629' : 'inherit',
                  }}>
                    {isComplaintExpired
                      ? formatMessage({ defaultMessage: 'Quá hạn khiếu nại' })
                      : complaintExpiryText}
                  </p>
                  <OverlayTrigger
                    overlay={
                      <Tooltip style={{
                        maxWidth: '250px',
                        wordWrap: 'break-word',
                        whiteSpace: 'normal',
                      }}>
                        <span>
                          {formatMessage({ defaultMessage: 'Hạn khiếu nại' })}: {complaintTime}. {formatMessage({ defaultMessage: 'Dữ liệu có thể khác biệt so với sàn do không có sẵn từ API của sàn, hệ thống tự động tính toán để hỗ trợ theo dõi và xử lý khiếu nại kịp thời.' })}
                        </span>
                      </Tooltip>
                    }
                  >
                    <span style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
                      <Info />
                    </span>
                  </OverlayTrigger>
                </div>
              )}
              <p>{renderDamagedCard()}</p>
            </div>
          )}
        </td>
        {/* //colum4*/}
        <td
          style={{ verticalAlign: "top" }}
          className="pt-4 pb-1"
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            {/* <span className="mb-2">
              {formatMessage({ defaultMessage: 'Thời gian tạo đơn' })}:{" "}
              {returnOrder?.order.order_at
                ? dayjs(returnOrder?.order.order_at * 1000).format(
                  "DD/MM/YYYY HH:mm"
                )
                : "--"}
            </span> */}
            <span className="mb-2">
              {formatMessage({ defaultMessage: 'Thời gian tạo hoàn' })}:{" "}
              {returnOrder?.reverse_request_time
                ? dayjs(returnOrder?.reverse_request_time * 1000).format(
                  "DD/MM/YYYY HH:mm"
                )
                : "--"}
            </span>
            <span className="mb-2">
              {formatMessage({ defaultMessage: 'Thời gian trở về' })}:{" "}
              {returnOrder?.returned_time
                ? dayjs(returnOrder?.returned_time * 1000).format(
                  "DD/MM/YYYY HH:mm"
                )
                : "--"}
            </span>
            {returnOrder?.returnWarehouseImport && (
              <span>
                {formatMessage({ defaultMessage: 'Thời gian xử lý trả hàng' })}:{" "}
                <br />
                {returnOrder?.returnWarehouseImport
                  ? dayjs(returnOrder?.returnWarehouseImport.created_at).format(
                    "DD/MM/YYYY HH:mm"
                  )
                  : "--"}
              </span>
            )}
          </div>
        </td>
        {/* //colum5 */}
        <td
          style={{ verticalAlign: "top", maxWidth: 180 }}
          className="pt-4 pb-1"
        >
          <div className="d-flex flex-column">
            <div className="d-flex flex-column mb-2">
              <p className="text-secondary-custom my-0">{formatMessage({ defaultMessage: 'Mã đơn hàng' })}:</p>
              <p className="my-0">{returnOrder?.order.ref_id}</p>
              <p className="text-secondary-custom my-0">{formatMessage({ defaultMessage: 'Mã vận đơn trả hàng' })}:</p>
              <p className="my-0">
                {returnOrder?.tracking_number
                  ? returnOrder?.tracking_number
                  : "--"}
              </p>
              <p className="text-secondary-custom my-0">{formatMessage({ defaultMessage: 'Mã vận đơn - ĐVVC' })}:</p>
              <div className="my-0 d-flex">
                {returnOrder?.shipping_tracking_number || "--"}
                {!isManual && !params?.is_old_order && <EditVertical varibles={{ id: returnOrder?.id, shipping_tracking_number: returnOrder?.shipping_tracking_number || '' }} title={formatMessage({ defaultMessage: 'Mã vận đơn - ĐVVC' })} />}
              </div>
            </div>
          </div>
        </td>

        {/* //colum7 */}
        <td
          style={{ verticalAlign: "top" }}
          className="pt-4 pb-1 text-center"
        >
          {renderAction}
        </td>
      </tr>

      {getThreeProduct?.at(2) && (
        <tr style={{ borderBottom: "1px solid #d9d9d9" }}>
          <td
            colSpan="7"
            style={{ borderRight: "1px solid #d9d9d9" }}
            className="pt-0 pl-6"
          >
            <a
              href="#"
              className="d-flex align-items-center"
              onClick={(e) => { e.preventDefault(); setShowOrHide(!showOrHide); }}
            >
              <span
                style={{
                  height: 1,
                  backgroundColor: "rgba(0,0,0,0.15)",
                  flex: 1,
                }}
              />
              <span className="font-weight-normal mx-4" style={{ color: "rgba(0,0,0,0.85)" }}>
                {!showOrHide ? formatMessage({ defaultMessage: 'Xem thêm' }) : formatMessage({ defaultMessage: 'Thu gọn' })}
              </span>
              <span
                style={{
                  height: 1,
                  backgroundColor: "rgba(0,0,0,0.15)",
                  flex: 1,
                }}
              />
            </a>
          </td>
        </tr>
      )}
    </>
  );

  if (asInnerTable) {
    return (
      <>
        <table className="table table-borderless table-vertical-center fixed" style={{ width: '100%', tableLayout: 'fixed' }}>
          {Array.isArray(columnWidths) && columnWidths.length >= 7 && (
            <colgroup>
              {columnWidths.map((w, i) => (
                <col key={i} style={{ width: typeof w === 'number' ? `${w}px` : w }} />
              ))}
            </colgroup>
          )}
          <tbody style={{ borderLeft: '1px solid #d9d9d9', borderRight: '1px solid #d9d9d9' }}>
            {rowContent}
          </tbody>
        </table>
        <ModalReason
        show={showModalReason}
        onHide={() => {
          setShowModalReason(false);
          setModalReasonMode(null);
          setReasonFailOption(null);
        }}
        reasonFailOption={reasonFailOption}
        setReasonFailOption={setReasonFailOption}
        onConfirm={(option) => {
          if (!option?.value) return;
          if (modalReasonMode === 'set_failed') {
            updateDisputeInfo({
              variables: {
                return_order_id: returnOrder.id,
                dispute_status: DISPUTE_FAILED,
                is_damaged: DAMAGED_STATUS_DAMAGED,
                dispute_fail_reason: option.value,
              },
            });
          } else if (modalReasonMode === 'edit_reason') {
            updateDisputeInfo({
              variables: {
                return_order_id: returnOrder.id,
                dispute_fail_reason: option.value,
              },
            });
          }
        }}
      />
      </>
    );
  }

  return (
    <>
      {rowContent}
      <ModalReason
        show={showModalReason}
        onHide={() => {
          setShowModalReason(false);
          setModalReasonMode(null);
          setReasonFailOption(null);
        }}
        reasonFailOption={reasonFailOption}
        setReasonFailOption={setReasonFailOption}
        onConfirm={(option) => {
          if (!option?.value) return;
          if (modalReasonMode === 'set_failed') {
            updateDisputeInfo({
              variables: {
                return_order_id: returnOrder.id,
                dispute_status: DISPUTE_FAILED,
                is_damaged: DAMAGED_STATUS_DAMAGED,
                dispute_fail_reason: option.value,
              },
            });
          } else if (modalReasonMode === 'edit_reason') {
            updateDisputeInfo({
              variables: {
                return_order_id: returnOrder.id,
                dispute_fail_reason: option.value,
              },
            });
          }
        }}
      />
      <ModalUpdateComplaintDeadline
        show={showModalComplaintDeadline}
        onHide={() => setShowModalComplaintDeadline(false)}
        data={returnOrder}
        loading={loadingUpdateDispute}
        onConfirm={(unixDeadline) => {
          updateDisputeInfo({
            variables: {
              return_order_id: returnOrder.id,
              dispute_deadline: unixDeadline,
            },
          });
        }}
      />
    </>
  );
});

export default RowTable;