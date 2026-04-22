import React, { createContext, useContext, useState, useMemo, useCallback, useEffect } from 'react';
import { useToasts } from 'react-toast-notifications';
import { useIntl } from 'react-intl';
import { useLocation, useHistory } from 'react-router-dom';
import queryString from 'querystring';
import { useDebouncedValue } from '../../../../hooks/useDebouncedValue';
import { handleGetStaticPages } from '../api/staticPage/query/query_StaticPages';
import { handleUpdateStaticPage } from '../api/staticPage/mutation/mutation_UpdateStaticPages';
import { handleDeleteStaticPages } from '../api/staticPage/mutation/mutation_DeleteStaticPages';

const ContentPageContext = createContext(undefined);

export const useContentPageContext = () => {
    const context = useContext(ContentPageContext);
    if (context === undefined) {
        throw new Error('useContentPageContext must be used within a ContentPageProvider');
    }
    return context;
};

export const ContentPageProvider = ({ children }) => {
    const { addToast } = useToasts();
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const [activeTab, setActiveTab] = useState('all');

    const [searchValue, setSearchValue] = useState('');
    const [debouncedSearchValue] = useDebouncedValue(searchValue, 500);

    const [selectedIds, setSelectedIds] = useState([]);

    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalItems, setTotalItems] = useState(0);

    const [hoveredRowId, setHoveredRowId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    // Get pagination params from URL
    const getParamInt = useCallback((key, fallback) => {
        try {
            const params = queryString.parse(location.search.slice(1));
            const v = params[key];
            // Handle empty string or undefined/null
            if (v === undefined || v === null || v === '') {
                return fallback;
            }
            const n = Number(v);
            return Number.isNaN(n) ? fallback : n;
        } catch (e) {
            return fallback;
        }
    }, [location.search]);

    const page = getParamInt('page', 1);
    const limit = getParamInt('limit', 25);

    const fetchData = useCallback(async (search = '', pageNum = page, limitNum = limit) => {
        setLoading(true);
        const skip = (pageNum - 1) * limitNum;
        const options = {
            take: limitNum,
            skip: skip
        };
        if (search && search.trim()) {
            options.search = search.trim();
        }
        const result = await handleGetStaticPages(options, (error) => {
            console.error('Error fetching static pages:', error);
        });
        if (result) {
            if (result.items) {
                setData(result.items);
            }
            if (result.totalItems !== undefined) {
                setTotalItems(result.totalItems);
            }
        }
        setLoading(false);
    }, [page, limit]);

    useEffect(() => {
        fetchData(debouncedSearchValue, page, limit);
    }, [fetchData, debouncedSearchValue, page, limit]);

    useEffect(() => {
        setSelectedIds([]);
    }, [activeTab]);

    const filteredData = useMemo(() => {
        switch (activeTab) {
            case 'visible':
                return data.filter(item => item.isActive === true);
            case 'hidden':
                return data.filter(item => item.isActive === false);
            case 'draft':
                return data.filter(item => {
                    return !item.isActive && (!item.content?.htmlBody || item.content.htmlBody.trim() === '');
                });
            case 'all':
            default:
                return data;
        }
    }, [data, activeTab]);

    const tabCounts = useMemo(() => {
        const all = data.length;
        const visible = data.filter(item => item.isActive === true).length;
        const hidden = data.filter(item => item.isActive === false).length;
        const draft = data.filter(item => {
            return !item.isActive && (!item.content?.htmlBody || item.content.htmlBody.trim() === '');
        }).length;

        return {
            all,
            visible,
            hidden,
            draft
        };
    }, [data]);

    const isSelectAll = useMemo(() => {
        return selectedIds.length > 0 && selectedIds.length === filteredData.length;
    }, [selectedIds, filteredData]);

    const handleSelectAll = useCallback((checked) => {
        if (checked) {
            setSelectedIds(filteredData.map(item => item.id));
        } else {
            setSelectedIds([]);
        }
    }, [filteredData]);

    const handleSelectItem = useCallback((id, checked) => {
        if (checked) {
            setSelectedIds(prev => [...prev, id]);
        } else {
            setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
        }
    }, []);

    const updateItemDisplay = useCallback((id, isVisibleInMenu) => {
        setData(prevData => prevData.map(item =>
            item.id === id
                ? { ...item, isVisibleInMenu }
                : item
        ));
    }, []);

    const updateItemActive = useCallback(async (id, isActive) => {
        const input = {
            id: id,
            isActive: isActive,
        };

        const result = await handleUpdateStaticPage(
            input,
            (errorMessage) => {
                addToast(errorMessage, { appearance: 'error' });
            }
        );

        if (result) {
            setData(prevData => prevData.map(item =>
                item.id === id
                    ? { ...item, isActive: result.isActive }
                    : item
            ));
            addToast(
                formatMessage({ defaultMessage: 'Cập nhật trạng thái thành công' }),
                { appearance: 'success' }
            );
        }
    }, [addToast, formatMessage]);

    const updateItem = useCallback((id, updates) => {
        setData(prevData => prevData.map(item =>
            item.id === id
                ? { ...item, ...updates }
                : item
        ));
    }, []);

    const addItem = useCallback((newItem) => {
        setData(prevData => [...prevData, newItem]);
    }, []);

    const removeItem = useCallback((id) => {
        setData(prevData => prevData.filter(item => item.id !== id));
    }, []);

    const clearSelection = useCallback(() => {
        setSelectedIds([]);
    }, []);

    const bulkUpdateStatus = useCallback(async (status) => {
        if (selectedIds.length === 0) {
            return;
        }

        const isActive = status === 'visible';
        const updatePromises = selectedIds.map(id => {
            const input = {
                id: id,
                isActive: isActive,
            };
            return handleUpdateStaticPage(
                input,
                (errorMessage) => {
                    addToast(errorMessage, { appearance: 'error' });
                }
            );
        });

        const results = await Promise.all(updatePromises);
        const successCount = results.filter(result => result !== null).length;

        if (successCount > 0) {
            setData(prevData => prevData.map(item =>
                selectedIds.includes(item.id)
                    ? { ...item, isActive: isActive }
                    : item
            ));
            const message = isActive
                ? formatMessage(
                    { defaultMessage: 'Đã hiển thị {count} trang tĩnh' },
                    { count: successCount }
                )
                : formatMessage(
                    { defaultMessage: 'Đã ẩn {count} trang tĩnh' },
                    { count: successCount }
                );
            addToast(message, { appearance: 'success' });
        }

        setSelectedIds([]);
    }, [selectedIds, addToast, formatMessage]);

    const bulkDelete = useCallback(async () => {
        if (selectedIds.length === 0) {
            return;
        }

        const result = await handleDeleteStaticPages(
            selectedIds,
            (errorMessage) => {
                addToast(errorMessage, { appearance: 'error' });
            }
        );

        if (!result) {
            return;
        }

        if (result.success) {
            if (result.deletedCount > 0) {
                addToast(
                    formatMessage(
                        { defaultMessage: 'Đã xóa {count} trang tĩnh' },
                        { count: result.deletedCount }
                    ),
                    { appearance: 'success' }
                );
            }

            if (result.errors && result.errors.length > 0) {
                result.errors.forEach((error) => {
                    addToast(error, { appearance: 'error' });
                });
            }

            setData(prevData => prevData.filter(item => !selectedIds.includes(item.id)));
            setSelectedIds([]);
            await fetchData(debouncedSearchValue, page, limit);
        } else {
            if (result.errors && result.errors.length > 0) {
                result.errors.forEach((error) => {
                    addToast(error, { appearance: 'error' });
                });
            } else {
                addToast(
                    formatMessage({ defaultMessage: 'Xóa trang tĩnh thất bại' }),
                    { appearance: 'error' }
                );
            }
        }
    }, [selectedIds, addToast, formatMessage, debouncedSearchValue, page, limit, fetchData]);

    const handleDeleteClick = useCallback(() => {
        if (selectedIds.length > 0) {
            setShowDeleteModal(true);
        }
    }, [selectedIds]);

    const handleConfirmDelete = useCallback(() => {
        setShowDeleteModal(false);
        bulkDelete();
    }, [bulkDelete]);

    const hasSelection = useMemo(() => {
        return selectedIds.length > 0;
    }, [selectedIds]);

    const isEmpty = useMemo(() => {
        return !loading && filteredData.length === 0;
    }, [loading, filteredData]);

    const totalPage = useMemo(() => {
        return Math.ceil(totalItems / limit) || 1;
    }, [totalItems, limit]);

    const handleRowDoubleClick = useCallback((itemId) => {
        history.push(`/website/content-page/edit/${itemId}`);
    }, [history]);

    const value = useMemo(() => ({
        activeTab,
        searchValue,
        selectedIds,
        data,
        filteredData,
        tabCounts,

        isSelectAll,
        hasSelection,
        isEmpty,
        totalPage,

        hoveredRowId,
        showDeleteModal,

        setActiveTab,
        setSearchValue,
        setSelectedIds,
        setData,
        setHoveredRowId,
        setShowDeleteModal,
        handleSelectAll,
        handleSelectItem,
        updateItemDisplay,
        updateItemActive,
        updateItem,
        addItem,
        removeItem,
        clearSelection,
        bulkUpdateStatus,
        bulkDelete,
        handleDeleteClick,
        handleConfirmDelete,
        handleRowDoubleClick,
        fetchData,
        loading,
        totalItems,
        page,
        limit,
    }), [
        activeTab,
        searchValue,
        selectedIds,
        data,
        filteredData,
        tabCounts,
        isSelectAll,
        hasSelection,
        isEmpty,
        totalPage,
        hoveredRowId,
        showDeleteModal,
        handleSelectAll,
        handleSelectItem,
        updateItemDisplay,
        updateItemActive,
        updateItem,
        addItem,
        removeItem,
        clearSelection,
        bulkUpdateStatus,
        bulkDelete,
        handleDeleteClick,
        handleConfirmDelete,
        handleRowDoubleClick,
        fetchData,
        loading,
        totalItems,
        page,
        limit,
    ]);

    return (
        <ContentPageContext.Provider value={value}>
            {children}
        </ContentPageContext.Provider>
    );
};
