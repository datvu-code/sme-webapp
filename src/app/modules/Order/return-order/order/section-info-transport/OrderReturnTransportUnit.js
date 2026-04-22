import { useLazyQuery } from '@apollo/client'
import { Field, useFormikContext } from 'formik'
import React from 'react'
import { useIntl } from 'react-intl'
import Select from 'react-select'
import { useToasts } from 'react-toast-notifications'
import { Checkbox } from '../../../../../../_metronic/_partials/controls'
import { ReSelectVertical } from '../../../../../../_metronic/_partials/controls/forms/ReSelectVertical'
import query_coDeliveryAppointment from '../../../../../../graphql/query_coDeliveryAppointment'
import query_coGetPickShift from '../../../../../../graphql/query_coGetPickShift'
import { INSURANCE_FEE, formatNumberToCurrency } from '../../../../../../utils'
import { TooltipWrapper } from '../../../../Finance/payment-reconciliation/common/TooltipWrapper'
import { KEY_GHN, KEY_GHTK, KEY_JNT, KEY_VTP, OPTIONS_LOGISTIC_PICKUP, OPTIONS_TYPE_DELIVERY } from '../../../order-manual/OrderManualHelper'
import { ORDER_RETURNED_SCRIPT } from '../order-returned-script'
import { useOrderReturnedScript } from '../OrderReturnedScript'
import { BY_SHIPPING_CARRIER } from '../order-returned-helper'

const OrderReturnTransportUnit = ({ onReCaculateLogisticFee, loadingListProvider, logistics, loadingCheckLogisticFee, messWarningFee, getPayload }) => {
    const { formatMessage } = useIntl()
    const { values, setFieldValue, setValues } = useFormikContext()
    const { scripts } = useOrderReturnedScript()
    const { addToast } = useToasts()
    const current_logistic = values.current_logistic
    const check_calculate_fee_gap = scripts?.check_calculate_fee_gap;
    const [getPickShift, { data: dataPickShift, loading: loadingGetPickShift }] = useLazyQuery(query_coGetPickShift)
    const [getCoDeliveryAppointment, { data: dataDeliveryAppointment, loading: loadingCoDeliveryAppointment }] = useLazyQuery(query_coDeliveryAppointment);
    return (
        <div className='pt-2'>
            <div className='row' style={{ borderTop: "1px solid #ececec", borderBottom: "1px solid #ececec" }}>
                <div className='col-3 fs-14 py-4 text-center'>{formatMessage({ defaultMessage: 'Đối tác vận chuyển' })}</div>
                <div className='col-9 row py-4 mx-0'>
                    {/* <div className='col-2 fs-14 text-center'>{formatMessage({ defaultMessage: 'Cửa hàng' })}</div>
                    <div className='col-10 row mx-0'> */}
                    <div className='col-4 fs-14'>{formatMessage({ defaultMessage: 'Dịch vụ' })}</div>
                    <div className='col-4 fs-14 text-center'>{formatMessage({ defaultMessage: 'Thời gian dự kiến' })}</div>
                    <div className='col-4 fs-14 text-right'>{formatMessage({ defaultMessage: 'Phí vận chuyển dự tính' })}</div>
                    {/* </div> */}
                </div>
            </div>
            <div style={{}}>
                {!!current_logistic && <LogisticItemWrapper>
                    <div className='col-3 d-flex align-items-center justify-content-center'>
                        <img src={current_logistic?.logo_logistic_provider} alt='provider-logo' height={25} />
                    </div>
                    <div className='col-9 row py-2 mx-0'>
                        <div className='col-8'>
                            {!!current_logistic?.logistic_provider_shop_id && <div className='p-2' style={{ borderRadius: 4, border: "1px solid #0000000D", background: "#00000008", width: "fit-content" }}>
                                {formatMessage({ defaultMessage: "Cửa hàng" })}:&nbsp; {current_logistic.shop_id || "--"}
                            </div>}
                            <label style={{ cursor: "not-allowed" }} className="radio mt-2">
                                <input disabled={true} type="radio" checked={true} />
                                <span className="mr-2"></span> {current_logistic?.shipping_carrier}
                            </label>
                        </div>
                        <div className='col-4 text-right'>
                            {formatNumberToCurrency(current_logistic?.price)}đ
                        </div>
                    </div>

                    {!!current_logistic?.shipping_service_adds?.length && <div className='row col-12 py-2 m-0' style={{ borderTop: "1px solid #ececec" }}>
                        <div className='col-3'></div>
                        <div className='col-9'>
                            <div>{formatMessage({ defaultMessage: "Dịch vụ cộng thêm" })}</div>
                            {current_logistic?.shipping_service_adds?.map((sa, idx) => {
                                return <div className='d-flex row mt-2'>
                                    <div className="col-4 d-flex">
                                        <Checkbox
                                            size='checkbox-sm'
                                            inputProps={{ 'aria-label': 'checkbox', }}
                                            title={sa.service == INSURANCE_FEE ? "Khai giá" : ""}
                                            isSelected={true}
                                            disabled={true}
                                        />
                                    </div>
                                    <div className="col-6">
                                        <span>Phí&nbsp;{sa.service == INSURANCE_FEE ? "Khai giá" : ""}: &nbsp;{formatNumberToCurrency(sa?.price)}đ</span>
                                    </div>
                                </div>
                            })}
                        </div>
                    </div>}
                </LogisticItemWrapper>}
                {!!values?.[ORDER_RETURNED_SCRIPT.recalculate_fee] &&
                    <div className="d-flex flex-column align-items-center justify-content-center my-8">
                        <div className="mt-2 mb-2" style={{ padding: '10px' }}
                            dangerouslySetInnerHTML={{
                                __html: !!messWarningFee?.length ? `<div>Bạn vui lòng điền đủ thông tin <strong>(${messWarningFee?.join(', ')})</strong> để tính phí vận chuyển.</div>`
                                    : `<div>Bạn vui lòng tính lại phí vận chuyển</div>`
                            }} />
                        <ButtonFee re onReCaculateLogisticFee={onReCaculateLogisticFee} />
                    </div>}
                {!values?.[ORDER_RETURNED_SCRIPT.recalculate_fee] && logistics?.map((delivery, _idx) => {
                    const system_code = delivery?.provider?.system_code
                    const logistic_shops = delivery?.logistic_shops || [];
                    const isGHN = system_code == KEY_GHN;
                    const isGHTK = system_code == KEY_GHTK
                    const providerId = delivery?.provider?.id;

                    return (<LogisticItemWrapper key={_idx}>
                        <div className='col-3 py-2 d-flex align-items-center justify-content-center'>{delivery?.provider?.logo ? <img src={delivery?.provider?.logo} alt='provider-logo' height={25} /> : delivery?.provider?.name}</div>
                        <div className='col-9 py-2 px-0'>
                            {!logistic_shops.length &&
                                (!delivery?.provider?.providerConnected?.length ? (
                                    <>Dịch vụ vận chuyển không khả dụng. Kết nối <span style={{ color: 'blue', cursor: 'pointer' }}><a href='/setting/third-party-connection' target="_blank">tại đây</a></span></>
                                ) : <>{formatMessage({ defaultMessage: 'Không có dịch vụ nào phù hợp' })}</>)}
                            {logistic_shops.map((logistic_shop, index) => {
                                return <div className='row mx-0' key={index}>
                                    {!!logistic_shop?.id && <div className='col-12 py-2 text-center'>
                                        <div className='p-2' style={{ borderRadius: 4, border: "1px solid #0000000D", background: "#00000008", width: "fit-content" }}>
                                            {formatMessage({ defaultMessage: "Cửa hàng" })}:&nbsp; {logistic_shop?.shop_id || "--"}
                                        </div>
                                    </div>}
                                    {/*<div className='col-10 row mx-0'> */}
                                    {!logistic_shop?.logistic_services?.length &&
                                        (!delivery?.provider?.providerConnected?.length ? (
                                            <>Dịch vụ vận chuyển không khả dụng. Kết nối <span style={{ color: 'blue', cursor: 'pointer' }}><a href='/setting/third-party-connection' target="_blank">tại đây</a></span></>
                                        ) : <>{formatMessage({ defaultMessage: 'Không có dịch vụ nào phù hợp' })}</>)
                                    }
                                    {logistic_shop?.logistic_services?.map((service, index2) => {
                                        const _disable = !!values?.old_logistics?.find(_ => _?.logistic_provider_connected_id == delivery?.provider?.providerConnected[0]?.id && _?.shipping_service == service?.code)
                                        if (!delivery?.provider?.providerConnected?.length) return <div className='col-12'>Dịch vụ vận chuyển không khả dụng. Kết nối <span style={{ color: 'blue', cursor: 'pointer' }}><a href='/setting/third-party-connection' target="_blank">tại đây</a></span></div>
                                        return <>
                                            <div className='col-4 py-2'>
                                                <label style={{ cursor: _disable ? "not-allowed" : 'pointer', opacity: _disable ? 0.6 : 1 }} key={`op-${service.code}`} className="radio">
                                                    <input
                                                        onChange={() => {
                                                            let price = service?.price || 0;
                                                            const _service_adds = service?.service_adds?.map(s => {
                                                                const _disable = (s?.code == INSURANCE_FEE) && (isGHN || isGHTK)
                                                                let checked = (s?.code == INSURANCE_FEE) && (isGHN || isGHTK || values?.insuranceFee?.system_code == system_code)
                                                                if (!!_disable) {
                                                                    values["insuranceFee"] = { system_code, code: s?.code, price: s?.price, total_price: s?.total_price }
                                                                }
                                                                else if (s?.code == INSURANCE_FEE && values?.insuranceFee?.system_code != system_code) {
                                                                    values["insuranceFee"] = null
                                                                }
                                                                if (checked) {
                                                                    price = s?.total_price // case này mặc định chọn và không cho sửa nên là phải cộng vào giá luôn ở đây
                                                                }
                                                                return { ...s, disable: _disable }
                                                            })
                                                            const v = price - values?.fixed_shipping_fee_value
                                                            // enableTrigger.current = true
                                                            const _values = {
                                                                ...values,
                                                                service_logistic: {
                                                                    code: service?.code,
                                                                    logisticId: delivery?.provider?.providerConnected[0]?.id,
                                                                    name: delivery?.provider?.name,
                                                                    original_price: service?.price,
                                                                    provider_system_code: system_code,
                                                                    providerId,
                                                                    service_adds: _service_adds,
                                                                    serviceName: service?.name,
                                                                    shop_id: logistic_shop?.id,
                                                                },
                                                                pick_shift: null, // vì 2 cái này phụ thuộc vào code và system_code nên khi thay đổi cần clear
                                                                delivery_appointment: null,// vì 2 cái này phụ thuộc vào code và system_code nên khi thay đổi cần clear
                                                                [ORDER_RETURNED_SCRIPT.shipping_original_fee]: price,
                                                                [ORDER_RETURNED_SCRIPT.shipping_fee_gap]: !!check_calculate_fee_gap ? price - values[ORDER_RETURNED_SCRIPT.actual_initial_shipping_fee] : values[ORDER_RETURNED_SCRIPT.shipping_fee_gap],
                                                            }
                                                            setValues(_values)
                                                        }}
                                                        disabled={_disable}
                                                        type="radio"
                                                        name='service_logistic'
                                                        value={values['service_logistic']}
                                                        checked={values['service_logistic']?.code == service?.code &&
                                                            values['service_logistic']?.logisticId == delivery?.provider?.providerConnected[0]?.id &&
                                                            values['service_logistic']?.shop_id == logistic_shop?.id
                                                        }
                                                    />
                                                    <span className="mr-2"></span>
                                                    {service?.name}
                                                </label> </div>
                                            <div className='col-4 py-2 text-center'>
                                                {service?.delivery_time || formatMessage({ defaultMessage: 'Tùy vào dịch vụ ĐVVC cung cấp' })}
                                            </div>
                                            <div className='col-4 py-2 text-right'>
                                                {formatNumberToCurrency(system_code == values['insuranceFee']?.system_code ? service?.service_adds?.find(_ => _?.code == INSURANCE_FEE)?.total_price : service?.price)}đ
                                            </div>
                                        </>
                                    })}
                                </div>
                            })}
                        </div>
                        {providerId == values['service_logistic']?.providerId && <div className='row col-12 py-2 m-0' style={{ borderTop: "1px solid #ececec" }}>
                            <div className='col-3'></div>
                            <div className='col-9'>
                                {!!values['service_logistic']?.service_adds?.length &&
                                    <div>
                                        <div>{formatMessage({ defaultMessage: "Dịch vụ cộng thêm" })}</div>
                                        {values['service_logistic']?.service_adds?.map((sa, idx) => {
                                            return <div className='d-flex row mt-2'>
                                                <div className="col-4 d-flex">
                                                    <Checkbox
                                                        size='checkbox-sm'
                                                        inputProps={{
                                                            'aria-label': 'checkbox',
                                                        }}
                                                        title={sa.code == INSURANCE_FEE ? "Khai giá" : sa?.name}
                                                        isSelected={!!values?.insuranceFee}
                                                        onChange={(e) => {
                                                            if (!sa?.disable) {
                                                                let _price = 0;
                                                                let _insuranceFee = null;
                                                                if (e.target.checked) {
                                                                    _insuranceFee = { system_code: values['service_logistic']?.provider_system_code, price: sa?.price, code: sa?.code, total_price: sa?.total_price }
                                                                    _price = sa?.total_price
                                                                }
                                                                else {
                                                                    _price = values['service_logistic']?.original_price
                                                                }
                                                                setFieldValue("insuranceFee", _insuranceFee)
                                                                if (!!check_calculate_fee_gap) {
                                                                    setFieldValue(ORDER_RETURNED_SCRIPT.shipping_fee_gap, _price - values[ORDER_RETURNED_SCRIPT.actual_initial_shipping_fee])
                                                                } 
                                                                setFieldValue(ORDER_RETURNED_SCRIPT.shipping_original_fee, _price)
                                                            }
                                                        }}
                                                        disabled={sa?.disable}
                                                    />
                                                </div>
                                                <div className="col-6">
                                                    <span>Phí&nbsp;{sa?.name}: &nbsp;{formatNumberToCurrency(sa?.price)}đ</span>
                                                </div>
                                            </div>
                                        })}
                                    </div>}

                                {(values['service_logistic']?.provider_system_code == KEY_GHN || values['service_logistic']?.provider_system_code == KEY_GHTK) &&
                                    <>{values[ORDER_RETURNED_SCRIPT.shipping_chosen_by] == BY_SHIPPING_CARRIER && values[ORDER_RETURNED_SCRIPT.p_delivery_method]?.value == OPTIONS_LOGISTIC_PICKUP[0].value &&
                                        <>
                                            <div className="mt-4">
                                                <Field
                                                    name="pick_shift"
                                                    component={ReSelectVertical}
                                                    isClearable={true}
                                                    isLoading={loadingGetPickShift}
                                                    onChanged={(option) => {
                                                        setFieldValue('pick_shift', option)
                                                        setFieldValue('delivery_appointment', null)
                                                    }}
                                                    label={''}
                                                    placeholder={formatMessage({ defaultMessage: 'Chọn ca lấy hàng' })}
                                                    customFeedbackLabel={' '}
                                                    controlStyle={{ background: "#fff" }}
                                                    style={{ width: "300px" }}
                                                    onFocus={() => {
                                                        const variables = getPayload()
                                                        getPickShift({
                                                            variables,
                                                            fetchPolicy: "no-cache"
                                                        })
                                                    }}
                                                    options={dataPickShift?.coGetPickShift?.map((item, idx) => ({ value: idx, ...item, label: item?.title }))}
                                                />
                                            </div>
                                            {values['service_logistic']?.provider_system_code == KEY_GHTK &&
                                                <div className="mt-4" onClick={() => {
                                                    if (!values['pick_shift']) {
                                                        addToast(formatMessage({ defaultMessage: "Vui lòng chọn ca lấy hàng trước" }))
                                                    }
                                                }}>
                                                    <Field
                                                        name="delivery_appointment"
                                                        component={ReSelectVertical}
                                                        isClearable={true}
                                                        isLoading={loadingCoDeliveryAppointment}
                                                        onChanged={(option) => {
                                                            setFieldValue('delivery_appointment', option)
                                                        }}
                                                        label={''}
                                                        placeholder={formatMessage({ defaultMessage: 'Chọn ca hẹn giao hàng' })}
                                                        customFeedbackLabel={' '}
                                                        isDisabled={!values['pick_shift']}
                                                        onFocus={() => {
                                                            if (!!values['pick_shift']) {
                                                                const variables = getPayload()
                                                                getCoDeliveryAppointment({
                                                                    variables
                                                                });
                                                            }
                                                        }}
                                                        controlStyle={{ background: "#fff" }}
                                                        style={{ width: "300px" }}
                                                        options={dataDeliveryAppointment?.coDeliveryAppointment?.map((item, idx) => ({ value: idx, ...item, label: item?.title }))}
                                                    />
                                                </div>}
                                        </>}
                                        {values['service_logistic']?.provider_system_code == KEY_GHTK && values['service_logistic']?.code == "bbs-road" &&
                                            <div className="mt-4">
                                                <Select
                                                    isDisabled
                                                    placeholder={formatMessage({ defaultMessage: 'Số lượng kiện hàng' })}
                                                    value={{ value: 1, label: 1 }}
                                                    options={[{ value: 1, label: 1 }]}
                                                />
                                            </div>}
                                    </>
                                }
                            </div>
                        </div>}

                        {values['service_logistic']?.provider_system_code == KEY_GHTK && isGHTK &&
                            <span className='col-12 my-4' style={{ fontStyle: "italic" }}>
                                <i className="mr-2 fs-14 fas fa-info-circle" style={{ color: '#000' }}></i>
                                {formatMessage({ defaultMessage: 'dịch vụ BSS>=20kg cần nhập đầy đủ kích thước hàng hoá ở kho.' })}</span>
                        }
                    </LogisticItemWrapper>)
                })}
                {(loadingCheckLogisticFee || loadingListProvider) && <div style={{ textAlign: "center" }} className='p-4'>
                    <span className="spinner spinner-primary"></span>
                </div>}
            </div>
        </div >
    )
}

export const ButtonFee = ({ re = false, onReCaculateLogisticFee }) => {
    const { formatMessage } = useIntl()
    const { scripts } = useOrderReturnedScript()

    return <button
        disabled={scripts.disable_transport}
        onClick={() => {
            if (!scripts.disable_transport)
                onReCaculateLogisticFee(re);
        }}
        className="btn btn-primary py-2"
    >
        {formatMessage({ defaultMessage: "Tính phí vận chuyển" })}
        <TooltipWrapper note={formatMessage({ defaultMessage: 'Bấm "Tính phí vận chuyển" để cập nhật phí vận chuyển mới nhất' })}>
            <i style={{ color: 'white' }} className="fas fa-info-circle fs-14 ml-2"></i>
        </TooltipWrapper>
    </button>
}

const LogisticItemWrapper = ({ children }) => {
    return <div className='row mx-0 mt-3' style={{ background: "#F9F9F9", borderRadius: "8px" }}>
        {children}
    </div>
}

const provider_logo = {
    [KEY_VTP]: "https://d3plrvcei1qcpw.cloudfront.net/file/0ea19d33-9c5d-403b-883a-f74ffdf6e244.png",
    [KEY_JNT]: "https://d3plrvcei1qcpw.cloudfront.net/file/d7545217-c647-4e6d-b595-a3a938995dca.png",
    [KEY_GHN]: "https://d3plrvcei1qcpw.cloudfront.net/file/d44cb0c1-f832-4ac8-bb95-e378ce2c29c3.png",
    [KEY_GHTK]: "https://d3plrvcei1qcpw.cloudfront.net/file/e0330d31-6867-4034-8655-365e3fea31e6.png"
}
export default OrderReturnTransportUnit