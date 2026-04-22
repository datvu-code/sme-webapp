import { Field, Formik } from 'formik'
import React, { Fragment, useEffect, useMemo, useState } from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { InputVertical } from '../../../../_metronic/_partials/controls'
import * as Yup from 'yup'
import { useLazyQuery, useMutation, useQuery } from '@apollo/client'
import { useToasts } from 'react-toast-notifications'
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import { TooltipWrapper } from '../../Finance/payment-reconciliation/common/TooltipWrapper'
import mutate_prvConnectProvider from '../../../../graphql/mutate_prvConnectProvider'
import query_sme_brands from '../../../../graphql/query_sme_brands'
import { ReSelectVertical } from '../../../../_metronic/_partials/controls/forms/ReSelectVertical'
import { KEY_GHTK } from '../../Order/order-manual/OrderManualHelper'
import query_prvGetOTPProvider from '../../../../graphql/query_prvGetOTPProvider'
import Button from 'rsuite/Button'
const regex_phone_number = /^(0\d{9}|84\d{9})$/;
const OTP_COUNTDOWN_KEY = 'otp-countdown'
const OTP_COUNTDOWN_TIMESTAMP_KEY = 'otp-countdown-timestamp'
const WAITING_OTP = 30 //30 second
import { useHistory } from "react-router-dom";

const DialogConnect = ({ system_code, auth_type, show, name, code, onHide, dataProvider, settings, providers_connected_id }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const [initialValues, setInitialValues] = useState({});
    const [showCountdown, setShowCountdown] = useState(false);
    const history = useHistory()

    const [getOTP, { loading: loadingOTP }] = useLazyQuery(query_prvGetOTPProvider)

    const listBrand = useMemo(() => {
        if (!dataProvider?.data?.length) return [];
        return dataProvider?.data?.flatMap((provider) => {
            return (
                provider?.providerConnected?.filter((connected) => !!connected?.sme_brand_id)?.map(item => item?.sme_brand_id) || []
            );
        });
    }, [dataProvider]);

    const { data: dataBrand } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network'
    });
    const optionBrands = useMemo(() => {
        if (!dataBrand || !dataBrand?.sme_brands?.length) return []
        return dataBrand?.sme_brands?.filter(brand => !listBrand?.includes(brand?.id))
    }, [dataBrand, listBrand])

    const brandIdDefault = useMemo(() => {
        let sme_brands = optionBrands || []
        let brand = {}
        if (sme_brands.length > 0) {
            brand = sme_brands[0]
            return ({
                label: brand?.name,
                value: brand?.id
            })
        }
        return null
    }, [optionBrands])

    const validateSchema = useMemo(() => {
        if (auth_type == 'vtp') {
            const schema = {
                clientId: Yup.string()
                    .required(formatMessage({ defaultMessage: 'Bạn vui lòng nhập tài khoản' }))
                    .test(
                        'chua-ky-tu-space-o-dau-cuoi',
                        formatMessage({ defaultMessage: 'Tài khoản không được chứa dấu cách ở đầu và cuối' }),
                        (value, context) => {
                            if (!!value) {
                                return value.length == value.trim().length;
                            }
                            return false;
                        },
                    )
                    .test(
                        'chua-ky-tu-2space',
                        formatMessage({ defaultMessage: 'Tài khoản không được chứa 2 dấu cách liên tiếp' }),
                        (value, context) => {
                            if (!!value) {
                                return !(/\s\s+/g.test(value))
                            }
                            return false;
                        },
                    ),
                clientSecret: Yup.string()
                    .required(formatMessage({ defaultMessage: 'Bạn vui lòng nhập mật khẩu' }))
                    .test(
                        'chua-ky-tu-space-o-dau-cuoi',
                        formatMessage({ defaultMessage: 'Mật khẩu không được chứa dấu cách ở đầu và cuối' }),
                        (value, context) => {
                            if (!!value) {
                                return value.length == value.trim().length;
                            }
                            return false;
                        },
                    )
                    .test(
                        'chua-ky-tu-2space',
                        formatMessage({ defaultMessage: 'Mật khẩu không được chứa 2 dấu cách liên tiếp' }),
                        (value, context) => {
                            if (!!value) {
                                return !(/\s\s+/g.test(value))
                            }
                            return false;
                        },
                    )
            }

            return Yup.object().shape(schema)
        }

        if (auth_type == KEY_GHTK) {
            const schema = {
                clientId: Yup.string().email(formatMessage({ defaultMessage: 'Định dạng email không đúng' }))
                    .required(formatMessage({ defaultMessage: 'Bạn vui lòng nhập email' })),
                clientSecret: Yup.string()
                    .required(formatMessage({ defaultMessage: 'Bạn vui lòng nhập mật khẩu' }))
                    .test(
                        'chua-ky-tu-space-o-dau-cuoi',
                        formatMessage({ defaultMessage: 'Mật khẩu không được chứa dấu cách ở đầu và cuối' }),
                        (value, context) => {
                            if (!!value) {
                                return value.length == value.trim().length;
                            }
                            return false;
                        },
                    )
                    .test(
                        'chua-ky-tu-2space',
                        formatMessage({ defaultMessage: 'Mật khẩu không được chứa 2 dấu cách liên tiếp' }),
                        (value, context) => {
                            if (!!value) {
                                return !(/\s\s+/g.test(value))
                            }
                            return false;
                        },
                    )
            }
            return Yup.object().shape(schema)
        }

        if (auth_type == 'ghn') {
            const regex = /^\d+$/
            const schema = {
                clientId: Yup.string()
                    .required(formatMessage({ defaultMessage: 'Vui lòng nhập số điện thoại' }))
                    .test(
                        'chua-ky-tu-space',
                        formatMessage({ defaultMessage: 'Định dạng số điện thoại chưa hợp lệ' }),
                        (value, context) => {
                            if (!!value) {
                                return (regex_phone_number.test(value))
                            }
                            return false;
                        },
                    ),
                shopID: Yup.string()
                    .required(formatMessage({ defaultMessage: 'Vui lòng nhập Shop ID' }))
                    .test(
                        'chua-ky-tu-space',
                        formatMessage({ defaultMessage: 'Shop ID không được chứa dấu cách' }),
                        (value, context) => {
                            if (!!value) {
                                return !(/\s+/g.test(value))
                            }
                            return false;
                        },
                    )
                    .test(
                        'chua-ky-tu',
                        formatMessage({ defaultMessage: 'Mã xác minh chỉ gồm chữ số' }),
                        (value, context) => {
                            if (!!value) {
                                return (regex.test(value))
                            }
                            return false;
                        },
                    ),
                tokenAPI: Yup.string()
                    .required(formatMessage({ defaultMessage: 'Vui lòng nhập mã xác minh' }))
                    .test(
                        'chua-ky-tu',
                        formatMessage({ defaultMessage: 'Mã xác minh chỉ gồm chữ số' }),
                        (value, context) => {
                            if (!!value) {
                                return (regex.test(value))
                            }
                            return false;
                        },
                    ),
            }
            return Yup.object().shape(schema)
        }

        if (auth_type == 'jnt') {
            const schema = {
                user_code: Yup.string()
                    .required(formatMessage({ defaultMessage: 'Bạn vui lòng nhập "Mã khách hàng" được J&T cung cấp để kết nối vận chuyển' }))
                    .test(
                        'chua-ky-tu-space-o-dau-cuoi',
                        formatMessage({ defaultMessage: 'Mã khách hàng không được chứa dấu cách ở đầu và cuối' }),
                        (value, context) => {
                            if (!!value) {
                                return value.length == value.trim().length;
                            }
                            return false;
                        },
                    )
                    .test(
                        'chua-ky-tu-2space',
                        formatMessage({ defaultMessage: 'Mã khách hàng không được chứa 2 dấu cách liên tiếp' }),
                        (value, context) => {
                            if (!!value) {
                                return !(/\s\s+/g.test(value))
                            }
                            return false;
                        },
                    )
            }

            return Yup.object().shape(schema)
        }

        if (system_code == 'kiotviet') {
            const schema = {
                appid_kiotviet: Yup.string()
                    .required(formatMessage({ defaultMessage: 'Vui lòng nhập Mã nhà bán' }))
            }

            return Yup.object().shape(schema)
        }

        return null;

    }, [auth_type]);

    useEffect(() => {
        let clientId = ''
        if (settings && code == 'ghn') {
            clientId = settings?.phone
        }
        let clientSecret = ''
        setInitialValues(prev => ({
            ...prev,
            clientId,
            clientSecret,
            user_code: '',
            brandId: brandIdDefault

        }));

    }, [brandIdDefault])

    useState(() => {
        if (show) {
            const se = Number(localStorage.getItem(OTP_COUNTDOWN_KEY));
            const ts = Number(localStorage.getItem(OTP_COUNTDOWN_TIMESTAMP_KEY));
            const now = Math.ceil(Date.now() / 1000)
            const expire = ts + WAITING_OTP
            console.log(se, ts, expire > now, expire, now);
            if (!!se && !!ts) {
                if (expire > now) {
                    localStorage.setItem(OTP_COUNTDOWN_KEY, String(expire - now))
                    setShowCountdown(true)
                }
            }
        }
    }, [show])
    const [mutatePrvConnectProvider, { loading }] = useMutation(mutate_prvConnectProvider, { awaitRefetchQueries: true, refetchQueries: ['prvListProvider'] });

    return (
        <div>
            <LoadingDialog show={loading} />

            <Formik
                enableReinitialize
                initialValues={initialValues}
                validationSchema={validateSchema}
                onSubmit={async (values) => {
                    try {
                        let v = {
                            client_id: system_code != 'me_invoice' ? ((auth_type == 'oauth' || auth_type == 'vtp' || auth_type == KEY_GHTK || auth_type == 'bkav') ? values['clientId'] : values['user_code']) : values['username'],
                            client_secret: system_code != 'me_invoice' ? values['clientSecret'] : values['password'],
                            provider_code: code,
                            ...(system_code == 'me_invoice' ? {
                                tax_code: values['tax_code'],
                                app_id: values['appid'],
                                type: 'GTGT',
                                integrated_type: "immediate_issuance",
                                invoice_type: "with_tax_code",
                                signature_type: "HSM"
                            } : {}),
                            ...(system_code == 'hoadon30s' ? {
                                integrated_type: "export_import",
                                invoice_type: "with_tax_code",
                                signature_type: "USB_TOKEN"
                            } : {}),
                            ...(system_code == 'vietful' ? { sme_brand_id: values?.brandId?.value } : {})
                        }
                        if (system_code == 'ghn') {
                            console.log(213123131, providers_connected_id)
                            v = {
                                client_id: values['clientId'],
                                provider_code: code,
                                shop_id: values['shopID'],
                                access_token: String(values['tokenAPI']),
                                providers_connected_id: providers_connected_id
                            }
                        }
                        if (system_code == 'kiotviet') {
                            v = {
                                client_id: values['clientId'],
                                provider_code: system_code,
                                app_id: values['appid_kiotviet'],
                                client_secret: values['clientSecret'],
                            }
                        }
                        if (system_code == KEY_GHTK) {
                            v = {
                                client_id: values['clientId'] + "",
                                provider_code: system_code,
                                access_token: values['clientSecret']
                            }
                        }
                        const { data } = await mutatePrvConnectProvider({
                            variables: v
                        })

                        if (!!data?.prvConnectProvider?.success) {
                            addToast(data?.prvConnectProvider?.message || formatMessage({ defaultMessage: 'Kết nối thành công' }), { appearance: 'success' })
                            if (auth_type == 'ghn') {
                                history.push(`/setting/third-party-connection/logistic/${data?.prvConnectProvider?.provider_connected?.id}?provider_name=${name}&code=${code}&auth_type=${auth_type}`)
                            }

                            onHide()
                        } else {
                            addToast(data?.prvConnectProvider?.message || formatMessage({ defaultMessage: 'Kết nối thất bại' }), { appearance: 'error' })
                        }
                    } catch (err) {
                        addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: 'error' })
                    }

                }}>
                {({ values, handleSubmit, setFieldValue, setFieldTouched }) => {
                    return (
                        <Modal size="md" show={show} aria-labelledby="example-modal-sizes-title-sm" dialogClassName="modal-show-connect-product" centered onHide={onHide} backdrop={true}>
                            <Modal.Header closeButton={false}><Modal.Title>
                                {providers_connected_id ? formatMessage({ defaultMessage: "Thêm cửa hàng" }) : formatMessage({ defaultMessage: "Kết nối hệ thống {name}" }, { name: name })}
                            </Modal.Title></Modal.Header>
                            <Modal.Body>
                                {system_code != 'me_invoice' && system_code != 'bkav' &&
                                    <>
                                        {!['vietful', 'kiotviet']?.includes(system_code) && <div className='col-12 pb-2'>
                                            <div className="text-dark d-flex align-items-center" style={{ fontWeight: 700, fontSize: '14px' }}>
                                                <svg xmlns="http://www.w3.org/2000/svg" color="black" width="30" height="30" fill="currentColor" className="bi bi-lightbulb mr-2" viewBox="0 0 16 16">
                                                    <path d="M2 6a6 6 0 1 1 10.174 4.31c-.203.196-.359.4-.453.619l-.762 1.769A.5.5 0 0 1 10.5 13a.5.5 0 0 1 0 1 .5.5 0 0 1 0 1l-.224.447a1 1 0 0 1-.894.553H6.618a1 1 0 0 1-.894-.553L5.5 15a.5.5 0 0 1 0-1 .5.5 0 0 1 0-1 .5.5 0 0 1-.46-.302l-.761-1.77a1.964 1.964 0 0 0-.453-.618A5.984 5.984 0 0 1 2 6zm6-5a5 5 0 0 0-3.479 8.592c.263.254.514.564.676.941L5.83 12h4.342l.632-1.467c.162-.377.413-.687.676-.941A5 5 0 0 0 8 1z" />
                                                </svg>
                                                <span>{formatMessage({ defaultMessage: "Để kết nối với hệ thống {name}, xin vui lòng làm theo hướng dẫn" }, { name: name })} <span className='text-primary' style={{ cursor: 'pointer' }}>tại đây</span> để lấy thông tin</span>
                                            </div>
                                        </div>}
                                        {auth_type == 'oauth' && <Fragment>
                                            {system_code == 'vietful' && <div className='row d-flex align-items-center mb-2'>
                                                <div className='col-4 text-right'>
                                                    <span>Nhãn hàng</span>
                                                    <TooltipWrapper note={formatMessage({ defaultMessage: 'Chọn nhãn hàng bạn muốn kết nối.' })}>
                                                        <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                                    </TooltipWrapper>
                                                </div>
                                                <div className='col-8 hiddenCountText pl-0 custom-select-field'>
                                                    <Field
                                                        name="brandId"
                                                        component={ReSelectVertical}
                                                        onChange={() => {
                                                            setFieldValue('__changed__', true)
                                                        }}
                                                        required
                                                        placeholder=""
                                                        customFeedbackLabel={' '}
                                                        options={optionBrands?.map(__ => {
                                                            return {
                                                                label: __.name,
                                                                value: __.id
                                                            }
                                                        })}
                                                        isClearable={false}
                                                    />
                                                </div>

                                            </div>}

                                            {system_code == 'kiotviet' && <div className='row d-flex align-items-center mb-2'>
                                                <div className='col-4 text-right'>
                                                    <span>{formatMessage({ defaultMessage: "Mã nhà bán" })}</span>
                                                </div>
                                                <div className='col-8 hiddenCountText pl-0'>
                                                    <Field name='appid_kiotviet'
                                                        component={InputVertical}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập mã nhà bán", })}
                                                        label={""}
                                                        value={'appid_kiotviet'}
                                                        required={false}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        countChar
                                                        rows={2}
                                                    />
                                                </div>
                                            </div>}

                                            <div className='row d-flex align-items-center mb-2'>
                                                <div className='col-4 text-right'>
                                                    <span>Client ID</span>
                                                    {system_code != 'kiotviet' && <TooltipWrapper note={formatMessage({ defaultMessage: 'Nhập thông tin client ID.' })}>
                                                        <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                                    </TooltipWrapper>}
                                                </div>
                                                <div className='col-8 hiddenCountText pl-0'>
                                                    <Field name='clientId'
                                                        component={InputVertical}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập thông tin client ID", })}
                                                        label={""}
                                                        value={'clientId'}
                                                        required={false}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        countChar
                                                        rows={2}
                                                        maxChar={"50"} />
                                                </div>

                                            </div>

                                            <div className='row d-flex align-items-center'>
                                                <div className='col-4 text-right'>
                                                    <span>Client secret</span>
                                                    {system_code != 'kiotviet' && <TooltipWrapper note={formatMessage({ defaultMessage: 'Nhập thông tin client Secret.' })}>
                                                        <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                                    </TooltipWrapper>}
                                                </div>
                                                <div className='col-8 hiddenCountText pl-0'>
                                                    <Field name='clientSecret'
                                                        component={InputVertical}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập thông tin client Secret", })}
                                                        label={""}
                                                        value={'clientSecret'}
                                                        required={false}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        countChar
                                                        rows={2}
                                                        maxChar={"50"} />
                                                </div>
                                            </div>
                                        </Fragment>}

                                        {auth_type == 'ghn' && <Fragment>
                                            <div className='row d-flex align-items-center mb-2'>
                                                <div className='col-4 text-right'>
                                                    <span>Số điện thoại</span>
                                                    <TooltipWrapper note={formatMessage({ defaultMessage: 'Vui lòng nhập số điện thoại đăng ký tài khoản Giao hàng nhanh' })}>
                                                        <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                                    </TooltipWrapper>
                                                </div>
                                                <div className='col-8 hiddenCountText pl-0'>
                                                    <Field name='clientId'
                                                        component={InputVertical}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập số điện thoại", })}
                                                        label={""}
                                                        required={true}
                                                        disabled={system_code == 'ghn' && settings?.phone}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        countChar
                                                        rows={2}
                                                        maxChar={"50"} />
                                                </div>
                                            </div>

                                            <div className='row d-flex align-items-center mb-2'>
                                                <div className='col-4 text-right'>
                                                    <span>Shop ID</span>
                                                    <TooltipWrapper note={formatMessage({ defaultMessage: 'Shop ID trên hệ thống GiaoHangNhanh' })}>
                                                        <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                                    </TooltipWrapper>
                                                </div>
                                                <div className='col-8 hiddenCountText pl-0'>
                                                    <Field name='shopID'
                                                        component={InputVertical}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập shop ID", })}
                                                        label={""}
                                                        required={true}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        countChar
                                                        rows={2}
                                                        maxChar={"50"} />
                                                </div>
                                            </div>


                                            <div className='row d-flex align-items-center'>
                                                <div className='col-4 text-right'>
                                                    <span>Mã xác minh</span>
                                                    <TooltipWrapper note={formatMessage({ defaultMessage: 'Vui lòng nhập mã xác minh đươc gửi về số điện thoại của bạn' })}>
                                                        <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                                    </TooltipWrapper>
                                                </div>
                                                <div className='col-8 pl-0'>
                                                    <Field name='tokenAPI'
                                                        component={InputVertical}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập mã xác minh", })}
                                                        label={""}
                                                        required={true}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        thousandSeparator={false}
                                                        rows={2}
                                                        loading={loadingOTP}
                                                        addOnRight={
                                                            <Button
                                                                color="red"
                                                                appearance="primary"
                                                                size='xs'
                                                                style={{ padding: "0 6px" }}
                                                                onClick={() => {
                                                                    const phone = values?.clientId;
                                                                    const check = regex_phone_number.test(phone)
                                                                    if (check) {
                                                                        if (!loadingOTP) {
                                                                            const cd = Number(localStorage.getItem(OTP_COUNTDOWN_KEY));
                                                                            const ts = Number(localStorage.getItem(OTP_COUNTDOWN_TIMESTAMP_KEY));
                                                                            const now = Math.ceil(Date.now() / 1000)
                                                                            const expire = WAITING_OTP + ts
                                                                            if (!!cd && !!ts && (expire > now)) return // block nếu đang còn trong thời gian đợi
                                                                            localStorage.setItem(OTP_COUNTDOWN_KEY, WAITING_OTP.toString())
                                                                            localStorage.setItem(OTP_COUNTDOWN_TIMESTAMP_KEY, String(Math.ceil(Date.now() / 1000))) // timestamp bắt đầu
                                                                            setShowCountdown(true)

                                                                            getOTP({
                                                                                variables: {
                                                                                    phone,
                                                                                    system_code: system_code
                                                                                },
                                                                                fetchPolicy: "no-cache"
                                                                            })
                                                                        }
                                                                    }
                                                                    else {
                                                                        setFieldTouched('clientId', true, true)
                                                                    }
                                                                }}>
                                                                {formatMessage({ defaultMessage: "Gửi mã" })}
                                                            </Button>
                                                        }
                                                    />
                                                </div>
                                            </div>
                                            {showCountdown && <CountDown show={showCountdown} setShow={setShowCountdown} />}
                                        </Fragment>}

                                        {auth_type == 'vtp' && <Fragment>
                                            <div className='row d-flex align-items-center mb-2'>
                                                <div className='col-4 text-right'>
                                                    <span>{formatMessage({ defaultMessage: 'Tài khoản' })}</span>
                                                    <span className='text-danger' > *</span>
                                                    <TooltipWrapper note={formatMessage({ defaultMessage: 'Nhập thông tin tài khoản.' })}>
                                                        <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                                    </TooltipWrapper>
                                                </div>
                                                <div className='col-8 hiddenCountText pl-0'>
                                                    <Field
                                                        name='clientId'
                                                        component={InputVertical}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập thông tin tài khoản" })}
                                                        label={""}
                                                        value={'clientId'}
                                                        required={false}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        countChar
                                                        rows={2}
                                                        maxChar={"50"} />
                                                </div>

                                            </div>

                                            <div className='row d-flex align-items-center'>
                                                <div className='col-4 text-right'>
                                                    <span>{formatMessage({ defaultMessage: 'Mật khẩu' })}</span>
                                                    <span className='text-danger' > *</span>
                                                    <TooltipWrapper note={formatMessage({ defaultMessage: 'Nhập thông tin mật khẩu.' })}>
                                                        <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                                    </TooltipWrapper>
                                                </div>
                                                <div className='col-8 hiddenCountText pl-0'>
                                                    <Field name='clientSecret'
                                                        component={InputVertical}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập thông tin mật khẩu", })}
                                                        label={""}
                                                        value={'clientSecret'}
                                                        required={false}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        countChar
                                                        type={'password'}
                                                        rows={2}
                                                        maxChar={"50"} />
                                                </div>
                                            </div>
                                        </Fragment>}

                                        {auth_type == KEY_GHTK && <Fragment>
                                            <div className='row d-flex align-items-center mb-2'>
                                                <div className='col-4 text-right'>
                                                    <span>{formatMessage({ defaultMessage: 'Email' })}</span>
                                                    <span className='text-danger' > *</span>
                                                    <TooltipWrapper note={formatMessage({ defaultMessage: 'Nhập thông tin email.' })}>
                                                        <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                                    </TooltipWrapper>
                                                </div>
                                                <div className='col-8 hiddenCountText pl-0'>
                                                    <Field
                                                        name='clientId'
                                                        component={InputVertical}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập thông tin email" })}
                                                        label={""}
                                                        value={'clientId'}
                                                        required={false}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        countChar
                                                        rows={2}
                                                        maxChar={"50"} />
                                                </div>
                                            </div>

                                            <div className='row d-flex align-items-center'>
                                                <div className='col-4 text-right'>
                                                    <span>{formatMessage({ defaultMessage: 'Mật khẩu' })}</span>
                                                    <span className='text-danger' > *</span>
                                                    <TooltipWrapper note={formatMessage({ defaultMessage: 'Nhập thông tin mật khẩu.' })}>
                                                        <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                                    </TooltipWrapper>
                                                </div>
                                                <div className='col-8 hiddenCountText pl-0'>
                                                    <Field name='clientSecret'
                                                        component={InputVertical}
                                                        placeholder={formatMessage({ defaultMessage: "Nhập thông tin mật khẩu", })}
                                                        label={""}
                                                        value={'clientSecret'}
                                                        required={false}
                                                        customFeedbackLabel={" "}
                                                        cols={["col-0", "col-12"]}
                                                        countChar
                                                        type={'password'}
                                                        rows={2}
                                                        maxChar={"50"} />
                                                </div>
                                            </div>
                                        </Fragment>}

                                        {auth_type == 'jnt' && <div className='row d-flex align-items-center'>
                                            <div className='col-4 text-right'>
                                                {formatMessage({ defaultMessage: 'Mã khách hàng' })}
                                                <span className='text-danger' > *</span>
                                                <TooltipWrapper note={formatMessage({ defaultMessage: 'Mã khách hàng trên hệ thống J&T Express.' })}>
                                                    <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                                                </TooltipWrapper>
                                            </div>
                                            <div className='col-8 hiddenCountText pl-0'>
                                                <Field name='user_code'
                                                    component={InputVertical}
                                                    placeholder={formatMessage({ defaultMessage: "Nhập mã khách hàng", })}
                                                    label={""}
                                                    value={'user_code'}
                                                    required
                                                    customFeedbackLabel={" "}
                                                    cols={["col-0", "col-12"]}
                                                    countChar
                                                    rows={2}
                                                    maxChar={50} />
                                            </div>
                                        </div>}
                                    </>
                                }
                                {system_code == 'me_invoice' && <>
                                    <div className='row d-flex align-items-center mb-2'>
                                        <div className='col-3 text-right'>
                                            <span>{formatMessage({ defaultMessage: "APPID" })}</span>
                                        </div>
                                        <div className='col-9 hiddenCountText pl-0'>
                                            <Field name='appid'
                                                component={InputVertical}
                                                placeholder={formatMessage({ defaultMessage: "Nhập chuỗi kí tự được Misa cung cấp", })}
                                                label={""}
                                                value={'appid'}
                                                required={false}
                                                customFeedbackLabel={" "}
                                                cols={["col-0", "col-12"]}
                                                countChar
                                                rows={2}
                                            />
                                        </div>
                                    </div>
                                    <div className='row d-flex align-items-center mb-2'>
                                        <div className='col-3 text-right'>
                                            <span>{formatMessage({ defaultMessage: 'Mã số thuế' })}</span>
                                        </div>
                                        <div className='col-9 hiddenCountText pl-0'>
                                            <Field name='tax_code'
                                                component={InputVertical}
                                                placeholder={formatMessage({ defaultMessage: "Nhập mã số thuế", })}
                                                label={""}
                                                value={'tax_code'}
                                                required={false}
                                                customFeedbackLabel={" "}
                                                cols={["col-0", "col-12"]}
                                                countChar
                                                rows={2}
                                            />
                                        </div>
                                    </div>
                                    <div className='row d-flex align-items-center mb-2'>
                                        <div className='col-3 text-right'>
                                            <span>{formatMessage({ defaultMessage: 'Tên đăng nhập' })}</span>
                                        </div>
                                        <div className='col-9 hiddenCountText pl-0'>
                                            <Field name='username'
                                                component={InputVertical}
                                                placeholder={formatMessage({ defaultMessage: "Nhập tên đăng nhập tài khoản Meinvoice", })}
                                                label={""}
                                                value={'username'}
                                                required={false}
                                                customFeedbackLabel={" "}
                                                cols={["col-0", "col-12"]}
                                                countChar
                                                rows={2}
                                            />
                                        </div>
                                    </div>
                                    <div className='row d-flex align-items-center mb-2'>
                                        <div className='col-3 text-right'>
                                            <span>{formatMessage({ defaultMessage: 'Mật khẩu' })}</span>
                                        </div>
                                        <div className='col-9 hiddenCountText pl-0'>
                                            <Field name='password'
                                                component={InputVertical}
                                                placeholder={formatMessage({ defaultMessage: "Nhập mật khẩu", })}
                                                label={""}
                                                value={'password'}
                                                required={false}
                                                customFeedbackLabel={" "}
                                                cols={["col-0", "col-12"]}
                                                type="password"
                                                countChar
                                                rows={2}
                                            />
                                        </div>
                                    </div>
                                </>}

                                {system_code == 'bkav' && <>
                                    <div className='row d-flex align-items-center mb-2'>
                                        <div className='col-3 text-right'>
                                            <span>{formatMessage({ defaultMessage: "Client ID" })}</span>
                                        </div>
                                        <div className='col-9 hiddenCountText pl-0'>
                                            <Field name='clientId'
                                                component={InputVertical}
                                                placeholder={formatMessage({ defaultMessage: "Nhập Client ID", })}
                                                label={""}
                                                value={'clientId'}
                                                required={false}
                                                customFeedbackLabel={" "}
                                                cols={["col-0", "col-12"]}
                                                countChar
                                                rows={2}
                                            />
                                        </div>
                                    </div>
                                    <div className='row d-flex align-items-center mb-2'>
                                        <div className='col-3 text-right'>
                                            <span>{formatMessage({ defaultMessage: 'Client Secret' })}</span>
                                        </div>
                                        <div className='col-9 hiddenCountText pl-0'>
                                            <Field name='clientSecret'
                                                component={InputVertical}
                                                placeholder={formatMessage({ defaultMessage: "Nhập Client Secret", })}
                                                label={""}
                                                value={'clientSecret'}
                                                required={false}
                                                customFeedbackLabel={" "}
                                                cols={["col-0", "col-12"]}
                                                countChar
                                                rows={2}
                                            />
                                        </div>
                                    </div>
                                </>}
                            </Modal.Body>
                            <Modal.Footer className="form" style={{ borderTop: "1px solid #dbdbdb", justifyContent: "end", paddingTop: 10, paddingBottom: 10 }}>
                                <div className="form-group">
                                    <button disabled={loading} type="button" className="btn mr-3" style={{ width: 100, background: 'gray', color: 'white' }} onClick={onHide}>
                                        {formatMessage({ defaultMessage: "Hủy" })}
                                    </button>
                                    <button disabled={loading} type="button" className="btn btn-primary mr-3" style={{ width: 100 }} onClick={handleSubmit}>
                                        {formatMessage({ defaultMessage: "Cập nhật" })}
                                    </button>
                                </div>
                            </Modal.Footer>
                        </Modal>
                    )
                }}
            </Formik>
        </div>
    )
}


const CountDown = ({ show, setShow }) => {
    const [s, setS] = useState(-1);
    const { formatMessage } = useIntl()
    useEffect(() => {
        if (!!show) {
            let se = Number(localStorage.getItem(OTP_COUNTDOWN_KEY));
            if (!se) {
                setShow(false)
            }
            else {
                setS(se)
            }
        }
    }, [show])

    useEffect(() => {
        if (s == 0) {
            setShow(false)
            setS(-1)
        }
        else if (s > 0) {
            setTimeout(() => {
                setS(s - 1);
                localStorage.setItem(OTP_COUNTDOWN_KEY, s - 1)
            }, 1000)
        }
    }, [s])

    return <div style={{ textAlign: "right", fontStyle: "italic" }} className='text-primary'>
        {formatMessage({ defaultMessage: "OTP còn hiệu lực trong " })} &nbsp;{s}s
    </div>
}
export default DialogConnect