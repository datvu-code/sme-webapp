import { useCallback, useEffect, useState, useRef } from 'react';
import { useQuery } from '@apollo/client';
import query_adsGetTrackingLoadCampaign from '../../../../graphql/query_adsGetTrackingLoadCampaign';

export const useTrackingProgress = ({ trackingId: initialTrackingId, addToast, formatMessage }) => {
    const [currentProgress, setCurrentProgress] = useState(0);
    const [totalProgress, setTotalProgress] = useState(0);
    const [isProcessing, setIsProcessing] = useState(false);
    const [trackingData, setTrackingData] = useState(null);
    const [resultData, setResultData] = useState(null);
    const [pollingInterval, setPollingInterval] = useState(null);
    const timeoutRef = useRef(null);
    const intervalRef = useRef(null);
    const [trackingId, setTrackingId] = useState(initialTrackingId);

    // Update trackingId when initialTrackingId changes
    useEffect(() => {
        setTrackingId(initialTrackingId);
    }, [initialTrackingId]);

    const { data: trackingResponse, refetch: refetchTracking } = useQuery(
        query_adsGetTrackingLoadCampaign,
        {
            variables: { id: trackingId },
            skip: !trackingId,
            fetchPolicy: 'network-only',
        }
    );

    // Xử lý tracking data khi có thay đổi
    useEffect(() => {
        // Ignore stale response after user closes tracking dialog
        if (!trackingId || !trackingResponse?.adsGetTrackingLoadCampaign) {
            return;
        }
        if (trackingResponse?.adsGetTrackingLoadCampaign) {
            const data = trackingResponse.adsGetTrackingLoadCampaign;
            setTrackingData(data);

            const processed = data.processed_job || 0;
            const total = data.total_job || 0;
            const isNoCampaign = total === 0;

            // Keep progress at 100% when there is no campaign to load.
            setCurrentProgress(isNoCampaign ? 1 : processed);
            setTotalProgress(isNoCampaign ? 1 : total);

            // Map API fields to resultData shape for popup
            setResultData({
                total: data.total_job || 0,
                total_success: data.success_job || 0,
                total_error: data.failed_job || 0,
                list_error: data.list_error || []
            });

            // Kiểm tra nếu đã xử lý xong
            if (isNoCampaign || (processed >= total && total > 0)) {
                setIsProcessing(false);
                if (intervalRef.current) {
                    clearInterval(intervalRef.current);
                    intervalRef.current = null;
                    setPollingInterval(null);
                }
                // Clear timeout nếu tracking đã hoàn thành
                if (timeoutRef.current) {
                    clearTimeout(timeoutRef.current);
                    timeoutRef.current = null;
                }
            }
        }
    }, [trackingResponse, pollingInterval, trackingId]);

    // Bắt đầu polling
    const startTracking = useCallback((id) => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }

        // Update trackingId state so useQuery can use it
        setTrackingId(id);

        setIsProcessing(true);
        setCurrentProgress(0);
        setTotalProgress(0);
        setTrackingData(null);
        setResultData(null);

        // Polling mỗi 2 giây - sử dụng id trực tiếp trong closure
        const interval = setInterval(() => {
            refetchTracking({ variables: { id } });
        }, 2000);

        intervalRef.current = interval;
        setPollingInterval(interval);

        // Tự động dừng sau 3 phút - chỉ hiển thị toast nếu tracking chưa hoàn thành
        timeoutRef.current = setTimeout(() => {
            // Kiểm tra xem tracking đã hoàn thành chưa bằng cách kiểm tra interval có còn tồn tại không
            // Nếu interval vẫn còn (intervalRef.current không null), có nghĩa là tracking chưa hoàn thành
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
                setPollingInterval(null);
                setIsProcessing(false);
                addToast(formatMessage({ defaultMessage: 'Theo dõi tiến trình đã hết thời gian' }), {
                    appearance: 'warning'
                });
            }
            timeoutRef.current = null;
        }, 180000); // 3 phút
    }, [refetchTracking, addToast, formatMessage]);

    // Dừng tracking
    const stopTracking = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            setPollingInterval(null);
        }
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    }, []);

    const finishTracking = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            setPollingInterval(null);
        }
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        setIsProcessing(false);
        setTrackingId(null);
        setCurrentProgress(0);
        setTotalProgress(0);
        setResultData(null);
        setTrackingData(null);
    }, []);

    return {
        currentProgress,
        totalProgress,
        isProcessing,
        trackingData,
        resultData,
        startTracking,
        stopTracking,
        finishTracking
    };
};
