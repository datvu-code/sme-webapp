import React, { createContext, useContext, useState, useMemo, useCallback, useEffect } from 'react';
import { useToasts } from 'react-toast-notifications';
import { useLocation, useHistory } from 'react-router-dom';
import queryString from 'querystring';
import { useDebouncedValue } from '../../../../hooks/useDebouncedValue';
import { handleGetFacets } from '../api/facets/query/query_GetFacets';
import { handleUpdateFacet } from '../api/facets/mutation/mutation_UpdateFacet';

const FacetContext = createContext(undefined);

export const useFacetContext = () => {
    const context = useContext(FacetContext);
    if (context === undefined) {
        throw new Error('useFacetContext must be used within a FacetProvider');
    }
    return context;
};

export const FacetProvider = ({ children }) => {
    const { addToast } = useToasts();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));

    const urlSearchValue = useMemo(() => params.q || '', [params.q]);
    const [searchValue, setSearchValue] = useState(() => urlSearchValue);
    const [debouncedSearchValue] = useDebouncedValue(searchValue, 500);
    const [selectedIds, setSelectedIds] = useState([]);

    const pageSize = useMemo(() => {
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

    const [loading, setLoading] = useState(false);
    const [allData, setAllData] = useState([]);
    const [totalItems, setTotalItems] = useState(0);

    // Sync searchValue with URL params when URL changes (e.g., from pasted link)
    useEffect(() => {
        if (urlSearchValue !== searchValue) {
            setSearchValue(urlSearchValue);
        }
    }, [urlSearchValue]);

    const currentPage = useMemo(() => {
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

    const setCurrentPage = useCallback((page) => {
        const newParams = {
            ...params,
            page: page > 1 ? page : undefined
        };
        // Keep limit in URL if it exists
        if (params.limit) {
            newParams.limit = params.limit;
        }
        const query = queryString.stringify(newParams);
        history.push(`${location.pathname}${query ? `?${query}` : ''}`);
    }, [params, location.pathname, history]);

    const updatePageSize = useCallback((newPageSize) => {
        const newParams = {
            ...params,
            limit: newPageSize > 25 ? newPageSize : undefined,
            page: 1 // Reset to first page when changing page size
        };
        // Keep search query if it exists
        if (params.q) {
            newParams.q = params.q;
        }
        const query = queryString.stringify(newParams);
        history.push(`${location.pathname}${query ? `?${query}` : ''}`);
    }, [params, location.pathname, history]);

    // Alias for compatibility
    const setPageSize = updatePageSize;

    // Update URL when debounced search value changes (from user input)
    useEffect(() => {
        const normalizedDebounced = (debouncedSearchValue || '').toString().trim();
        const normalizedUrl = (urlSearchValue || '').toString().trim();

        if (normalizedDebounced !== normalizedUrl) {
            const newParams = {
                ...params,
                page: undefined,
            };

            // Only add q param if search value is not empty
            if (normalizedDebounced) {
                newParams.q = normalizedDebounced;
            } else {
                delete newParams.q;
            }

            const query = queryString.stringify(newParams);
            history.push(`${location.pathname}${query ? `?${query}` : ''}`);
        }
    }, [debouncedSearchValue, urlSearchValue, params, location.pathname, history]);

    // Fetch data from API
    useEffect(() => {
        const fetchFacets = async () => {
            setLoading(true);
            try {
                const skip = (currentPage - 1) * pageSize;
                const options = {
                    skip,
                    take: pageSize,
                    sort: {
                        createdAt: 'DESC'
                    }
                };

                if (debouncedSearchValue) {
                    options.filter = {
                        name: { contains: debouncedSearchValue }
                    };
                }

                const result = await handleGetFacets(
                    options,
                    (errorMessage) => {
                        addToast(errorMessage, { appearance: 'error' });
                    }
                );

                if (result) {
                    setAllData(result.items);
                    setTotalItems(result.totalItems);
                }
            } catch (error) {
                console.error('Error fetching facets:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchFacets();
    }, [currentPage, pageSize, debouncedSearchValue, addToast]);

    const isSelectAll = useMemo(() => {
        return selectedIds.length > 0 && selectedIds.length === allData.length;
    }, [selectedIds, allData.length]);

    const handleSelectAll = useCallback((checked) => {
        if (checked) {
            setSelectedIds(allData.map(item => item.id));
        } else {
            setSelectedIds([]);
        }
    }, [allData]);

    const handleSelectItem = useCallback((id, checked) => {
        if (checked) {
            setSelectedIds(prev => [...prev, id]);
        } else {
            setSelectedIds(prev => prev.filter(itemId => itemId !== id));
        }
    }, []);

    const toggleFacetDisplay = useCallback(async (id) => {
        const currentItem = allData.find(item => item.id === id);
        if (!currentItem) return;

        const newIsPrivate = !currentItem.isPrivate;

        try {
            const result = await handleUpdateFacet(
                {
                    id,
                    isPrivate: newIsPrivate
                },
                (errorMessage) => {
                    addToast(errorMessage, { appearance: 'error' });
                }
            );

            if (result) {
                setAllData(prev => prev.map(item =>
                    item.id === id ? { ...item, isPrivate: result.isPrivate } : item
                ));
            }
        } catch (error) {
            console.error('Error updating facet:', error);
        }
    }, [allData, addToast]);

    const totalPages = useMemo(() => {
        return Math.ceil(totalItems / pageSize);
    }, [totalItems, pageSize]);

    const value = useMemo(() => ({
        searchValue,
        setSearchValue,
        selectedIds,
        setSelectedIds,
        data: allData,
        allData,
        isSelectAll,
        handleSelectAll,
        handleSelectItem,
        toggleFacetDisplay,
        currentPage,
        setCurrentPage,
        pageSize,
        setPageSize,
        totalPages,
        totalItems,
        loading
    }), [
        searchValue,
        selectedIds,
        allData,
        isSelectAll,
        handleSelectAll,
        handleSelectItem,
        toggleFacetDisplay,
        currentPage,
        pageSize,
        totalPages,
        totalItems,
        loading
    ]);

    return (
        <FacetContext.Provider value={value}>
            {children}
        </FacetContext.Provider>
    );
};
