import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import query_stockByVariantAndExpiry from "../../../../../graphql/query_stockByVariantAndExpiry";
import { useQuery } from "@apollo/client";
import dayjs from "dayjs";
import * as Yup from "yup";
import { Field, Formik } from "formik";
import { Checkbox, InputVertical } from "../../../../../_metronic/_partials/controls";

const ExpireInfoSelectModal = ({ onHide, variant, warehouseId, onConfirm, selected }) => {
    const { formatMessage } = useIntl();
    const [validateSchema, setValidateSchema] = useState({});
    const [selectedVariants, setSelectedVariants] = useState([]);
    const { data: dataStockByVariantAndExpiry, loading: loadingStockByVariantAndExpiry } = useQuery(query_stockByVariantAndExpiry, {
        variables: {
            variantId: variant?.variant?.id,
            warehouseId: warehouseId,
        },
        fetchPolicy: "cache-and-network",
    });
    console.log(variant)
    useEffect(() => {
        if (selected?.bill_items?.filter((bill_item) => !!bill_item?.expiration_date)?.length) {
            let temp = dataStockByVariantAndExpiry?.stockByVariantAndExpiry?.filter((item) => {
                return selected?.bill_items
                    ?.filter((bill_item) => !!bill_item?.expiration_date)
                    ?.map((bill_item) => dayjs(bill_item?.expiration_date).unix())
                    .includes(dayjs(item?.expired_at).unix());
            });
            setSelectedVariants(temp);
        }
    }, [selected, dataStockByVariantAndExpiry?.stockByVariantAndExpiry]);

    const initialValues = useMemo(() => {
        const values = {};
        selected?.bill_items
            ?.filter((bill_item) => !!bill_item?.expiration_date)
            ?.forEach((item) => {
                values[`bill-${dayjs(item?.expiration_date).unix()}-qty`] = item?.qty;
            });
        return values;
    }, [selected]);
    useMemo(() => {
        if (selectedVariants?.length) {
            const schema = {};
            selectedVariants.forEach((variant) => {
                const isCheckStock = variant?.total_stock_available <= 999999;
                schema[`bill-${dayjs(variant?.expired_at).unix()}-qty`] = Yup.number()
                    .required(formatMessage({ defaultMessage: "Vui lòng nhập số lượng chuyển kho" }))
                    .moreThan(0, formatMessage({ defaultMessage: "Số lượng sản phẩm chuyển kho phải lớn hơn 0" }))
                    .max(
                        isCheckStock ? variant?.total_stock_available : 999999,
                        isCheckStock
                            ? formatMessage({ defaultMessage: "Số lượng sản phẩm chuyển kho phải nhỏ hơn số lượng sản phẩm sẵn sàng bán" })
                            : formatMessage({ defaultMessage: "Số lượng sản phẩm phải nhỏ hơn 999.999" })
                    );
            });
            setValidateSchema(schema);
        }
    }, [selectedVariants]);
    const isSelectedAll = useMemo(() => {
        if (!dataStockByVariantAndExpiry || dataStockByVariantAndExpiry?.stockByVariantAndExpiry?.length == 0) return false;

        return dataStockByVariantAndExpiry?.stockByVariantAndExpiry?.every((variant) => selectedVariants?.some((item) => item?.expired_at == variant?.expired_at));
    }, [selectedVariants, dataStockByVariantAndExpiry]);

    const handleSelectAll = useCallback(
        (e) => {
            if (isSelectedAll) {
                setSelectedVariants([]);
            } else {
                const data_filtered = dataStockByVariantAndExpiry?.stockByVariantAndExpiry?.filter((_product) => !selectedVariants?.some((__) => __?.expired_at == _product?.expired_at));
                setSelectedVariants((prevState) => [...prevState, ...data_filtered]);
            }
        },
        [dataStockByVariantAndExpiry?.stockByVariantAndExpiry, selectedVariants, isSelectedAll]
    );
    return (
        <Formik initialValues={initialValues} validationSchema={Yup.object().shape(validateSchema)} enableReinitialize>
            {({ values, handleSubmit, validateForm, setFieldValue }) => {
                return (
                    <Modal show={!!true} aria-labelledby="example-modal-sizes-title-sm" centered onHide={onHide} backdrop={true} dialogClassName={"body-dialog-connect"}>
                        <Modal.Header>
                            <Modal.Title>{formatMessage({ defaultMessage: "Chọn hạn sử dụng" })}</Modal.Title>
                        </Modal.Header>
                        <Modal.Body className="overlay overlay-block cursor-default">
                            <div className="row">
                                <div className='col-12 mt-4'>
                                    <strong>{formatMessage({defaultMessage: 'SKU hàng hoá:'})}</strong>
                                    <span className='ml-2'>{variant?.variant?.sku}</span>
                                </div>
                                <div className="col-12 mt-4">
                                    <table className="table table-borderless product-list table-vertical-center fixed">
                                        <thead>
                                            <tr className="font-size-lg">
                                                <th style={{ fontSize: "14px", textAlign: "center" }} width="10%">
                                                    <Checkbox
                                                        size="checkbox-md"
                                                        inputProps={{
                                                            "aria-label": "checkbox",
                                                        }}
                                                        disabled={dataStockByVariantAndExpiry?.stockByVariantAndExpiry?.length == 0}
                                                        isSelected={isSelectedAll}
                                                        onChange={handleSelectAll}
                                                    />
                                                </th>
                                                <th style={{ fontSize: "14px", textAlign: "center" }} width="30%">
                                                    {formatMessage({ defaultMessage: "Hạn sử dụng" })}
                                                </th>
                                                <th style={{ fontSize: "14px", textAlign: "center" }} width="30%">
                                                    {formatMessage({ defaultMessage: "Sẵn sàng bán" })}
                                                </th>
                                                <th style={{ fontSize: "14px", textAlign: "center" }} width="30%">
                                                    {formatMessage({ defaultMessage: "Số lượng cần chuyển" })}
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {!loadingStockByVariantAndExpiry &&
                                                dataStockByVariantAndExpiry.stockByVariantAndExpiry?.map((data) => {
                                                    const isSelected = selectedVariants?.some((variant) => variant.expired_at === data.expired_at);
                                                    return (
                                                        <tr key={`inventory-row-${data.expired_at}`}>
                                                            <td style={{ textAlign: "center" }}>
                                                                <Checkbox
                                                                    inputProps={{ "aria-label": "checkbox" }}
                                                                    size="checkbox-md"
                                                                    isSelected={isSelected}
                                                                    onChange={(e) => {
                                                                        if (isSelected) {
                                                                            setSelectedVariants((prev) => prev.filter((_id) => _id.expired_at != data.expired_at));
                                                                        } else {
                                                                            setSelectedVariants((prev) => prev.concat([data]));
                                                                        }
                                                                    }}
                                                                />
                                                            </td>
                                                            <td className="text-center">{dayjs(data?.expired_at).format("DD/MM/YYYY")}</td>
                                                            <td className="text-center">{data?.total_stock_available}</td>
                                                            <td>
                                                                <Field
                                                                    name={`bill-${dayjs(data?.expired_at).unix()}-qty`}
                                                                    component={InputVertical}
                                                                    type={"number"}
                                                                    label={""}
                                                                    required={false}
                                                                    customFeedbackLabel={" "}
                                                                    cols={["", "col-12"]}
                                                                    rows={4}
                                                                />
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </Modal.Body>
                        <Modal.Footer className="form" style={{ borderTop: "1px solid #dbdbdb", justifyContent: "end", paddingTop: 10, paddingBottom: 10 }}>
                            <div className="form-group">
                                <button type="button mr-2" onClick={onHide} className="btn btn-outline-primary btn-elevate mr-3" style={{ width: 100 }}>
                                    {formatMessage({ defaultMessage: "Hủy" })}
                                </button>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        const errors = await validateForm();
                                        if (Object.keys(errors).length > 0) {
                                            handleSubmit();
                                            return;
                                        }
                                        onConfirm(
                                            selectedVariants?.map((item) => ({
                                                ...item,
                                                qty: parseInt(values[`bill-${dayjs(item?.expired_at).unix()}-qty`]),
                                            }))
                                        );
                                    }}
                                    className="btn btn-primary btn-elevate mr-3"
                                    style={{ width: 100 }}
                                >
                                    {formatMessage({ defaultMessage: "Cập nhật" })}
                                </button>
                            </div>
                        </Modal.Footer>
                    </Modal>
                );
            }}
        </Formik>
    );
};

export default memo(ExpireInfoSelectModal);
