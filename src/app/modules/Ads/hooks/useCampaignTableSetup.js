import { useCallback, useMemo } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import queryString from 'querystring';
import { useCampaignData } from './useCampaignData';
import { useModalManager } from './useModalManager';
import { useStoreMapData } from './useStoreMapData';
import { useCampaignActions } from './useCampaignActions';
import { useTrackingDialogSetup } from './useTrackingDialogSetup';
import { useCampaignColumns } from '../PageList/components/CampaignColumns';
import { ADS_ROUTES } from '../../../../_metronic/layout/components/aside/routes';

const DEFAULT_CHANNEL = "tiktok";

/**
 * Main hook setup cho CampaignTable - compose tất cả data và logic
 */
export const useCampaignTableSetup = ({
    trackingProgress,
    bulkOperations,
    useLoadAllCampaignHook,
    addToast,
    formatMessage,
}) => {
    const history = useHistory();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));

    // Campaign data
    const campaignData = useCampaignData(params);
    const {
        listAds,
        totalRecord,
        totalPage,
        viewConfig,
        effectiveSelectedFields,
        fieldMap,
        isLoading,
        refetchAdsList,
        refetchViewConfig,
        page,
        limit,
        objective_type,
        fieldConfig,
        dataReportCampaignTodayMetrics,
        totalCampaignLive,
        totalCampaignProduct,
        sortBy,
        sortType,
        applySort,
    } = campaignData;

    // Modal management
    const modal = useModalManager();

    // Store data
    const storeMap = useStoreMapData();

    // Campaign actions (reload, sync)
    const campaignActions = useCampaignActions({
        refetchAdsList,
        addToast,
        formatMessage
    });

    // Connector channel code
    const connector_channel_code = useMemo(() => {
        return params?.connector_channel_code || DEFAULT_CHANNEL;
    }, [params]);

    // Load all campaign hook
    const { handleLoadAllCampaign, loading: loadingLoadAllCampaign } = useLoadAllCampaignHook({
        campaign_type: 'GMV_MAX',
        connector_channel_code: connector_channel_code,
        refetchAdsList,
        startTracking: trackingProgress.startTracking,
        addToast,
        formatMessage,
    });

    // Tracking dialog setup - pass refetchAdsList
    const trackingDialog = useTrackingDialogSetup({
        trackingProgress,
        refetchAdsList
    });

    // Campaign columns - pass handlers
    const { columns } = useCampaignColumns({
        ids: [],
        setIds: () => { },
        listAds,
        objective_type,
        effectiveSelectedFields,
        viewConfig,
        fieldMap,
        fieldConfig,
        storeMap,
        formatMessage,
        setSelectedCampaign: modal.setSelectedCampaign,
        setSelectedField: modal.setSelectedField,
        setShowModal: modal.handleOpenFieldModal,
        handleReloadCampaign: campaignActions.handleReloadCampaign,
        handleRetrySyncCampaign: campaignActions.handleRetrySyncCampaign,
        sortBy,
        sortType,
        onSort: applySort,
    });

    // Handlers
    const handleConfigUpdated = useCallback(async () => {
        try {
            await refetchViewConfig();
        } catch (error) {
            console.error('Error refetching view config after update:', error);
        }
    }, [refetchViewConfig]);

    const handleBulkEditClick = useCallback((ids) => {
        const selectedIds = ids.map(id => id.id);
        history.push({
            pathname: ADS_ROUTES.BULK_EDIT,
            state: {
                ids: selectedIds,
            }
        });
    }, [history]);

    // Metrics
    const totalBudget = dataReportCampaignTodayMetrics?.adsReportCampaignTodayMetrics?.data?.budget;
    const totalROI = dataReportCampaignTodayMetrics?.adsReportCampaignTodayMetrics?.data?.roi;

    // Loading state
    const isLoadingAll = isLoading || loadingLoadAllCampaign || campaignActions.loadingReloadCampaign || campaignActions.loadingRetrySyncCampaign;

    return {
        // Campaign data
        listAds,
        totalRecord,
        totalPage,
        page,
        limit,
        totalBudget,
        totalROI,
        objective_type,
        columns,
        totalCampaignLive,
        totalCampaignProduct,

        // Modal states
        modal,

        // Tracking
        trackingDialog,
        trackingProgress,

        // Bulk operations
        bulkOperations,

        // Handlers
        handleLoadAllCampaign,
        handleConfigUpdated,
        handleBulkEditClick,

        // Campaign actions
        campaignActions,

        // States
        isLoadingAll,

        // Data
        location,
        connector_channel_code,
        refetchAdsList,
    };
};
