import { Field, Formik } from 'formik'
import React, { useMemo, useState } from 'react'
import { Modal } from 'react-bootstrap'
import { FormattedMessage, useIntl } from 'react-intl'
import { TextArea } from '../../../../_metronic/_partials/controls'
import * as Yup from 'yup'
import { useMutation } from '@apollo/client'
import { useToasts } from 'react-toast-notifications'
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { RadioGroup } from '../../../../_metronic/_partials/controls/forms/RadioGroup'
const OPTION_TYPE_RESULT = [
    {
        value: 1,
        label: <FormattedMessage defaultMessage='Đơn đã xác thực (Đơn sẽ được đánh dấu đối soát chính xác)' />
    },
    {
        value: 0,
        label: <FormattedMessage defaultMessage='Đơn phát sinh lỗi (Đơn sẽ được đánh dấu đối soát lỗi)' />
    },
];
const ModalUpdateREsultVerify = ({ onHide, onConfirm, detail }) => {
    const { formatMessage } = useIntl()
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { addToast } = useToasts()
    const history = useHistory();
    const [initialValues, setInitialValues] = useState({});
    const [initValidate, setInitValidate] = useState({
    })
    useMemo(() => {
        let validate = []
        let note = detail?.note || ''
        let typeResult = detail?.result

        validate['note'] = Yup.string().required('Vui lòng nhập ghi chú.')
            .max(550, formatMessage({ defaultMessage: "Nhập tối đa 550 kí tự." }))
            .test('chua-ky-tu-space-o-dau-cuoi', formatMessage({ defaultMessage: 'ghi chú không được chứa dấu cách ở đầu và cuối' }),
                (value, context) => {
                    if (!!value) {
                        return value.length == value.trim().length;
                    }
                    return false;
                })
            .test('chua-ky-tu-2space', formatMessage({ defaultMessage: 'ghi chú không được chứa 2 dấu cách liên tiếp' }), (value, context) => {
                if (!!value) {
                    return !(/\s\s+/g.test(value))
                }
                return false;
            })

        setInitialValues(prev => ({
            ...prev,
            note,
            typeResult
        }));
        setInitValidate(Yup.object().shape(validate));
    }, [])

    return (
        <div>
            <Formik enableReinitialize initialValues={initialValues} validationSchema={initValidate}
                onSubmit={async (values) => {
                    console.log(values)
                    onConfirm(values)

                }}>
                {({ values, handleSubmit, setFieldValue }) => {
                    return (
                        <Modal size="lg" show={true} aria-labelledby="example-modal-sizes-title-sm" dialogClassName="modal-show-connect-product" centered onHide={() => { }} backdrop={true}>
                            <Modal.Header closeButton={false}><Modal.Title>{formatMessage({ defaultMessage: "Cập nhật tình trạng đối soát" })}</Modal.Title></Modal.Header>
                            <Modal.Body>
                                <>
                                    <div className='row'>
                                        <div className='col-8'>
                                            <span>{formatMessage({defaultMessage: 'Chuyển trạng thái sang'})}</span>
                                            <Field
                                                name="typeResult"
                                                component={RadioGroup}
                                                customFeedbackLabel={' '}
                                                options={OPTION_TYPE_RESULT}
                                                onChangeOption={() => {
                                                    if (values[`typeResult`] == 0) {
                                                        setFieldValue('typeResult', 1);
                                                    } else {
                                                        setFieldValue('typeResult', 0)
                                                    }
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className='mb-2'>{formatMessage({ defaultMessage: 'Thêm ghi chú' })}</div>
                                    <Field name='note'
                                        component={TextArea}
                                        placeholder={formatMessage({ defaultMessage: "Nhập ghi chú tại đây", })}
                                        label={""}
                                        value={values['note']}
                                        required={false}
                                        customFeedbackLabel={" "}
                                        cols={["col-0", "col-12"]}
                                        countChar
                                        rows={3}
                                        maxChar={"550"} />
                                </>
                            </Modal.Body>
                            <Modal.Footer className="form" style={{ borderTop: "1px solid #dbdbdb", justifyContent: "end", paddingTop: 10, paddingBottom: 10 }}>
                                <div className="form-group">
                                    <button type="button" className="btn btn-light btn-elevate mr-3" style={{ width: 100, background: 'gray', color: 'white' }}
                                        onClick={onHide}>
                                        {formatMessage({ defaultMessage: "Huỷ" })}
                                    </button>
                                    <button disabled={!values['note']} type="button" className="btn btn-primary mr-3" style={{ width: 100 }} onClick={handleSubmit}>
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

export default ModalUpdateREsultVerify
