import { useState, useCallback, useEffect } from "react";
import { useLocation, useHistory } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import { useIntl } from "react-intl";
import queryString from "querystring";
import query_lsLoyaltyPrograms from "../../../../graphql/query_lsLoyaltyPrograms";
import mutate_lsCompleteLoyaltyProgram from "../../../../graphql/mutate_lsCompleteLoyaltyProgram";
import { PROGRAM_TYPES } from "../const";
import useGetStore from "./useGetStore";

export const useLoyaltyProgramList = () => {
  const { formatMessage } = useIntl();
  const location = useLocation();
  const history = useHistory();
  const { addToast } = useToasts();
  const params = queryString.parse(location.search.slice(1, 100000));

  // State management
  const [selectedPrograms, setSelectedPrograms] = useState([]);
  const [search, setSearch] = useState(params?.q || "");
  const [page, setPage] = useState(parseInt(params?.page) || 1);
  const [pageSize, setPageSize] = useState(parseInt(params?.limit) || 25);
  const [programType, setProgramType] = useState(params?.program_type || PROGRAM_TYPES.earn);
  const [channel, setChannel] = useState([]);
  const [store, setStore] = useState([]);
  const [status, setStatus] = useState(params?.status || "");

  // Get channels and stores from useGetStore hook
  const { channels, stores, allStores } = useGetStore({ channel, store });

  // Prepare searchInput for GraphQL
  const searchInput = {
    page: page,
    pageSize: pageSize,
    programType: programType ? programType : undefined,
    name: search || undefined,
    channelIds: Array.isArray(channel) && channel.length > 0 ? channel.map(c => c.value).filter(Boolean) : undefined,
    storeIds: Array.isArray(store) && store.length > 0 ? store.map(s => s.ref_shop_id).filter(Boolean) : undefined,
    status: status || undefined,
  };
  // GraphQL query
  const {
    data: dataPrograms,
    loading: loadingPrograms,
    error: errorPrograms,
    refetch: refetchPrograms,
  } = useQuery(query_lsLoyaltyPrograms, {
    variables: {
      searchInput: searchInput,
    },
    fetchPolicy: "cache-and-network",
    onError: (error) => {
      console.error("Error fetching loyalty programs:", error);
    },
  });
  // GraphQL mutation
  const [completeProgram, { loading: completingProgram }] = useMutation(
    mutate_lsCompleteLoyaltyProgram,
    {
      onCompleted: (data) => {
        if (data?.lsCompleteLoyaltyProgram?.success) {
          addToast(
            formatMessage({
              defaultMessage: "Kết thúc chương trình thành công!",
            }),
            { appearance: "success" }
          );
          refetchPrograms();
        } else {
          addToast(
            data?.lsCompleteLoyaltyProgram?.message ||
            formatMessage({
              defaultMessage: "Kết thúc chương trình thất bại!",
            }),
            { appearance: "error" }
          );
        }
      },
      onError: (error) => {
        console.error("Error completing program:", error);
        addToast(
          formatMessage({
            defaultMessage: "Lỗi Kết thúc chương trình!",
          }),
          { appearance: "error" }
        );
      },
    }
  );
  // Extract data from GraphQL response
  const programs = dataPrograms?.lsLoyaltyPrograms?.data?.items || [];
  const total = dataPrograms?.lsLoyaltyPrograms?.data?.total || 0;
  const totalPage = dataPrograms?.lsLoyaltyPrograms?.data?.totalPages || 0;

  // Sync state with URL params when location changes
  useEffect(() => {
    const newPage = parseInt(params?.page) || 1;
    const newPageSize = parseInt(params?.limit) || 25;
    const newSearch = params?.q || "";
    const newProgramType = params?.program_type || PROGRAM_TYPES.earn;
    const newStatus = params?.status || "";

    if (newPage !== page) {
      setPage(newPage);
    }
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
    }
    if (newSearch !== search) {
      setSearch(newSearch);
    }
    if (newProgramType !== programType) {
      setProgramType(newProgramType);
    }
    if (newStatus !== status) {
      setStatus(newStatus);
    }
  }, [location.search, params, page, pageSize, search, programType, status]);

  // Sync state when channels/stores are loaded
  useEffect(() => {
    if (!channels || !stores) return;

    let newChannel = [];
    let newStore = [];

    try {
      if (params?.channels) {
        const channelCodes = params.channels.split(',');
        newChannel = channels.filter(channel => channelCodes.includes(channel.code)) || [];
      }
      if (params?.stores) {
        const storeLabels = params.stores.split(',');
        newStore = stores.filter(store => storeLabels.includes(store.label)) || [];
      }
    } catch (error) {
      newChannel = [];
      newStore = [];
    }

    if (JSON.stringify(newChannel) !== JSON.stringify(channel)) {
      setChannel(newChannel);
    }
    if (JSON.stringify(newStore) !== JSON.stringify(store)) {
      setStore(newStore);
    }
  }, [channels, stores, params?.channels, params?.stores, channel, store]);

  // Handle program type change
  const handleProgramTypeChange = useCallback(
    (newProgramType) => {
      setProgramType(newProgramType);
    },
    []
  );

  // Handle search
  const handleSearch = useCallback(
    (value) => {
      const query = {
        ...params,
        page: 1,
        q: value,
      };
      history.push(`/loyalty/program-list?${queryString.stringify(query)}`);
      setSearch(value);
      setPage(1);
    },
    [params, history]
  );

  // Handle filter changes
  const handleFilterChange = useCallback(
    (filterType, value) => {
      const query = {
        ...params,
        page: 1,
      };

      // Handle different value types safely
      if (filterType === 'channel' || filterType === 'store') {
        query[filterType] = Array.isArray(value) && value.length > 0 ? JSON.stringify(value) : undefined;
      } else {
        query[filterType] = value || undefined;
      }

      // Remove undefined values from query
      Object.keys(query).forEach(key => {
        if (query[key] === undefined) {
          delete query[key];
        }
      });

      history.push(`/loyalty/program-list?${queryString.stringify(query)}`);

      switch (filterType) {
        case 'channel':
          setChannel(Array.isArray(value) ? value : []);
          break;
        case 'store':
          setStore(Array.isArray(value) ? value : []);
          break;
        case 'status':
          setStatus(value || '');
          break;
        default:
          break;
      }
      setPage(1);
    },
    [params, history]
  );

  // Handle channel change
  const handleChannelChange = useCallback(
    (values) => {
      const channels = values?.length > 0 ? values.map(v => v.code)?.join(',') : undefined;
      history.push(`/loyalty/program-list?${queryString.stringify({ ...params, page: 1, channels })}`);
    },
    [params, history]
  );

  // Handle store change
  const handleStoreChange = useCallback(
    (values) => {
      const stores = values?.length > 0 ? values.map(v => v.label)?.join(',') : undefined;
      history.push(`/loyalty/program-list?${queryString.stringify({ ...params, page: 1, stores })}`);
    },
    [params, history]
  );

  // Handle status change
  const handleStatusChange = useCallback(
    (selectedOption) => {
      const status = selectedOption?.value || '';
      history.push(`/loyalty/program-list?${queryString.stringify({ ...params, page: 1, status })}`);
    },
    [params, history]
  );

  // Handle select all
  const handleSelectAll = useCallback(
    (checked, data = programs) => {
      if (checked) {
        const newSelected = [
          ...selectedPrograms,
          ...data
            .filter((p) => !selectedPrograms.includes(p.id))
            .map((p) => p.id),
        ];
        setSelectedPrograms(newSelected);
      } else {
        const newSelected = selectedPrograms.filter(
          (id) => !data.some((p) => p.id === id)
        );
        setSelectedPrograms(newSelected);
      }
    },
    [selectedPrograms, programs]
  );

  // Handle select row
  const handleSelectRow = useCallback(
    (id, checked) => {
      if (checked) {
        setSelectedPrograms([...selectedPrograms, id]);
      } else {
        setSelectedPrograms(selectedPrograms.filter((_id) => _id !== id));
      }
    },
    [selectedPrograms]
  );

  // Handle retry
  const handleRetry = useCallback(() => {
    refetchPrograms();
  }, [refetchPrograms]);

  // Handle complete programs
  const handleComplete = useCallback(
    (programIds) => {
      // Complete programs one by one
      programIds.forEach((programId) => {
        completeProgram({
          variables: {
            id: parseInt(programId),
          },
        });
      });
    },
    [completeProgram]
  );

  // Handle create program navigation
  const handleCreateProgram = useCallback(() => {
    history.push(programType === PROGRAM_TYPES.earn
      ? `/loyalty/create-earning-program`
      : `/loyalty/create-redeeming-program`
    );
  }, [history, programType]);

  // Get program type display text
  const getProgramTypeText = useCallback(() => {
    return programType === PROGRAM_TYPES.redeem ? "đổi điểm" : "tích điểm";
  }, [programType]);

  return {
    // State
    selectedPrograms,
    search,
    page,
    pageSize,
    programType,
    channel,
    store,
    status,

    // Data
    programs,
    total,
    totalPage,
    channels,
    stores,
    allStores,
    // Loading states
    loadingPrograms,
    completingProgram,
    errorPrograms,

    // Handlers
    handleProgramTypeChange,
    handleSearch,
    handleFilterChange,
    handleChannelChange,
    handleStoreChange,
    handleStatusChange,
    handleSelectAll,
    handleSelectRow,
    handleRetry,
    handleComplete,
    handleCreateProgram,

    // Utilities
    getProgramTypeText,
    formatMessage,
    refetchPrograms,
  };
}; 