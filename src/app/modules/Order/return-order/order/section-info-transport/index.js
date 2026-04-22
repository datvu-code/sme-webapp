import React, { useCallback, useMemo, useRef, useState } from 'react'
import { Card, CardBody, InputVertical, TextArea } from '../../../../../../_metronic/_partials/controls'
import { useIntl } from 'react-intl'
import { Field, useFormikContext } from 'formik'
import { have_transport, ORDER_RETURNED_SCRIPT, ORDER_RETURNED_KEYS, key_price_return, key_quantity_return } from '../order-returned-script'
import { RadioGroup } from '../../../../../../_metronic/_partials/controls/forms/RadioGroup'
import { useOrderReturnedScript } from '../OrderReturnedScript'
import { BY_BUYER, BY_SELLER, BY_SHIPPING_CARRIER, OPTIONS_SHIPPING_CHOOSEN_BY, OPTIONS_SHIPPING_FEE_BY, TYPE_RETURN_MONEY_ONLY, MAX_CHAR, RETURN_STATUS } from '../order-returned-helper'
import { ReSelectVertical } from '../../../../../../_metronic/_partials/controls/forms/ReSelectVertical'
import { useToasts } from 'react-toast-notifications'
import { useOrderReturnedContext } from '../OrderReturnedContext'
import { useSelector } from 'react-redux'
import axios from 'axios'
import { OPTIONS_RULE_CHECK } from '../../../order-v2/useOrderV2'
import { OPTIONS_LOGISTIC_PICKUP } from '../../../order-manual/OrderManualHelper'
import { CloseIcon } from '../../../order-v2/Icon'
import { useLazyQuery, useMutation } from '@apollo/client'
import mutate_coGetLogisticServices from '../../../../../../graphql/mutate_coGetLogisticServices'
import query_prvListProvider2 from '../../../../../../graphql/query_prvListProvider2'
import { getHeight, getLength, getWeight, getWidth } from '../../../order-v2/helpers'
import { customer_recipient_address } from '../../../order-v2/scripts'
import { saveAs } from 'file-saver';
import OrderReturnTransportUnit from './OrderReturnTransportUnit'
import useOrderReturnedSchema from '../useOrderReturnedSchema'
import { CancelLogisticAlert } from '../../../order-v2/ModalAlert'
import AuthorizationWrapper from '../../../../../../components/AuthorizationWrapper'
const CancelToken = axios.CancelToken;

const SectionInfoTransport = () => {
    const { formatMessage } = useIntl()
    const { scripts } = useOrderReturnedScript()
    const { setFieldValue, values, setFieldTouched } = useFormikContext()
    const { clearLogistic } = useOrderReturnedSchema()
    const { loadingUploadFile, setLoadingUploadFile, getShippingUnit, loadingShippingUnit, optionsShippingUnit, variantsOrder, variantsGift } = useOrderReturnedContext()
    const refInputFile = useRef();
    const { addToast } = useToasts()
    const user = useSelector(state => state.auth.user)
    const refCancel = useRef();
    const [logistics, setLogistics] = useState([]);
    const [getLogisticServices] = useMutation(mutate_coGetLogisticServices);
    const [loadingCheckLogisticFee, setLoadingCheckLogisticFee] = useState(false);
    const items = useMemo(() => [...variantsOrder, ...variantsGift], [variantsOrder, variantsGift]);
    const [noteType, setNoteType] = useState(ORDER_RETURNED_SCRIPT.shipping_sme_note); // shipping_sme_note | shipping_message_to_seller
    const [alert, setAlert] = useState(null)
    const check_enable_cancel_transport = scripts?.check_enable_cancel_transport;

    const [getPrvProvider, { loading: loadingListProvider }] = useLazyQuery(query_prvListProvider2, {
        fetchPolicy: 'cache-and-network',
        variables: {
            list_category_code: ['logistic']
        }
    });

    const [script_shipping_chosen_by,
        script_shipping_discount_seller_fee,
        script_length,
        script_width,
        script_height,
        script_weight,
        script_shipping_rule_check,
        script_p_delivery_method,
        script_shipping_carrier,
        script_shipping_original_fee,
        script_tracking_number,
        script_s3_document,
        script_paid_shipping_fee,
        script_shipping_sme_note,
        script_shipping_message_to_seller,
        script_shipping_fee_by] = useMemo(() => {
            return [scripts[ORDER_RETURNED_SCRIPT.shipping_chosen_by],
            scripts[ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee],
            scripts[ORDER_RETURNED_SCRIPT.length],
            scripts[ORDER_RETURNED_SCRIPT.width],
            scripts[ORDER_RETURNED_SCRIPT.height],
            scripts[ORDER_RETURNED_SCRIPT.weight],
            scripts[ORDER_RETURNED_SCRIPT.shipping_rule_check],
            scripts[ORDER_RETURNED_SCRIPT.p_delivery_method],
            scripts[ORDER_RETURNED_SCRIPT.shipping_carrier],
            scripts[ORDER_RETURNED_SCRIPT.shipping_original_fee],
            scripts[ORDER_RETURNED_SCRIPT.tracking_number],
            scripts[ORDER_RETURNED_SCRIPT.s3_document],
            scripts[ORDER_RETURNED_SCRIPT.paid_shipping_fee],
            scripts[ORDER_RETURNED_SCRIPT.shipping_sme_note],
            scripts[ORDER_RETURNED_SCRIPT.shipping_message_to_seller],
            scripts[ORDER_RETURNED_SCRIPT.shipping_fee_by]
            ]
        }, [scripts])

    const onUploadFile = useCallback(async (file) => {
        try {
            setLoadingUploadFile(true);
            let formData = new FormData();
            formData.append('type', 'file')
            formData.append('file', file, file.name || 'file.jpg')
            let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData, {
                isSubUser: user?.is_subuser,
                cancelToken: new CancelToken(function executor(c) {
                    refCancel.current = c;
                }),
            })

            setLoadingUploadFile(false);
            if (res.data?.success) {
                setFieldValue(script_s3_document.name, res.data?.data.source);
            } else {
                addToast(formatMessage({ defaultMessage: 'Tải ảnh không thành công.' }), { appearance: 'error' });
            }
        } catch (error) {
            console.log(error);
            setLoadingUploadFile(false);
            addToast(formatMessage({ defaultMessage: 'Đã có lỗi xảy ra' }), { appearance: 'error' });
        }
    }, [user]);

    const messWarningFee = useMemo(() => {
        let messWarning = [];
        let required_quantity = false;

        if (!items?.length) {
            messWarning.push(formatMessage({ defaultMessage: "Sản phẩm/quà" }))
        }

        items?.forEach(item => {
            const variant = item?.variant
            const order_item_id = item?.order_item_id
            const is_gift = variant?.is_gift
            const quantity_key = key_quantity_return(is_gift, variant?.id, order_item_id)
            if (!values[quantity_key]) {
                setTimeout(() => {
                    setFieldTouched(quantity_key, true, true)
                }, 10)
                required_quantity = true
            }
        });

        if (required_quantity) {
            messWarning.push(formatMessage({ defaultMessage: "Số lượng sản phẩm/quà" }))
        }

        const smeWh = values[ORDER_RETURNED_SCRIPT.sme_warehouse_id]
        const customerRecipientAddress = values[customer_recipient_address];
        const is_new = customerRecipientAddress?.is_new
        const district = customerRecipientAddress?.district_code
        const province = customerRecipientAddress?.province_code
        const wards = customerRecipientAddress?.ward_code
        const phone = customerRecipientAddress?.phone
        const weight_key = script_weight.name
        const weight = values[weight_key]

        if ((!is_new && !district) || !province || (!wards && district !== '755')) {
            messWarning.push(`Địa chỉ giao hàng`);
        }

        if (!phone) {
            messWarning.push(`Số điện thoại người nhận`);
        }

        if (!smeWh) {
            messWarning.push(`Địa chỉ lấy hàng`);
        }

        if (!weight) {
            setTimeout(() => {
                setFieldTouched(weight_key, true, true)
            }, 10)
            messWarning.push(`Trọng lượng kiện hàng`);
        }

        return messWarning;
    }, [values, items, script_weight.name, formatMessage, setFieldTouched]);

    const getPayload = () => {
        let totalAmount = 0;
        const order_items = items?.map(item => {
            const variant = item?.variant
            const isSc = !!item?.is_sc
            const order_item_id = item?.order_item_id
            const is_gift = variant?.is_gift
            totalAmount += (values[key_price_return(is_gift, variant?.id, order_item_id)] * values[key_quantity_return(is_gift, variant?.id, order_item_id)])
            const product_name = isSc ? variant?.product?.name : variant?.sme_catalog_product?.name
            return {
                product_name: product_name || "",
                weight: Number((getWeight(item) / 1000).toFixed(2)),
                quantity_purchased: values[key_quantity_return(is_gift, variant?.id, order_item_id)],
                length: Number(getLength(item)),
                width: Number(getWidth(item)),
                height: Number(getHeight(item)),
                original_price: Number(variant?.price || 0),
            }
        })
        const customerRecipientAddress = values[customer_recipient_address];
        const variables = {
            goods_value: 0, // OrderReturn không có COD
            height: values[script_height.name] || null,
            item_value: totalAmount,
            length: values[script_length.name] || null,
            order_items,
            pick_date: values['pick_shift']?.date,
            pick_time_slot_id: values['pick_shift']?.id,
            pick_work_shift: values['pick_shift']?.pick_work_shift,
            ref_order_id: values[ORDER_RETURNED_SCRIPT.ref_return_id],
            sender: {
                district: customerRecipientAddress?.district_code,
                province: customerRecipientAddress?.province_code,
                wards: customerRecipientAddress?.ward_code,
                short_address: '',
                full_address: customerRecipientAddress?.address,
                is_new: customerRecipientAddress?.is_new,
            },
            receiver: {
                district: values[ORDER_RETURNED_SCRIPT.sme_warehouse_id]?.district_code,
                province: values[ORDER_RETURNED_SCRIPT.sme_warehouse_id]?.province_code,
                wards: values[ORDER_RETURNED_SCRIPT.sme_warehouse_id]?.ward_code,
                phone: values[ORDER_RETURNED_SCRIPT.sme_warehouse_id]?.contact_phone,
                short_address: values[ORDER_RETURNED_SCRIPT.sme_warehouse_id]?.address,
                full_address: values[ORDER_RETURNED_SCRIPT.sme_warehouse_id]?.address,
            },
            shipping_service: values['service_logistic']?.code,
            system_code: values['service_logistic']?.provider_system_code,
            weight: +values[script_weight.name] || 0,
            width: values[script_width.name] || null,
        }
        return variables
    }

    const onReCaculateLogisticFee = async (re) => {
        try {
            if (messWarningFee.length) {
                addToast(`Bạn vui lòng điền đủ thông tin (${messWarningFee?.join(', ')}) để tính phí vận chuyển.`, { appearance: "error" })
                return;
            }
            const variables = getPayload()
            if (re)
                setFieldValue(ORDER_RETURNED_SCRIPT.recalculate_fee, false);
            setLogistics([]);
            setLoadingCheckLogisticFee(true)
            setFieldValue("insuranceFee", null)
            setFieldValue("service_logistic", null)
            setFieldValue('pick_shift', null)
            setFieldValue('delivery_appointment', null)
            if (!!values?.current_logistic)
                setFieldValue('current_logistic', null)
            if (values?.status == RETURN_STATUS.REQUESTED && values?.status == RETURN_STATUS.JUDGING) {
                setFieldValue(ORDER_RETURNED_SCRIPT.shipping_discount_seller_fee, 0);
            }
            setFieldValue(ORDER_RETURNED_SCRIPT.shipping_original_fee, 0)
            const { data: listProviders } = await getPrvProvider()
            let _logistics = []
            let err = null
            const totalProviders = (listProviders?.prvListProvider?.data || []).length;
            let check = 0;
            for (let prv of (listProviders?.prvListProvider?.data || [])) {
                const providerId = prv?.id;
                getLogisticServices({
                    variables: { ...variables, logistics_provider_id: providerId }
                }).then(({ data }) => {
                    check++;
                    if (check === totalProviders) setLoadingCheckLogisticFee(false)
                    if (data?.coGetLogisticServices?.success) {
                        _logistics = [..._logistics, ...data?.coGetLogisticServices?.logistics]
                        setLogistics(_logistics)
                    }
                    else {
                        err = data?.coGetLogisticServices?.message || formatMessage({ defaultMessage: 'Có lỗi xảy ra, xin vui lòng thử lại' })
                    }
                });
            }
            if (err) addToast(err || formatMessage({ defaultMessage: 'Có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: 'error' });
        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: 'error' });
        }
    };

    const onResetLogistic = () => {
        if (script_shipping_chosen_by.name == BY_BUYER || script_shipping_chosen_by.name == BY_SELLER) return;
        resetLogistic()
    };

    const resetLogistic = () => {
        clearLogistic(setFieldValue, values)
    }
    const disable_transport = scripts.disable_transport
    return (
        <Card>
            <CardBody>
                <div className='d-flex align-items-center justify-content-between'>
                    <h5>{formatMessage({ defaultMessage: "Vận chuyển" })}</h5>
                    {!!check_enable_cancel_transport ? (
                        <AuthorizationWrapper keys={['order_return_cancel_logistic_order']}>
                            <button
                                className="btn btn-secondary w-100px"
                                onClick={() => setAlert(true)}
                            >
                                {formatMessage({ defaultMessage: "Sửa" })}
                            </button>
                        </AuthorizationWrapper>
                    ) : (
                        !disable_transport &&
                        (!values[have_transport] ? (
                            <button
                                className="btn btn-primary"
                                disabled={values[ORDER_RETURNED_SCRIPT.return_type] === TYPE_RETURN_MONEY_ONLY}
                                onClick={() => {
                                    setFieldValue(have_transport, true);
                                    setFieldValue('__changed__', true);
                                }}
                            >
                                {formatMessage({ defaultMessage: "Thêm vận chuyển" })}
                            </button>
                        ) : (
                            <div
                                className="d-flex cursor-pointer align-items-center justify-content-center"
                                style={{ height: "38px", width: "38px" }}
                                onClick={() => {
                                    setFieldValue(have_transport, false);
                                    onResetLogistic();
                                }}
                            >
                                <CloseIcon />
                            </div>
                        ))
                    )}
                  
                </div>
                {!!values[have_transport] && <>
                    <div className='mt-4' >
                        <div className="my-2" style={{ lineHeight: "38px" }}>{script_shipping_chosen_by.label}</div>
                        <Field
                            name={script_shipping_chosen_by.name}
                            label=''
                            component={RadioGroup}
                            customFeedbackLabel={" "}
                            disabled={script_shipping_chosen_by.disable}
                            onChangeState={(value) => {
                                if (!value) {
                                    setFieldValue(script_shipping_chosen_by.name, OPTIONS_SHIPPING_CHOOSEN_BY[0].value)
                                } else {
                                    setFieldValue(script_shipping_chosen_by.name, value)
                                }
                                resetLogistic()
                                setFieldValue('__changed__', true)
                            }}
                            options={OPTIONS_SHIPPING_CHOOSEN_BY}
                            itemClassname={'mb-0'}
                            className={'d-flex align-items-center mb-0'}
                        />
                    </div>
                    <div className='mt-4 row' >
                        {values[script_shipping_chosen_by.name] == BY_BUYER &&
                            <div className='col-6'>
                                <Field
                                        name={script_shipping_original_fee?.name}
                                        component={InputVertical}
                                        type="number"
                                        addOnRight={'đ'}
                                        disabled={script_shipping_original_fee.disable}
                                        placeholder={script_shipping_original_fee?.placeholder}
                                        label={script_shipping_original_fee?.label}
                                        customFeedbackLabel={' '}
                                        clearUnit={true}
                                        required={script_shipping_original_fee.required}
                                        onFocusChangeValue={(value) => {
                                            setFieldValue('__changed__', true)
                                            setFieldValue(script_shipping_original_fee?.name, Number(value) || 0);
                                        }}
                                    />
                            </div>}
                        {(values[script_shipping_chosen_by.name] == BY_SELLER || values[script_shipping_chosen_by.name] == BY_SHIPPING_CARRIER) &&
                            <>
                                <div className="col-6">
                                    <label className="col-form-label">{formatMessage({ defaultMessage: 'Kích thước kiện hàng' })} (cm)</label>
                                    <div className="row">
                                        <div className="col-4">
                                            <Field
                                                name={script_length.name}
                                                component={InputVertical}
                                                placeholder={formatMessage({ defaultMessage: 'Chiều dài' })}
                                                label={""}
                                                onFocusChangeValue={() => onResetLogistic()}
                                                disabled={script_length.disable}
                                                type="number"
                                                customFeedbackLabel={' '}
                                            />
                                        </div>
                                        <div className="col-4">
                                            <Field
                                                name={script_width.name}
                                                component={InputVertical}
                                                placeholder={formatMessage({ defaultMessage: 'Chiều rộng' })}
                                                label={""}
                                                onFocusChangeValue={() => onResetLogistic()}
                                                disabled={script_width.disable}
                                                type="number"
                                                customFeedbackLabel={' '}
                                            />
                                        </div>
                                        <div className="col-4">
                                            <Field
                                                name={script_height.name}
                                                component={InputVertical}
                                                placeholder={formatMessage({ defaultMessage: 'Chiều cao' })}
                                                label={""}
                                                onFocusChangeValue={() => onResetLogistic()}
                                                disabled={script_height.disable}
                                                type="number"
                                                customFeedbackLabel={' '}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <label className="col-form-label d-flex align-items-center">
                                        {script_weight?.label}{!!script_weight?.required && <span className='text-danger' > *</span>}
                                    </label>
                                    <Field
                                        addOnRight={"kg"}
                                        component={InputVertical}
                                        customFeedbackLabel={' '}
                                        decimalScale={2}
                                        onFocusChangeValue={() => onResetLogistic()}
                                        disabled={script_weight.disable}
                                        name={script_weight?.name}
                                        placeholder={script_weight?.placeholder}
                                        required={script_weight.required}
                                        type="number"
                                    />
                                </div>
                                <div className="col-6">
                                    <Field
                                        // required
                                        component={ReSelectVertical}
                                        customFeedbackLabel={' '}
                                        isClearable={true}
                                        isFormGroup={false}
                                        isDisabled={script_shipping_rule_check.disable}
                                        label={script_shipping_rule_check.label}
                                        name={script_shipping_rule_check.name}
                                        options={OPTIONS_RULE_CHECK}
                                        required={script_shipping_rule_check.required}
                                        hideText={script_shipping_rule_check.placeholder}
                                    />
                                </div>
                                <div className="col-6">
                                    <Field
                                        component={ReSelectVertical}
                                        isFormGroup={false}
                                        customFeedbackLabel={' '}
                                        isClearable={true}
                                        isDisabled={script_p_delivery_method.disable}
                                        label={script_p_delivery_method?.label}
                                        name={script_p_delivery_method?.name}
                                        options={OPTIONS_LOGISTIC_PICKUP}
                                        required={script_p_delivery_method.required}
                                        hideText={script_p_delivery_method.placeholder}
                                    />
                                </div>
                            </>
                        }
                        {(values[script_shipping_chosen_by.name] == BY_SELLER) && (
                            <>
                                <div className='col-12 pt-2' style={{ borderTop: "1px solid  #00000026" }} />
                                <div className="col-6">
                                    <Field
                                        component={ReSelectVertical}
                                        customFeedbackLabel={' '}
                                        isFormGroup={false}
                                        isDisabled={script_shipping_carrier.disable}
                                        isLoading={loadingShippingUnit}
                                        label={script_shipping_carrier?.label}
                                        name={script_shipping_carrier?.name}
                                        onFocus={() => { getShippingUnit() }}
                                        options={optionsShippingUnit}
                                        placeholder={script_shipping_carrier?.placeholder}
                                        required={script_shipping_carrier?.required}
                                        hideText={script_shipping_carrier.placeholder}
                                    />
                                </div>
                                <div className="col-6">
                                    <Field
                                        name={script_tracking_number.name}
                                        component={InputVertical}
                                        disabled={script_tracking_number.disable}
                                        placeholder={script_tracking_number.placeholder}
                                        label={script_tracking_number.label}
                                        customFeedbackLabel={' '}
                                        countChar
                                        maxChar={20}
                                        maxLength={20}
                                    />
                                </div>
                                <div className="col-6">
                                    <Field
                                        name={script_shipping_original_fee?.name}
                                        component={InputVertical}
                                        type="number"
                                        addOnRight={'đ'}
                                        disabled={script_shipping_original_fee.disable}
                                        placeholder={script_shipping_original_fee?.placeholder}
                                        label={script_shipping_original_fee?.label}
                                        customFeedbackLabel={' '}
                                        clearUnit={true}
                                        required={script_shipping_original_fee.required}
                                        onFocusChangeValue={(value) => {
                                            setFieldValue('__changed__', true)
                                            setFieldValue(script_shipping_original_fee?.name, Number(value) || 0);
                                        }}
                                    />
                                </div>
                                <div className="col-6">
                                    <Field
                                        component={ReSelectVertical}
                                        customFeedbackLabel={' '}
                                        isFormGroup={false}
                                        isDisabled={script_shipping_fee_by.disable}
                                        label={script_shipping_fee_by?.label}
                                        name={script_shipping_fee_by?.name}
                                        options={OPTIONS_SHIPPING_FEE_BY}
                                        placeholder={script_shipping_fee_by?.placeholder}
                                        hideText={script_shipping_fee_by.placeholder}
                                    />
                                </div>
                               
                                <div className="col-6">
                                    <div className="d-flex align-items-center">
                                        <input
                                            ref={refInputFile}
                                            style={{ display: 'none' }}
                                            multiple
                                            type="file"
                                            accept=".pdf"
                                            disabled={script_s3_document.disable}
                                            onChange={async e => {
                                                let _file = e.target.files[0];
                                                if (_file.size > 2 * 1024 * 1024) {
                                                    addToast(formatMessage({ defaultMessage: 'Phiếu vận đơn tối đa 2MB.' }), { appearance: 'error' });
                                                    return;
                                                }
                                                refInputFile.current.value = null;
                                                onUploadFile(_file);
                                            }}
                                        />
                                        {!!values[script_s3_document.name] ? (
                                            <div className="d-flex align-items-center text-info">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-file-earmark-pdf" viewBox="0 0 16 16">
                                                    <path d="M14 14V4.5L9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2M9.5 3A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5z" />
                                                    <path d="M4.603 14.087a.8.8 0 0 1-.438-.42c-.195-.388-.13-.776.08-1.102.198-.307.526-.568.897-.787a7.7 7.7 0 0 1 1.482-.645 20 20 0 0 0 1.062-2.227 7.3 7.3 0 0 1-.43-1.295c-.086-.4-.119-.796-.046-1.136.075-.354.274-.672.65-.823.192-.077.4-.12.602-.077a.7.7 0 0 1 .477.365c.088.164.12.356.127.538.007.188-.012.396-.047.614-.084.51-.27 1.134-.52 1.794a11 11 0 0 0 .98 1.686 5.8 5.8 0 0 1 1.334.05c.364.066.734.195.96.465.12.144.193.32.2.518.007.192-.047.382-.138.563a1.04 1.04 0 0 1-.354.416.86.86 0 0 1-.51.138c-.331-.014-.654-.196-.933-.417a5.7 5.7 0 0 1-.911-.95 11.7 11.7 0 0 0-1.997.406 11.3 11.3 0 0 1-1.02 1.51c-.292.35-.609.656-.927.787a.8.8 0 0 1-.58.029m1.379-1.901q-.25.115-.459.238c-.328.194-.541.383-.647.547-.094.145-.096.25-.04.361q.016.032.026.044l.035-.012c.137-.056.355-.235.635-.572a8 8 0 0 0 .45-.606m1.64-1.33a13 13 0 0 1 1.01-.193 12 12 0 0 1-.51-.858 21 21 0 0 1-.5 1.05zm2.446.45q.226.245.435.41c.24.19.407.253.498.256a.1.1 0 0 0 .07-.015.3.3 0 0 0 .094-.125.44.44 0 0 0 .059-.2.1.1 0 0 0-.026-.063c-.052-.062-.2-.152-.518-.209a4 4 0 0 0-.612-.053zM8.078 7.8a7 7 0 0 0 .2-.828q.046-.282.038-.465a.6.6 0 0 0-.032-.198.5.5 0 0 0-.145.04c-.087.035-.158.106-.196.283-.04.192-.03.469.046.822q.036.167.09.346z" />
                                                </svg>
                                                <span className="ml-2" onClick={() => {
                                                    if (!script_s3_document.disable)
                                                        saveAs(values[script_s3_document.name], `Phieu_van_don`)
                                                }}>{values[script_s3_document.name]}</span>
                                            </div>
                                        ) : (<button
                                            className="btn btn-primary d-flex align-items-center justify-content-center"
                                            style={{ minWidth: 100 }}
                                            disabled={script_s3_document.disable}
                                            onClick={() => {
                                                if (!script_s3_document.disable)
                                                    refInputFile.current.click()
                                            }}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="mr-2 bi bi-upload" viewBox="0 0 16 16">
                                                <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5" />
                                                <path d="M7.646 1.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 2.707V11.5a.5.5 0 0 1-1 0V2.707L5.354 4.854a.5.5 0 1 1-.708-.708z" />
                                            </svg>
                                            <span>{formatMessage({ defaultMessage: 'Tải file' })}</span>
                                        </button>
                                        )}
                                        {loadingUploadFile && <div className='ml-4'>
                                            <span className="spinner spinner-primary" />
                                        </div>}
                                    </div>
                                    {!!values[script_s3_document.name] && (
                                        <div className="d-flex align-items-center mt-2 text-primary">
                                            <span
                                                className="cursor-pointer"
                                                onClick={() => {
                                                    if (!script_s3_document.disable)
                                                        refInputFile.current.click()
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: 'Thay đổi' })}
                                            </span>
                                            <span
                                                className="ml-4 cursor-pointer"
                                                onClick={() => {
                                                    if (!script_s3_document.disable)
                                                        setFieldValue(script_s3_document.name, null)
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: 'Xóa' })}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                        {values[script_shipping_chosen_by.name] == BY_SHIPPING_CARRIER && (

                            <div className="col-6">
                                <Field
                                    component={ReSelectVertical}
                                    customFeedbackLabel={' '}
                                    isFormGroup={false}
                                    isDisabled={script_shipping_fee_by.disable}
                                    label={script_shipping_fee_by?.label}
                                    name={script_shipping_fee_by?.name}
                                    options={OPTIONS_SHIPPING_FEE_BY}
                                    placeholder={script_shipping_fee_by?.placeholder}
                                    hideText={script_shipping_fee_by.placeholder}
                                />
                            </div>

                        )}

                    </div>
                    {values[script_shipping_chosen_by.name] == BY_SHIPPING_CARRIER && (
                        <OrderReturnTransportUnit
                            loadingListProvider={loadingListProvider}
                            onReCaculateLogisticFee={onReCaculateLogisticFee}
                            logistics={logistics}
                            loadingCheckLogisticFee={loadingCheckLogisticFee}
                            messWarningFee={messWarningFee}
                            getPayload={getPayload}
                        />
                    )}

                </>}
                {!!alert && <CancelLogisticAlert
                    isAlert={alert}
                    source_id={values[ORDER_RETURNED_SCRIPT.source_id]}
                    source_type={values[ORDER_RETURNED_SCRIPT.source_type]}
                    showAlert={setAlert}
                    onHide={(res) => {
                        if (!!res) {
                            clearLogistic(setFieldValue, values)
                        }
                        setAlert(null)
                    }}
                />}
            </CardBody>
        </Card>
    )
}

export default SectionInfoTransport