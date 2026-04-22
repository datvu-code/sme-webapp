// hooks/useCampaignData.js
import { useCallback, useMemo } from 'react';
import { useQuery } from '@apollo/client';
import query_adsGetListCampaign from '../../../../graphql/query_adsGetListCampaign';
import query_adsGetCampaignViewConfig from '../../../../graphql/query_adsGetCampaignViewConfig';
import { CAMPAIGN_TYPE, LIMIT_DEFAULT, OBJECT_CAMPAIGN_TYPE_LIVE, OBJECT_CAMPAIGN_TYPE_PRODUCT, PAGE_DEFAULT, SEARCH_TYPE_OPTIONS_PRODUCT, SORT_TYPE, STATUS_ACTIVE } from '../PageList/constant/constant';
import { CAMPAIGN_LIST_PRODUCT, CAMPAIGN_LIST_LIVE } from '../PageList/constant/campaign-script';
import query_adsReportCampaignTodayMetrics from '../../../../graphql/query_adsReportCampaignTodayMetrics';
import dayjs from 'dayjs';
import query_adsGetAggregateCampaign from '../../../../graphql/query_adsGetAggregateCampaign';
import { useAdsFilter } from './useAdsFilter';
import { useHistory, useLocation } from 'react-router-dom';
import queryString from 'querystring';
// import { useAdsFilter } from './useAdsFilter';

const CAMPAIGN_FIELD_MAP = {
    [CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT]: CAMPAIGN_LIST_PRODUCT,
    [CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_LIVE]: CAMPAIGN_LIST_LIVE,
};

const GMV_MAX = 'GMV_MAX'

// Các trường đã có trong first column
const FIRST_COLUMN_FIELDS = ['name', 'status'];

export const useCampaignData = (params) => {
    // Parse các param từ URL
    // const { payload } = useAdsFilter();
    const { payload } = useAdsFilter();
    const history = useHistory();
    const location = useLocation();

    const {
        page: pageParam,
        limit: limitParam,
        objective_type: objectiveTypeParam,
        search_type: searchTypeParam,
        q: searchQuery,
        status: statusParam,
        sync_status: syncStatusParam,
        stores: storesParam,
        sort_by: sortByParam,
        sort_type: sortTypeParam,
        gt,
        lt,
        list_campaign_id: listCampaignIdParam,
        advertiser_ids: advertiserIdsParam,
    } = params;


    const startDate = useMemo(() => {
        if (gt) return dayjs(gt).format('YYYY-MM-DD');
        if (payload?.start_date) return dayjs(payload.start_date).format('YYYY-MM-DD');
        return dayjs().startOf('day').format('YYYY-MM-DD');
    }, [gt, payload]);

    const endDate = useMemo(() => {
        if (lt) return dayjs(lt).format('YYYY-MM-DD');
        if (payload?.end_date) return dayjs(payload.end_date).format('YYYY-MM-DD');
        return dayjs().endOf('day').format('YYYY-MM-DD');
    }, [lt, payload]);

    const listCampaignId = useMemo(() => {
        if (!listCampaignIdParam) return [];
        return listCampaignIdParam
            .split(',')
            .map(id => Number(id.trim()))
            .filter(id => !Number.isNaN(id));
    }, [listCampaignIdParam]);

    const listStoreId = useMemo(() => {
        if (!storesParam) return [];
        return storesParam
            .split(',')
            .map(id => String(id.trim()))
            .filter(id => id && id.length > 0);
    }, [storesParam]);

    const advertiserIds = useMemo(() => {
        if (!advertiserIdsParam) return [];
        if (typeof advertiserIdsParam == 'string') {
            return advertiserIdsParam
                .split(',')
                .map(id => Number(id.trim()))
                .filter(id => !Number.isNaN(id));
        }
        if (Array.isArray(advertiserIdsParam)) {
            return advertiserIdsParam
                .map(id => Number(id))
                .filter(id => !Number.isNaN(id));
        }
        return [];
    }, [advertiserIdsParam]);

    // Xử lý page
    const page = useMemo(() => {
        try {
            let _page = Number(pageParam);
            if (!Number.isNaN(_page)) {
                return Math.max(PAGE_DEFAULT, _page);
            } else {
                return PAGE_DEFAULT;
            }
        } catch (error) {
            return PAGE_DEFAULT;
        }
    }, [pageParam]);

    // Xử lý limit
    const limit = useMemo(() => {
        try {
            let _value = Number(limitParam);
            if (!Number.isNaN(_value)) {
                return Math.max(25, _value);
            } else {
                return LIMIT_DEFAULT;
            }
        } catch (error) {
            return LIMIT_DEFAULT;
        }
    }, [limitParam]);

    // Xử lý objective_type
    const objective_type = useMemo(() => {
        return objectiveTypeParam || CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT;
    }, [objectiveTypeParam]);

    // Xử lý search_type
    const search_type = useMemo(() => {
        return searchTypeParam || SEARCH_TYPE_OPTIONS_PRODUCT[0].value;
    }, [searchTypeParam]);

    const currentSortBy = typeof sortByParam == 'string' && sortByParam ? sortByParam : 'cost';
    const currentSortType =
        typeof sortTypeParam == 'string' && sortTypeParam
            ? sortTypeParam.toLowerCase()
            : SORT_TYPE.DESC;

    // Detect whether URL actually has sort params or we are just using default values
    const hasSortParam =
        typeof sortByParam === 'string' && !!sortByParam &&
        typeof sortTypeParam === 'string' && !!sortTypeParam;

    // Biến search cho API
    const searchVariables = useMemo(() => {
        // Always send sort_by & sort_type to API with default values when params are missing
        const sort_by = currentSortBy;
        const sort_type = currentSortType;

        return {
            objective_type: objective_type,
            search_type: search_type,
            q: searchQuery,
            status: statusParam,
            ...(syncStatusParam ? { sync_status: Number(syncStatusParam) } : {}),
            start_date: startDate,
            end_date: endDate,
            start_hour: payload.start_hour,
            end_hour: payload.end_hour,
            ref_store_id: listStoreId,
            ...(advertiserIds.length > 0 && { advertiser_ids: advertiserIds }),
            ...(listCampaignId.length > 0 && { list_campaign_id: listCampaignId }),
            ...(sort_by && sort_type && { sort_by, sort_type }),
        };
    }, [
        objective_type,
        search_type,
        searchQuery,
        statusParam,
        syncStatusParam,
        startDate,
        endDate,
        listCampaignId,
        listStoreId,
        advertiserIds,
        payload,
        currentSortBy,
        currentSortType,
    ]);

    const getNextSort = useCallback((field) => {
        if (!hasSortParam) {
            return { sort_by: field, sort_type: SORT_TYPE.ASC };
        }

        if (currentSortBy !== field) return { sort_by: field, sort_type: SORT_TYPE.ASC };
        if (currentSortType == SORT_TYPE.ASC) return { sort_by: field, sort_type: SORT_TYPE.DESC };
        return { sort_by: undefined, sort_type: undefined };
    }, [hasSortParam, currentSortBy, currentSortType]);

    const applySort = useCallback((field) => {
        const next = getNextSort(field);
        const nextParams = { ...(params || {}), page: 1 };

        if (next.sort_by && next.sort_type) {
            nextParams.sort_by = next.sort_by;
            nextParams.sort_type = next.sort_type;
        } else {
            delete nextParams.sort_by;
            delete nextParams.sort_type;
        }

        history.push(`${location.pathname}?${queryString.stringify(nextParams)}`);
    }, [getNextSort, history, location.pathname, params]);

    // Gọi API lấy danh sách campaign
    const {
        data: dataAdsList,
        loading: loadingAdsList,
        refetch: refetchAdsList,
        error: errorAdsList
    } = useQuery(query_adsGetListCampaign, {
        variables: {
            page,
            per_page: limit,
            search: searchVariables,
        },
        fetchPolicy: 'cache-and-network'
    });

    // Gọi API lấy cấu hình view
    const {
        data: dataViewConfig,
        loading: loadingViewConfig,
        refetch: refetchViewConfig,
        error: errorViewConfig
    } = useQuery(query_adsGetCampaignViewConfig, {
        variables: { campaign_type: objective_type },
        fetchPolicy: 'cache-and-network'
    });

    // Gọi API lấy metrics
    const {
        data: dataReportCampaignTodayMetrics,
        loading: loadingReportCampaignTodayMetrics,
    } = useQuery(query_adsReportCampaignTodayMetrics, {
        variables: {
            search: {
                campaign_type: GMV_MAX,
                status: STATUS_ACTIVE.ENABLE,
                start_date: dayjs().startOf('day').format('YYYY-MM-DD'),
                end_date: dayjs().endOf('day').format('YYYY-MM-DD'),
                advertiser_ids: advertiserIds,
            },
        },
        fetchPolicy: 'cache-and-network'
    });

    // Gọi API lấy số lượng campaign product
    const {
        data: dataAggregateCampaignProduct,
        loading: loadingAggregateCampaignProduct,
    } = useQuery(query_adsGetAggregateCampaign, {
        variables: {
            search: {
                ...searchVariables,
                objective_type: OBJECT_CAMPAIGN_TYPE_PRODUCT,
            },
        },
        fetchPolicy: 'cache-and-network'
    });

    // Gọi API lấy số lượng campaign live
    const {
        data: dataAggregateCampaignLive,
        loading: loadingAggregateCampaignLive,
    } = useQuery(query_adsGetAggregateCampaign, {
        variables: {
            search: {
                ...searchVariables,
                objective_type: OBJECT_CAMPAIGN_TYPE_LIVE,
            },
        },
        fetchPolicy: 'cache-and-network'
    });

    // Số lượng campaign product
    const totalCampaignProduct = dataAggregateCampaignProduct?.adsGetAggregateCampaign?.count || 0;
    // Số lượng campaign live
    const totalCampaignLive = dataAggregateCampaignLive?.adsGetAggregateCampaign?.count || 0;

    // Xử lý dữ liệu danh sách campaign
    const listAds = useMemo(() => {
        return dataAdsList?.adsGetListCampaign?.data || [];
    }, [dataAdsList]);

    const listAdsTotal = useMemo(() => {
        return dataAdsList?.adsGetListCampaign?.total || 0;
    }, [dataAdsList]);

    const totalRecord = useMemo(() => {
        return dataAdsList?.adsGetListCampaign?.total || 0;
    }, [dataAdsList]);

    const totalPage = useMemo(() => {
        return Math.ceil(totalRecord / limit);
    }, [totalRecord, limit]);

    // Xử lý view config
    const viewConfig = dataViewConfig?.adsGetCampaignViewConfig?.data;

    // Lấy danh sách field cần hiển thị theo thứ tự đúng
    const effectiveSelectedFields = useMemo(() => {
        if (!viewConfig) return [];

        const {
            selected_fields = [],
            pinned_fields = [],
            required_fields = [],
            system_default_fields = [],
        } = viewConfig;

        // Lọc bỏ các trường đã có trong first column
        const filterOutFirstColumnFields = (fields) =>
            fields.filter(field => !FIRST_COLUMN_FIELDS.includes(field));

        const filteredPinnedFields = filterOutFirstColumnFields(pinned_fields);
        const filteredRequiredFields = filterOutFirstColumnFields(required_fields);
        const filteredSystemDefaultFields = filterOutFirstColumnFields(system_default_fields);
        const filteredSelectedFields = filterOutFirstColumnFields(selected_fields);

        // Ưu tiên thứ tự từ selected_fields
        if (Array.isArray(filteredSelectedFields) && filteredSelectedFields.length > 0) {
            return filteredSelectedFields;
        }

        // Nếu không có selected_fields, dùng thứ tự mặc định
        const displayOrder = [
            ...filteredPinnedFields,
            ...filteredRequiredFields.filter(field => !filteredPinnedFields.includes(field)),
            ...filteredSystemDefaultFields.filter(field =>
                !filteredPinnedFields.includes(field) && !filteredRequiredFields.includes(field)
            ),
        ];

        // Remove duplicate, giữ thứ tự
        return Array.from(new Set(displayOrder));
    }, [viewConfig]);

    // Lấy field map cho objective_type hiện tại
    const fieldMap = useMemo(() => {
        const baseList = CAMPAIGN_FIELD_MAP[objective_type] || [];
        return new Map(baseList.map(item => [item.value, item]));
    }, [objective_type]);

    // Trạng thái loading tổng hợp
    const isLoading = loadingAdsList || loadingViewConfig || loadingReportCampaignTodayMetrics || loadingAggregateCampaignProduct || loadingAggregateCampaignLive;

    // Lỗi tổng hợp
    const hasError = errorAdsList || errorViewConfig;
    const errorMessage = errorAdsList?.message || errorViewConfig?.message;

    return {
        // Dữ liệu
        listAds,
        listAdsTotal,
        totalRecord,
        totalPage,
        viewConfig,
        effectiveSelectedFields,
        fieldMap,

        // Trạng thái
        isLoading,
        loadingAdsList,
        loadingViewConfig,
        hasError,
        errorMessage,

        // Refetch functions
        refetchAdsList,
        refetchViewConfig,

        // Pagination
        page,
        limit,

        // Search variables
        searchVariables,
        objective_type,

        // Sort
        sortBy: currentSortBy,
        sortType: currentSortType,
        applySort,

        // Tính toán
        fieldConfig: {
            FIRST_COLUMN_FIELDS,
            CAMPAIGN_FIELD_MAP
        },

        // Metrics
        dataReportCampaignTodayMetrics,
        loadingReportCampaignTodayMetrics,

        // Aggregate campaign
        totalCampaignLive,
        totalCampaignProduct,
    };
};