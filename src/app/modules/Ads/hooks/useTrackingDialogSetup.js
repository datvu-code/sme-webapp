import { useState, useCallback } from 'react';

export const useTrackingDialogSetup = ({ trackingProgress, refetchAdsList }) => {
    const [trackingId, setTrackingId] = useState(null);

    const handleStartTracking = useCallback((id) => {
        setTrackingId(id);
        trackingProgress.startTracking(id);
    }, [trackingProgress]);

    const handleCloseTrackingDialog = useCallback(async () => {
        // Fully finish/close the tracking popup and clear tracking id
        if (trackingProgress.finishTracking) {
            trackingProgress.finishTracking();
        } else {
            trackingProgress.stopTracking();
        }
        setTrackingId(null);
        // Refetch the list after closing the dialog
        await refetchAdsList();
    }, [trackingProgress, refetchAdsList]);

    return {
        trackingId,
        setTrackingId,
        handleStartTracking,
        handleCloseTrackingDialog,
    };
};
