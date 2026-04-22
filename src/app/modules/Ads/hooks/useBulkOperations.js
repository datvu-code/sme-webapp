import { useCallback, useState } from 'react';
import { useMutation } from '@apollo/client';
import mutate_adsUpdateCampaign from '../../../../graphql/mutate_adsUpdateCampaign';
import { STATUS_ACTIVE } from '../PageList/constant/constant';
import { useSelector } from 'react-redux';

export const useBulkOperations = ({ ids, refetchAdsList, addToast, formatMessage }) => {
    const { user } = useSelector((state) => state.auth);
    const [showBulkResultDialog, setShowBulkResultDialog] = useState(false);
    const [bulkResultData, setBulkResultData] = useState(null);
    const [isBulkProcessing, setIsBulkProcessing] = useState(false);
    const [currentProgress, setCurrentProgress] = useState(0);
    const [totalProgress, setTotalProgress] = useState(0);

    const [bulkUpdateCampaign] = useMutation(mutate_adsUpdateCampaign, {
        awaitRefetchQueries: true,
        refetchQueries: ['adsGetListCampaign', 'adsGetAggregateCampaign', 'adsReportCampaignTodayMetrics'],
        onError: (error) => {
            console.error('Bulk update error:', error);
        }
    });

    const handleBulkEnableDisable = useCallback(async (isEnable) => {
        if (ids.length === 0) return;

        setIsBulkProcessing(true);
        setShowBulkResultDialog(true);
        setCurrentProgress(0);
        setTotalProgress(ids.length);
        setBulkResultData(null);

        const result = {
            total: ids.length,
            total_success: 0,
            total_error: 0,
            list_error: []
        };

        const targetStatus = isEnable ? STATUS_ACTIVE.ENABLE : STATUS_ACTIVE.DISABLE;

        for (let i = 0; i < ids.length; i++) {
            const campaign = ids[i];
            try {
                const response = await bulkUpdateCampaign({
                    variables: {
                        campaign_info: {
                            id: campaign.id,
                            status: targetStatus,
                        },
                        update_type: 'status',
                        updated_by: user?.id || '',
                    },
                });

                if (response?.data?.adsUpdateCampaign?.success) {
                    result.total_success++;
                } else {
                    result.total_error++;
                    result.list_error.push({
                        id: campaign.id,
                        name: campaign.name || '--',
                        message: response?.data?.adsUpdateCampaign?.message || formatMessage({ defaultMessage: 'Cập nhật thất bại' })
                    });
                }
            } catch (error) {
                result.total_error++;
                result.list_error.push({
                    id: campaign.id,
                    name: campaign.name || '--',
                    message: error.message || formatMessage({ defaultMessage: 'Lỗi hệ thống' })
                });
            }

            setCurrentProgress(i + 1);

            if (i < ids.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 100));
            }
        }

        setBulkResultData(result);
        setIsBulkProcessing(false);
        await refetchAdsList();

        addToast(formatMessage({ defaultMessage: 'Cập nhật chiến dịch hoàn tất' }), { appearance: 'success' });
    }, [ids, bulkUpdateCampaign, refetchAdsList, addToast, formatMessage]);

    const handleCloseBulkResultDialog = useCallback(() => {
        if (!isBulkProcessing) {
            setShowBulkResultDialog(false);
            setBulkResultData(null);
            setCurrentProgress(0);
            setTotalProgress(0);
        }
    }, [isBulkProcessing]);

    return {
        showBulkResultDialog,
        bulkResultData,
        isBulkProcessing,
        currentProgress,
        totalProgress,
        handleBulkEnableDisable,
        handleCloseBulkResultDialog
    };
};
