import React, { createContext, useContext, useMemo, useCallback, useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { useToasts } from 'react-toast-notifications';
import { useHistory, useParams, useLocation } from 'react-router-dom';
import queryString from 'querystring';
import * as Yup from 'yup';
import { handleGetFacet } from '../api/facets/query/query_GetFacet';
import { handleUpdateFacet } from '../api/facets/mutation/mutation_UpdateFacet';
import { handleDeleteFacetValues } from '../api/facets/mutation/mutation_deleteFacetValues';
import { handleCreateFacetValues } from '../api/facets/mutation/mutation_CreateFacetValues';
import { handleUpdateFacetValues } from '../api/facets/mutation/mutation_UpdateFacetValues';
import { handleCheckFacetDuplicate } from '../api/facets/query/query_CheckFacetDuplicate';


const FacetEditFormContext = createContext();

export function useFacetEditFormContext() {
    const context = useContext(FacetEditFormContext);
    if (!context) {
        throw new Error('useFacetEditFormContext must be used within FacetEditFormProvider');
    }
    return context;
}

export function FacetEditFormProvider({ children }) {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();
    const location = useLocation();
    const { id } = useParams();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [facetData, setFacetData] = useState(null);
    const [loading, setLoading] = useState(true);

    const valueListPage = useMemo(() => {
        try {
            const page = Number(params.page);
            if (!Number.isNaN(page) && page > 0) {
                return page;
            }
            return 1;
        } catch (error) {
            return 1;
        }
    }, [params.page]);

    const valueListPageSize = useMemo(() => {
        try {
            const limit = Number(params.limit);
            if (!Number.isNaN(limit) && limit > 0) {
                return limit;
            }
            return 25;
        } catch (error) {
            return 25;
        }
    }, [params.limit]);

    const fetchFacet = useCallback(async () => {
        if (!id) return;

        setLoading(true);
        const skip = (valueListPage - 1) * valueListPageSize;
        const valueListOptions = {
            skip,
            take: valueListPageSize,
            sort: {
                createdAt: 'DESC'
            }
        };

        const result = await handleGetFacet(
            id,
            valueListOptions,
            (errorMessage) => {
                addToast(errorMessage, { appearance: 'error' });
            }
        );

        if (result) {
            setFacetData(result);
        }
        setLoading(false);
    }, [id, valueListPage, valueListPageSize, addToast]);

    useEffect(() => {
        fetchFacet();
    }, [fetchFacet]);

    const initialValues = useMemo(() => {
        if (facetData) {
            return {
                name: facetData.name || '',
                code: facetData.code || '',
                isPrivate: facetData.isPrivate !== undefined ? facetData.isPrivate : false,
                scheduleDate: facetData.scheduleDate || null,
                scheduleTime: facetData.scheduleTime || null,
            };
        }
        return {
            name: '',
            code: '',
            isPrivate: false,
            scheduleDate: null,
            scheduleTime: null,
        };
    }, [facetData]);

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
        });
    }, [formatMessage]);

    const handleSubmit = useCallback(async (values, { setSubmitting }) => {
        try {
            const excludeId = id || null;

            const duplicateResult = await handleCheckFacetDuplicate(
                values.code,
                excludeId,
                (errorMessage) => {
                    addToast(errorMessage, { appearance: 'error' });
                }
            );

            if (!duplicateResult) {
                setSubmitting(false);
                return;
            }

            if (duplicateResult.isDuplicate) {
                if (id && duplicateResult.existingFacet?.id) {
                    if (duplicateResult.existingFacet.id === id) {
                        // Cùng bản ghi đang chỉnh sửa, cho phép submit
                    } else {
                        // Bản ghi khác, block và hiển thị toast
                        addToast(
                            formatMessage({ defaultMessage: 'Mã facet đã tồn tại' }),
                            { appearance: 'error' }
                        );
                        setSubmitting(false);
                        return;
                    }
                } else {
                    // Không có id hoặc existingFacet.id, block và hiển thị toast
                    addToast(
                        formatMessage({ defaultMessage: 'Mã facet đã tồn tại' }),
                        { appearance: 'error' }
                    );
                    setSubmitting(false);
                    return;
                }
            }

            const input = {
                id: id,
                code: values.code,
                isPrivate: values.isPrivate,
                translations: [
                    {
                        languageCode: 'vi',
                        name: values.name,
                    }
                ],
            };

            const result = await handleUpdateFacet(
                input,
                (errorMessage) => {
                    addToast(errorMessage, { appearance: 'error' });
                }
            );

            if (result) {
                addToast(formatMessage({ defaultMessage: 'Cập nhật facet thành công' }), { appearance: 'success' });
                history.push('/website/facets');
            }
        } catch (error) {
            console.error('Error updating facet:', error);
        } finally {
            setSubmitting(false);
        }
    }, [id, addToast, formatMessage, history]);

    const handleDeleteFacetValue = useCallback(async (facetValueId) => {
        if (!facetValueId) {
            addToast(formatMessage({ defaultMessage: 'Không tìm thấy ID facet value' }), { appearance: 'error' });
            return;
        }

        try {
            const result = await handleDeleteFacetValues(
                [facetValueId],
                null,
                (errorMessage) => {
                    addToast(errorMessage, { appearance: 'error' });
                }
            );

            if (result) {
                addToast(formatMessage({ defaultMessage: 'Xóa facet value thành công' }), { appearance: 'success' });
                // Refetch facet data để cập nhật danh sách
                await fetchFacet();
            }
        } catch (error) {
            console.error('Error deleting facet value:', error);
            addToast(formatMessage({ defaultMessage: 'Đã xảy ra lỗi khi xóa facet value' }), { appearance: 'error' });
        }
    }, [addToast, formatMessage, fetchFacet]);

    const handleCreateFacetValue = useCallback(async (facetValueData) => {
        if (!id) {
            addToast(formatMessage({ defaultMessage: 'Không tìm thấy ID facet' }), { appearance: 'error' });
            return;
        }

        // Validate name
        if (!facetValueData.name || !facetValueData.name.trim()) {
            addToast(formatMessage({ defaultMessage: 'Tên facet value không được chỉ chứa khoảng trắng' }), { appearance: 'error' });
            return;
        }
        if (facetValueData.name.length > 30) {
            addToast(formatMessage({ defaultMessage: 'Tên facet value không được vượt quá 30 ký tự' }), { appearance: 'error' });
            return;
        }

        try {
            const input = [{
                facetId: id,
                translations: [
                    {
                        languageCode: 'vi',
                        name: facetValueData.name,
                    }
                ],
                code: facetValueData.code,
            }];

            const result = await handleCreateFacetValues(
                input,
                (errorMessage) => {
                    addToast(errorMessage, { appearance: 'error' });
                }
            );

            if (result) {
                addToast(formatMessage({ defaultMessage: 'Tạo facet value thành công' }), { appearance: 'success' });
                // Refetch facet data để cập nhật danh sách
                await fetchFacet();
            }
        } catch (error) {
            console.error('Error creating facet value:', error);
            addToast(formatMessage({ defaultMessage: 'Đã xảy ra lỗi khi tạo facet value' }), { appearance: 'error' });
        }
    }, [id, addToast, formatMessage, fetchFacet]);

    const handleUpdateFacetValue = useCallback(async (facetValueData, facetValueId) => {
        if (!facetValueId) {
            addToast(formatMessage({ defaultMessage: 'Không tìm thấy ID facet value' }), { appearance: 'error' });
            return;
        }

        // Validate name
        if (!facetValueData.name || !facetValueData.name.trim()) {
            addToast(formatMessage({ defaultMessage: 'Tên facet value không được chỉ chứa khoảng trắng' }), { appearance: 'error' });
            return;
        }
        if (facetValueData.name.length > 30) {
            addToast(formatMessage({ defaultMessage: 'Tên facet value không được vượt quá 30 ký tự' }), { appearance: 'error' });
            return;
        }

        try {
            const input = [{
                id: facetValueId,
                translations: [
                    {
                        languageCode: 'vi',
                        name: facetValueData.name,
                    }
                ],
                code: facetValueData.code,
            }];

            const result = await handleUpdateFacetValues(
                input,
                (errorMessage) => {
                    addToast(errorMessage, { appearance: 'error' });
                }
            );

            if (result) {
                addToast(formatMessage({ defaultMessage: 'Cập nhật facet value thành công' }), { appearance: 'success' });
                // Refetch facet data để cập nhật danh sách
                await fetchFacet();
            }
        } catch (error) {
            console.error('Error updating facet value:', error);
            addToast(formatMessage({ defaultMessage: 'Đã xảy ra lỗi khi cập nhật facet value' }), { appearance: 'error' });
        }
    }, [addToast, formatMessage, fetchFacet]);

    const updateValueListPage = useCallback((page) => {
        const newParams = {
            ...params,
            page: page > 1 ? page : undefined
        };
        if (params.limit) {
            newParams.limit = params.limit;
        }
        const query = queryString.stringify(newParams);
        history.push(`${location.pathname}${query ? `?${query}` : ''}`);
    }, [params, location.pathname, history]);

    const updateValueListPageSize = useCallback((newPageSize) => {
        const newParams = {
            ...params,
            limit: newPageSize > 25 ? newPageSize : undefined,
            page: 1
        };
        const query = queryString.stringify(newParams);
        history.push(`${location.pathname}${query ? `?${query}` : ''}`);
    }, [params, location.pathname, history]);

    const value = useMemo(() => {
        return {
            initialValues,
            validationSchema,
            handleSubmit,
            facetData,
            loading,
            handleDeleteFacetValue,
            handleCreateFacetValue,
            handleUpdateFacetValue,
            fetchFacet,
            valueListPage,
            valueListPageSize,
            updateValueListPage,
            updateValueListPageSize,
        };
    }, [initialValues, validationSchema, handleSubmit, facetData, loading, handleDeleteFacetValue, handleCreateFacetValue, handleUpdateFacetValue, fetchFacet, valueListPage, valueListPageSize, updateValueListPage, updateValueListPageSize]);

    return (
        <FacetEditFormContext.Provider value={value}>
            {children}
        </FacetEditFormContext.Provider>
    );
}
