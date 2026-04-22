import React, { useMemo, useState } from 'react'
import { useIntl } from 'react-intl';
import { useToasts } from 'react-toast-notifications';
import mutate_lsCreateLoyaltyProgram from '../../../../graphql/mutate_lsCreateLoyaltyProgram';
import { INITIAL_VALUES_EARNING, INITIAL_VALUES_REDEEMING, PROGRAM_TYPES, REGISTRATION } from '../const';
import useGetRanks from "./useGetRanks";
import { useMutation } from '@apollo/client';
import dayjs from 'dayjs';
import { useHistory } from "react-router-dom";

const useCreateProgram = (type) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const { push } = useHistory();

    const [errorModal, setErrorModal] = useState({
        show: false,
        size: "",
        title: "",
        message: "",
        actionLabel: "",
        onAction: null,
    });

    const titleMessage = useMemo(() => {
        if (type === PROGRAM_TYPES.earn) return formatMessage({
            defaultMessage: 'Tạo chương trình tích điểm',
        })

        if (type === PROGRAM_TYPES.redeem) return formatMessage({
            defaultMessage: 'Tạo chương trình đổi điểm',
        })
    }, [type])

    const formInitialValues = useMemo(() => {
        if (type === PROGRAM_TYPES.earn) return INITIAL_VALUES_EARNING;
        if (type === PROGRAM_TYPES.redeem) return INITIAL_VALUES_REDEEMING
    }, [type])

    const [CreateLoyaltyProgram, { data, loading, error }] = useMutation(mutate_lsCreateLoyaltyProgram);
    const { dataRanks } = useGetRanks();
    const ranks = useMemo(() => dataRanks?.lsRanks?.data?.items || [], [dataRanks]);

    const handleCreateProgram = (values) => {

        const { startTime, endTime, withoutEndTime, campaignName, event, unitPrice, channel, store, minimumValue, exchangePercentage, points, levels, isEnableRank } = values;

        const startTimeDate = dayjs(startTime).valueOf();
        const endTimeDate = dayjs(endTime).valueOf();

        const channelIds = channel?.map((c) => {
            return c.value
        })

        const storeIds = store?.map((s) => {
            return s.ref_shop_id
        })

        const conditionsInput = JSON.stringify(minimumValue && exchangePercentage ? [
            { type: "MIN_ORDER_AMOUNT", parameters: { amount: minimumValue || 0 } },
            { type: "CONVERSION_RATE_LIMIT", parameters: { maxConversionRate: exchangePercentage || 100 } }
        ] : [])

        const rankMultipliers = Array.isArray(ranks)
            ? ranks.map((rank, index) => ({
                multiplier: levels?.[index]?.multiplier,
                rankId: +rank?.id,
                rankName: rank?.name,
            })).filter(item => item.multiplier)
            : [];

        const input = {
            effectiveFrom: startTimeDate,
            effectiveUntil: withoutEndTime ? null : endTimeDate,
            name: campaignName,
            isActive: true,
            channelIds,
            storeIds,
            isEnableRank,
            ...(type === PROGRAM_TYPES.earn
                ? {
                    ruleType: event?.code,
                    programType: 'earn',
                    ...(event?.code !== REGISTRATION && { amount: unitPrice }),
                    ...(event?.code === REGISTRATION && { points }),

                    ...(type === PROGRAM_TYPES.earn && { rankMultipliers }),
                }
                : {
                    ruleType: 'redeem_product',
                    programType: 'redeem',
                    amount: unitPrice,
                    conditions: conditionsInput,
                }),
        };
        CreateLoyaltyProgram({
            variables: {
                input: input,
            }
        }).then((result) => {
            if (result.data?.lsCreateLoyaltyProgram?.success) {
                addToast(formatMessage({ defaultMessage: `Tạo chương trình thành công` }), { appearance: 'success' });
                push(type === PROGRAM_TYPES.earn ? '/loyalty/program-list' : '/loyalty/program-list?program_type=redeem');
            }
            else {
                const errorMessage = result.data?.lsCreateLoyaltyProgram?.message || formatMessage({ defaultMessage: "Tạo chương trình thất bại" });
                setErrorModal({
                    show: true,
                    title: formatMessage({ defaultMessage: "Tạo chương trình tích điểm" }),
                    message: errorMessage,
                    actionLabel: formatMessage({ defaultMessage: "Đi tới cấu hình loyalty" }),
                    onAction: () => {
                        window.open('/loyalty/config', '_blank');
                    },
                });
            }
        }).catch(err => {
            const errorMessage = err.message || formatMessage({ defaultMessage: "Tạo chương trình thất bại" });
            addToast(errorMessage, { appearance: 'error' });
        });
    }

    const handleCloseErrorModal = () => {
        setErrorModal({
            show: false,
            title: "",
            message: "",
            actionLabel: "",
            onAction: null,
        });
    };

    return {
        handleCreateProgram,
        titleMessage,
        formInitialValues,
        errorModal,
        handleCloseErrorModal,
    }
}

export default useCreateProgram
