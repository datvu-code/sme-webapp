import { useCallback } from 'react';
import { useMutation } from '@apollo/client';
import mutate_adsReloadCampaign from '../../../../graphql/mutate_adsReloadCampaign';
import mutate_adsRetrySyncCampaign from '../../../../graphql/mutate_adsRetrySyncCampaign';
import { useSelector } from 'react-redux';

export const useCampaignActions = ({ refetchAdsList, addToast, formatMessage }) => {
    const [reloadCampaign, { loading: loadingReloadCampaign }] = useMutation(mutate_adsReloadCampaign);
    const [retrySyncCampaign, { loading: loadingRetrySyncCampaign }] = useMutation(mutate_adsRetrySyncCampaign);
    const user = useSelector((state) => state.auth.user);
    const handleReloadCampaign = useCallback(async (id) => {
        try {
            const response = await reloadCampaign({
                variables: {
                    ads_campaign_id: id,
                    updated_by: user?.id || '',
                },
            });
            if (response?.data?.adsReloadCampaign?.success) {
                await refetchAdsList();
                addToast(formatMessage({ defaultMessage: 'Tải lại chiến dịch thành công' }), { appearance: 'success' });
            } else {
                addToast(response?.data?.adsReloadCampaign?.message || formatMessage({ defaultMessage: 'Tải lại chiến dịch thất bại' }), { appearance: 'error' });
            }
        } catch (error) {
            console.error('Error reloading campaign:', error);
            addToast(formatMessage({ defaultMessage: 'Tải lại chiến dịch thất bại' }), { appearance: 'error' });
        }
    }, [reloadCampaign, refetchAdsList, addToast, formatMessage, user]);

    const handleRetrySyncCampaign = useCallback(async (id) => {
        try {
            const response = await retrySyncCampaign({
                variables: {
                    campaign_id: id,
                },
            });
            if (response?.data?.adsRetrySyncCampaign?.success) {
                await refetchAdsList();
                addToast(formatMessage({ defaultMessage: 'Đồng bộ lại chiến dịch thành công' }), { appearance: 'success' });
            } else {
                addToast(response?.data?.adsRetrySyncCampaign?.message || formatMessage({ defaultMessage: 'Đồng bộ lại chiến dịch thất bại' }), { appearance: 'error' });
            }
        }
        catch (error) {
            console.error('Error retrying sync campaign:', error);
            addToast(formatMessage({ defaultMessage: 'Đồng bộ lại chiến dịch thất bại' }), { appearance: 'error' });
        }
    }, [retrySyncCampaign, refetchAdsList, addToast, formatMessage]);

    return {
        handleReloadCampaign,
        handleRetrySyncCampaign,
        loadingReloadCampaign,
        loadingRetrySyncCampaign,
    };
};
