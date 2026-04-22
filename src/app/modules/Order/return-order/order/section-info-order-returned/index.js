import { Field, useFormikContext } from 'formik'
import React, { useMemo, useState } from 'react'
import { useIntl } from 'react-intl'
import { Card, CardBody, TextArea } from '../../../../../../_metronic/_partials/controls'
import { ReSelectVertical } from '../../../../../../_metronic/_partials/controls/forms/ReSelectVertical'
import { RETURN_REASON_OPTIONS, MAX_CHAR } from '../order-returned-helper'
import { ORDER_RETURNED_SCRIPT } from '../order-returned-script'
import { useOrderReturnedScript } from '../OrderReturnedScript'
import ImageAndVideoUnit from './ImageAndVideoUnit'
import SelectOrderUnit from './SelectOrderUnit'
import ReturnTypeUnit from './ReturnTypeUnit'

const SectionInfoOrderReturned = () => {
    const { formatMessage } = useIntl()
    const { values, setFieldValue } = useFormikContext()
    const [noteType, setNoteType] = useState(ORDER_RETURNED_SCRIPT.sme_note); // message_to_seller | sme_note
    const { scripts } = useOrderReturnedScript()
    const [
        script_return_reason,
        script_return_reason_text,
        script_sme_note,
        script_message_to_seller,
    ] = useMemo(() => {
        return [
            scripts[ORDER_RETURNED_SCRIPT.sme_reason_type],
            scripts[ORDER_RETURNED_SCRIPT.sme_reason_text],
            scripts[ORDER_RETURNED_SCRIPT.sme_note],
            scripts[ORDER_RETURNED_SCRIPT.message_to_seller],
        ]
    }, [scripts])

    const [imageFiles, videoFiles] = useMemo(() => {
        return [
            values[ORDER_RETURNED_SCRIPT.images] || [],
            values[ORDER_RETURNED_SCRIPT.buyer_videos] || [],
        ]
    }, [values[ORDER_RETURNED_SCRIPT.images], values[ORDER_RETURNED_SCRIPT.buyer_videos]])

    return (
        <Card>
            <CardBody className="row">
                <h5 className='col-12'>
                    {formatMessage({ defaultMessage: "Thông tin đơn hoàn" })}
                </h5>
                <div className="col-6">
                    <SelectOrderUnit />
                    <ImageAndVideoUnit imageFiles={imageFiles} videoFiles={videoFiles} setFieldValue={setFieldValue} />
                    <div className="mb-3">
                        <label className={`col-form-label`}>{formatMessage({ defaultMessage: "Ghi chú" })}</label>
                        <div className="d-flex gap-2 mb-4">
                            <button
                                className={`btn btn-sm rounded-pill ${noteType === 'sme_note' ? 'border-primary' : 'border-secondary'}`}
                                onClick={() => setNoteType('sme_note')}
                            >
                                {script_sme_note?.label}
                            </button>
                            <button
                                className={`btn btn-sm rounded-pill ml-3 ${noteType === 'message_to_seller' ? 'border-primary' : 'border-secondary'}`}
                                onClick={() => setNoteType('message_to_seller')}
                            >
                                {script_message_to_seller?.label}
                            </button>
                        </div>
                        {noteType == ORDER_RETURNED_SCRIPT.message_to_seller && <Field
                            name={script_message_to_seller?.name}
                            component={TextArea}
                            rows={3}
                            cols={['col-12', 'col-12']}
                            countChar
                            maxChar={MAX_CHAR}
                            maxLength={MAX_CHAR}
                            label={''}
                            disabled={script_message_to_seller.disable}
                            placeholder={script_message_to_seller?.placeholder}
                            nametxt={"--"}
                            customFeedbackLabel={' '}
                        />}
                        {noteType == ORDER_RETURNED_SCRIPT.sme_note && <Field
                            name={script_sme_note?.name}
                            component={TextArea}
                            rows={3}
                            cols={['col-12', 'col-12']}
                            countChar
                            disabled={script_sme_note.disable}
                            maxChar={MAX_CHAR}
                            maxLength={MAX_CHAR}
                            label={''}
                            placeholder={script_sme_note?.placeholder}
                            nametxt={"--"}
                            customFeedbackLabel={' '}
                        />}
                    </div>
                </div>
                <div className="col-6">
                    <ReturnTypeUnit />
                    <div className='mb-3'>
                        <Field
                            name={script_return_reason.name}
                            label={script_return_reason.label}
                            hideText={script_return_reason.placeholder}
                            component={ReSelectVertical}
                            required={script_return_reason.required}
                            style={{ marginBottom: 0 }}
                            isDisabled={script_return_reason.disable}
                            customFeedbackLabel={' '}
                            withFeedbackLabel={false}
                            options={RETURN_REASON_OPTIONS}
                        />
                    </div>
                    <div className='mb-3'>
                        <Field
                            name={script_return_reason_text?.name}
                            component={TextArea}
                            label={script_return_reason_text.label}
                            rows={3}
                            cols={['col-12', 'col-12']}
                            countChar
                            disabled={script_return_reason_text.disable}
                            maxChar={MAX_CHAR}
                            maxLength={MAX_CHAR}
                            placeholder={script_return_reason_text?.placeholder}
                            nametxt={"--"}
                            customFeedbackLabel={' '}
                        />
                    </div>
                </div>
            </CardBody>
        </Card>
    )
}

export default SectionInfoOrderReturned