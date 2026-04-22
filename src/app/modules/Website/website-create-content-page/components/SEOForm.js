import React, { useState } from 'react';
import { Field, Form, useFormikContext } from 'formik';
import { Card, CardBody, InputVertical, TextArea } from '../../../../../_metronic/_partials/controls';
import { useIntl } from 'react-intl';
import { Divider } from '@material-ui/core';

const SEOForm = () => {
    const { formatMessage } = useIntl();
    const { values, errors, touched, submitCount } = useFormikContext();
    const [isEditing, setIsEditing] = useState(false);

    return (
        <Card style={{ padding: '0px' }}>
            <CardBody style={{ padding: '0px' }}>
                <div className="d-flex justify-content-between align-items-start mb-4" style={{ padding: '24px 24px 16px 24px' }}>
                    <div className='d-flex flex-column' style={{ gap: '4px' }}>
                        <h2 className="mb-1" style={{ fontWeight: 'bold', fontSize: '14px' }}>
                            {formatMessage({ defaultMessage: 'Tối ưu SEO' })}
                        </h2>
                        <p className="text-muted mb-1" style={{ fontSize: '14px' }}>
                            {formatMessage({ defaultMessage: 'Theme Editor' })}
                        </p>
                        <div className="text-muted mb-2" style={{ fontSize: '13px' }}>
                            https://ups-store.com &gt; pages &gt; lien-he
                        </div>
                        <a href="#" className="text-primary" style={{ textDecoration: 'none', fontSize: '18px' }}>
                            {values.seoTitle || formatMessage({ defaultMessage: 'Liên hệ' })}
                        </a>
                        {values.seoDescription && (
                            <p style={{ fontSize: '14px', marginTop: '8px', marginBottom: 0 }}>
                                {values.seoDescription}
                            </p>
                        )}
                    </div>
                    <div
                        style={{ cursor: 'pointer' }}
                        onClick={() => setIsEditing(!isEditing)}
                    >
                        <i
                            className="fas fa-pencil-alt"
                            style={{
                                color: '#FF6B35',
                                fontSize: '1.2rem',
                                cursor: 'pointer'
                            }}
                        ></i>
                    </div>
                </div>

                {isEditing && (
                    <>
                        <Divider />

                        <Form style={{ padding: '16px 24px 24px 24px' }}>
                            <div className="form-group" style={{ marginBottom: '8px', }}>
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <label className="col-form-label mb-0" style={{ fontWeight: 'bold' }}>
                                        {formatMessage({ defaultMessage: 'Tiêu đề trang' })}
                                    </label>
                                    <span className="text-muted" style={{ fontSize: '0.875rem' }}>
                                        {(values.seoTitle || '').length}/50 {formatMessage({ defaultMessage: 'ký tự' })}
                                    </span>
                                </div>
                                <Field
                                    name="seoTitle"
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: 'Tiêu đề' })}
                                    customFeedbackLabel=" "
                                    style={{ background: '#fff', border: '1px solid #E0E0E0', borderRadius: 8 }}
                                    maxLength={50}
                                />
                            </div>

                            <div className="form-group" style={{ marginBottom: '8px' }} >
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <label className="col-form-label mb-0" style={{ fontWeight: 'bold' }}>
                                        {formatMessage({ defaultMessage: 'Mô tả trang' })}
                                    </label>
                                    <span className="text-muted" style={{ fontSize: '0.875rem' }}>
                                        {(values.seoDescription || '').length}/160 {formatMessage({ defaultMessage: 'ký tự' })}
                                    </span>
                                </div>
                                <div className="seo-description-field-wrapper" style={{ position: 'relative' }}>
                                    <style>
                                        {`
                                            .seo-description-field-wrapper textarea {
                                                border: ${(submitCount > 0 || touched.seoDescription) && errors.seoDescription
                                                ? '1px solid #dc3545'
                                                : '1px solid #E0E0E0'} !important;
                                                border-radius: 8px !important;
                                                background: #fff !important;
                                            }
                                        `}
                                    </style>
                                    <Field
                                        name="seoDescription"
                                        component={TextArea}
                                        placeholder={formatMessage({ defaultMessage: 'Mô tả trang' })}
                                        customFeedbackLabel=" "
                                        rows={4}
                                        cols={['', 'col-12']}
                                        maxLength={160}
                                    />

                                </div>
                            </div>

                            <div className="form-group" style={{ marginBottom: '8px' }}>
                                <label className="col-form-label mb-2" style={{ fontWeight: 'bold' }}>
                                    {formatMessage({ defaultMessage: 'Đường dẫn' })}
                                </label>
                                <Field
                                    name="seoPath"
                                    component={InputVertical}
                                    placeholder={formatMessage({ defaultMessage: 'Pages/Lien-he' })}
                                    customFeedbackLabel=" "
                                    style={{ background: '#fff', border: '1px solid #E0E0E0', borderRadius: 8 }}
                                />
                            </div>
                        </Form>
                    </>
                )}
            </CardBody>
        </Card>
    );
};

export default SEOForm;
