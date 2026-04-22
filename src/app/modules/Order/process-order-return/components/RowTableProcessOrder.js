import React, { memo, useMemo, useState } from "react";
import InfoProduct from "../../../../../components/InfoProduct";
import { useIntl } from "react-intl";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { Field, useFormikContext } from "formik";
import { InputVerticalWithIncrease } from "../../../../../_metronic/_partials/controls";
import _ from "lodash";
import SelectPicker from "rsuite/SelectPicker";
import ModalVariantDialog from "../../refund-order/ModalReason/WarehouseModal/ModalVariantDialog";
import OverlayComponent from "../../../../../components/OverlayComponent";
import { ExpandIcon } from "../../order-v2/Icon";
const TooltipWrapper = ({ children, note }) => {
  return (
    <OverlayTrigger
      overlay={
        <Tooltip title="#1234443241434" style={{ color: "red" }}>
          <span>{note}</span>
        </Tooltip>
      }
    >
      {children}
    </OverlayTrigger>
  );
};

const openSellerProductDetails = (connector_channel_code, ref_store_id, refProductId, ref_variant_id) => {
  let url = "";
  switch (connector_channel_code) {
    case "shopee":
      url = `https://shopee.vn/product/${ref_store_id}/${refProductId}`;
      break;

    case "lazada":
      url = `https://www.lazada.vn/-i${refProductId}-s${ref_variant_id}.html`;
      break;

    case "tiktok":
      url = `https://oec-api.tiktokv.com/view/product/${refProductId}`;
      break;

    default:
      break;
  }
  window.open(url || "", "_blank");
};
export function detailsOrderSeller(ids, channel) {
  switch (channel) {
    case 'lazada':
      return window.open(`https://sellercenter.lazada.vn/apps/order/detail?spm=a1zawf.25038512.table_row_0.1.60ad4edf5ei8nN&tradeOrderId=${ids.lazadaAndTiktokOrderId}`, "_blank")
    case 'shopee':
      return window.open(`https://banhang.shopee.vn/portal/sale/return/${ids.shoppeOrderId}`, "_blank")
    case 'tiktok':
      return window.open(`https://seller-vn.tiktok.com/order/detail?order_no=${ids.lazadaAndTiktokOrderId}&shop_region=VN`, "_blank")
    default:
      return false
  }
}

const RowTableProcessOrder = ({ values, state, dataStore, key, item, updateState, }) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isCopied2, setIsCopied2] = useState(false);
  const [isCopied3, setIsCopied3] = useState(false);
  const [isCopied4, setIsCopied4] = useState(false);
  const { setFieldValue, errors, setFieldTouched } = useFormikContext()
  const [showConnectModal, setShowConnectModal] = useState(false);
  const onCopyToClipBoard = async (text, t = 1) => {
    await navigator.clipboard.writeText(text);
    if (t == 1) setIsCopied(true);
    else if (t == 2) setIsCopied2(true)
    else if (t == 3) setIsCopied3(true)
    else if (t == 4) setIsCopied4(true)
    setTimeout(() => {
      if (t == 1) setIsCopied(false);
      else if (t == 2) setIsCopied2(false)
      else if (t == 3) setIsCopied3(false)
      else if (t == 4) setIsCopied4(false)
    }, 1500);
  };

  const { formatMessage } = useIntl();
  function getIconByCode(code) {
    return toAbsoluteUrl(`/media/logo_${code}.png`);
  }
  function nameStore() {
    const store__id = item?.other?.store_id;
    return dataStore?.sc_stores?.filter((st) => st.id == store__id);
  }

  const findNoteExist = state.dataNote.find((note) => note.key == item?.other?.id);
  const _attributes = (item_attributes) => {
    let attributes = [];
    if (item_attributes && item_attributes.length > 0) {
      for (let index = 0; index < item_attributes.length; index++) {
        const element = item_attributes[index];
        attributes.push(`${element.sme_catalog_product_attribute_value?.name}`);
      }
      return attributes.join(" - ");
    }
    return null;
  };
  const rowSpan = (product, index) => {
    const isMultiStatus = values[`${item?.other?.id}-variant-${product?.sme_variant_product?.id}-${index}-isMulti`]
    const listStatus = values[`${item?.other?.id}-variant-${product?.sme_variant_product?.id}-${index}-list-status`]
    if (product.sc_variant_product.orderItem?.is_combo) {
      const row = (product?.sme_variant_product?.combo_items || []).map((_combo, indexCombo) => {
        const isMultiStatusCombo = values[`${product?.sme_variant_product?.id}-variant-combo-${_combo?.id}-${item?.other?.id}-isMulti`]
        return isMultiStatusCombo ? values[`${item?.other?.id}-variant-${_combo?.id}-combo-listStatus-${indexCombo}-${index}`]?.length + 1 : 1
      })
      return _.sum(row) + 2
    } else {
      if (isMultiStatus) {
        return listStatus?.length + 1
      } else {
        return 1
      }
    }
  }
  const isManual = item?.isManual;
  // RETURN_SME169_377_22
  // RETURN_SME169_377_14
  return (
    <>
      <tr key={key}>
        <td colSpan="6" className="p-0">
          <div className="d-flex align-items-center justify-content-between" style={{ background: "#D9D9D9", padding: "8px" }}>
            <div className="d-flex">
              <span className="mx-4">
                <img src={getIconByCode(item?.other?.connector_channel_code)} style={{ width: 20, height: 20, objectFit: "contain" }} alt="" />
                <span className="ml-1">{nameStore()?.at(0)?.name}</span>
              </span>

              <div>
                <span onClick={() => detailsOrderSeller({ lazadaAndTiktokOrderId: item?.other.ref_id, shoppeOrderId: item?.other?.ref_return_id }, item?.other?.connector_channel_code)} style={{ cursor: "pointer" }}>
                  {`${formatMessage({ defaultMessage: "Mã trả hàng" })}: ${item?.other?.ref_return_id}`}
                </span>

                <OverlayTrigger
                  overlay={
                    <Tooltip title="#1234443241434" style={{ color: "red" }}><span>{isCopied ? `Copied!` : `Copy to clipboard`}</span></Tooltip>
                  }
                >
                  <span onClick={() => onCopyToClipBoard(item?.other?.ref_return_id)} style={{ cursor: "pointer" }} className="ml-2">
                    <i style={{ fontSize: 12 }} className="far fa-copy"></i>
                  </span>
                </OverlayTrigger>
              </div>

              <div className="ml-4">
                <span onClick={() => window.open(`/orders/${item?.other?.order_id}`, "_blank")} style={{ cursor: "pointer" }}>
                  {`${formatMessage({ defaultMessage: "Mã vận đơn hoàn" })}: ${item?.other?.tracking_number}`}
                </span>
                <OverlayTrigger
                  overlay={<Tooltip title="#1234443241434" style={{ color: "red" }}><span>{isCopied2 ? `Copied!` : `Copy to clipboard`}</span></Tooltip>}
                >
                  <span onClick={() => onCopyToClipBoard(item?.other?.tracking_number)} style={{ cursor: "pointer" }} className="ml-2">
                    <i style={{ fontSize: 12 }} className="far fa-copy"></i>
                  </span>
                </OverlayTrigger>
              </div>

              <OverlayComponent
                toggle={<ExpandIcon />}
                content={<div>
                  <div>
                    <span >
                      {formatMessage({ defaultMessage: 'Mã đơn hàng:' })} {item?.other.ref_id}
                    </span>
                    <OverlayTrigger overlay={<Tooltip title="#1234443241434" style={{ color: "red" }}>{isCopied3 ? `Copied!` : `Copy to clipboard`}</Tooltip>}>
                      <span onClick={() => onCopyToClipBoard(item?.other.ref_id, 3)} style={{ cursor: "pointer" }} className="ml-2">
                        <i style={{ fontSize: 12 }} className="far fa-copy"></i>
                      </span>
                    </OverlayTrigger>
                  </div>
                  <div className="mt-2">
                    <span className="">
                      {formatMessage({ defaultMessage: 'Mã vận đơn:' })} {item?.other?.order_tracking_number || "--"}
                    </span>
                    {!!item?.other?.order_tracking_number && <OverlayTrigger overlay={<Tooltip title="#1234443241434" style={{ color: "red" }}>{isCopied4 ? `Copied!` : `Copy to clipboard`}</Tooltip>}>
                      <span onClick={() => onCopyToClipBoard(item?.other?.order_tracking_number, 4)} style={{ cursor: "pointer" }} className="ml-2">
                        <i style={{ fontSize: 12 }} className="far fa-copy"></i>
                      </span>
                    </OverlayTrigger>}
                  </div>
                </div>}
                style={{
                  boxShadow: "rgb(137 137 137 / 25%) 0px 4px 12px 6px",
                  padding: 12
                }}
              />
            </div>

            <div className="mr-4 d-flex align-items-center">
              {/* <TooltipWrapper note={formatMessage({ defaultMessage: "Thêm hàng hoá" })}>
                <span className="p-2">
                  <AddIcon onClick={() => {
                    setShowConnectModal(item?.other?.id)
                  }} />
                </span>
              </TooltipWrapper> */}
              <span className="fs-14 mr-2">
                {formatMessage({ defaultMessage: "Ghi chú xử lý trả hàng" })}:
              </span>

              {findNoteExist?.note || findNoteExist?.links.length || findNoteExist?.videosLink.length || findNoteExist?.urlVideo ? (
                <TooltipWrapper
                  note={formatMessage({ defaultMessage: "Sửa ghi chú" })}
                >
                  <img
                    onClick={() =>
                      updateState({ modalEditNote: true, key: item?.other?.id })
                    }
                    src={toAbsoluteUrl("/media/journal_check.png")}
                    style={{
                      cursor: "pointer",
                      width: "16.88px",
                      height: "18px",
                      cursor: "pointer",
                    }}
                  />

                </TooltipWrapper>
              ) : (
                <TooltipWrapper
                  note={formatMessage({ defaultMessage: "Thêm ghi chú" })}
                >
                  <i style={{ width: "14px", cursor: "pointer" }} role="button"
                    onClick={() => updateState({ modalNote: true, key: item?.other?.id })}
                    className="ml-2 text-dark far fa-edit"></i>
                </TooltipWrapper>
              )}

              <TooltipWrapper note={formatMessage({ defaultMessage: "Xóa đơn hàng" })}>
                <img className="ml-6" onClick={() => updateState({ modalConfirmDelete: true, key: item?.other?.id, })} alt="" style={{ width: "14px", cursor: "pointer" }} src={toAbsoluteUrl("/media/trash_solid.svg")} />
              </TooltipWrapper>
            </div>
          </div>
        </td>
      </tr>
      {item &&
        item?.products?.map((product, index) => {
          if (product.sc_variant_product.orderItem?.is_combo) {
            return (
              <>
                <tr style={{ width: "100%" }}>
                  <td rowSpan={rowSpan(product, index)} style={{ verticalAlign: "top", borderRight: "1px solid #d9d9d9", }} className="p-0">
                    <div className="d-flex row w-100 m-0 p-1">
                      <div className="col-11" style={{ verticalAlign: "top", display: "flex", flexDirection: "row" }}>
                        <div style={{ backgroundColor: "#F7F7FA", width: 60, height: 60, borderRadius: 8, overflow: "hidden", minWidth: 60, cursor: "pointer", }} className="mr-6">
                          {<img src={product.sc_variant_product?.orderItem?.variant_image} style={{ width: 60, height: 60, objectFit: "contain", }} alt="" />}
                        </div>
                        <div>
                          <div>
                            <InfoProduct
                              short={true}
                              url={() => {
                                openSellerProductDetails(item.other?.connector_channel_code, item.other?.ref_store_id, product.sc_variant_product?.orderItem?.ref_product_id, product.sc_variant_product?.orderItem?.ref_variant_id);
                              }}
                              sku={product.sc_variant_product?.orderItem?.variant_sku}
                              name={product.sc_variant_product.orderItem?.product_name}
                              productOrder={true}
                            />
                          </div>
                          <span className="text-secondary-custom fs-12">
                            {_attributes(product?.sme_variant_product?.attributes || "")}
                          </span>
                          {!isManual && <div>
                            {formatMessage({ defaultMessage: "Số lượng mua: {quantity_purchased}" }, { quantity_purchased: product?.sc_variant_product?.orderItem?.quantity_purchased })}
                          </div>}
                        </div>
                        {!!product?.sc_variant_product?.in_order && <div className="ml-2">
                          <OverlayTrigger
                            overlay={
                              <Tooltip>
                                {formatMessage({ defaultMessage: 'Sản phẩm có trong đơn hàng nhưng không được ghi nhận hoặc ghi nhận 1 phần trong đơn hoàn.' })}
                              </Tooltip>
                            }
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#666" class="bi bi-info-circle-fill" viewBox="0 0 16 16">
                              <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2" />
                            </svg>
                          </OverlayTrigger>
                        </div>}
                      </div>
                      <div className="col-1 px-0" style={{ wordBreak: "break-word" }}>
                        <span style={{ fontSize: 12 }} className="mr-1">
                          x
                        </span>
                        {!!product.sc_variant_product?.in_order ? 0 : product?.sc_variant_product?.return_quantity}
                      </div>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td colSpan={5} style={{ verticalAlign: "top", borderBottom: "1px solid #d9d9d9", borderTop: '1px solid #d9d9d9' }}>
                    <div className="d-flex">
                      <div>
                        <InfoProduct short={true} sku={product?.sme_variant_product?.sku} textTruncateSku={true} />
                      </div>
                      <span style={{ cursor: "pointer" }} className="ml-4 text-primary" onClick={() => updateState({ dataCombo: product?.sme_variant_product?.data_combo })}>
                        Combo
                      </span>
                    </div>
                  </td>
                </tr>
                {product?.sme_variant_product?.combo_items?.map((__combo, indexCombo) => {
                  const isMultiStatusCombo = values[`${product?.sme_variant_product.id}-variant-combo-${__combo?.id}-${item?.other?.id}-isMulti`]
                  const isActive = values[`${item?.other?.id}-variant-${__combo?.id}-combo-status-${indexCombo}-${index}`]
                  const listStatusVariantCombo = values[`${item?.other?.id}-variant-${__combo?.id}-combo-listStatus-${indexCombo}-${index}`]
                  const comboQuantity = (product?.sc_variant_product?.orderItem.comboItems[indexCombo]?.purchased_quantity / product?.sc_variant_product?.orderItem.quantity_purchased) * product?.sc_variant_product?.return_quantity || 0;

                  return (
                    <>
                      <tr>
                        <td className="d-flex" style={{ verticalAlign: "top", borderBottom: "1px solid #d9d9d9", borderTop: '1px solid #d9d9d9' }}>
                          <div style={{ backgroundColor: "#F7F7FA", width: 60, height: 60, borderRadius: 8, overflow: "hidden", minWidth: 60, cursor: "pointer", }} className="mr-6">
                            {<img src={__combo?.sme_catalog_product_variant_assets?.[0]?.asset_url} style={{ width: 60, height: 60, objectFit: "contain", }} alt="" />}
                          </div>
                          <div>
                            <div style={{ wordWrap: "break-word" }} className="mt-1 mb-2">
                              <InfoProduct
                                short={true}
                                sku={__combo?.sku}
                                textTruncateSku={true}
                              />
                            </div>
                            <span className="text-secondary-custom fs-12">
                              {_attributes(__combo?.attributes || "")}
                            </span>
                          </div>
                        </td>
                        {(isMultiStatusCombo && isActive) ? (
                          <>
                            <td colSpan={3} className="text-center" style={{ verticalAlign: "top", borderBottom: '1px solid #d9d9d9', borderTop: '1px solid #d9d9d9', borderRight: '1px solid #d9d9d9' }}>
                              <div className="d-flex align-items-center">
                                <span className="mr-4">Số lượng cần nhập: {comboQuantity}</span>
                                <span className="ml-4">
                                  Số lượng nhập kho: {
                                    values[`${item?.other?.id}-variant-multi-combo-${product?.sme_variant_product.id}-${__combo?.id}-quantity-import`]
                                    // _.sum(listStatusVariantCombo?.filter(stt => !!stt?.status)?.map((status) => values[`${item?.other?.id}-variant-${__combo?.id}-combo-quantity-${status?.id}-${indexCombo}-${index}`] || 0))
                                  }
                                  <div style={{ color: '#F5222D' }}>
                                    {errors[`${item?.other?.id}-variant-multi-combo-${product?.sme_variant_product.id}-${__combo?.id}-quantity-import`]}
                                  </div>
                                </span>
                              </div>
                            </td>
                          </>
                        ) : (
                          <>
                            <td style={{ verticalAlign: "center", textAlign: "center", borderBottom: "1px solid #d9d9d9", borderTop: '1px solid #d9d9d9' }}>{__combo?.unit || '--'}</td>
                            <td className="text-center" style={{ verticalAlign: "center", borderBottom: "1px solid #d9d9d9", borderTop: '1px solid #d9d9d9' }}>
                              <SelectPicker
                                data={[...(listStatusVariantCombo?.map(status => ({
                                  label: status?.product_status_name,
                                  value: status?.id
                                })) || [])]}
                                onChange={(value) => {
                                  if (value) {
                                    setFieldValue(`current-combo-${item.other.id}-variant-status-${__combo?.id}`, value)
                                  }
                                }}
                                value={values[`current-combo-${item?.other?.id}-variant-status-${__combo?.id}`] || {}}
                                isClearable={false}
                                className="removeBorderRsuite"
                                searchable={false}
                                style={{ width: 'max-content' }}
                                placeholder="Mới"
                              />
                            </td>
                            <td className="text-center" style={{ verticalAlign: "center", borderBottom: "1px solid #d9d9d9", borderRight: "1px solid #d9d9d9", borderTop: '1px solid #d9d9d9' }}>
                              <Field
                                name={`${item.other.id}-variant-${__combo?.id}-combo-quantity-${indexCombo}-${index}`}
                                component={InputVerticalWithIncrease}
                                label={""}
                                required={false}
                                disabled={values.import_form_type == 1}
                                customFeedbackLabel={" "}
                                cols={["", "col-12"]}
                                slashValue={comboQuantity}
                                countChar
                                slash={true}
                                setValueZero={true}
                                maxChar={"255"}
                                rows={4}
                              />
                            </td>
                          </>
                        )}

                        <td
                          style={{ verticalAlign: "center", textAlign: "center", borderBottom: "1px solid #d9d9d9", borderTop: '1px solid #d9d9d9' }}
                          className="pt-4 pb-1"
                        >
                          {isActive &&
                            <span
                              onClick={() => {
                                setFieldValue(`${product?.sme_variant_product.id}-variant-combo-${__combo?.id}-${item?.other?.id}-isMulti`, !isMultiStatusCombo)
                              }}
                              style={{ cursor: 'pointer' }} className="text-primary">
                              {isMultiStatusCombo ? 'Một trạng thái' : 'Nhiều trạng thái'}
                            </span>}
                        </td>
                      </tr>
                      {isMultiStatusCombo && listStatusVariantCombo?.map((status) => {
                        return (
                          <tr>
                            <td className="d-flex" style={{ verticalAlign: "top" }}>
                              <div className="mt-1 mb-2 cursor-pointer">
                                <InfoProduct short={true} sku={status?.sku} textTruncateSku={true} />
                              </div>

                            </td>
                            <td className="text-center" style={{ verticalAlign: "top" }}>{status?.unit || '--'}</td>
                            <td className="text-center" style={{ verticalAlign: "top" }}>{status?.product_status_name}</td>
                            <td className="text-center" style={{ verticalAlign: "top", borderRight: '1px solid #d9d9d9' }}>
                              <Field
                                name={`${item?.other?.id}-variant-${__combo?.id}-combo-quantity-${status?.id}-${indexCombo}-${index}`}
                                component={InputVerticalWithIncrease}
                                label={""}
                                required={false}
                                customFeedbackLabel={" "}
                                cols={["", "col-12"]}
                                countChar
                                maxChar={"255"}
                                rows={4}
                                onChangedValue={(v) => {
                                  let total = Number((v + ''))
                                  listStatusVariantCombo?.forEach(element => {
                                    if (element?.id != status?.id) total += values[`${item?.other?.id}-variant-${__combo?.id}-combo-quantity-${element?.id}-${indexCombo}-${index}`]
                                  });
                                  setFieldValue(`${item?.other?.id}-variant-multi-combo-${product?.sme_variant_product.id}-${__combo?.id}-quantity-import`, total, true)
                                  setFieldTouched(`${item?.other?.id}-variant-multi-combo-${product?.sme_variant_product.id}-${__combo?.id}-quantity-import`, true, true)
                                }}
                              />
                            </td>
                          </tr>
                        )
                      })}
                    </>
                  )
                }
                )}
              </>
            );
          }
          const isMultiStatus = values[`${item?.other?.id}-variant-${product?.sme_variant_product?.id}-${index}-isMulti`]
          const listStatus = values[`${item?.other?.id}-variant-${product?.sme_variant_product?.id}-${index}-list-status`]
          const amountImport = listStatus?.map(status => values[`${item?.other?.id}-variant-${product?.sme_variant_product?.id}-${status?.id}-${index}-status-quantity`])
          return (
            <>
              <tr style={{ borderBottom: "1px solid #d9d9d9", borderTop: "1px solid #d9d9d9" }}>
                <td rowSpan={rowSpan(product, index)} style={{ verticalAlign: "top", borderRight: "1px solid #d9d9d9" }} className="p-0">
                  <div className="d-flex row w-100 m-0 p-1">
                    <div className="col-11" style={{ verticalAlign: "top", display: "flex", flexDirection: "row" }}>
                      <div style={{ backgroundColor: "#F7F7FA", width: 60, height: 60, borderRadius: 8, overflow: "hidden", minWidth: 60, cursor: "pointer" }} className="mr-6">
                        {<img src={product.sc_variant_product.orderItem?.variant_image} style={{ width: 60, height: 60, objectFit: "contain" }} alt="" />}
                      </div>
                      <div>
                        <div>
                          <InfoProduct
                            short={true}
                            url={() => {
                              openSellerProductDetails(item.other?.connector_channel_code, item.other?.ref_store_id, product.sc_variant_product?.orderItem?.ref_product_id, product.sc_variant_product?.orderItem?.ref_variant_id);
                            }}
                            sku={product.sc_variant_product.orderItem?.variant_sku}
                            name={product.sc_variant_product.orderItem?.product_name}
                            productOrder={true}
                          />
                        </div>
                        <span className="text-secondary-custom fs-12">
                          {_attributes(product?.sme_variant_product?.attributes || "")}
                        </span>
                        {!isManual && <div>
                          {formatMessage({ defaultMessage: "Số lượng mua: {quantity_purchased}" }, { quantity_purchased: product?.sc_variant_product?.orderItem?.quantity_purchased })}
                        </div>}
                      </div>
                      {!!product?.sc_variant_product?.in_order && <div className="ml-2">
                        <OverlayTrigger
                          overlay={
                            <Tooltip>
                              {formatMessage({ defaultMessage: 'Sản phẩm có trong đơn hàng nhưng không được ghi nhận hoặc ghi nhận 1 phần trong đơn hoàn.' })}
                            </Tooltip>
                          }
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#666" class="bi bi-info-circle-fill" viewBox="0 0 16 16">
                            <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2" />
                          </svg>
                        </OverlayTrigger>
                      </div>}
                    </div>
                    <div className="col-1 px-0" style={{ wordBreak: "break-word" }}>
                      <span style={{ fontSize: 12 }} className="mr-1">
                        x
                      </span>
                      {!!product.sc_variant_product?.in_order ? 0 : product?.sc_variant_product?.return_quantity}
                    </div>
                  </div>
                </td>
                <td style={{ verticalAlign: "top" }} className="p-0">
                  <div className="d-flex row w-100 m-0 pt-3">
                    <div className="col-11" style={{ verticalAlign: "top", display: "flex", flexDirection: "row" }}>
                      <div style={{ backgroundColor: "#F7F7FA", width: 60, height: 60, borderRadius: 8, overflow: "hidden", minWidth: 60, cursor: "pointer" }}>
                        {<img src={product?.sme_variant_product?.sme_catalog_product_variant_assets?.[0]?.asset_url} style={{ width: 60, height: 60, objectFit: "contain", }} alt="" />}
                      </div>
                      <div>
                        <div className="w-100">
                          <InfoProduct
                            short={true}
                            sku={product.sme_variant_product.sku}
                            productOrder={true}
                          />
                        </div>
                        <span className="text-secondary-custom fs-12">
                          {_attributes(product?.sme_variant_product?.attributes || "")}
                        </span>
                      </div>
                    </div>
                  </div>
                </td>
                {isMultiStatus ? (
                  <td colSpan={3} className="text-center" style={{ verticalAlign: "top", borderRight: "1px solid #d9d9d9" }}>
                    <div className="d-flex align-items-center">
                      <span className="mr-4">Số lượng cần nhập: {product?.sc_variant_product?.return_quantity || 0}</span>
                      <span className="ml-4">
                        Số lượng nhập kho: {
                          values[`${item?.other?.id}-variant-multi-${product?.sme_variant_product.id}-import-quantity`]
                          // _.sum(amountImport)
                        }
                        <div style={{ color: '#F5222D' }}>
                          {errors[`${item?.other?.id}-variant-multi-${product?.sme_variant_product.id}-import-quantity`]}
                        </div>
                      </span>
                    </div>
                  </td>
                ) : (
                  <>
                    <td style={{ verticalAlign: "center", textAlign: "center" }} className="pt-4 pb-1">{product?.sme_variant_product?.unit || '--'}</td>
                    <td style={{ verticalAlign: "center", textAlign: "center" }} className="pt-4 pb-1">
                      <SelectPicker
                        data={[...(listStatus?.map(status => ({
                          label: status?.product_status_name,
                          value: status?.id
                        })) || [])]}
                        onChange={(value) => {
                          if (value) {
                            setFieldValue(`${item.other.id}-current-variant-status-${product?.sme_variant_product?.id}`, value)
                          }
                        }}
                        value={values[`${item.other.id}-current-variant-status-${product?.sme_variant_product?.id}`] || {}}
                        isClearable={false}
                        className="removeBorderRsuite"
                        searchable={false}
                        style={{ width: 'max-content' }}
                        placeholder="Mới"
                      />
                    </td>
                    <td style={{ verticalAlign: "center", textAlign: "center" }} className="pt-4 pb-1">
                      <Field
                        name={`${item.other.id}-variant-${product.sme_variant_product.id}-${index}-quantity`} /////
                        component={InputVerticalWithIncrease}
                        label={""}
                        disabled={values.import_form_type == 1}
                        required={false}
                        customFeedbackLabel={" "}
                        cols={["", "col-12"]}
                        countChar
                        maxChar={"255"}
                        slash={true}
                        slashValue={product?.sc_variant_product?.return_quantity}
                        rows={4}
                      />
                    </td>
                  </>
                )}

                <td
                  style={{ verticalAlign: "center", textAlign: "center", borderRight: "1px solid #d9d9d9" }} className="cursor-pointer text-primary pt-4 pb-1">
                  <span onClick={() => setFieldValue(`${item?.other?.id}-variant-${product?.sme_variant_product?.id}-${index}-isMulti`, !isMultiStatus)}>
                    {isMultiStatus ? 'Một trạng thái' : 'Nhiều trạng thái'}
                  </span>
                </td>
              </tr>
              {isMultiStatus && listStatus?.map(status => (
                <tr>
                  <td className="d-flex" style={{ verticalAlign: "center" }}>
                    <div className="mt-1 mb-2 cursor-pointer">
                      <InfoProduct short={true} sku={status?.sku} textTruncateSku={true} />
                    </div>
                  </td>
                  <td className="text-center" style={{ verticalAlign: "center" }}>{status?.unit || '--'}</td>
                  <td className="text-center" style={{ verticalAlign: "center" }}>{status?.product_status_name}</td>
                  <td className="text-center" style={{ verticalAlign: "center", borderRight: '1px solid #d9d9d9' }}>
                    <Field
                      name={`${item?.other?.id}-variant-${product?.sme_variant_product?.id}-${status?.id}-${index}-status-quantity`}
                      component={InputVerticalWithIncrease}
                      label={""}
                      required={false}
                      customFeedbackLabel={" "}
                      cols={["", "col-12"]}
                      countChar
                      maxChar={"255"}
                      rows={4}
                      onChangedValue={(v) => {
                        let total = Number((v + ''))
                        listStatus?.forEach(element => {
                          if (element?.id != status?.id) total += values[`${item?.other?.id}-variant-${product?.sme_variant_product?.id}-${element?.id}-${index}-status-quantity`]
                        });
                        setFieldValue(`${item?.other?.id}-variant-multi-${product?.sme_variant_product.id}-import-quantity`, total, true)
                        setFieldTouched(`${item?.other?.id}-variant-multi-${product?.sme_variant_product.id}-import-quantity`, true, true)
                      }}
                    />
                  </td>
                </tr>
              ))}
            </>
          );
        })}
      <ModalVariantDialog
        show={showConnectModal}
        onHide={() => { setShowConnectModal(false) }}
        onConfirm={(selected) => {
        }}
        added={[]}
      />
    </>
  );
};

export default memo(RowTableProcessOrder);
