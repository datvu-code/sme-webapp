import { useMutation, useQuery } from "@apollo/client";
import CheckCircleOutlineTwoToneIcon from '@material-ui/icons/CheckCircleOutlineTwoTone';
import WarningTwoToneIcon from "@material-ui/icons/WarningTwoTone";
import React, { Fragment, memo, useMemo } from "react";
import { Dropdown, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useIntl } from 'react-intl';
import { useToasts } from "react-toast-notifications";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import InfoProduct from "../../../../components/InfoProduct";
import mutate_coDeleteItemGiftOrder from "../../../../graphql/mutate_coDeleteItemGiftOrder";
import query_sme_catalog_product_variant_by_pk from "../../../../graphql/query_sme_catalog_product_variant_by_pk";
import OrderComboVariant from "./OrderComboVariant";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import SVG from "react-inlinesvg";


const PACK_STATUS_DISABLE_DISCONNECT = [
  "packed",
  "packing",
  "shipping",
  "shipped",
  "completed",
  "cancelled",
  "other"
];

const [STEP_ALLOCATED, STEP_EXPORT_WAREHOUSE, STEP_NONE] = [1, 2, 8];

const OrderDetailConnectRow = memo(
  ({
    infoStatusOr,
    isOrderManual,
    key,
    onSetCombo,
    onSetVariant,
    onUnLink,
    openModalExpiry,
    order,
    pack_status,
    providerType,
    smeWarehouseOrder,
    status,
  }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts();
    const loadingScProductVariant = false

    const { loading: loadingSmeProductVariant, data: dataSmeProductVariant, } = useQuery(query_sme_catalog_product_variant_by_pk, {
      variables: { id: order?.sme_variant_id },
      fetchPolicy: "network-only",
      skip: !order?.sme_variant_id
    });

    const [deleteOrder] = useMutation(
      mutate_coDeleteItemGiftOrder,
      {
        awaitRefetchQueries: true,
        refetchQueries: ['findOrderDetail']
      }
    );

    const selectInventoryData = useMemo(() => {
      return dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.inventories?.find(iv => iv?.sme_store_id == smeWarehouseOrder?.id)
    }, [dataSmeProductVariant, smeWarehouseOrder])

    const linkProduct = useMemo(
      () => {
        if (dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sme_catalog_product?.is_combo == 1) {
          return `/products/edit-combo/${dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sme_catalog_product?.id}`
        }
        if (dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.attributes?.length > 0) {
          return `/products/stocks/detail/${dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.id}`
        } else {
          return `/products/edit/${dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sme_catalog_product?.id}`
        }
      }, [dataSmeProductVariant]
    );

    const disabledAction = useMemo(() => {
      return PACK_STATUS_DISABLE_DISCONNECT.includes(status) || order?.is_old_order || (infoStatusOr?.status && infoStatusOr?.status != 'error') || (!order?.pack_status && !!order?.provider_or_id);
    }, [status, order?.is_old_order, isOrderManual]);

    const orderSteps = useMemo(
      () => {
        if (!order) return [];
        const stepOrder = Number(order?.warehouse_step);
        // Case none
        if (stepOrder == STEP_NONE) {
          return []
        }

        // Step 1
        if (stepOrder == STEP_ALLOCATED) {
          if (order?.warehouse_error_code === "E000") {
            return [{
              id: 1,
              name: formatMessage({ defaultMessage: 'Tạm giữ' }),
              isError: false,
              mssError: null
            }];
          } else {
            return [{
              id: 1,
              name: formatMessage({ defaultMessage: 'Tạm giữ' }),
              isError: true,
              mssError: order?.warehouse_error_message
            }];
          }
        }

        // Step 2
        if (stepOrder == STEP_EXPORT_WAREHOUSE) {
          if (order?.warehouse_error_code === "E000") {
            return [
              { id: 1, name: formatMessage({ defaultMessage: 'Tạm giữ' }), isError: false, mssError: null },
              { id: 2, name: formatMessage({ defaultMessage: 'Xuất kho' }), isError: false, mssError: null },
            ];
          } else {
            return [
              { id: 1, name: formatMessage({ defaultMessage: 'Tạm giữ' }), isError: false, mssError: null },
              { id: 2, name: formatMessage({ defaultMessage: 'Xuất kho' }), isError: true, mssError: order?.warehouse_error_message },
            ];
          }
        }

        if (!!stepOrder && stepOrder != STEP_EXPORT_WAREHOUSE && stepOrder != STEP_ALLOCATED) {
          return [
            { id: 1, name: 'Tạm giữ', isError: false, mssError: null },
            { id: 2, name: 'Xuất kho', isError: false, mssError: null },
          ];
        }


      }, [order?.warehouse_error_code, order?.warehouse_error_message, order?.warehouse_step, STEP_ALLOCATED, STEP_EXPORT_WAREHOUSE]
    );

    const buildVariantCombo = useMemo(() => {
      return (
        <>
          <tr style={{ background: "#f1f1f1" }}>
            <td
              // className={isOrderManual ? "d-flex flex-column" : ""}
              style={{ verticalAlign: "top", border: 'none', alignItems: 'flex-start' }}
              colSpan={2}
            >
              {isOrderManual && <div className="mb-2">
                <InfoProduct
                  name={dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sme_catalog_product?.name}
                  isSingle={true}
                  url={linkProduct}
                  productOrder={false}
                />
              </div>}
              <div className="d-flex align-items-center">
                <span
                  style={{ cursor: "pointer", background: "#ff562929", borderRadius: 24, padding: "2px 10px" }}
                  onClick={() => onSetCombo(dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sme_catalog_product?.combo_items)}
                  className="mr-4 text-primary"
                >
                  Combo
                </span>
                <div onClick={() => {
                  window.open(linkProduct, "_blank");
                }}>
                  <InfoProduct
                    name={''}
                    sku={dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sku}
                  />
                </div>
                {!!order?.is_gift &&
                  <div className="d-flex align-items-center ml-4">
                    <span style={{ display: 'inline-block', width: 'auto', padding: '4px', border: '1px solid #FF0000', borderRadius: '4px', color: '#FF0000' }}>Quà tặng</span>
                    {!order?.ref_product_id && <OverlayTrigger
                      overlay={
                        <Tooltip>
                          {order?.gift_logic_source}
                        </Tooltip>
                      }
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="ml-1 bi bi-info-circle" viewBox="0 0 16 16">
                        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                        <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                      </svg>
                    </OverlayTrigger>}
                  </div>}
              </div>
            </td>
            {/* <td style={{ border: 'none' }} /> */}
            {/* <td style={{ borderBottom: 'none' }} /> */}
            {(providerType != 2) && <td style={{ border: 'none' }} />}
            {/* ref_product_id null thì sẽ là hàng hóa sàn */}
            <td className="text-center" style={{ border: 'none' }}>
              <AuthorizationWrapper keys={['order_detail_product_connect_to_order']}>
                {(!order?.is_old_order && !!order?.show_unlink) && (
                  <a style={{ fontSize: 14, color: "#ff5629", cursor: "pointer", display: "block", margin: "0 auto", width: "fit-content" }}
                    onClick={(e) => {
                      e.preventDefault();
                      onUnLink(order?.id);
                    }}
                  >
                    Ngắt liên kết đơn
                  </a>)}
              </AuthorizationWrapper>
              {/* Quà tặng từ kho thì mới hiển thị button xóa order?.is_gift && order?.ref_product_id == null*/}
              {(!order?.is_old_order && !!order?.show_remove_gift) && (
                <a style={{ fontSize: 14, color: "#ff5629", cursor: "pointer", display: "block", margin: "0 auto", width: "fit-content" }}
                  onClick={async (e) => {
                    e.preventDefault();
                    try {
                      let res = await deleteOrder({
                        variables: {
                          list_item_id: [order?.id],
                          order_id: order?.order_id
                        },
                      });
                      let deleteOrderStatus = res?.data?.coDeleteItemGiftOrder;
                      if (deleteOrderStatus?.success) {
                        addToast(formatMessage({ defaultMessage: 'Xóa quà tặng thành công' }), { appearance: 'success' })
                      } else {
                        addToast(deleteOrderStatus?.message || formatMessage({ defaultMessage: 'Xóa quà tặng thất bại' }), { appearance: 'error' })
                      }
                    } catch (error) {
                      alert('Có lỗi xảy ra! Vui lòng thử lại.');
                    }
                  }}
                >
                  Xóa
                </a>
              )}
            </td>
          </tr>
          {order?.comboItems?.map((_combo, index) => {
            return <OrderComboVariant
              key={`combo-order-item-${index}`} //
              combo={_combo} //
              providerType={providerType} //
              sme_variant_id={_combo?.sme_variant_id} //
              smeWarehouseOrder={smeWarehouseOrder} //
              pack_status={pack_status}
              openModalExpiry={openModalExpiry}
            />;
          })}
        </>
      )
    }, [order, dataSmeProductVariant, disabledAction, linkProduct, status, infoStatusOr, pack_status, smeWarehouseOrder]
    );

    const linkVariant = useMemo(() => {
      let url = "";
      if (dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.is_combo) {
        url = `/products/edit-combo/${dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sme_catalog_product?.id}`;
      } else if (dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.attributes?.length > 0) {
        url = `/products/stocks/detail/${dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.id}`;
      } else {
        url = `/products/edit/${dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sme_catalog_product?.id}`;
      }

      return url
    }, [dataSmeProductVariant]);

    const is_expired_date = !!dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sme_catalog_product?.is_expired_date;
    const stock_available = (selectInventoryData?.stock_available) || 0
    return (
      <>
        <tr key={key} style={{ borderBottom: "1px solid #D9D9D9" }}>
          {!isOrderManual &&
            <td
              rowSpan={!loadingSmeProductVariant && !loadingScProductVariant && order?.is_combo ? order?.comboItems?.length + 2 : 1}
              className="pt-2 pb-1"
              style={{ verticalAlign: "top", borderBottom: 'none', borderLeft: 'none' }}
            >
              {!(order?.is_gift && order?.ref_product_id == null) && <div style={{ verticalAlign: "top", display: "flex", flexDirection: "row", marginBottom: 16, }}>
                <div style={{ backgroundColor: "#F7F7FA", width: 64, height: 64, borderRadius: 8, overflow: "hidden", minWidth: 64, cursor: "pointer" }}
                  onClick={(e) => {
                    e.preventDefault();
                  }}
                  className="mr-6"
                >
                  {<img src={order?.variant_image || ""} style={{ width: 64, height: 64, objectFit: "contain" }} />}
                </div>
                <div className="w-100">
                  <InfoProduct
                    name={order?.product_name}
                    sku={order?.variant_sku}
                    url={`/product-stores/edit/${order?.sc_product_id}`}
                  />
                  {!!order?.variant_name && <div>{order?.variant_name || ""}</div>}
                </div>
              </div>}

              {order?.warehouse_error_message ?
                <div className='w-100' style={{ background: 'rgba(254, 86, 41, 0.31)', marginTop: 16 }}>
                  <div className='remove_border_color py-2' style={{ width: '100%' }}>
                    <div className='d-flex align-items-center pl-2'>
                      <SVG src={toAbsoluteUrl("/media/svg/ic-warning.svg")} />
                      <span style={{ color: '#F80D0D', wordBreak: 'break-word' }} className='ml-4'>{formatMessage({ defaultMessage: 'Lỗi' })}: {order?.warehouse_error_message}</span>
                    </div>
                  </div>
                </div> : null}
            </td>}
          {loadingScProductVariant || loadingSmeProductVariant ? (
            <td colSpan={5}>
              <div style={{ minHeight: 50 }}>
                <span className="spinner spinner-primary" />
              </div>
            </td>
          ) : (
            <>
              {order?.sme_variant_id ? (
                <Fragment>
                  {!order?.is_combo ? (
                    <>
                      <td
                        style={{ verticalAlign: "top", borderBottom: "none", borderLeft: "none" }}
                        className="pt-2 pb-1"
                      >
                        <div
                          style={{ verticalAlign: "top", display: "flex", flexDirection: "row" }}
                          className="mb-4"
                        >
                          <div
                            style={{
                              backgroundColor: "#F7F7FA",
                              width: 64,
                              height: 64,
                              borderRadius: 8,
                              overflow: "hidden",
                              minWidth: 64,
                              cursor: "pointer",
                            }}
                            onClick={(e) => {
                              e.preventDefault();
                              window.open(linkProduct, "_blank");
                            }}
                            className="mr-6"
                          >
                            {!!dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sme_catalog_product_variant_assets?.[0]
                              ?.asset_url ? (
                              <img
                                src={
                                  dataSmeProductVariant?.sme_catalog_product_variant_by_pk
                                    ?.sme_catalog_product_variant_assets?.[0]?.asset_url
                                }
                                style={{ width: 64, height: 64, objectFit: "contain" }}
                              />
                            ) : null}
                          </div>
                          <div>
                            <div
                              className="d-flex"
                              style={{ flexDirection: "column", alignItems: "baseline" }}
                            >
                              {!!order?.is_gift && (
                                <div className="d-flex align-items-center">
                                  <span
                                    style={{
                                      display: "inline-block",
                                      width: "auto",
                                      padding: "4px",
                                      border: "1px solid #FF0000",
                                      borderRadius: "4px",
                                      color: "#FF0000",
                                    }}
                                  >
                                    Quà tặng
                                  </span>
                                  {!order?.ref_product_id && (
                                    <OverlayTrigger
                                      overlay={<Tooltip>{order?.gift_logic_source}</Tooltip>}
                                    >
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="14"
                                        height="14"
                                        fill="currentColor"
                                        className="ml-1 bi bi-info-circle"
                                        viewBox="0 0 16 16"
                                      >
                                        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                        <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                                      </svg>
                                    </OverlayTrigger>
                                  )}
                                </div>
                              )}
                              <InfoProduct
                                name={
                                  isOrderManual
                                    ? dataSmeProductVariant?.sme_catalog_product_variant_by_pk
                                      ?.sme_catalog_product?.name
                                    : ""
                                }
                                url={linkVariant}
                                sku={
                                  dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sku
                                }
                                productOrder={false}
                              />
                              {dataSmeProductVariant?.sme_catalog_product_variant_by_pk
                                ?.sme_catalog_product?.is_combo == 1 && (
                                  <span
                                    className="text-primary cursor-pointer ml-2"
                                    onClick={() =>
                                      onSetCombo(
                                        dataSmeProductVariant?.sme_catalog_product_variant_by_pk
                                          ?.sme_catalog_product?.combo_items
                                      )
                                    }
                                  >
                                    Combo
                                  </span>
                                )}
                            </div>
                            {dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.attributes
                              ?.length > 0 && (
                                <p className="font-weight-normal my-1 text-secondary-custom fs-12">
                                  {dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.name?.replaceAll(
                                    " + ",
                                    " - "
                                  )}
                                </p>
                              )}

                            <p className="font-weight-normal mb-1 text-secondary-custom fs-12">
                              {formatMessage({ defaultMessage: "Sẵn sàng bán" })}: {stock_available}
                            </p>

                            <p className="font-weight-normal mb-1 text-secondary-custom fs-12">
                              ĐVT:&nbsp;
                              {dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.unit ||
                                "--"}
                            </p>
                          </div>
                        </div>
                        {order?.warehouse_error_message && (
                          <div
                            className="w-100"
                            style={{
                              background: "rgba(254, 86, 41, 0.31)",
                              marginTop: 8,
                              translate: "0px 14px",
                            }}
                          >
                            <div
                              className="remove_border_color py-2"
                              style={{ width: "100%" }}
                            >
                              <div className="d-flex align-items-center pl-2">
                                <SVG src={toAbsoluteUrl("/media/svg/ic-warning.svg")} />
                                <span
                                  style={{
                                    color: "#F80D0D",
                                    wordBreak: "break-word",
                                    fontSize: 13,
                                  }}
                                  className="ml-4"
                                >
                                  {formatMessage({ defaultMessage: "Lỗi" })}:{" "}
                                  {order?.warehouse_error_message}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </td>

                      <td
                        style={{ verticalAlign: "top" }}
                        className="pt-2 pb-1 text-center"
                      >
                        {order?.quantity_purchased || 0}
                      </td>
                      {(providerType != 2) && (
                        <td style={{ verticalAlign: "top" }} className="pt-2 pb-1">
                          <div className="d-flex flex-column align-items-center">
                            <ul className='order-step-wrapper'>
                              {orderSteps?.map(_order => {
                                const isActivePoint = _order?.id == 2 || (_order?.id == 1 && _order?.isError)
                                return (
                                  <li className={`order-step ${isActivePoint ? 'active' : ''}`} key={`order-step-${_order?.id}`}>
                                    <div className='order-step-block d-flex flex-column gap-4'>
                                      <div className="d-flex align-items-center">
                                        <span className='order-step-title'>{`${_order?.name}: ${_order?.isError ? 0 : order?.quantity_purchased}`}</span>
                                        {_order?.isError ?
                                          <OverlayTrigger
                                            overlay={
                                              <Tooltip>
                                                <span>{_order?.mssError}</span>
                                              </Tooltip>
                                            }
                                          >
                                            <WarningTwoToneIcon
                                              className="ml-2"
                                              style={{ color: "#ff5629" }}
                                            />
                                          </OverlayTrigger> :
                                          <CheckCircleOutlineTwoToneIcon
                                            className="ml-2"
                                            style={{ color: "#00e676" }}
                                          />}
                                      </div>
                                    </div>
                                  </li>
                                )
                              })}
                            </ul>
                          </div>
                        </td>
                      )}
                      <td bstyle={{ verticalAlign: "top" }} className="pt-2 pb-1 text-center">
                        <div className="mb-2">
                          {(!order?.is_old_order && !!order?.show_unlink) &&
                            <AuthorizationWrapper keys={['order_detail_product_connect_to_order']}>
                              <a style={{ fontSize: 14, cursor: "pointer", color: "#ff5629" }}
                                onClick={(e) => {
                                  e.preventDefault();
                                  onUnLink(order?.id);
                                }}
                              >
                                {formatMessage({ defaultMessage: 'Ngắt liên kết đơn' })}
                              </a>
                            </AuthorizationWrapper>}
                        </div>
                        <div className="mb-2">
                          {(!order?.is_old_order && !!order?.show_remove_gift) &&
                            <AuthorizationWrapper keys={['order_detail_add_gift']}>
                              {/* Quà tặng từ kho thì mới hiển thị button xóa order?.is_gift && order?.ref_product_id == null*/}
                              <a style={{ fontSize: 14, cursor: "pointer", color: "#ff5629" }}
                                onClick={async (e) => {
                                  e.preventDefault();
                                  try {
                                    let res = await deleteOrder({
                                      variables: {
                                        list_item_id: [order?.id],
                                        order_id: order?.order_id
                                      },
                                    });
                                    let deleteOrderStatus = res?.data?.coDeleteItemGiftOrder;
                                    if (deleteOrderStatus?.success) {
                                      addToast(formatMessage({ defaultMessage: 'Xóa quà tặng thành công' }), { appearance: 'success' })
                                    } else {
                                      addToast(deleteOrderStatus?.message || formatMessage({ defaultMessage: 'Xóa quà tặng thất bại' }), { appearance: 'error' })
                                    }
                                  } catch (error) {
                                    alert('Có lỗi xảy ra! Vui lòng thử lại.');
                                  }
                                }}
                              >
                                {formatMessage({ defaultMessage: 'Xóa' })}
                              </a>
                            </AuthorizationWrapper>}
                        </div>
                        <div className="mb-2">
                          {!!order?.show_change_inventory_location &&
                            <AuthorizationWrapper keys={['order_detail_update_expiry']}>
                              {!is_expired_date ?
                                <OverlayTrigger
                                  overlay={
                                    <Tooltip>
                                      {formatMessage({ defaultMessage: "Hàng hoá không quản lý theo HSD" })}
                                    </Tooltip>
                                  }>
                                  <span style={{ fontSize: 14, cursor: "not-allowed", opacity: 0.6, color: "#ff5629" }}>
                                    {formatMessage({ defaultMessage: 'Cập nhật HSD' })}
                                  </span>
                                </OverlayTrigger>
                                :
                                <a style={{ fontSize: 14, cursor: "pointer", color: "#ff5629" }}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    openModalExpiry({
                                      variantId: order?.sme_variant_id,
                                      warehouseId: smeWarehouseOrder?.id,
                                      totalRequired: order?.quantity_purchased,
                                      item_id: order?.id,
                                      is_combo_item: 0,
                                      currentData: order?.list_expiry
                                    })
                                  }}>
                                  {formatMessage({ defaultMessage: 'Cập nhật HSD' })}
                                </a>}
                            </AuthorizationWrapper>}
                        </div>
                      </td>
                    </>
                  ) : <></>}
                </Fragment>
              ) : (
                <>
                  {!order?.is_old_order && !!order?.show_link && <AuthorizationWrapper keys={['order_detail_product_connect_to_order']}>
                    <td colSpan={5}>
                      <a style={{ fontSize: 14, color: "#ff5629", cursor: "pointer" }}
                        onClick={(e) => {
                          e.preventDefault();
                          onSetVariant(order?.variant_sku, order?.id);
                        }}
                      >
                        {formatMessage({ defaultMessage: 'Liên kết đơn' })}
                      </a>
                    </td>
                  </AuthorizationWrapper>}
                </>
              )}
            </>
          )
          }
        </tr >
        {!loadingSmeProductVariant && !loadingScProductVariant && order?.sme_variant_id && !!order?.is_combo ? (
          <>
            {buildVariantCombo}
          </>
        ) : <></>}
      </>
    );
  }
);

export default OrderDetailConnectRow;
