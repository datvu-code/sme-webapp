import { Field, useFormikContext } from 'formik';
import React, { useState } from 'react';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import { useIntl } from 'react-intl';
import { Checkbox } from '../../../../../_metronic/_partials/controls';
import { RadioGroup } from '../../../../../_metronic/_partials/controls/forms/RadioGroup';
import { OPTION_1, RADIO_SINGLE_1, RADIO_SINGLE_2 } from '../config';
import { AlertModal, ConfirmModal } from './Modals';
import TableDataFixed from './TableDataFixed';
import TableDataMultiple from './TableDataMultiple';

const Action = ({ dataStore }) => {
    const { formatMessage } = useIntl()
    const { setFieldValue, values } = useFormikContext()
    const [alert, showAlert] = useState(false)
    const [confirmObj, setConfirmObj] = useState(null);

    const onChangeConfig = (key, value) => {
        // nếu đã chọn quà thì cần hiện thông báo
        const giftsData = Object.values(values['gifts']);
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
    }

    return (
        <div className='mt-4 px-4 border'>
            <h3 style={{ fontSize: "16px", lineHeight: "42px", fontWeight: 700 }}>
                {formatMessage({ defaultMessage: "THỰC HIỆN HÀNH ĐỘNG", })}
            </h3>
            <div className="align-items-center">
                <Field name={`radio_single_1`}
                    component={RadioGroup}
                    value={values['radio_single_1']}
                    customFeedbackLabel={" "}
                    options={RADIO_SINGLE_1}
                    className="mb-0"
                    disabled={!!values['isEditButDisable']}
                    onChangeOption={(value) => {
                        // verify change option

                        if (value == 'multiple') {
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
                    {values['radio_single_1'] == RADIO_SINGLE_1[1].value && <>
                        {OPTION_1.map((op, idx) => {
                            const key = "check_1"
                            return <div key={idx} className='d-flex align-items-center mt-3 ml-4'>
                                <Checkbox
                                    isSelected={values[key]?.includes(op.value)}
                                    onChange={(e) => {
                                        const newValue = !!e.target.checked ? [...values[key], op.value] : values[key]?.filter(c => c != op.value);
                                        if (op.value == 1) {
                                            onChangeConfig('check_1', newValue)
                                            return
                                        }
                                        setFieldValue(key, newValue)
                                    }}
                                    disabled={!!values['isEditButDisable']}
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
            <div className="align-items-center mt-4">
                <Field name={`radio_single_2`}
                    component={RadioGroup}
                    value={values['radio_single_2']}
                    customFeedbackLabel={" "}
                    options={RADIO_SINGLE_2}
                    disabled={!!values['isEditButDisable']}
                    onChangeOption={(value) => {
                        // verify change option
                        setFieldValue('radio_single_2', value)
                    }}
                />
            </div>
            <div className="mt-4">
                {values['radio_single_1'] == 'fixed' ?
                    <TableDataFixed dataStore={dataStore} /> :
                    <TableDataMultiple dataStore={dataStore} />
                }
            </div>
            {alert && <AlertModal show={alert} onHide={() => { showAlert(false) }} />}
            {confirmObj && <ConfirmModal show={!!confirmObj} onHide={(cf) => {
                if (cf) {
                    onConfirmChange(confirmObj)
                }
                setConfirmObj(null)
            }} />}
        </div>
    )
}

export default Action