import { useState, useCallback } from 'react';

export const useModalManager = () => {
    const [modalConfirmCampaign, setModalConfirmCampaign] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [selectedCampaign, setSelectedCampaign] = useState(null);
    const [selectedField, setSelectedField] = useState(null);
    const [fieldModalTarget, setFieldModalTarget] = useState(null);

    const handleOpenConfigModal = useCallback(() => {
        setModalConfirmCampaign(true);
    }, []);

    const handleCloseConfigModal = useCallback(() => {
        setModalConfirmCampaign(false);
    }, []);

    const handleOpenFieldModal = useCallback((campaign, field, target) => {
        setSelectedCampaign(campaign);
        setSelectedField(field);
        setFieldModalTarget(target || null);
        setShowModal(true);
    }, []);

    const handleCloseFieldModal = useCallback(() => {
        setShowModal(false);
        setSelectedCampaign(null);
        setSelectedField(null);
        setFieldModalTarget(null);
    }, []);

    return {
        // Modal Config Campaign
        modalConfirmCampaign,
        handleOpenConfigModal,
        handleCloseConfigModal,

        // Modal Edit Campaign Field (Popover anchored to table cell trigger)
        showModal,
        selectedCampaign,
        selectedField,
        fieldModalTarget,
        handleOpenFieldModal,
        handleCloseFieldModal,
    };
};
