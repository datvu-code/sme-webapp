// Custom hook quản lý alerts

import { useLazyQuery } from "@apollo/client";
import { useEffect, useMemo, useState } from "react";
import query_opGetAlertsByGroup from "../../../../../graphql/query_opGetAlertsByGroup";
import { SECTION_TYPE_IDS } from "../constants/sectionTypes";
import dayjs from "dayjs";
import query_report_alert_stats from "../../../../../graphql/query_report_alert_stats";

const useAlerts = (initialWorkspaceData) => {
    const [sectionSelectedMessages, setSectionSelectedMessages] = useState({});

    const [getDataAlert, { data: alertsData }] = useLazyQuery(query_opGetAlertsByGroup, {
        fetchPolicy: "cache-and-network",
    });

    const [getAlertStats, { data: alertStatsData, loading: loadingAlertStats }] = useLazyQuery(query_report_alert_stats, {
        fetchPolicy: "network-only",
    });

    const defaultRangeTime = useMemo(
        () => [
            String(dayjs().subtract(6, "day").startOf("day").unix()),
            String(dayjs().endOf("day").unix()),
        ],
        []
    );

    const alertRangeTime = useMemo(
        () => initialWorkspaceData?.sections?.find(section => section.type == SECTION_TYPE_IDS.ERROR)?.rangeTime || defaultRangeTime,
        [initialWorkspaceData, defaultRangeTime]
    );

    const initialAlertIdMap = useMemo(() => {
        const map = {};
        if (initialWorkspaceData?.sections) {
            initialWorkspaceData.sections.forEach((section) => {
                if (section.type === SECTION_TYPE_IDS.ERROR) {
                    map[section.i] = {
                        error: section.list_id_error || [],
                        warning: section.list_id_warning || [],
                    };
                }
            });
        }
        return map;
    }, [initialWorkspaceData]);

    useEffect(() => {
        getDataAlert();
    }, [getDataAlert]);

    useEffect(() => {
        const allIds = Object.values(initialAlertIdMap).flatMap(item => [
            ...(item?.error || []),
            ...(item?.warning || []),
        ]);
        const uniqIds = [...new Set(allIds)].filter(Boolean);
        if (uniqIds.length > 0) {
            getAlertStats({
                variables: {
                    alert_ids: uniqIds,
                    // range_time: alertRangeTime,
                }
            });
        }
    }, [alertRangeTime, getAlertStats, initialAlertIdMap]);

    useEffect(() => {
        const items = alertStatsData?.report_alert_stats?.items || [];

        // Build map id -> message_error từ cả stats và dữ liệu alerts gốc để tránh lệch ID
        const idToMessage = {};
        // from stats
        items.forEach(it => {
            if (it?.alert_id && it?.message_error) {
                idToMessage[String(it.alert_id)] = it.message_error;
            }
        });
        // from opGetAlertsByGroup
        const groups = alertsData?.opGetAlertsByGroup;
        const groupArray = Array.isArray(groups) ? groups : (groups ? [groups] : []);
        groupArray.forEach(group => {
            const objs = group?.alertsByGroupByObjectType || [];
            objs.forEach(obj => {
                const alerts = obj?.alerts || [];
                alerts.forEach(alert => {
                    if (alert?.id && alert?.message_error) {
                        idToMessage[String(alert.id)] = alert.message_error;
                    }
                });
            });
        });

        if (Object.keys(idToMessage).length === 0) return;

        setSectionSelectedMessages(prev => {
            const next = { ...prev };
            Object.entries(initialAlertIdMap).forEach(([secId, ids]) => {
                const errorMsgs = ids.error?.map(id => idToMessage[String(id)]).filter(Boolean) || [];
                const warningMsgs = ids.warning?.map(id => idToMessage[String(id)]).filter(Boolean) || [];
                // Merge nếu đã có sẵn selection
                const current = next[secId] || { error: [], warning: [] };
                next[secId] = {
                    error: [...new Set([...current.error, ...errorMsgs])],
                    warning: [...new Set([...current.warning, ...warningMsgs])],
                };
            });
            return next;
        });
    }, [alertStatsData, alertsData, initialAlertIdMap, setSectionSelectedMessages]);

    const flatAlerts = useMemo(() => {
        const result = [];
        const groups = alertsData?.opGetAlertsByGroup;
        const statsItems = alertStatsData?.report_alert_stats?.items || [];
        const statsById = {};
        statsItems.forEach((it) => {
            if (it?.alert_id) {
                statsById[it.alert_id] = it;
            }
        });

        const groupArray = Array.isArray(groups) ? groups : (groups ? [groups] : []);

        groupArray.forEach(group => {
            const type = (group?.type || "").toLowerCase();
            const objs = group?.alertsByGroupByObjectType || [];
            objs.forEach(obj => {
                const alerts = obj?.alerts || [];
                alerts.forEach(alert => {
                    if (alert?.id) {
                        const stat = statsById[alert.id];
                        // Nếu stat trả về alert_id khác, ưu tiên id từ stats (đảm bảo đồng bộ với report_alert_stats)
                        const alertId = stat?.alert_id ?? alert.id;

                        // Fallback case_studies / op_guide_lines từ opGetAlertsByGroup nếu không gọi được report_alert_stats
                        const caseStudies = (stat?.case_studies?.length ? stat.case_studies : alert?.case_studies) || [];
                        const opGuideLines = (stat?.op_guide_lines?.length ? stat.op_guide_lines : alert?.op_guide_lines) || [];

                        result.push({
                            ...alert,
                            id: alertId,
                            type,
                            object_type: obj?.object_type || "",
                            total_errors: stat?.total_errors ?? 0,
                            case_studies: caseStudies,
                            op_guide_lines: opGuideLines,
                        });
                    }
                });
            });
        });

        return result;
    }, [alertsData, alertStatsData]);

    return {
        sectionSelectedMessages,
        setSectionSelectedMessages,
        flatAlerts,
        getDataAlert,
        alertStatsData,
        loadingAlertStats
    };
};

export default useAlerts;