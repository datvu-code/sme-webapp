import { Field, useFormikContext } from 'formik';
import React, { useMemo, useState } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { Card, CardBody, Checkbox, InputVertical } from '../../../../../_metronic/_partials/controls';
import { RadioGroup } from '../../../../../_metronic/_partials/controls/forms/RadioGroup';
import { PER_PRODUCT_GIFT_OPTIONS, GIFT_APPLY_MODE_OPTIONS } from '../constant';
import TableDataFixed from './TableDataFixed';
import TableDataMultiple from './TableDataMultiple';
import { useGiftCampaignScript } from '../GiftCampaignScript';
import { SCRIPT_GIFT_CAMPAIGN } from '../scripts';
import { AlertModal, ConfirmModal } from '../modal/Modals';

const Action = ({ dataStore }) => {
    const { formatMessage } = useIntl()
    const { setFieldValue, values } = useFormikContext()
    const [alert, showAlert] = useState(false)
    const [confirmObj, setConfirmObj] = useState(null);
    const { scripts } = useGiftCampaignScript()

    const [
        script_radio_single_1,
        script_check_1,
        script_maxOfGift
    ] = useMemo(() => {
        return [
            scripts[SCRIPT_GIFT_CAMPAIGN.radio_single_1],
            scripts[SCRIPT_GIFT_CAMPAIGN.check_1],
            scripts[SCRIPT_GIFT_CAMPAIGN.maxOfGift],
        ]
    }, [scripts]);

    const giftQuantity = (values[SCRIPT_GIFT_CAMPAIGN.gifts]?.fixed || []).reduce((acc, p) => {
        // Đếm variants cho cả SME và SC products
        const smeVariants = p?.sme_catalog_product_variants?.reduce((acc, p) => acc + p?.minBuy, 0) || 0;
        const scVariants = p?.productVariants?.reduce((acc, p) => acc + p?.minBuy, 0) || 0;
        return acc + smeVariants + scVariants;
    }, 0);

    const onChangeConfig = (key, value) => {
        // nếu đã chọn quà thì cần hiện thông báo
        const giftsData = Object.values(values['gifts'] || {});
        let hasData = false;
        giftsData.forEach(dt => {
            if (!!dt?.length) hasData = true
        })

        if (hasData) {
            setConfirmObj({ key, value })
        }
        else { setFieldValue(key, value) }
    }

    const onConfirmChange = (cfobj) => {
        setFieldValue(cfobj.key, cfobj.value)
        setFieldValue('gifts', {})
        setFieldValue('maxOfGift', 1)
    }

    return (
        <Card>
            <CardBody>
                <h3 style={{ fontSize: "16px", lineHeight: "42px", fontWeight: 700 }}>
                    {formatMessage({ defaultMessage: "THỰC HIỆN HÀNH ĐỘNG", })}
                </h3>
                <div className="align-items-center">
                    <Field name={script_radio_single_1.name}
                        component={RadioGroup}
                        value={values[script_radio_single_1.name]}
                        customFeedbackLabel={" "}
                        options={GIFT_APPLY_MODE_OPTIONS}
                        className="mb-0"
                        disabled={!!values['isEditButDisable'] || script_radio_single_1.disable}
                        onChangeOption={(value) => {
                            // verify change option

                            if (value == GIFT_APPLY_MODE_OPTIONS[1].value) {
                                // hiện thông báo
                                if (!values['check_product']) {
                                    showAlert(true)
                                    return;
                                }
                            }
                            onChangeConfig('radio_single_1', value)
                        }}
                    />
                    <div className=''>
                        {values[script_radio_single_1.name] == GIFT_APPLY_MODE_OPTIONS[1].value && <>
                            {PER_PRODUCT_GIFT_OPTIONS.map((op, idx) => {
                                const key = script_check_1.name
                                return <div key={idx} className='d-flex align-items-center mt-3 ml-4'>
                                    <Checkbox
                                        isSelected={values[script_check_1.name]?.includes(op.value)}
                                        onChange={(e) => {
                                            const newValue = !!e.target.checked ? [...values[script_check_1.name], op.value] : values[script_check_1.name]?.filter(c => c != op.value);
                                            if (op.value == 1) {
                                                onChangeConfig(script_check_1.name, newValue)
                                                return
                                            }
                                            setFieldValue(script_check_1.name, newValue)
                                        }}
                                        disabled={!!values['isEditButDisable'] || script_check_1.disable}
                                    />
                                    {op.label}
                                    <OverlayTrigger
                                        overlay={
                                            <Tooltip>
                                                {op.tooltip}
                                            </Tooltip>
                                        }
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="ml-1 bi bi-info-circle" viewBox="0 0 16 16">
                                            <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                            <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                                        </svg>
                                    </OverlayTrigger>
                                </div>
                            })}
                        </>}
                    </div>
                </div>
                <div className="mt-4">
                    {values[script_radio_single_1.name] == GIFT_APPLY_MODE_OPTIONS[0].value ?
                        <TableDataFixed dataStore={dataStore} /> :
                        <TableDataMultiple dataStore={dataStore} />
                    }
                </div>
                {/* Số lượng quà tối đa nhận được */}
                {values[script_radio_single_1.name] == GIFT_APPLY_MODE_OPTIONS[0].value ? <div className="row my-4 px-4 align-items-center">
                    <div className="d-flex align-items-center" style={{ color: '#000' }}>
                        {script_maxOfGift.label}
                    </div>
                    <div className='col-2'>
                        <Field
                            name={script_maxOfGift.name}
                            component={InputVertical}
                            placeholder={script_maxOfGift.placeholder}
                            customFeedbackLabel={' '}
                            type='number'
                            required={(giftQuantity > 0) ? script_maxOfGift.required : false}
                            addOnRight={`/${giftQuantity}`}
                            disabled={!!values['isEditButDisable'] || script_maxOfGift.disable}
                        />
                    </div>
                </div> : null}
                {alert && <AlertModal show={alert} onHide={() => { showAlert(false) }} />}
                {confirmObj && <ConfirmModal show={!!confirmObj} onHide={(cf) => {
                    if (cf) {
                        onConfirmChange(confirmObj)
                    }
                    setConfirmObj(null)
                }} />}
            </CardBody>
        </Card>
    )
}

export default Action