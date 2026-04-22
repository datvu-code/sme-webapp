import React, { Fragment, memo, useEffect, useMemo, useState } from "react";
import { Card, CardBody, CardHeader, InputVertical } from "../../../../_metronic/_partials/controls";
import { useIntl } from "react-intl";
import { useLocation, useHistory } from "react-router-dom";
import queryString from "querystring";
import { Field, Formik } from "formik";
import * as Yup from "yup";
import { useMutation } from "@apollo/client";
import mutate_cfUpsertCustomerFinanceOrder from "../../../../graphql/mutate_cfUpsertCustomerFinanceOrder";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "../../Products/product-edit/LoadingDialog";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import { RadioGroup } from "../../../../_metronic/_partials/controls/forms/RadioGroup";

const TYPE_CUSTOMER_OPTIONS = [
    {
        value: 'retail',
        label: 'Khách lẻ'
    },
    {
        value: 'company',
        label: 'Công ty'
    }
]

const DetailCustomer = ({ detailFinanceOrder }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { addToast } = useToasts();

    const [cfUpsertCustomerFinanceOrder, { loading }] = useMutation(mutate_cfUpsertCustomerFinanceOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ["detailFinanceOrder"],
    });

    const validateSchema = Yup.object().shape({
        username: Yup.string()
            .nullable()
            .max(120, formatMessage({ defaultMessage: "Tên người mua tối đa 120 ký tự" }))
            .test("chua-ky-tu-space-o-dau-cuoi", formatMessage({ defaultMessage: "Tên người mua không được chứa dấu cách ở đầu và cuối" }), (value, context) => {
                if (!!value) {
                    return value.length == value.trim().length;
                }
                return true;
            })
            .test("chua-ky-tu-2space", formatMessage({ defaultMessage: "Tên người mua không được chứa 2 dấu cách liên tiếp" }), (value, context) => {
                if (!!value) {
                    return !/\s\s+/g.test(value);
                }
                return true;
            }),
        email: Yup.string()
            .max(120, formatMessage({ defaultMessage: "Email tối đa 120 ký tự." }))
            .nullable()
            .email(formatMessage({ defaultMessage: "Email không hợp lệ" })),
        company: Yup.string()
            .max(255, formatMessage({ defaultMessage: "Tên công ty tối đa 255 ký tự." }))
            .nullable(),
        tax: Yup.string()
            .max(15, formatMessage({ defaultMessage: "Mã số thuế tối đa 15 ký tự." }))
            .nullable(),
        address: Yup.string()
            .nullable()
            .max(550, formatMessage({ defaultMessage: "Địa chỉ tối đa 550 ký tự" })),
    });
    const initialValues = useMemo(() => {
        let init = {};
        if (detailFinanceOrder?.customer) {
            init["username"] = detailFinanceOrder?.customer?.username;
            init["email"] = detailFinanceOrder?.customer?.email;
            init["tax"] = detailFinanceOrder?.customer?.tax_code;
            init["company"] = detailFinanceOrder?.customer?.company;
            init["address"] = detailFinanceOrder?.customer?.address;
            init["type_business"] = detailFinanceOrder?.customer?.type;
        } else {
            init["username"] = detailFinanceOrder?.customer_username;
            init["email"] = "";
            init["tax"] = "";
            init["company"] = "";
            init["address"] = detailFinanceOrder?.customer_address;
            init["type_business"] = 'retail';
        }
        return init;
    }, [detailFinanceOrder]);
    return (
        <Formik initialValues={initialValues} validationSchema={validateSchema} enableReinitialize>
            {({ handleSubmit, values, validateForm, setFieldValue, errors, resetForm, ...rest }) => {
                return (
                    <Card className="py-4 px-4">
                        <LoadingDialog show={loading} />
                        <div className="d-flex justify-content-between pb-4">
                            <strong style={{ fontSize: 14, color: "#000" }}>{formatMessage({ defaultMessage: "Thông tin người mua" })}</strong>
                            <AuthorizationWrapper keys={['finance_order_update_customer']}>
                                {detailFinanceOrder?.object_type == 1 && !detailFinanceOrder?.is_old_order && [1, 4]?.includes(detailFinanceOrder?.invoice_status) && (
                                    <>
                                        {!params?.isEditable && (
                                            <button
                                                className="btn btn-primary"
                                                onClick={() => {
                                                    history.push(`${location.pathname}?isEditable=1`);
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: "Chỉnh sửa" })}
                                            </button>
                                        )}
                                        {!!params?.isEditable && (
                                            <div className="form-group">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        resetForm();
                                                        history.push(location.pathname);
                                                    }}
                                                    className="btn btn-light btn-elevate mr-3"
                                                    style={{ width: 100 }}
                                                >
                                                    {formatMessage({ defaultMessage: "Huỷ" })}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-primary btn-elevate"
                                                    style={{ width: 100 }}
                                                    onClick={async () => {
                                                        let error = await validateForm();
                                                        if (Object.keys(error).length > 0) {
                                                            handleSubmit();
                                                            return;
                                                        }
                                                        let { data } = await cfUpsertCustomerFinanceOrder({
                                                            variables: {
                                                                finance_order_id: detailFinanceOrder?.id,
                                                                customer: {
                                                                    address: values?.address || "",
                                                                    company: values?.company || "",
                                                                    username: values?.username || "",
                                                                    tax_code: values?.tax || "",
                                                                    email: values?.email || "",
                                                                    type: values?.type_business || 'retail'
                                                                },
                                                            },
                                                        });
                                                        if (data?.cfUpsertCustomerFinanceOrder?.success) {
                                                            addToast(formatMessage({ defaultMessage: "Cập nhật thông tin người mua thành công" }), { appearance: "success" });
                                                            history.push(location.pathname);
                                                        } else {
                                                            addToast(data?.cfUpsertCustomerFinanceOrder?.message || formatMessage({ defaultMessage: "Cập nhật thông tin người mua thất bại" }), {
                                                                appearance: "error",
                                                            });
                                                        }
                                                    }}
                                                >
                                                    {formatMessage({ defaultMessage: "Cập nhật" })}
                                                </button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </AuthorizationWrapper>
                        </div>
                        <div className="row">
                            <div className="col-6">
                                <Field
                                    disabled={!params?.isEditable || detailFinanceOrder?.object_type == 2 || ![1, 4]?.includes(detailFinanceOrder?.invoice_status)}
                                    name="type_business"
                                    label={formatMessage({ defaultMessage: 'Loại khách hàng' })}
                                    component={RadioGroup}
                                    customFeedbackLabel={" "}
                                    options={TYPE_CUSTOMER_OPTIONS}
                                ></Field>
                            </div>
                        </div>
                        <div className="row mb-4">
                            <div className="col-6">
                                <label className="mb-2">{formatMessage({ defaultMessage: "Tên người mua" })}</label>
                                <Field
                                    name={`username`}
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: "Nhập tên người mua" })}
                                    maxChar={120}
                                    maxLength={120}
                                    disabled={!params?.isEditable || detailFinanceOrder?.object_type == 2 || ![1, 4]?.includes(detailFinanceOrder?.invoice_status)}
                                />
                            </div>
                            <div className="col-6">
                                <label className="mb-2">{formatMessage({ defaultMessage: "Email nhận hoá đơn" })}</label>
                                <Field
                                    name={`email`}
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: "Nhập email" })}
                                    maxChar={120}
                                    maxLength={120}
                                    disabled={!params?.isEditable || detailFinanceOrder?.object_type == 2 || ![1, 4]?.includes(detailFinanceOrder?.invoice_status)}
                                />
                            </div>
                        </div>
                        <div className="row mb-4">
                            <div className="col-6">
                                <label className="mb-2">{formatMessage({ defaultMessage: "Tên công ty" })}</label>
                                <Field
                                    name={`company`}
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: "Nhập tên công ty" })}
                                    maxChar={255}
                                    maxLength={255}
                                    disabled={!params?.isEditable || detailFinanceOrder?.object_type == 2 || ![1, 4]?.includes(detailFinanceOrder?.invoice_status)}
                                />
                            </div>
                            <div className="col-6">
                                <label className="mb-2">{formatMessage({ defaultMessage: "Mã số thuế" })}</label>
                                <Field
                                    name={`tax`}
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: "Nhập mã số thuế" })}
                                    maxChar={15}
                                    maxLength={15}
                                    disabled={!params?.isEditable || detailFinanceOrder?.object_type == 2 || ![1, 4]?.includes(detailFinanceOrder?.invoice_status)}
                                />
                            </div>
                        </div>
                        <div className="row">
                            <div className="col-12">
                                <label className="mb-2">{formatMessage({ defaultMessage: "Địa chỉ" })}</label>
                                <Field
                                    name={`address`}
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: "Nhập địa chỉ" })}
                                    maxChar={550}
                                    maxLength={550}
                                    disabled={!params?.isEditable || detailFinanceOrder?.object_type == 2 || ![1, 4]?.includes(detailFinanceOrder?.invoice_status)}
                                />
                            </div>
                        </div>
                    </Card>
                );
            }}
        </Formik>
    );
};

export default memo(DetailCustomer);
