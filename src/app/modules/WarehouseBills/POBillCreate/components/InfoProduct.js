import React, { useMemo, memo, Fragment, useState, useEffect } from "react";
import { useIntl } from "react-intl";
import { InputVertical } from "../../../../../_metronic/_partials/controls";
import { Field, useFormikContext } from "formik";
import ModalAddVariants from "../dialogs/ModalAddVariants";
import Table from "rc-table";
import { Link, useLocation } from "react-router-dom";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import InfoSmeProduct from "../../../../../components/InfoProduct";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { ReSelectVertical } from "../../../../../_metronic/_partials/controls/forms/ReSelectVertical";
import makeAnimated from 'react-select/animated';
import { OPTIONS_GROUP } from "../../WarehouseBillsUIHelper";

const animatedComponents = makeAnimated();

const LIMIT_ADD_VARIANT = 200;

const InfoProduct = ({ variantsOrder, setVariantsOrder, loadingProduct }) => {
    const { formatMessage } = useIntl();
    const { values, setValues, errors } = useFormikContext();
    const [showAddVariants, setShowAddVariants] = useState(false);
    const [search, setSearch] = useState("");
    // useEffect(() => {
    // }, [values?.productStatusType, values?.brandId, values?.warehouseId, values?.supplier])

    const dataFiltered = useMemo(() => {
        return variantsOrder
            ?.filter((variant) => variant?.variant?.variant_full_name?.includes(search) || variant?.variant?.sku?.includes(search))
            .map((variant) => {
                return variant;
            });
    }, [search, variantsOrder]);
    const columns = [
        {
            title: formatMessage({ defaultMessage: "Hàng hóa kho" }),
            dataIndex: "name",
            key: "name",
            align: "left",
            width: 400,
            render: (_item, record) => {
                let imgAssets = null;
                if (record?.variant?.sme_catalog_product_variant_assets?.[0]?.asset_url) {
                    imgAssets = record?.variant?.sme_catalog_product_variant_assets[0];
                }

                let url = "";
                if (record?.variant?.attributes?.length > 0) {
                    url = `/products/stocks/detail/${record?.variant?.id}`;
                } else {
                    url = `/products/edit/${record?.variant?.sme_catalog_product?.id}`;
                }
                return (
                    <div className="d-flex">
                        <Link to={url} target="_blank">
                            <div
                                style={{
                                    backgroundColor: "#F7F7FA",
                                    width: 40,
                                    height: 40,
                                    borderRadius: 8,
                                    overflow: "hidden",
                                    minWidth: 40,
                                }}
                                className="mr-4"
                            >
                                {!!imgAssets && <img src={imgAssets?.asset_url} style={{ width: 40, height: 40, objectFit: "contain" }} />}
                            </div>
                        </Link>
                        <div className="d-flex flex-column">
                            <InfoSmeProduct name={record?.variant?.sme_catalog_product?.name} productOrder={true} isSingle url={() => window.open(url, "_blank")} />
                            <InfoSmeProduct sku={record?.variant?.sku} isSingle />
                            {!!record?.variant?.attributes?.length > 0 && <p className="font-weight-normal text-secondary-custom">{record?.variant?.name?.replaceAll(" + ", " - ")}</p>}
                        </div>
                    </div>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: "ĐVT" }),
            dataIndex: "variantUnit",
            key: "variantUnit",
            align: "center",
            width: 150,
            render: (_item, record) => {
                return <div>{record?.variant?.unit || "--"}</div>;
            },
        },
        {
            title: <div className="d-flex align-items-center" style={{gap: 4}}><span>{formatMessage({ defaultMessage: "Đơn giá trước chiết khấu" })}</span>
                <OverlayTrigger
                    overlay={
                        <Tooltip>
                            {formatMessage({defaultMessage: 'Đơn giá trước chiết khấu không bao gồm VAT'})}
                        </Tooltip>
                    }
                >
                    <i className="fas fa-info-circle"></i>
                </OverlayTrigger>
            </div>,
            dataIndex: "price",
            key: "price",
            align: "center",
            width: 250,
            render: (_item, record) => {
                return (
                    <Field
                        name={`variant_${record?.variant?.id}_price`}
                        component={InputVertical}
                        placeholder={formatMessage({ defaultMessage: "Nhập đơn giá trước chiết khấu" })}
                        label={""}
                        type="number"
                        onBlurChange={(value) => {
                            const id = record?.variant?.id;
                            const price = +value?.replaceAll(',','');
                            const quantity = +values[`variant_${id}_quantity`] || null;
                            const vatPercent = +values[`variant_${id}_vat`] || null;
                            let discount = +values[`variant_${id}_discount_price`] || 0;
                        
                            const newValues = { ...values };
                            newValues[`variant_${id}_price`] = price
                            if (quantity != null) {
                                // TH: Có số lượng → tính thành tiền
                                const calculatedTotal = price * quantity - discount;
                                const priceBeforeVAT = Math.max(0, calculatedTotal)
                                newValues[`variant_${id}_total_price_before_vat`] = priceBeforeVAT;
                                // Nếu có VAT thì tính lại cả thành tiền sau thuế và giá trị VAT
                                if (vatPercent != null) {
                                    const vatValue = Math.round(priceBeforeVAT * vatPercent / 100)
                                    newValues[`variant_${id}_vat_value`] = vatValue
                                    newValues[`variant_${id}_total_price_after_vat`] = vatValue + priceBeforeVAT
                                }
                            }
                            setValues(newValues);
                        }}
                        nameTxt={"--"}
                        required
                        customFeedbackLabel={" "}
                        addOnRight={"đ"}
                    />
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: "Số lượng" }),
            dataIndex: "quantity",
            key: "quantity",
            align: "center",
            width: 250,

            render: (_item, record) => {
                return (
                    <Field
                        name={`variant_${record?.variant?.id}_quantity`}
                        component={InputVertical}
                        label={""}
                        required={true}
                        onBlurChange={(value) => {
                            const id = record?.variant?.id;
                            const quantity = +value?.replaceAll(',','');
                            const newValues = { ...values };

                            let price = +values[`variant_${id}_price`] || 0;
                            let discount = +values[`variant_${id}_discount_price`] || 0;
                            const vatPercent = +values[`variant_${id}_vat`] || null;
                            if (discount < 0) discount = 0;
                            newValues[`variant_${id}_quantity`] = quantity
                            if (price != null) {
                                // TH2: Có đơn giá, chưa có thành tiền → tính thành tiền
                                const calculatedTotal = price * quantity - discount;
                                const priceBeforeVAT = Math.max(0, calculatedTotal)
                                newValues[`variant_${id}_total_price_before_vat`] = priceBeforeVAT;
                                // Nếu có VAT thì tính lại cả thành tiền sau thuế và giá trị VAT
                                if (vatPercent != null) {
                                    const vatValue = Math.round(priceBeforeVAT * vatPercent / 100)
                                    newValues[`variant_${id}_vat_value`] = vatValue
                                    newValues[`variant_${id}_total_price_after_vat`] = vatValue + priceBeforeVAT
                                }
                            }
                            setValues(newValues);
                        }}
                        type="number"
                        style={{ textAlign: "center", background: "#F7F7FA", border: "none" }}
                        placeholder="--"
                        customFeedbackLabel={" "}
                    />
                );
            },
        },
        {
            title: <div className="d-flex align-items-center" style={{gap: 4}}><span>{formatMessage({ defaultMessage: "Tiền chiết khấu" })}</span>
                <OverlayTrigger
                    overlay={
                        <Tooltip>
                            {formatMessage({defaultMessage: 'Tổng tiền chiết khấu trước thuế'})}
                        </Tooltip>
                    }
                >
                    <i className="fas fa-info-circle"></i>
                </OverlayTrigger>
            </div>,
            dataIndex: "discount_price",
            key: "discount_price",
            align: "center",
            width: 250,

            render: (_item, record) => {
                return (
                    <Field
                        name={`variant_${record?.variant?.id}_discount_price`}
                        component={InputVertical}
                        placeholder={formatMessage({ defaultMessage: "Nhập tiền chiết khấu" })}
                        label={""}
                        type="number"
                        nameTxt={"--"}
                        required
                        customFeedbackLabel={" "}
                        onBlurChange={(value) => {
                            const id = record?.variant?.id;
                            const discount = +value?.replaceAll(',','') || 0;
                            const quantity = +values[`variant_${id}_quantity`] || null;
                            const price = +values[`variant_${id}_price`] || null;
                            const vatPercent = +values[`variant_${id}_vat`] || null;
                            const newValues = { ...values };
                            newValues[`variant_${id}_discount_price`] = discount
                            // Giới hạn discount hợp lệ
                            if (quantity == null || price == null) {
                                // Không có số lượng hoặc đơn giá thì không làm gì
                                setValues(newValues);
                                return; 
                            }
                            if (price != null) {
                                // TH: Có đơn giá → tính thành tiền
                                const priceBeforeVAT = Math.max(0, price * quantity - discount)
                                newValues[`variant_${id}_total_price_before_vat`] = priceBeforeVAT;
                                //Có vat thì tính lại VAT và thành tiền sau VAT
                                if (vatPercent != null) {
                                    const vatValue = Math.round(priceBeforeVAT * vatPercent / 100)
                                    newValues[`variant_${id}_vat_value`] = vatValue;
                                    newValues[`variant_${id}_total_price_after_vat`] = vatValue + priceBeforeVAT;
                                }
                            }
                            setValues(newValues);
                        }}
                        addOnRight={"đ"}
                    />
                );
            },
        },
        {
            title:  <div className="d-flex align-items-center" style={{gap: 4}}><span>{formatMessage({ defaultMessage: "Thành tiền trước thuế GTGT" })}</span>
                <OverlayTrigger
                    overlay={
                        <Tooltip>
                            {formatMessage({defaultMessage: 'Thành tiền trước thuế GTGT = Đơn giá trước thuế * Số lượng - Tiền chiết khấu'})}
                        </Tooltip>
                    }
                >
                    <i className="fas fa-info-circle"></i>
                </OverlayTrigger>
            </div>,
            dataIndex: "paid_price",
            key: "paid_price",
            align: "center",
            width: 250,

            render: (_item, record) => {
                return (
                    <div className="d-flex flex-column align-items-end">
                        <Field
                            name={`variant_${record?.variant?.id}_total_price_before_vat`}
                            component={InputVertical}
                            placeholder={formatMessage({ defaultMessage: "Nhập thành tiền" })}
                            label={""}
                            type="number"
                            disabled={true}
                            nameTxt={"--"}
                            required
                            customFeedbackLabel={" "}
                            addOnRight={"đ"}
                        />
                    </div>
                );
            },
        },
        {
            title: <div className="d-flex align-items-center" style={{gap: 4}}><span>{formatMessage({ defaultMessage: "Thuế suất GTGT" })}</span>
                <OverlayTrigger
                    overlay={
                        <Tooltip>
                            {formatMessage({defaultMessage: 'Thuế suất GTGT của hàng hoá'})}
                        </Tooltip>
                    }
                >
                    <i className="fas fa-info-circle"></i>
                </OverlayTrigger>
            </div>,
            dataIndex: "VAT",
            key: "VAT",
            align: "center",
            width: 250,
            render: (_item, record) => {
                return (
                    <div className="d-flex flex-column align-items-end">
                        <Field
                            name={`variant_${record?.variant?.id}_vat`}
                            component={InputVertical}
                            placeholder={formatMessage({ defaultMessage: "Nhập thuế GTGT" })}
                            label={""}
                            onBlurChange={(value) => {
                                const id = record?.variant?.id;
                                const vat = value
                                const totalPriceBeforeVAT = +values[`variant_${id}_total_price_before_vat`] || null;
                                const newValues = { ...values };

                                if (totalPriceBeforeVAT != null) {
                                    //Tính giá trị VAT
                                    const vatValue = Math.round(totalPriceBeforeVAT * vat / 100)
                                    newValues[`variant_${id}_vat_value`] = vatValue
                                    newValues[`variant_${id}_total_price_after_vat`] = totalPriceBeforeVAT + vatValue
                                }
                                
                                setValues(newValues);
                            }}
                            type="number"
                            nameTxt={"--"}
                            required
                            customFeedbackLabel={" "}
                            addOnRight={"%"}
                        />
                    </div>
                );
            },
        },
        {
            title:  <div className="d-flex align-items-center" style={{gap: 4}}><span>{formatMessage({ defaultMessage: "Tiền thuế GTGT" })}</span>
                <OverlayTrigger
                    overlay={
                        <Tooltip>
                            {formatMessage({defaultMessage: 'Tiền thuế GTGT = Thuế suất * Thành tiền trước thuế GTGT'})}
                        </Tooltip>
                    }
                >
                    <i className="fas fa-info-circle"></i>
                </OverlayTrigger>
            </div>,
            dataIndex: "VAT_value",
            key: "VAT_value",
            align: "center",
            width: 250,
            render: (_item, record) => {
                return (
                    <div className="d-flex flex-column align-items-end">
                        <Field
                            name={`variant_${record?.variant?.id}_vat_value`}
                            component={InputVertical}
                            placeholder={formatMessage({ defaultMessage: "Nhập thuế GTGT" })}
                            label={""}
                            type="number"
                            nameTxt={"--"}
                            disabled={true}
                            required
                            customFeedbackLabel={" "}
                            addOnRight={"đ"}
                        />
                    </div>
                );
            },
        },
        {
            title: <div className="d-flex align-items-center" style={{gap: 4}}><span>{formatMessage({ defaultMessage: "Thành tiền sau thuế GTGT" })}</span>
                <OverlayTrigger
                    overlay={
                        <Tooltip>
                            {formatMessage({defaultMessage: 'Thành tiền sau thuế GTGT = Thành tiền trước thuế GTGT + Tiền thuế GTGT'})}
                        </Tooltip>
                    }
                >
                    <i className="fas fa-info-circle"></i>
                </OverlayTrigger>
            </div>,
            dataIndex: "id",
            key: "id",
            align: "center",
            width: 250,

            render: (_item, record) => {
                return (
                    <div className="d-flex flex-column align-items-end">
                        <Field
                            name={`variant_${record?.variant?.id}_total_price_after_vat`}
                            component={InputVertical}
                            placeholder={formatMessage({ defaultMessage: "Nhập thành tiền sau thuế GTGT" })}
                            label={""}
                            type="number"
                            disabled={true}
                            nameTxt={"--"}
                            required
                            customFeedbackLabel={" "}
                            addOnRight={"đ"}
                        />
                    </div>
                );
            },
        },
        {
            title: <></>,
            dataIndex: "id",
            key: "id",
            align: "center",
            width: 100,
            render: (_item, record) => {
                return (
                    <i
                        className="fas fa-trash-alt"
                        style={{ color: "red", cursor: "pointer" }}
                        onClick={() => {
                            setVariantsOrder((prev) => prev?.filter((item) => item?.variant?.id != record?.variant?.id));
                            const newValues = { ...values };

                            Object.keys(newValues).forEach((key) => {
                                if (key.startsWith(`variant_${record?.variant?.id}`)) delete newValues[key];
                            });
                            setValues(newValues);
                        }}
                    />
                );
            },
        },
    ];
    return (
        <Fragment>
            {showAddVariants && (
                <ModalAddVariants
                    show={showAddVariants}
                    onHide={() => setShowAddVariants(false)}
                    variantsOrder={variantsOrder}
                    onAddVariantsOrder={(variants) => {
                        const formValue = { ...values };
                        setVariantsOrder(variants);
                        (variants || []).forEach((variant) => {
                            const id = variant?.variant?.id;
                            formValue[`variant_${id}_price`] = values[`variant_${id}_price`] ?? 0;
                            formValue[`variant_${id}_total_price`] = values[`variant_${id}_total_price`] ?? null;
                            formValue[`variant_${id}_quantity`] = values[`variant_${id}_quantity`] ?? null;
                            formValue[`variant_${id}_discount_percent`] = values[`variant_${id}_discount_percent`] ?? 0;
                            formValue[`variant_${id}_discount_price`] = values[`variant_${id}_discount_price`] ?? 0;
                            formValue[`variant_${id}_vat`] = values[`variant_${id}_vat`] ?? variant?.variant?.vat_rate ?? 0;
                        });                        
                        setValues(formValue);
                    }}
                />
            )}
            <div className="d-flex align-items-center justify-content-between mb-4">
                <div className="input-icon" style={{ width: "50%" }}>
                    <input
                        type="text"
                        className="form-control"
                        placeholder={formatMessage({ defaultMessage: "Tên/SKU" })}
                        style={{ height: 40 }}
                        onBlur={(e) => {
                            setSearch(e.target.value);
                        }}
                        onKeyDown={(e) => {
                            if (e.keyCode == 13) {
                                setSearch(e.target.value);
                            }
                        }}
                    />
                    <span>
                        <i className="flaticon2-search-1 icon-md"></i>
                    </span>
                </div>
                <button
                    className="btn btn-primary d-flex align-items-center justify-content-center"
                    style={{ minWidth: 120, cursor: variantsOrder?.length >= LIMIT_ADD_VARIANT ? "not-allowed" : "pointer" }}
                    disabled={variantsOrder?.length >= LIMIT_ADD_VARIANT}
                    onClick={() => setShowAddVariants(true)}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="mr-2 bi bi-plus-square" viewBox="0 0 16 16">
                        <path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h12zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2z" />
                        <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z" />
                    </svg>
                    <span>{formatMessage({ defaultMessage: "Thêm nhanh hàng hoá" })}</span>
                </button>
            </div>
            <div style={{ position: "relative" }}>
                {loadingProduct && (
                    <div style={{ position: "absolute", top: "50%", left: "50%", zIndex: 99 }}>
                        <span className="spinner spinner-primary" />
                    </div>
                )}
                <Table
                    className="upbase-table"
                    style={loadingProduct ? { opacity: 0.4 } : {}}
                    columns={columns}
                    data={dataFiltered || []}
                    emptyText={
                        <div className="d-flex flex-column align-items-center justify-content-center my-10">
                            <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                            <span className="mt-4">{formatMessage({ defaultMessage: "Chưa có hàng hóa" })}</span>
                        </div>
                    }
                    tableLayout="auto"
                    scroll={{ y: 'max-content', x: "max-content" }}
                    sticky={{ offsetHeader: 0 }}
                />
            </div>
        </Fragment>
    );
};

export default memo(InfoProduct);
