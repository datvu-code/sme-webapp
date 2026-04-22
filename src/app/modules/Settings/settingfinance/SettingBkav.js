import _ from "lodash";
import React, { useMemo, useState } from "react";
import { FormattedMessage } from "react-intl";
import Select from "react-select";
import { useIntl } from "react-intl";
import { TooltipWrapper } from "../../Finance/payment-reconciliation/common/TooltipWrapper";
import dayjs from "dayjs";
import { useHistory, useLocation } from "react-router-dom";
import { useMutation, useQuery } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import query_prvListProviderConnected from "../../../../graphql/query_prvListProviderConnected";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import { Card, CardBody, CardHeader, InputVertical } from "../../../../_metronic/_partials/controls";
import query_cfInputInvoiceSettings from "../../../../graphql/query_cfInputInvoiceSettings";
import { Field, Formik } from "formik";
import * as Yup from 'yup'
import mutate_cfUpsertInputInvoiceSetting from "../../../../graphql/mutate_cfUpsertInputInvoiceSetting";
import zIndex from "@material-ui/core/styles/zIndex";

const SettingBKAV = () => {
    const PARTNERNAME = "hoadon30s";
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();

    const [variables, setVariables] = useState({
        statusExportBill: "COMPLETED",
        statusTimeCreateBill: "created_at",
        isAuto: false,
        providerConnectedId: null,
        verifyStatus: true
    });

    const { data: cfInputInvoiceSettings, loading: loadingCfInputInvoiceSettings } = useQuery(query_cfInputInvoiceSettings, {
        fetchPolicy: "cache-and-network",
    });

    const [cfUpsertInputInvoiceSetting, {loading}] = useMutation(mutate_cfUpsertInputInvoiceSetting, {
        awaitRefetchQueries: true,
        refetchQueries: ['cfInputInvoiceSettings']
    })

    useMemo(() => {
        console.log(cfInputInvoiceSettings)
        if (!cfInputInvoiceSettings?.cfInputInvoiceSettings?.length) return
        setVariables({
            providerConnectedId: cfInputInvoiceSettings?.cfInputInvoiceSettings[0]?.provider_connected_id,
            statusExportBill: cfInputInvoiceSettings?.cfInputInvoiceSettings[0]?.order_status,
            statusTimeCreateBill: cfInputInvoiceSettings?.cfInputInvoiceSettings[0]?.date_type,
            isAuto: cfInputInvoiceSettings?.cfInputInvoiceSettings[0]?.is_auto,
            verifyStatus: cfInputInvoiceSettings?.cfInputInvoiceSettings[0]?.is_verified
        });
    }, [cfInputInvoiceSettings]);
    const initialValues = useMemo(() => {
        if (!cfInputInvoiceSettings?.cfInputInvoiceSettings?.length) {
            return {
                buyer_bank_account: '',
                buyer_email: '',
                buyer_name: '',
                buyer_tax: '',
                buyer_unit_address: '',
                buyer_unit_name: '',
            }
        }
        return {
            buyer_bank_account: cfInputInvoiceSettings?.cfInputInvoiceSettings[0]?.buyer_bank_account,
            buyer_email: cfInputInvoiceSettings?.cfInputInvoiceSettings[0]?.buyer_email,
            buyer_name: cfInputInvoiceSettings?.cfInputInvoiceSettings[0]?.buyer_name,
            buyer_tax: cfInputInvoiceSettings?.cfInputInvoiceSettings[0]?.buyer_tax,
            buyer_unit_address: cfInputInvoiceSettings?.cfInputInvoiceSettings[0]?.buyer_unit_address,
            buyer_unit_name: cfInputInvoiceSettings?.cfInputInvoiceSettings[0]?.buyer_unit_name,
        }
    }, [cfInputInvoiceSettings])

    const STATUS_EXPORT_BILL = [
        {
            value: "SHIPPED",
            label: <FormattedMessage defaultMessage="Đơn đã giao cho ĐVVC" />,
        },
        {
            value: "TO_CONFIRM_RECEIVE",
            label: <FormattedMessage defaultMessage="Đơn đã giao cho người mua" />,
        },
        {
            value: "COMPLETED",
            label: <FormattedMessage defaultMessage="Đơn hoàn thành" />,
        },
    ];

    const STATUS_TIME_ORDER = [
        {
            value: "created_at",
            label: <FormattedMessage defaultMessage="Thời gian xuất hoá đơn lên hệ thống đối tác" />,
        },
        {
            value: "order_at",
            label: <FormattedMessage defaultMessage="Thời gian tạo đơn" />,
        },
        {
            value: "completed_at",
            label: <FormattedMessage defaultMessage="Thời gian đơn hoàn thành" />,
        },
    ];

    const { data: dataProviderConnected } = useQuery(query_prvListProviderConnected, {
        variables: {
            category_code: "invoice",
        },
        fetchPolicy: "cache-and-network",
    });

    const optionsProviderConnected = useMemo(() => {
        return dataProviderConnected?.prvListProviderConnected?.data?.map((item) => ({
            ...item,
            label: item?.provider_name,
            value: item?.id,
        }));
    }, [dataProviderConnected]);

    const validateSchema = useMemo(() => {
        let schema = {}
        schema['buyer_name'] = Yup.string().required(formatMessage({ defaultMessage: 'Vui lòng nhập tên người mua hàng' }))
            .max(125, formatMessage({defaultMessage: 'Tên người mua hàng tối đa 125 kí tự.'}))
            .test(
                'chua-ky-tu-space-o-dau-cuoi',
                formatMessage({ defaultMessage: 'Tên người mua hàng không được chứa dấu cách ở đầu và cuối' }),
                (value, context) => {
                    if (!!value) {
                        return value.length == value.trim().length;
                    }
                    return false;
                },
            )
            .test(
                'chua-ky-tu-2space',
                formatMessage({ defaultMessage: 'Tên người mua hàng không được chứa 2 dấu cách liên tiếp' }),
                (value, context) => {
                    if (!!value) {
                        return !(/\s\s+/g.test(value))
                    }
                    return false;
                },
            );
        schema['buyer_tax'] = Yup.string().required(formatMessage({ defaultMessage: 'Vui lòng nhập mã số thuế' }))
            .max(35, formatMessage({defaultMessage: 'Mã số thuế tối đa 35 kí tự.'}))
            .test(
                'chua-ky-tu-space-o-dau-cuoi',
                formatMessage({ defaultMessage: 'Mã số thuế không được chứa dấu cách ở đầu và cuối' }),
                (value, context) => {
                    if (!!value) {
                        return value.length == value.trim().length;
                    }
                    return false;
                },
            )
            .test(
                'chua-ky-tu-2space',
                formatMessage({ defaultMessage: 'Mã số thuế không được chứa 2 dấu cách liên tiếp' }),
                (value, context) => {
                    if (!!value) {
                        return !(/\s\s+/g.test(value))
                    }
                    return false;
                },
            );
        schema['buyer_unit_name'] = Yup.string().required(formatMessage({ defaultMessage: 'Vui lòng nhập tên đơn vị người mua hàng' }))
            .max(125, formatMessage({defaultMessage: 'Tên đơn vị người mua hàng tối đa 125 kí tự.'}))
            .test(
                'chua-ky-tu-space-o-dau-cuoi',
                formatMessage({ defaultMessage: 'Tên đơn vị người mua hàng không được chứa dấu cách ở đầu và cuối' }),
                (value, context) => {
                    if (!!value) {
                        return value.length == value.trim().length;
                    }
                    return false;
                },
            )
            .test(
                'chua-ky-tu-2space',
                formatMessage({ defaultMessage: 'Tên đơn vị người mua hàng không được chứa 2 dấu cách liên tiếp' }),
                (value, context) => {
                    if (!!value) {
                        return !(/\s\s+/g.test(value))
                    }
                    return false;
                },
            );
        schema['buyer_email'] = Yup.string()
              .required("Vui lòng nhập email nhận hoá đơn.")
              .email(formatMessage({
                defaultMessage: "Email nhận hoá đơn không hợp lệ",
              }));
        schema['buyer_unit_address'] = Yup.string()
              .required("Vui lòng nhập địa chỉ đơn vị người mua.")
              .max(255, formatMessage({ defaultMessage: "Địa chỉ đơn vị người mua tối đa 255 ký tự." }))
              .min(10, formatMessage({ defaultMessage: "Địa chỉ đơn vị người mua tối thiểu 10 ký tự." }));
        schema['buyer_bank_account'] = Yup.string().required(formatMessage({ defaultMessage: 'Vui lòng nhập tài khoản ngân hàng người mua' }))
            .max(50, formatMessage({defaultMessage: 'Tài khoản ngân hàng người mua tối đa 50 kí tự.'}))
            .test(
                'chua-ky-tu-space-o-dau-cuoi',
                formatMessage({ defaultMessage: 'Tài khoản ngân hàng người mua không được chứa dấu cách ở đầu và cuối' }),
                (value, context) => {
                    if (!!value) {
                        return value.length == value.trim().length;
                    }
                    return false;
                },
            )
            .test(
                'chua-ky-tu-2space',
                formatMessage({ defaultMessage: 'Tài khoản ngân hàng người mua không được chứa 2 dấu cách liên tiếp' }),
                (value, context) => {
                    if (!!value) {
                        return !(/\s\s+/g.test(value))
                    }
                    return false;
                },
            );
        return schema
    }, [])

    return (
        <Formik 
            initialValues={initialValues} 
            validationSchema={Yup.object().shape(validateSchema)}
            enableReinitialize
            onSubmit={async (values) => {
                let {data} = await cfUpsertInputInvoiceSetting({
                    variables: {
                        input: {
                            buyer_bank_account: values['buyer_bank_account'],
                            buyer_email: values['buyer_email'],
                            buyer_name: values['buyer_name'],
                            buyer_tax: values['buyer_tax'],
                            buyer_unit_address: values['buyer_unit_address'],
                            buyer_unit_name: values['buyer_unit_name'],
                            date_type: variables['statusTimeCreateBill'],
                            is_auto: !!variables['isAuto'],
                            is_verified: !!variables['verifyStatus'],
                            order_status: variables['statusExportBill'],
                            provider_connected_id: variables['providerConnectedId'],
                        }
                    }
                })
                if(data?.cfUpsertInputInvoiceSetting?.success) {
                    addToast(formatMessage({defaultMessage: 'Cập nhật cấu hình hoá đơn đối tác thành công'}), {appearance: 'success'})
                } else {
                    addToast(data?.cfUpsertInputInvoiceSetting?.message || formatMessage({defaultMessage: 'Cập nhật cấu hình hoá đơn đối tác thất bại'}), {appearance: 'error'})
                }
            }}
        >
            {({values, setFieldValue, setValues, handleSubmit, validateForm}) => {
                return (
                    <div>
                        <LoadingDialog show={loading ||loadingCfInputInvoiceSettings} />
                        <Card>
                            <CardHeader title={formatMessage({ defaultMessage: "Cấu hình xuất hoá đơn" })}></CardHeader>
                            <CardBody>
                                <div className="row col-7" style={{ display: "flex", flexDirection: "column" }}>
                                    <div style={{ display: "grid", gridTemplateColumns: "30% auto", alignItems: "center" }}>
                                        <div className="text-right">
                                            Hệ thống cung cấp hóa đơn
                                            <TooltipWrapper note={formatMessage({ defaultMessage: "Đối tác hỗ trợ xuất hoá đơn." })}>
                                                <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                            </TooltipWrapper>
                                        </div>
                                        <Select
                                            isLoading={loadingCfInputInvoiceSettings}
                                            className="w-100"
                                            theme={(theme) => ({
                                                ...theme,
                                                borderRadius: 0,
                                                zIndex: 100,
                                                colors: {
                                                    ...theme.colors,
                                                    primary: "#ff5629",
                                                },
                                            })}
                                            value={_.find(optionsProviderConnected, (item) => item?.value == variables.providerConnectedId)}
                                            placeholder={formatMessage({ defaultMessage: "Chọn hệ thống cung cấp" })}
                                            options={optionsProviderConnected}
                                            onChange={({ value }) => {
                                                if (value) {
                                                    setVariables((prev) => ({ ...prev, providerConnectedId: value }));
                                                }
                                            }}
                                            formatOptionLabel={(option, labelMeta) => {
                                                return <div>{option.label}</div>;
                                            }}
                                        />
                                    </div>

                                    <div style={{ display: "grid", gridTemplateColumns: "30% auto", alignItems: "center" }}>
                                        <div className="text-right">
                                            {formatMessage({ defaultMessage: "Thời gian lập hoá đơn" })}
                                            <TooltipWrapper note={formatMessage({ defaultMessage: "Thời gian xác định ngày lập hoá đơn trên hệ thống đối tác tạo hoá đơn." })}>
                                                <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                            </TooltipWrapper>
                                        </div>
                                        <div>
                                            <Select
                                                isDisabled={!variables.providerConnectedId}
                                                className="w-100"
                                                theme={(theme) => ({
                                                    ...theme,
                                                    borderRadius: 0,
                                                    zIndex:99,
                                                    colors: {
                                                        ...theme.colors,
                                                        primary: "#ff5629",
                                                    },
                                                })}
                                                isLoading={loadingCfInputInvoiceSettings}
                                                value={_.find(_.omit(STATUS_TIME_ORDER), (_bill) => _bill?.value == variables["statusTimeCreateBill"]) || STATUS_TIME_ORDER[0]}
                                                defaultValue={variables["statusTimeCreateBill"]}
                                                options={STATUS_TIME_ORDER}
                                                onChange={({ value }) => {
                                                    if (value) {
                                                        setVariables((prev) => ({ ...prev, statusTimeCreateBill: value }));
                                                    }
                                                }}
                                                formatOptionLabel={(option, labelMeta) => {
                                                    return <div>{option.label}</div>;
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div style={{ display: "grid", gridTemplateColumns: "30% auto", alignItems: "center" }}>
                                        <div className="text-right">
                                            {formatMessage({ defaultMessage: "Tự động xử lý hóa đơn" })}
                                            <TooltipWrapper note={formatMessage({ defaultMessage: "Hệ thống sẽ tự động xử lý và tạo hoá đơn nháp để xuất sang phần mềm xuất hoá đơn đối tác." })}>
                                                <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                            </TooltipWrapper>
                                        </div>
                                        <div className="d-flex justify-contend-end">
                                            <span className="switch" style={{ transform: "scale(0.8)" }}>
                                                <label>
                                                    <input
                                                        type={"checkbox"}
                                                        disabled={!variables.providerConnectedId}
                                                        onChange={() => {
                                                            setVariables((prev) => ({ ...prev, isAuto: !prev["isAuto"] }));
                                                        }}
                                                        style={{ background: "#F7F7FA", border: "none" }}
                                                        checked={variables["isAuto"]}
                                                    />
                                                    <span></span>
                                                </label>
                                            </span>
                                        </div>
                                    </div>

                                    <div style={{ display: "grid", gridTemplateColumns: "30% auto", alignItems: "center" }}>
                                        <div className="text-right">
                                            {formatMessage({ defaultMessage: "Trạng thái đối soát dữ liệu của đơn" })}
                                            <TooltipWrapper note={formatMessage({ defaultMessage: "Trạng thái đối soát dữ liệu của đơn" })}>
                                                <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                            </TooltipWrapper>
                                        </div>
                                        <div className="d-flex justify-contend-end">
                                            <span className="switch" style={{ transform: "scale(0.8)" }}>
                                                <label>
                                                    <input
                                                        type={"checkbox"}
                                                        disabled={!variables.providerConnectedId}
                                                        onChange={() => {
                                                            setVariables((prev) => ({ ...prev, verifyStatus: !prev["verifyStatus"] }));
                                                        }}
                                                        style={{ background: "#F7F7FA", border: "none" }}
                                                        checked={variables["verifyStatus"]}
                                                    />
                                                    <span></span>
                                                </label>
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>
                        <Card>
                            <CardHeader title={formatMessage({ defaultMessage: "Cấu hình thông tin nhận hoá đơn" })}></CardHeader>
                            <CardBody>
                                <div className="row mb-4">
                                    <div className="col-6">
                                        <div className="mb-2">
                                            <span className="ml-4">{formatMessage({ defaultMessage: 'Tên người mua hàng' })}</span>
                                        </div>
                                        <div>
                                            <Field
                                                name={`buyer_name`}
                                                component={InputVertical}
                                                placeholder="Nhập tên người mua hàng"
                                            />
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="mb-2">
                                            <span className="ml-4">{formatMessage({ defaultMessage: 'Mã số thuế' })}</span>
                                        </div>
                                        <div>
                                            <Field
                                                name={`buyer_tax`}
                                                component={InputVertical}
                                                placeholder="Nhập mã số thuế"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-4">
                                    <div className="col-6">
                                        <div className="mb-2">
                                            <span className="ml-4">{formatMessage({ defaultMessage: 'Tên đơn vị người mua hàng' })}</span>
                                        </div>
                                        <div>
                                            <Field
                                                name={`buyer_unit_name`}
                                                component={InputVertical}
                                                placeholder="Nhập tên đơn vị người mua hàng"
                                            />
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="mb-2">
                                            <span className="ml-4">{formatMessage({ defaultMessage: 'Email nhận hoá đơn' })}</span>
                                        </div>
                                        <div>
                                            <Field
                                                name={`buyer_email`}
                                                component={InputVertical}
                                                placeholder="Nhập email nhận hoá đơn"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-4">
                                    <div className="col-6">
                                        <div className="mb-2">
                                            <span className="ml-4">{formatMessage({ defaultMessage: 'Địa chỉ đơn vị người mua' })}</span>
                                        </div>
                                        <div>
                                            <Field
                                                name={`buyer_unit_address`}
                                                component={InputVertical}
                                                placeholder="Nhập địa chỉ đơn vị người mua"
                                            />
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="mb-2">
                                            <span className="ml-4">{formatMessage({ defaultMessage: 'Tài khoản ngân hàng người mua' })}</span>
                                        </div>
                                        <div>
                                            <Field
                                                name={`buyer_bank_account`}
                                                component={InputVertical}
                                                placeholder="Nhập tài khoản ngân hàng người mua"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>
                        <div className="d-flex justify-content-end mt-2">
                            <AuthorizationWrapper keys={["setting_finance_action"]}>
                                <button onClick={async () => {
                                    let error = await validateForm(values)
                                    handleSubmit()
                                    if (Object.keys(error)?.length >= 1) {
                                        addToast(formatMessage({defaultMessage: 'Vui lòng nhập đủ những trường được khoanh đỏ'}), {appearance: 'error'})
                                        return
                                    }
                                }} 
                                type="submit"
                                disabled={!variables.providerConnectedId} 
                                className="btn btn-primary">
                                    Cập nhật
                                </button>
                            </AuthorizationWrapper>
                        </div>
                    </div>
                );
            }}
        </Formik>
    );
};

export default SettingBKAV;
