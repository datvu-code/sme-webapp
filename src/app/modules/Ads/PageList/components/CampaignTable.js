import React, { useCallback, useState, useMemo } from 'react'
import { useIntl } from 'react-intl'
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { CAMPAIGN_TYPE } from '../constant/constant';
import ConfigCampaign from './ConfigCampaign';
import CampaignFilter from './CampaignFilter';
import ModalEditCampaignField from './ModalEditCampaignField';
import { useToasts } from 'react-toast-notifications';
import { BULK_ACTION, BulkEditResultDialog } from '../../BulkEdit/components/BulkEditResultDialog';
import queryString from 'querystring';
import { useLocation, useHistory, useParams } from 'react-router-dom';
import { ADS_ROUTES } from '../../../../../_metronic/layout/components/aside/routes';
import { Tooltip, OverlayTrigger } from 'react-bootstrap';
import { Tab, TableBasic } from '@/ui/common';

// Import hooks
import CampaignHeader from './CampaignHeader';
import CampaignActionBar from './CampaignActionBar';
import { useCampaignColumns } from './CampaignColumns';
import {
    useCampaignData,
    useModalManager,
    useStoreMapData,
    useCampaignActions,
    useTrackingProgress,
    useLoadAllCampaign,
    useTrackingDialogSetup,
    useBulkOperations,
} from '../../hooks';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import { HistoryIcon } from '../../icons/history-icon';
import { Button } from '@/ui/common';
import ModalLoadCampaign from './ModalLoadCampaign';

const GMV_MAX = 'GMV_MAX';
const DEFAULT_CHANNEL = 'tiktok';

const CampaignTable = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();
    const location = useLocation();
    const routeParams = useParams();
    const qsParams = queryString.parse(location.search.slice(1, 100000));
    const params = {
        ...qsParams,
        ...(routeParams?.id ? { list_campaign_id: routeParams.id } : {}),
    };

    // State for selected campaigns
    const [ids, setIds] = useState([]);
    const [showLoadCampaignModal, setShowLoadCampaignModal] = useState(false);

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
        sortBy,
        sortType,
        applySort,
        fieldConfig,
        dataReportCampaignTodayMetrics,
        totalCampaignLive,
        totalCampaignProduct,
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

    // Tracking progress
    const trackingProgress = useTrackingProgress({
        trackingId: null,
        addToast,
        formatMessage
    });

    // Connector channel code
    const connector_channel_code = useMemo(() => {
        return params?.connector_channel_code || DEFAULT_CHANNEL;
    }, [params]);

    // Load all campaign
    const { handleLoadAllCampaign, loading: loadingLoadAllCampaign } = useLoadAllCampaign({
        campaign_type: GMV_MAX,
        connector_channel_code: connector_channel_code,
        refetchAdsList,
        startTracking: trackingProgress.startTracking,
        addToast,
        formatMessage,
    });

    // Tracking dialog setup
    const trackingDialog = useTrackingDialogSetup({
        trackingProgress,
        refetchAdsList
    });

    // Bulk operations
    const bulkOperations = useBulkOperations({
        ids,
        refetchAdsList,
        addToast,
        formatMessage
    });

    // Campaign columns
    const { columns } = useCampaignColumns({
        ids,
        setIds,
        listAds,
        objective_type,
        effectiveSelectedFields,
        viewConfig,
        fieldMap,
        fieldConfig,
        storeMap,
        formatMessage,
        handleOpenFieldModal: modal.handleOpenFieldModal,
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

    const handleBulkEditClick = useCallback(() => {
        const selectedIds = ids.map(id => id.id);
        history.push({
            pathname: ADS_ROUTES.BULK_EDIT,
            state: {
                ids: selectedIds,
            }
        });
    }, [ids, history]);

    // Metrics
    const totalBudget = dataReportCampaignTodayMetrics?.adsReportCampaignTodayMetrics?.data?.budget;
    const totalROI = dataReportCampaignTodayMetrics?.adsReportCampaignTodayMetrics?.data?.roi;

    // Loading state
    const isLoadingAll = isLoading || loadingLoadAllCampaign || campaignActions.loadingReloadCampaign || campaignActions.loadingRetrySyncCampaign;

    const emptyMessage = useMemo(() => (
        <div className='d-flex flex-column align-items-center justify-content-center my-10'>
            <img src={toAbsoluteUrl("/media/empty.png")} alt='' width={80} />
            <span className='mt-4'>
                {formatMessage({ defaultMessage: 'Chưa có thông tin chiến dịch' })}
            </span>
        </div>
    ), [formatMessage]);

    const tabs = useMemo(() => {
        const currentObjectiveType = params?.objective_type || CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT;

        const baseTabs = [
            {
                value: CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_PRODUCT,
                label: formatMessage({ defaultMessage: 'Product GMV Max' }),
                count: totalCampaignProduct,
            },
            {
                value: CAMPAIGN_TYPE.OBJECT_CAMPAIGN_TYPE_LIVE,
                label: formatMessage({ defaultMessage: 'Live GMV Max' }),
                count: totalCampaignLive,
            },
        ];

        return baseTabs.map((t) => ({
            value: t.value,
            label: (
                <>
                    {t.label} ({t.count || 0})
                </>
            ),
            isActive: () => t.value === currentObjectiveType,
            onClick: () => {
                setIds([]);
                history.push(`${location.pathname}?${queryString.stringify({ ...params, objective_type: t.value })}`);
            },
        }));
    }, [formatMessage, history, location.pathname, params, totalCampaignLive, totalCampaignProduct]);

    return (<>
        <div className='tw-p-6 tw-bg-white tw-rounded-t-lg'>
            {/* <LoadingDialog show={isLoadingAll} /> */}

            <CampaignHeader
                formatMessage={formatMessage}
                totalBudget={totalBudget}
                totalROI={totalROI}
            />

            <div>
                {/* Filter */}
                <CampaignFilter objective_type={objective_type} />
                {/* Tabs */}
                <div className='tw-flex tw-items-center tw-justify-between tw-w-full tw-mb-4'>
                    <div style={{ flex: 1 }}>
                        <Tab tabs={tabs} />
                    </div>
                    <div className='tw-ml-3 tw-flex tw-items-center'>
                        <AuthorizationWrapper keys={['list_campaign_reload']}>
                            <OverlayTrigger
                                overlay={<Tooltip
                                    style={{ maxWidth: '250px' }}
                                    id="reload-tooltip">{formatMessage({ defaultMessage: 'Vui lòng tải chiến dịch nếu có thay đổi chiến dịch ở trên sàn. (Các thay đổi thực hiện thông qua UpS sẽ không cần tải lại)' })}</Tooltip>}
                            >
                                <Button variant='primary' onClick={() => setShowLoadCampaignModal(true)}>
                                    {formatMessage({ defaultMessage: 'Tải chiến dịch' })}
                                </Button>
                            </OverlayTrigger>

                        </AuthorizationWrapper>

                        <AuthorizationWrapper keys={['list_campaign_change_history']}>
                            <OverlayTrigger
                                overlay={<Tooltip id="history-tooltip">{formatMessage({ defaultMessage: 'Lịch sử thay đổi chiến dịch' })}</Tooltip>}
                            >
                                <Button variant='secondary' className='ml-3' onClick={() => history.push(ADS_ROUTES.HISTORY)}>
                                    <HistoryIcon />
                                </Button>
                            </OverlayTrigger>
                        </AuthorizationWrapper>
                    </div>
                </div>

                {/* Action Bar */}
                <CampaignActionBar
                    ids={ids}
                    isBulkProcessing={bulkOperations.isBulkProcessing}
                    formatMessage={formatMessage}
                    handleBulkEnableDisable={bulkOperations.handleBulkEnableDisable}
                    handleBulkEditClick={handleBulkEditClick}
                    setModalConfirmCampaign={modal.handleOpenConfigModal}
                    handleLoadAllCampaign={handleLoadAllCampaign}
                />

            </div >
        </div>
        {/* Table */}
        <TableBasic
            columns={columns}
            data={listAds || []}
            loading={isLoadingAll}
            headerSticky
            headerStickyTop={60}
            emptyMessage={emptyMessage}
            rowKey="id"
            tableStyle={isLoadingAll ? { opacity: 0.4, fontSize: 14 } : { fontSize: 14 }}
            enableHorizontalScroll
            pagination={{
                page,
                totalPage,
                limit,
                totalRecord,
                count: listAds?.length || 0,
                loading: isLoadingAll,
                basePath: location.pathname,
            }}
        />

        {/* Modals */}
        {
            modal.modalConfirmCampaign && (
                <ConfigCampaign
                    show={modal.modalConfirmCampaign}
                    onHide={modal.handleCloseConfigModal}
                    campaign_type={objective_type}
                    onConfigUpdated={handleConfigUpdated}
                />
            )
        }

        <ModalEditCampaignField
            show={modal.showModal}
            onHide={modal.handleCloseFieldModal}
            campaign={modal.selectedCampaign}
            field={modal.selectedField}
            target={modal.fieldModalTarget}
            onUpdate={refetchAdsList}
        />

        <ModalLoadCampaign
            show={showLoadCampaignModal}
            onHide={() => setShowLoadCampaignModal(false)}
            defaultConnectorChannelCode={connector_channel_code}
            onConfirm={(payload) => {
                setShowLoadCampaignModal(false);
                handleLoadAllCampaign(payload);
            }}
            loading={loadingLoadAllCampaign}
        />

        {/* Bulk Edit Result Dialog for Sync Campaign */}
        <BulkEditResultDialog
            show={bulkOperations.showBulkResultDialog}
            onHide={bulkOperations.handleCloseBulkResultDialog}
            resultData={bulkOperations.bulkResultData}
            isProcessing={bulkOperations.isBulkProcessing}
            currentProgress={bulkOperations.currentProgress}
            totalProgress={bulkOperations.totalProgress}
            action={BULK_ACTION.SYNC}
            title={formatMessage({ defaultMessage: 'Kết quả đồng bộ chiến dịch' })}
        />

        {/* Tracking Progress Dialog for Load Campaign */}
        {/* Chỉ hiển thị modal khi:
                    - Đang xử lý và có totalProgress > 0 (đang có tiến trình thực sự)
                    - Hoặc có resultData (đã có kết quả)
                    - Tránh hiển thị khi isProcessing && totalProgress === 0 để tránh nháy */}
        {
            ((trackingProgress.isProcessing && trackingProgress.totalProgress > 0) || trackingProgress.resultData) && (
                <BulkEditResultDialog
                    show={true}
                    onHide={trackingDialog.handleCloseTrackingDialog}
                    resultData={trackingProgress.resultData}
                    isProcessing={trackingProgress.isProcessing}
                    currentProgress={trackingProgress.currentProgress}
                    totalProgress={trackingProgress.totalProgress}
                    onClose={trackingDialog.handleCloseTrackingDialog}
                    title={formatMessage({ defaultMessage: 'Kết quả tải chiến dịch' })}
                    action={BULK_ACTION.LOAD}
                />
            )
        }
    </>
    )
}

export default CampaignTable;