import axios from "axios";
import { Field, useFormikContext } from 'formik';
import React, { useCallback, useMemo, useRef } from 'react';
import { useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { useToasts } from 'react-toast-notifications';
import { InputVertical } from '../../../../../../_metronic/_partials/controls';
import { InputSelectAddons } from '../../../../../../_metronic/_partials/controls/forms/InputSelectAddons';
import { RadioGroup } from '../../../../../../_metronic/_partials/controls/forms/RadioGroup';
import { ReSelectVertical } from '../../../../../../_metronic/_partials/controls/forms/ReSelectVertical';
import { OPTIONS_LOGISTIC_PICKUP, OPTIONS_TYPE_DELIVERY } from '../../../order-manual/OrderManualHelper';
import { useOrderContext } from '../../OrderV2Context';
import { useOrderScript } from '../../OrderV2Script';
import { ORDER_V2_KEYS } from '../../scripts';
import useOrderV2, { OPTIONS_RULE_CHECK } from '../../useOrderV2';
import { WarningIcon } from '../../Icon';
import { getWeight } from '../../helpers';
import { TooltipWrapper } from '../../../../Finance/payment-reconciliation/common/TooltipWrapper';
import { ButtonFee } from "./TableTransportUnit";

const CancelToken = axios.CancelToken;
const MAX_LIST_SKU_NO_WEIGHT = 3
const ConfigUnit = ({ onReCaculateLogisticFee }) => {
    const refCancel = useRef();
    const { formatMessage } = useIntl()
    const { values, setFieldValue } = useFormikContext()
    const { setShippingType, loadingUploadFile, setLoadingUploadFile, getShippingUnit, loadingShippingUnit, optionsShippingUnit, variantsGift, variantsOrder, setIsRecalculateCod } = useOrderContext()
    const refInputFile = useRef();
    const { addToast } = useToasts()
    const user = useSelector(state => state.auth.user)
    const { scripts } = useOrderScript()
    const { clearLogistic } = useOrderV2()

    const [script_p_delivery_method,
        script_shipping_type,
        script_shipping_original_fee,
        script_shipping_carrier,
        script_weight,
        script_cod,
        disable_transport
    ] = useMemo(() => {
        return [
            scripts[ORDER_V2_KEYS.p_delivery_method],
            scripts[ORDER_V2_KEYS.shipping_type],
            scripts[ORDER_V2_KEYS.self_shipping_fee],
            scripts[ORDER_V2_KEYS.shipping_carrier],
            scripts[ORDER_V2_KEYS.package_weight_step2],
            scripts[ORDER_V2_KEYS.cod],
            scripts.disable_transport
        ]
    }, [scripts])

    const onResetLogistic = () => {
        if (values[script_shipping_type.name] == 1) return;
        resetLogistic()
    };

    const resetLogistic = () => {
        clearLogistic(setFieldValue, values)
    }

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
                setFieldValue('s3_document', res.data?.data.source);
            } else {
                addToast(formatMessage({ defaultMessage: 'Tải ảnh không thành công.' }), { appearance: 'error' });
            }
        } catch (error) {
            console.log(error);
            setLoadingUploadFile(false);
            addToast(formatMessage({ defaultMessage: 'Đã có lỗi xảy ra' }), { appearance: 'error' });
        }
    }, [user]);

    const listVariantSKUnoWeight = useMemo(() => {
        const __ = [...variantsGift, ...variantsOrder].filter(v => !getWeight(v)).map(_ => (_?.is_sc ? _?._sme_variant_linked : _?.variant)?.sku)
        return Array.from(new Set(__))
    }, [variantsGift, variantsOrder])

    return (
        <>
            <div className='mt-4 row'>
                {OPTIONS_TYPE_DELIVERY.some(o => o.value == values[script_shipping_type.name]) &&
                    <>
                        <div className="col-6">
                            <label className="col-form-label">{formatMessage({ defaultMessage: 'Kích thước kiện hàng' })} (cm)</label>
                            <div className="row">
                                <div className="col-4">
                                    <Field
                                        name={ORDER_V2_KEYS.package_length_step2}
                                        component={InputVertical}
                                        onFocusChangeValue={() => onResetLogistic()}
                                        placeholder={formatMessage({ defaultMessage: 'Chiều dài' })}
                                        label={""}
                                        disabled={disable_transport}
                                        type="number"
                                        customFeedbackLabel={' '}
                                    />
                                </div>
                                <div className="col-4">
                                    <Field
                                        name={ORDER_V2_KEYS.package_width_step2}
                                        component={InputVertical}
                                        onFocusChangeValue={() => onResetLogistic()}
                                        placeholder={formatMessage({ defaultMessage: 'Chiều rộng' })}
                                        label={""}
                                        disabled={disable_transport}
                                        type="number"
                                        customFeedbackLabel={' '}
                                    />
                                </div>
                                <div className="col-4">
                                    <Field
                                        name={ORDER_V2_KEYS.package_height_step2}
                                        component={InputVertical}
                                        onFocusChangeValue={() => onResetLogistic()}
                                        placeholder={formatMessage({ defaultMessage: 'Chiều cao' })}
                                        label={""}
                                        disabled={disable_transport}
                                        type="number"
                                        customFeedbackLabel={' '}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="col-6">
                            <label className="col-form-label d-flex align-items-center">
                                {script_weight?.label}{!!script_weight?.required && <span className='text-danger' > *</span>}
                                {!!listVariantSKUnoWeight.length &&
                                    <TooltipWrapper note={`SKU: ${listVariantSKUnoWeight.slice(0, MAX_LIST_SKU_NO_WEIGHT).join(", ")}${listVariantSKUnoWeight.length > MAX_LIST_SKU_NO_WEIGHT ? "..." : ""} chưa có trọng lượng, chú ý bổ sung trọng lượng cho các hàng hoá đó`}>
                                        <div><WarningIcon fill={"#CC8A00"} /></div>
                                    </TooltipWrapper>}
                            </label>
                            <Field
                                addOnRight={"kg"}
                                component={InputVertical}
                                customFeedbackLabel={' '}
                                decimalScale={2}
                                disabled={disable_transport}
                                name={script_weight?.name}
                                onFocusChangeValue={(value) => { onResetLogistic(); }}
                                placeholder={script_weight?.placeholder}
                                required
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
                                isDisabled={disable_transport}
                                label={formatMessage({ defaultMessage: 'Quy định kiểm hàng' })}
                                name="shipping_rule_check"
                                options={OPTIONS_RULE_CHECK}
                                placeholder={formatMessage({ defaultMessage: 'Chọn quy định kiểm hàng' })}
                            />
                        </div>
                        <div className="col-6">
                            <Field
                                component={ReSelectVertical}
                                isFormGroup={false}
                                customFeedbackLabel={' '}
                                isClearable={true}
                                isDisabled={disable_transport}
                                label={script_p_delivery_method?.label}
                                name={script_p_delivery_method?.name}
                                onChanged={(option) => { setFieldValue('p_delivery_method', option) }}
                                options={OPTIONS_LOGISTIC_PICKUP}
                                required={script_p_delivery_method?.required}
                            />
                        </div>
                       <div className="col-6">
                            <Field
                                component={InputVertical}
                                customFeedbackLabel={' '}
                                decimalScale={2}
                                disabled={disable_transport}
                                name={script_cod?.name}
                                onFocusChangeValue={(value) => { onResetLogistic(); }}
                                placeholder={script_cod?.placeholder}
                                required
                                label={formatMessage({ defaultMessage: 'COD' })}
                                onChanged = {(value) => {
                                    setFieldValue(ORDER_V2_KEYS.cod, value)
                                }}
                                type="number"
                            />
                        </div>
                    </>
                }
            </div>
            <div className='d-flex w-100 justify-content-between'>
                <div className="d-flex">
                    <div className="my-2" style={{ lineHeight: "38px" }}>{script_shipping_type.label}</div>
                    <Field
                        name={script_shipping_type.name}
                        label=''
                        component={RadioGroup}
                        customFeedbackLabel={" "}
                        disabled={disable_transport}
                        onChangeState={(value) => {
                            console.log(values[script_shipping_type.name])
                            if (!value) {
                                setShippingType(+OPTIONS_TYPE_DELIVERY[0].value)
                            } else {
                                setShippingType(value)
                            }
                            // const shipping_config_fee = values[ORDER_V2_KEYS.shipping_config_fee]
                            // setFieldValue(ORDER_V2_KEYS.self_shipping_fee, shipping_config_fee || 0)
                            resetLogistic()
                        }}
                        options={OPTIONS_TYPE_DELIVERY}
                        itemClassname={'mb-0'}
                        className={'d-flex align-items-center mb-0 ml-5'}
                    />
                </div>
                {/* <div className='d-flex justify-content-end mb-4' style={{ height: 38 }}>
                    {!values?.reCaculateFee && values[ORDER_V2_KEYS.shipping_type] == OPTIONS_TYPE_DELIVERY[1].value && <ButtonFee onReCaculateLogisticFee={onReCaculateLogisticFee} />}
                </div> */}
            </div>
            {values[script_shipping_type.name] == OPTIONS_TYPE_DELIVERY[0].value &&
                <div className='row pt-2' style={{ borderTop: "1px solid  #00000026" }}>
                    <div className="col-6">
                        <Field
                            component={ReSelectVertical}
                            customFeedbackLabel={' '}
                            isDisabled={disable_transport}
                            isLoading={loadingShippingUnit}
                            label={script_shipping_carrier?.label}
                            name={script_shipping_carrier?.name}
                            onFocus={() => { getShippingUnit() }}
                            options={optionsShippingUnit}
                            placeholder={script_shipping_carrier?.placeholder}
                            required={script_shipping_carrier?.required}
                        />
                    </div>
                    <div className="col-6">
                        <Field
                            name={script_shipping_original_fee?.name}
                            component={InputSelectAddons}
                            type="number"
                            disabled={disable_transport}
                            disableUnit={disable_transport}
                            placeholder={script_shipping_original_fee?.placeholder}
                            label={script_shipping_original_fee?.label}
                            customFeedbackLabel={' '}
                            clearUnit={true}
                            required={false}
                            onChange={(_price) => {
                                // if (values?.fixed_shipping_fee_value !== undefined) {
                                //     const v = _price - values?.fixed_shipping_fee_value
                                //     setFieldValue(ORDER_V2_KEYS.shipping_discount_seller_fee, v)
                                //     setFieldValue(ORDER_V2_KEYS.shipping_discount_seller_fee_percent, _price == 0 ? 0 : Math.round(v / _price * 100))
                                // }
                                if (values?.[ORDER_V2_KEYS.has_shipping_config_fee] == 0) {
                                    setFieldValue(ORDER_V2_KEYS.shipping_config_fee, _price)
                                }
                                setIsRecalculateCod(true)
                            }}
                        />
                    </div>
                    <div className="col-6">
                        <Field
                            name="tracking_number"
                            component={InputVertical}
                            disabled={disable_transport}
                            placeholder={formatMessage({ defaultMessage: 'Nhập mã vận đơn' })}
                            label={formatMessage({ defaultMessage: 'Mã vận đơn' })}
                            customFeedbackLabel={' '}
                            countChar
                            maxChar={20}
                            maxLength={20}
                        />
                    </div>
                    <div className="col-6">
                        <label className="col-form-label">{formatMessage({ defaultMessage: 'Phiếu vận đơn' })}</label>
                        <div className="d-flex align-items-center">
                            <input
                                ref={refInputFile}
                                style={{ display: 'none' }}
                                multiple
                                type="file"
                                accept=".pdf"
                                disabled={disable_transport}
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
                            {!!values[`s3_document`] ? (
                                <div className="d-flex align-items-center text-info">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-file-earmark-pdf" viewBox="0 0 16 16">
                                        <path d="M14 14V4.5L9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2M9.5 3A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5z" />
                                        <path d="M4.603 14.087a.8.8 0 0 1-.438-.42c-.195-.388-.13-.776.08-1.102.198-.307.526-.568.897-.787a7.7 7.7 0 0 1 1.482-.645 20 20 0 0 0 1.062-2.227 7.3 7.3 0 0 1-.43-1.295c-.086-.4-.119-.796-.046-1.136.075-.354.274-.672.65-.823.192-.077.4-.12.602-.077a.7.7 0 0 1 .477.365c.088.164.12.356.127.538.007.188-.012.396-.047.614-.084.51-.27 1.134-.52 1.794a11 11 0 0 0 .98 1.686 5.8 5.8 0 0 1 1.334.05c.364.066.734.195.96.465.12.144.193.32.2.518.007.192-.047.382-.138.563a1.04 1.04 0 0 1-.354.416.86.86 0 0 1-.51.138c-.331-.014-.654-.196-.933-.417a5.7 5.7 0 0 1-.911-.95 11.7 11.7 0 0 0-1.997.406 11.3 11.3 0 0 1-1.02 1.51c-.292.35-.609.656-.927.787a.8.8 0 0 1-.58.029m1.379-1.901q-.25.115-.459.238c-.328.194-.541.383-.647.547-.094.145-.096.25-.04.361q.016.032.026.044l.035-.012c.137-.056.355-.235.635-.572a8 8 0 0 0 .45-.606m1.64-1.33a13 13 0 0 1 1.01-.193 12 12 0 0 1-.51-.858 21 21 0 0 1-.5 1.05zm2.446.45q.226.245.435.41c.24.19.407.253.498.256a.1.1 0 0 0 .07-.015.3.3 0 0 0 .094-.125.44.44 0 0 0 .059-.2.1.1 0 0 0-.026-.063c-.052-.062-.2-.152-.518-.209a4 4 0 0 0-.612-.053zM8.078 7.8a7 7 0 0 0 .2-.828q.046-.282.038-.465a.6.6 0 0 0-.032-.198.5.5 0 0 0-.145.04c-.087.035-.158.106-.196.283-.04.192-.03.469.046.822q.036.167.09.346z" />
                                    </svg>
                                    <span className="ml-2" onClick={() => {
                                        if (!disable_transport)
                                            saveAs(values[`s3_document`], `Phieu_van_don`)
                                    }}>{values[`s3_document`]}</span>
                                </div>
                            ) : (
                                <button
                                    className="btn btn-primary d-flex align-items-center justify-content-center"
                                    style={{ minWidth: 100 }}
                                    disabled={disable_transport}
                                    onClick={() => {
                                        if (!disable_transport)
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
                        {!!values[`s3_document`] && (
                            <div className="d-flex align-items-center mt-2 text-primary">
                                <span
                                    className="cursor-pointer"
                                    onClick={() => {
                                        if (!disable_transport)
                                            refInputFile.current.click()
                                    }}
                                >
                                    {formatMessage({ defaultMessage: 'Thay đổi' })}
                                </span>
                                <span
                                    className="ml-4 cursor-pointer"
                                    onClick={() => {
                                        if (!disable_transport)
                                            setFieldValue('s3_document', null)
                                    }}
                                >
                                    {formatMessage({ defaultMessage: 'Xóa' })}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            }
        </>
    )
}

export default ConfigUnit