import React, { useRef } from 'react';
import { Field, Form, useFormikContext } from 'formik';
import { Card, CardBody, InputVertical } from '../../../../_metronic/_partials/controls';
import { useIntl } from 'react-intl';
import { useToasts } from 'react-toast-notifications';
import FacetValueList from './FacetValueList';
import { generateCodeFromName } from '../utils/generateCode';

const FacetForm = ({ isEdit = false, facetData = null, onDeleteFacetValue = null, onAddFacetValue = null, onUpdateFacetValue = null, valueListPage = 1, valueListPageSize = 25 }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const { handleSubmit, values, setFieldValue } = useFormikContext();
    const isCodeManuallyEdited = useRef(false);

    return (
        <Card>
            <div className="d-flex justify-content-between align-items-start" style={{ padding: '24px 24px 0 24px' }}>
                <h2 className="mb-1" style={{ fontWeight: 'bold' }}>
                    {formatMessage({ defaultMessage: 'Tên Facet' })}
                </h2>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSubmit}
                >
                    {isEdit ? formatMessage({ defaultMessage: 'Cập nhật' }) : formatMessage({ defaultMessage: 'Tạo' })}
                </button>
            </div>
            <CardBody style={{ padding: '24px' }}>
                <Form>
                    <div className="row">
                        <div className="col-lg-9" style={{ paddingRight: '12px' }}>
                            <div style={{ display: 'flex', flexDirection: 'row', gap: '16px', padding: '24px', background: '#fff', border: '1px solid #E4E6EF', borderRadius: 8 }}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <Field
                                        name="name"
                                        component={InputVertical}
                                        label={formatMessage({ defaultMessage: 'Tên' })}
                                        placeholder="Tên Facet"
                                        customFeedbackLabel=" "
                                        style={{
                                            background: '#fff',
                                            border: '1px solid #E0E0E0',
                                            borderLeftRadius: 8,
                                        }}
                                        maxLength={50}
                                        countChar={true}
                                        maxChar={50}
                                        onChangeValue={(e) => {
                                            const nameValue = e.target.value;
                                            if (!isEdit && !isCodeManuallyEdited.current) {
                                                setFieldValue('code', generateCodeFromName(nameValue));
                                            }
                                        }}
                                    />
                                </div>

                                <div className="form-group" style={{ flex: 1 }}>
                                    <Field
                                        name="code"
                                        component={InputVertical}
                                        label={formatMessage({ defaultMessage: 'Code' })}
                                        placeholder="Code Facet"
                                        customFeedbackLabel=" "
                                        style={{
                                            background: isEdit ? '#F3F6F9' : '#fff',
                                            border: '1px solid #E0E0E0',
                                            borderLeftRadius: 8,
                                            cursor: isEdit ? 'not-allowed' : 'text'
                                        }}
                                        maxLength={50}
                                        countChar={true}
                                        maxChar={50}
                                        disabled={isEdit}
                                        onChangeValue={(e) => {
                                            if (!isEdit) {
                                                isCodeManuallyEdited.current = true;
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-3" style={{ paddingLeft: '12px' }}>
                            <div style={{ padding: '8px 12px', background: '#fff', border: '1px solid #E4E6EF', borderRadius: 8 }}>
                                <div className="form-group" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 0 }}>
                                    <label className="col-form-label mb-0" style={{ fontWeight: 'bold' }}>
                                        {formatMessage({ defaultMessage: 'Hiển thị' })}
                                    </label>
                                    <span className="switch switch-sm">
                                        <label>
                                            <input
                                                type="checkbox"
                                                checked={values.isPrivate === false}
                                                onChange={(e) => setFieldValue('isPrivate', !e.target.checked)}
                                            />
                                            <span></span>
                                        </label>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="row">
                        <div className="col-lg-9" style={{ paddingRight: '12px' }}>
                            <FacetValueList
                                values={isEdit && facetData
                                    ? (facetData.valueList?.items || facetData.values || [])
                                    : (values.facetValues || [])
                                }
                                totalItems={isEdit && facetData
                                    ? (facetData.valueList?.totalItems || (facetData.values?.length || 0))
                                    : (values.facetValues?.length || 0)
                                }
                                currentPage={isEdit ? valueListPage : 1}
                                pageSize={isEdit ? valueListPageSize : 25}
                                isEdit={isEdit}
                                facetId={isEdit && facetData ? facetData.id : null}
                                onAddValue={(newValue) => {
                                    if (isEdit && onAddFacetValue) {
                                        onAddFacetValue(newValue);
                                    } else {
                                        const newValues = values.facetValues || [];

                                        if (!newValue.name || !newValue.name.trim()) {
                                            addToast(
                                                formatMessage({ defaultMessage: 'Tên facet value không được chỉ chứa khoảng trắng' }),
                                                { appearance: 'error' }
                                            );
                                            return;
                                        }

                                        const newCode = (newValue.code || '').trim().toLowerCase();
                                        const isDuplicateCode = newCode &&
                                            newValues.some(v => (v.code || '').trim().toLowerCase() === newCode);

                                        if (isDuplicateCode) {
                                            addToast(
                                                formatMessage({ defaultMessage: 'Mã Facet value đã tồn tại' }),
                                                { appearance: 'error' }
                                            );
                                            return;
                                        }

                                        setFieldValue('facetValues', [
                                            ...newValues,
                                            { id: `temp-${Date.now()}`, name: newValue.name, code: newValue.code }
                                        ]);
                                    }
                                }}
                                onUpdateValue={(index, field, value) => {
                                    const newValues = [...(values.facetValues || [])];
                                    const currentItem = newValues[index] || {};

                                    const nextItem = { ...currentItem, [field]: value };
                                    const nextCode = (nextItem.code || '').trim().toLowerCase();

                                    if (field === 'code' && nextCode) {
                                        const isDuplicateCode = newValues.some((v, i) =>
                                            i !== index && (v.code || '').trim().toLowerCase() === nextCode
                                        );

                                        if (isDuplicateCode) {
                                            addToast(
                                                formatMessage({ defaultMessage: 'Mã facet value đã tồn tại' }),
                                                { appearance: 'error' }
                                            );
                                            return;
                                        }
                                    }

                                    newValues[index] = nextItem;
                                    setFieldValue('facetValues', newValues);
                                }}
                                onDeleteValue={(value, index) => {
                                    if (isEdit && onDeleteFacetValue && value?.id) {
                                        onDeleteFacetValue(value.id);
                                    } else {
                                        const newValues = [...(values.facetValues || [])];
                                        newValues.splice(index, 1);
                                        setFieldValue('facetValues', newValues);
                                    }
                                }}
                                onEditValue={(updatedValue, originalValue) => {
                                    if (isEdit && onUpdateFacetValue && originalValue?.id) {
                                        onUpdateFacetValue(updatedValue, originalValue.id);
                                    }
                                }}
                            />
                        </div>
                    </div>
                </Form>
            </CardBody>
        </Card>
    );
};

export default FacetForm;
