import React, { useRef, useEffect } from 'react';
import { Modal } from 'react-bootstrap';
import { Formik, Field, Form } from 'formik';
import { useIntl } from 'react-intl';
import { useToasts } from 'react-toast-notifications';
import * as Yup from 'yup';
import { InputVertical } from '../../../../_metronic/_partials/controls';
import { generateCodeFromName } from '../utils/generateCode';
import { handleCheckFacetValueDuplicate } from '../api/facets/query/query_CheckFacetValueDuplicate';

const CreateFacetValueModal = ({ show, onHide, onSubmit, initialData = null, isEdit = false, facetId = null }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const isCodeManuallyEditedRef = useRef(false);
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    useEffect(() => {
        if (!isEdit && show) {
            isCodeManuallyEditedRef.current = false;
        }
    }, [show, isEdit]);

    const validationSchema = Yup.object().shape({
        name: Yup.string()
            .required(formatMessage({ defaultMessage: 'Vui lòng nhập tên facet value' }))
            .test('not-whitespace', formatMessage({ defaultMessage: 'Tên facet value không được chỉ chứa khoảng trắng' }), (value) => {
                return value && value.trim().length > 0;
            })
            .max(30, formatMessage({ defaultMessage: 'Tên facet value không được vượt quá 30 ký tự' })),
        code: Yup.string()
            .required(formatMessage({ defaultMessage: 'Vui lòng nhập code facet value' }))
            .test('not-whitespace', formatMessage({ defaultMessage: 'Code facet value không được chỉ chứa khoảng trắng' }), (value) => {
                return value && value.trim().length > 0;
            }),
    });

    const initialValues = {
        name: initialData?.name || '',
        code: initialData?.code || '',
    };

    const handleSubmit = async (values, { setSubmitting }) => {
        if (isSubmitting) {
            return;
        }

        setIsSubmitting(true);
        setSubmitting(true);

        try {
            if (facetId) {
                const excludeId = isEdit && initialData?.id ? initialData.id : null;

                const result = await handleCheckFacetValueDuplicate(
                    facetId,
                    values.code,
                    excludeId,
                    (errorMessage) => {
                        addToast(errorMessage, { appearance: 'error' });
                    }
                );

                if (!result) {
                    setIsSubmitting(false);
                    setSubmitting(false);
                    return;
                }

                if (result.isDuplicate) {
                    if (isEdit && initialData?.id && result.existingFacetValue?.id) {
                        if (result.existingFacetValue.id === initialData.id) {
                            // Cùng bản ghi đang chỉnh sửa, cho phép submit
                        } else {
                            // Bản ghi khác, block và hiển thị toast
                            addToast(
                                formatMessage({ defaultMessage: 'Mã giá trị facet đã tồn tại' }),
                                { appearance: 'error' }
                            );
                            setIsSubmitting(false);
                            setSubmitting(false);
                            return;
                        }
                    } else {
                        // Trường hợp tạo mới hoặc không có existingFacetValue.id
                        addToast(
                            formatMessage({ defaultMessage: 'Mã giá trị facet đã tồn tại' }),
                            { appearance: 'error' }
                        );
                        setIsSubmitting(false);
                        setSubmitting(false);
                        return;
                    }
                }
            }

            if (onSubmit) {
                await onSubmit(values);
            } else {
                onHide();
            }
        } catch (error) {
            addToast(
                formatMessage({ defaultMessage: 'Kiểm tra trùng giá trị facet thất bại' }),
                { appearance: 'error' }
            );
        } finally {
            setIsSubmitting(false);
            setSubmitting(false);
        }
    };

    return (
        <Modal
            show={show}
            aria-labelledby="create-facet-value-modal"
            centered
            onHide={onHide}
            backdrop={true}
            backdropClassName="modal-backdrop-custom"
            size="md"
        >
            <Formik
                initialValues={initialValues}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}
                enableReinitialize={isEdit}
            >
                {({ handleSubmit: formikHandleSubmit, values, setFieldValue }) => (
                    <Form>
                        <Modal.Header closeButton={true}>
                            <Modal.Title style={{ fontWeight: 'bold', fontSize: '16px' }}>
                                {isEdit
                                    ? formatMessage({ defaultMessage: 'Chỉnh sửa facet value' })
                                    : formatMessage({ defaultMessage: 'Tạo facet value mới' })
                                }
                            </Modal.Title>
                        </Modal.Header>
                        <Modal.Body style={{ padding: '24px' }} className={isSubmitting ? 'overlay overlay-block cursor-default' : ''}>
                            <div className="row">
                                <div className="col-6">
                                    <Field
                                        name="name"
                                        component={InputVertical}
                                        label={formatMessage({ defaultMessage: 'Tên' })}
                                        placeholder={formatMessage({ defaultMessage: 'Tên' })}
                                        customFeedbackLabel=" "
                                        style={{ background: '#fff', border: '1px solid #E0E0E0', borderRadius: 8 }}
                                        maxLength={30}
                                        onChangeValue={(e) => {
                                            const nameValue = e.target.value;
                                            if (!isEdit && !isCodeManuallyEditedRef.current) {
                                                setFieldValue('code', generateCodeFromName(nameValue));
                                            }
                                        }}
                                    />
                                </div>
                                <div className="col-6">
                                    <Field
                                        name="code"
                                        component={InputVertical}
                                        label={formatMessage({ defaultMessage: 'Code' })}
                                        placeholder={formatMessage({ defaultMessage: 'Code' })}
                                        customFeedbackLabel=" "
                                        style={{
                                            background: isEdit ? '#F3F6F9' : '#fff',
                                            border: '1px solid #E0E0E0',
                                            borderRadius: 8,
                                            cursor: isEdit ? 'not-allowed' : 'text'
                                        }}
                                        maxLength={100}
                                        disabled={isEdit}
                                        onChangeValue={(e) => {
                                            if (!isEdit) {
                                                isCodeManuallyEditedRef.current = true;
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                        </Modal.Body>
                        <Modal.Footer style={{
                            borderTop: '1px solid #E4E6EF',
                            justifyContent: 'flex-end',
                            padding: '16px 24px'
                        }}>
                            <button
                                type="button"
                                onClick={onHide}
                                className="btn"
                                disabled={isSubmitting}
                                style={{
                                    background: '#F3F6F9',
                                    color: '#072835',
                                    border: 'none',
                                    borderRadius: '4px',
                                    padding: '8px 16px',
                                    marginRight: '12px',
                                    opacity: isSubmitting ? 0.6 : 1,
                                    cursor: isSubmitting ? 'not-allowed' : 'pointer'
                                }}
                            >
                                {formatMessage({ defaultMessage: 'Hủy bỏ' })}
                            </button>
                            <button
                                type="button"
                                onClick={formikHandleSubmit}
                                className="btn"
                                disabled={isSubmitting}
                                style={{
                                    background: '#FF6B35',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: '4px',
                                    padding: '8px 16px',
                                    opacity: isSubmitting ? 0.6 : 1,
                                    cursor: isSubmitting ? 'not-allowed' : 'pointer'
                                }}
                            >
                                {isSubmitting
                                    ? formatMessage({ defaultMessage: 'Đang xử lý...' })
                                    : formatMessage({ defaultMessage: 'Xác nhận' })
                                }
                            </button>
                        </Modal.Footer>
                    </Form>
                )}
            </Formik>
        </Modal>
    );
};

export default CreateFacetValueModal;
