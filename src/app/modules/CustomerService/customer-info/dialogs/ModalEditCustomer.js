import { Field, Formik } from 'formik';
import { useMemo } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { useToasts } from 'react-toast-notifications';
import * as Yup from "yup";
import { InputVertical } from '../../../../../_metronic/_partials/controls';
import { CUSTOMER_INFO_SCRIPT } from '../customer-info-script';
import useCustomerInfoSchema from '../useCustomerInfoSchema';
import mutate_crmSaveCustomer from '../../../../../graphql/mutate_crmSaveCustomer';
import { useMutation } from '@apollo/client';

const DEFAULT_HEIGHT = 110;

const ModalEditCustomer = ({ show, handleClose, refetchQueries }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()

    const [saveCustomer, { loading: loadingSaveCustomer }] = useMutation(mutate_crmSaveCustomer, {
        awaitRefetchQueries: true,
        refetchQueries: refetchQueries,
    })

    const initialValues = useMemo(() => {
        return {
            [CUSTOMER_INFO_SCRIPT.name]: show?.name,
            [CUSTOMER_INFO_SCRIPT.phone]: show?.phone,
            [CUSTOMER_INFO_SCRIPT.email]: show?.email,
            [CUSTOMER_INFO_SCRIPT.personal_id_code]: show?.personal_id_code,
            [CUSTOMER_INFO_SCRIPT.tax_code]: show?.tax_code,
            [CUSTOMER_INFO_SCRIPT.global_fb_id]: show?.global_fb_id,
            [CUSTOMER_INFO_SCRIPT.ref_customer_id]: show?.ref_customer_id,
        }
    }, [show])

    const { get_info_identifier_schema } = useCustomerInfoSchema();

    // --- Schema ---
    const schema = useMemo(() => {
        const identifierSchema = get_info_identifier_schema()
        delete identifierSchema[CUSTOMER_INFO_SCRIPT.name]
        return identifierSchema
    }, [])

    const disabled = false
    return <Formik
        initialValues={initialValues}
        validationSchema={Yup.object().shape(schema)}
        enableReinitialize
    >
        {({ values, setFieldValue, handleSubmit, validateForm }) => {
            return <Modal show={!!show} size="lg" centered>
                <Modal.Header className='justify-content-between'>
                    <Modal.Title className='d-flex align-items-center'>
                        {formatMessage({ defaultMessage: "Cập nhật thông tin khách hàng theo kênh bán" })}
                    </Modal.Title>
                    <div className='d-flex align-items-center cursor-pointer' onClick={() => { handleClose() }}><CloseIcon /></div>
                </Modal.Header>
                <Modal.Body className='py-0'>
                    <div className='row m-0' style={{ borderBottom: '1px solid #ddd' }}>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={CUSTOMER_INFO_SCRIPT.phone}
                                component={InputVertical}
                                placeholder={formatMessage({ defaultMessage: "Số điện thoại" })}
                                label={formatMessage({ defaultMessage: "Số điện thoại" })}
                                customFeedbackLabel={' '}
                                disabled={disabled}
                                style={{
                                    background: "#fff"
                                }}
                            />
                        </div>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={CUSTOMER_INFO_SCRIPT.email}
                                component={InputVertical}
                                placeholder={formatMessage({ defaultMessage: "Email" })}
                                label={formatMessage({ defaultMessage: "Email" })}
                                customFeedbackLabel={' '}
                                disabled={disabled}
                                style={{
                                    background: "#fff"
                                }}
                            />
                        </div>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={CUSTOMER_INFO_SCRIPT.personal_id_code}
                                component={InputVertical}
                                label={formatMessage({ defaultMessage: "CCCD/CMND" })}
                                placeholder={formatMessage({ defaultMessage: "Nhập CCCD/CMND" })}
                                required={false}
                                customFeedbackLabel={' '}
                                style={{ background: "#fff" }}
                            />
                        </div>
                        <div className="col-6 pt-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={CUSTOMER_INFO_SCRIPT.tax_code}
                                component={InputVertical}
                                label={formatMessage({ defaultMessage: "Mã số thuế" })}
                                placeholder={formatMessage({ defaultMessage: "Nhập mã số thuế" })}
                                required={false}
                                customFeedbackLabel={' '}
                                style={{ background: "#fff" }}
                            />
                        </div>
                        <div className="col-6 pt-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={CUSTOMER_INFO_SCRIPT.global_fb_id}
                                component={InputVertical}
                                label={formatMessage({ defaultMessage: "Facebook global ID" })}
                                placeholder={formatMessage({ defaultMessage: "Nhập Facebook global ID" })}
                                required={false}
                                customFeedbackLabel={' '}
                                style={{ background: "#fff" }}
                            />
                        </div>
                        <div className='col-6 pt-3' style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
                            <Field
                                name={CUSTOMER_INFO_SCRIPT.ref_customer_id}
                                component={InputVertical}
                                placeholder={formatMessage({ defaultMessage: "Mã tham chiếu" })}
                                label={formatMessage({ defaultMessage: "Mã tham chiếu" })}
                                customFeedbackLabel={' '}
                                disabled={disabled}
                                style={{
                                    background: "#fff"
                                }}
                            />
                        </div>
                    </div>
                    <div className='d-flex justify-content-end p-4 w-100 align-items-center'>
                        {loadingSaveCustomer && (
                            <div className="circle-progress mr-1 h-20px">
                                <div className="rotate-ifinite w-20px h-20px" />
                            </div>
                        )}
                        <div className='btn btn-secondary' style={{ width: "120px" }} onClick={() => { handleClose() }}>{formatMessage({ defaultMessage: "Đóng" })}</div>
                        <div className='btn btn-primary ml-2' style={{ width: "120px" }}
                            onClick={async () => {
                                const errors = await validateForm();
                                if (!!Object.keys(errors).length) {
                                    addToast(formatMessage({ defaultMessage: "Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ" }), { appearance: "error" })
                                    handleSubmit();
                                    return;
                                }
                                saveCustomer({
                                    variables: {
                                        id: show?.id,
                                        name: values?.[CUSTOMER_INFO_SCRIPT.name] || null,
                                        phone: values?.[CUSTOMER_INFO_SCRIPT.phone] || null,
                                        email: values?.[CUSTOMER_INFO_SCRIPT.email] || null,
                                        is_validate: 1,
                                        personal_id_code: values?.[CUSTOMER_INFO_SCRIPT.personal_id_code] || null,
                                        tax_code: values?.[CUSTOMER_INFO_SCRIPT.tax_code] || null,
                                        global_fb_id: values?.[CUSTOMER_INFO_SCRIPT.global_fb_id] || null,
                                        ref_customer_id: values?.[CUSTOMER_INFO_SCRIPT.ref_customer_id] || null,
                                    }
                                }).then(({ data }) => {
                                    if (data?.crmSaveCustomer?.success) {
                                        addToast(formatMessage({ defaultMessage: "Cập nhật thông tin khách hàng thành công" }), { appearance: "success" })
                                        handleClose()
                                    } else {
                                        addToast(data?.crmSaveCustomer?.message || formatMessage({ defaultMessage: "Cập nhật thông tin khách hàng thất bại" }), { appearance: "error" })
                                    }
                                }).catch((err) => {
                                    addToast(err?.message || formatMessage({ defaultMessage: "Cập nhật thông tin khách hàng thất bại." }), { appearance: "error" })
                                })
                            }}
                        >{formatMessage({ defaultMessage: "Lưu lại" })}</div>
                    </div>
                </Modal.Body>
            </Modal>
        }}
    </Formik>
}

const CloseIcon = ({ onClick }) => <svg onClick={onClick} xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className={"bi bi-x-lg " + (!!onClick ? "cursor-pointer" : "")} viewBox="0 0 16 16">
    <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
</svg>

export default ModalEditCustomer