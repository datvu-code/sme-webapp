import React from 'react';
import { Field, Form, useFormikContext } from 'formik';
import { Card, CardBody, InputVertical } from '../../../../../_metronic/_partials/controls';
import { useIntl } from 'react-intl';
import RichText from '../../components/RichText';

const ContentForm = () => {
    const { formatMessage } = useIntl();
    const { handleSubmit, values } = useFormikContext();

    return (
        <Card style={{ overflow: 'visible' }}>
            <div className="d-flex justify-content-between align-items-start" style={{ padding: '24px 24px 0 24px' }}>
                <h2 className="mb-1" style={{ fontWeight: 'bold' }}>
                    {formatMessage({ defaultMessage: 'Thông tin trang' })}
                </h2>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSubmit}
                >
                    {formatMessage({ defaultMessage: 'Lưu' })}
                </button>
            </div>
            <CardBody style={{ padding: '24px', overflow: 'visible' }}>
                <Form>
                    <div className="form-group">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <label className="col-form-label mb-0" style={{ fontWeight: 'bold' }}>
                                {formatMessage({ defaultMessage: 'Tiêu đề trang' })}
                                <span className="text-danger"> *</span>
                            </label>
                            <span className="text-muted" style={{ fontSize: '0.875rem' }}>
                                {values.title?.length || 0}/50 {formatMessage({ defaultMessage: 'ký tự' })}
                            </span>
                        </div>
                        <Field
                            name="title"
                            component={InputVertical}
                            placeholder={formatMessage({ defaultMessage: 'Tiêu đề' })}
                            required
                            customFeedbackLabel=" "
                            style={{ background: '#fff', border: '1px solid #E0E0E0', borderRadius: 8 }}
                            maxLength={50}
                        />
                    </div>

                    <div className="form-group" style={{ overflow: 'visible', position: 'relative', zIndex: 1 }}>
                        <Field
                            name="content"
                            component={RichText}
                            label={formatMessage({ defaultMessage: 'Nội dung' })}
                            placeholder={formatMessage({ defaultMessage: 'Nhập nội dung...' })}
                            required
                            customFeedbackLabel=" "
                        />
                    </div>
                </Form>
            </CardBody>
        </Card>
    );
};

export default ContentForm;
