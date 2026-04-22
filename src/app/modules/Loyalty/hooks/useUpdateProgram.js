import { useMutation, useQuery } from '@apollo/client';
import React, { useMemo } from 'react'
import query_lsLoyaltyProgram from '../../../../graphql/query_lsLoyaltyProgram';
import { useHistory, useParams } from "react-router-dom";
import useGetStore from './useGetStore';
import dayjs from 'dayjs';
import { EVENT_OPTIONS, PROGRAM_STATUS, PROGRAM_TYPES, REGISTRATION } from '../const';
import mutate_lsUpdateLoyaltyProgram from '../../../../graphql/mutate_lsUpdateLoyaltyProgram';
import { useIntl } from 'react-intl';
import { useToasts } from 'react-toast-notifications';

const useUpdateProgram = () => {

    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const { allStores, channels } = useGetStore();
    const { push } = useHistory();

    const { id: programId } = useParams();

    const { data: programDataRaw, loading } = useQuery(query_lsLoyaltyProgram, {
        fetchPolicy: "cache-and-network",
        variables: {
            id: Number(programId)
        },
    });

    const [UpdateProgram, { message, success }] = useMutation(mutate_lsUpdateLoyaltyProgram);

    const programData = useMemo(() => {
        return programDataRaw?.lsLoyaltyProgram?.data
    }, [programDataRaw])

    const programType = useMemo(() => {
        return programData?.programType;
    }, [programData])

    const isViewOnlyForm = useMemo(() => programData?.status !== PROGRAM_STATUS.pending, [programData])

    const initialValues = useMemo(() => {
        if (!programData) return;

        const {
            name, channelIds, storeIds, effectiveFrom,
            effectiveUntil, ruleType, pointsFormula, conditions, isEnableRank
        } = programData;


        const startDate = dayjs(effectiveFrom).toDate();
        const endDate = effectiveUntil ? dayjs(effectiveUntil).toDate() : null;

        const convertedConditions = conditions ? JSON.parse(conditions) : ''

        // Prepare levels data first
        const levelsData = programType === 'earn' 
            ? pointsFormula?.rankMultipliers?.map(rank => ({
                rankId: rank.rankId,
                rankName: rank.rankName,
                multiplier: rank.multiplier
            })) || []
            : [];

        const result = {
            campaignName: name,
            event: EVENT_OPTIONS.find(i => i.code === ruleType),
            unitPrice: pointsFormula?.amount || 100,
            channel: channels?.filter(c => channelIds?.includes(c.value)),
            store: allStores?.filter(s => storeIds?.includes(s.ref_shop_id)),
            startTime: startDate,
            endTime: endDate,
            withoutEndTime: !effectiveUntil,
            applyWithOtherCampaigns: false,
            isEnableRank: isEnableRank || levelsData.length > 0,

            ...(programType === 'earn'
                ? {
                    points: pointsFormula?.points ?? 1,
                    levels: levelsData,
                }
                : {
                    point: '1',
                    minimumValue: convertedConditions?.[0]?.parameters?.amount || 0,
                    exchangePercentage: convertedConditions?.[1]?.parameters?.maxConversionRate || 100,
                }),
        };

        
        return result;
    }, [programData, channels, allStores]);


    const handleUpdateProgram = async (values) => {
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
            { type: "MIN_ORDER_AMOUNT", parameters: { amount: minimumValue } },
            { type: "CONVERSION_RATE_LIMIT", parameters: { maxConversionRate: exchangePercentage } }
        ] : [])

        const input = programType === 'earn' ? {
            effectiveFrom: startTimeDate,
            effectiveUntil: withoutEndTime ? null : endTimeDate,
            ruleType: event?.code,
            name: campaignName,
            programType: 'earn',
            ...(event?.code != REGISTRATION && {
                amount: unitPrice,
            }),
            isActive: true,
            channelIds: channelIds,
            storeIds: storeIds,
            ...(event?.code === REGISTRATION && {
                points: points,
            }),
            ...(event?.code !== REGISTRATION && {
                rankMultipliers: levels,
                isEnableRank: isEnableRank,
            }),
        } : {
            effectiveFrom: startTimeDate,
            effectiveUntil: withoutEndTime ? null : endTimeDate,
            name: campaignName,
            ruleType: 'order_completion',
            programType: 'redeem',
            amount: unitPrice,
            isActive: true,
            channelIds: channelIds,
            storeIds: storeIds,
            conditions: conditionsInput,
        }

        UpdateProgram({
            variables: {
                id: Number(programId),
                updateLoyaltyProgramInput: input
            }
        }).then(() => {
            addToast(formatMessage({ defaultMessage: `Thay đổi thông tin chương trình thành công` }), { appearance: 'success' });
            push(programType === PROGRAM_TYPES.earn ? '/loyalty/program-list' : '/loyalty/program-list?program_type=redeem');
        }).catch(err => {
            console.error("Mutation error:", err);
        });
    }

    return {
        programData,
        loading,
        initialValues,
        handleUpdateProgram,
        isViewOnlyForm,
        programType
    }
}

export default useUpdateProgram
