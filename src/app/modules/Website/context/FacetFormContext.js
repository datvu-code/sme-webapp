import React, { createContext, useContext, useMemo, useCallback } from 'react';
import { useIntl } from 'react-intl';
import { useToasts } from 'react-toast-notifications';
import { useHistory } from 'react-router-dom';
import * as Yup from 'yup';
import { handleCreateFacetWithValues } from '../api/facets/mutation/mutation_CreateFacetWithValues';
import { handleCheckFacetDuplicate } from '../api/facets/query/query_CheckFacetDuplicate';

const FacetFormContext = createContext();

export function useFacetFormContext() {
    const context = useContext(FacetFormContext);
    if (!context) {
        throw new Error('useFacetFormContext must be used within FacetFormProvider');
    }
    return context;
}

export function FacetFormProvider({ children, initialData = null }) {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();

    const initialValues = useMemo(() => {
        if (initialData) {
            return {
                name: initialData.name || '',
                code: initialData.code || '',
                isPrivate: initialData.isPrivate !== undefined ? initialData.isPrivate : false,
                scheduleDate: initialData.scheduleDate || null,
                scheduleTime: initialData.scheduleTime || null,
                facetValues: initialData.facetValues || [],
            };
        }
        return {
            name: '',
            code: '',
            isPrivate: false,
            scheduleDate: null,
            scheduleTime: null,
            facetValues: [],
        };
    }, [initialData]);

    const validationSchema = useMemo(() => {
        return Yup.object().shape({
            name: Yup.string()
                .required(formatMessage({ defaultMessage: 'Vui lòng nhập tên facet' }))
                .test('not-whitespace', formatMessage({ defaultMessage: 'Tên facet không được chỉ chứa khoảng trắng' }), (value) => {
                    return value && value.trim().length > 0;
                })
                .max(50, formatMessage({ defaultMessage: 'Tên facet không được vượt quá 50 ký tự' })),
            code: Yup.string()
                .required(formatMessage({ defaultMessage: 'Vui lòng nhập code facet' }))
                .test('not-whitespace', formatMessage({ defaultMessage: 'Code facet không được chỉ chứa khoảng trắng' }), (value) => {
                    return value && value.trim().length > 0;
                }),
            facetValues: Yup.array().of(
                Yup.object().shape({
                    name: Yup.string()
                        .test('not-whitespace', formatMessage({ defaultMessage: 'Tên facet value không được chỉ chứa khoảng trắng' }), (value) => {
                            if (!value) return true;
                            return value.trim().length > 0;
                        })
                        .max(30, formatMessage({ defaultMessage: 'Tên facet value không được vượt quá 30 ký tự' })),
                    code: Yup.string()
                        .test('not-whitespace', formatMessage({ defaultMessage: 'Code facet value không được chỉ chứa khoảng trắng' }), (value) => {
                            if (!value) return true;
                            return value.trim().length > 0;
                        }),
                })
            ),
        });
    }, [formatMessage]);

    const handleSubmit = useCallback(async (values, { setSubmitting }) => {
        try {
            const duplicateResult = await handleCheckFacetDuplicate(
                values.code,
                null,
                (errorMessage) => {
                    addToast(errorMessage, { appearance: 'error' });
                }
            );

            if (!duplicateResult) {
                setSubmitting(false);
                return;
            }

            if (duplicateResult.isDuplicate) {
                addToast(
                    formatMessage({ defaultMessage: 'Mã facet đã tồn tại' }),
                    { appearance: 'error' }
                );
                setSubmitting(false);
                return;
            }

            const facetValuesInput = values.facetValues && values.facetValues.length > 0
                ? values.facetValues
                    .filter(v => v.name && v.code)
                    .map(v => ({
                        code: v.code,
                        translations: [
                            {
                                languageCode: 'vi',
                                name: v.name,
                            }
                        ],
                    }))
                : undefined;

            const input = {
                code: values.code,
                isPrivate: values.isPrivate,
                translations: [
                    {
                        languageCode: 'vi',
                        name: values.name,
                    }
                ],
                ...(facetValuesInput && facetValuesInput.length > 0 && { values: facetValuesInput }),
            };

            const result = await handleCreateFacetWithValues(
                input,
                (errorMessage) => {
                    addToast(errorMessage, { appearance: 'error' });
                }
            );

            if (!result) {
                setSubmitting(false);
                return;
            }

            addToast(formatMessage({ defaultMessage: 'Tạo facet thành công' }), { appearance: 'success' });
            history.push('/website/facets');
        } catch (error) {
            console.error('Error creating facet:', error);
            addToast(formatMessage({ defaultMessage: 'Tạo facet thất bại' }), { appearance: 'error' });
        } finally {
            setSubmitting(false);
        }
    }, [addToast, formatMessage, history]);

    const value = useMemo(() => {
        return {
            initialValues,
            validationSchema,
            handleSubmit,
        };
    }, [initialValues, validationSchema, handleSubmit]);

    return (
        <FacetFormContext.Provider value={value}>
            {children}
        </FacetFormContext.Provider>
    );
}
