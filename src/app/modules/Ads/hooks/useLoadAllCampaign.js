import { useCallback } from 'react';
import { useMutation } from '@apollo/client';
import mutate_adsLoadAllCampaign from '../../../../graphql/mutate_adsLoadAllCampaign';
import { useSelector } from 'react-redux';

export const useLoadAllCampaign = ({
    campaign_type,
    connector_channel_code,
    addToast,
    formatMessage,
    refetchAdsList,
    startTracking
}) => {
    const [loadAllCampaign, { loading: loadingLoadAllCampaign }] = useMutation(mutate_adsLoadAllCampaign, {
        awaitRefetchQueries: true,
        refetchQueries: ['adsGetListCampaign', 'adsGetAggregateCampaign', 'adsReportCampaignTodayMetrics'],
    });
    const user = useSelector((state) => state.auth.user);

    const handleLoadAllCampaign = useCallback(async (payload) => {
        const resolvedChannel =
            payload?.connector_channel_code ?? connector_channel_code;
        const ads_advertiser_ids = payload?.ads_advertiser_ids;

        if (campaign_type && resolvedChannel) {
            try {
                const response = await loadAllCampaign({
                    variables: {
                        campaign_type,
                        connector_channel_code: resolvedChannel,
                        updated_by: user?.id || '',
                        ...(ads_advertiser_ids?.length
                            ? { advertiser_ids: ads_advertiser_ids.map(Number) }
                            : {}),
                    },
                });

                if (response?.data?.adsLoadAllCampaign?.success) {
                    const trackingId = response.data.adsLoadAllCampaign.tracking_id;

                    if (trackingId) {
                        // Bắt đầu tracking tiến trình
                        startTracking(trackingId);
                    } else {
                        // Nếu không có tracking_id, refetch ngay
                        await refetchAdsList();
                        addToast(formatMessage({ defaultMessage: 'Tải chiến dịch hoàn tất' }), {
                            appearance: 'success'
                        });
                    }
                } else {
                    addToast(
                        response?.data?.adsLoadAllCampaign?.message ||
                        formatMessage({ defaultMessage: 'Tải chiến dịch thất bại' }),
                        { appearance: 'error' }
                    );
                }
            } catch (error) {
                console.error('Error loading all campaign:', error);
                addToast(formatMessage({ defaultMessage: 'Tải chiến dịch thất bại' }), {
                    appearance: 'error'
                });
            }
        }
    }, [loadAllCampaign, campaign_type, connector_channel_code, refetchAdsList, startTracking, addToast, formatMessage, user.id]);

    return {
        handleLoadAllCampaign,
        loading: loadingLoadAllCampaign,
    };
};
