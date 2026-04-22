import { useState, useEffect, useMemo, useCallback } from 'react';
import { useToasts } from 'react-toast-notifications';
import { map_collections_api_to_table_data } from '../schemas';
import { handleGetCollections } from '../../api/collections/query';

export const useCollectionData = (params = {}) => {
  const { addToast } = useToasts();
  
  // Parse params
  const {
    page = 1,
    limit = 25,
    search = '',
  } = params;

  // State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [apiData, setApiData] = useState(null);

  // Build query options
  const queryOptions = useMemo(() => {
    const skip = (page - 1) * limit;
    const options = {
      skip,
      take: limit,
      sort: {
        createdAt: 'DESC',
      },
    };

    // Add filter if search is provided (trim và check empty)
    const searchTerm = search?.trim();
    if (searchTerm) {
      options.filter = {
        name: { contains: searchTerm },
      };
    }

    return options;
  }, [page, limit, search]);

  // Fetch data from API
  const fetchCollections = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await handleGetCollections(
        queryOptions,
        (errorMessage) => {
          setError(errorMessage);
          if (addToast) {
            addToast(errorMessage, { appearance: 'error' });
          }
        }
      );

      if (result) {
        setApiData(result);
      } else {
        setApiData(null);
      }
    } catch (err) {
      const errorMessage = err.message || 'Lấy danh sách collections thất bại';
      setError(errorMessage);
      if (addToast) {
        addToast(errorMessage, { appearance: 'error' });
      }
      setApiData(null);
    } finally {
      setLoading(false);
    }
  }, [queryOptions, addToast]);

  // Fetch on mount and when params change
  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  // Refetch function
  const refetch = useCallback(() => {
    fetchCollections();
  }, [fetchCollections]);

  // Transform data
  const collections = useMemo(() => {
    if (apiData) {
      return map_collections_api_to_table_data(apiData);
    }
    return [];
  }, [apiData]);

  // Calculate pagination
  const totalRecord = useMemo(() => {
    if (apiData) {
      return apiData.totalItems || 0;
    }
    return 0;
  }, [apiData]);

  const totalPage = useMemo(() => {
    return Math.ceil(totalRecord / limit);
  }, [totalRecord, limit]);

  return {
    collections,
    loading,
    error,
    refetch,
    totalRecord,
    totalPage,
    page,
    limit,
  };
};
