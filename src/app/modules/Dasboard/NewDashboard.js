import React, { Fragment, memo, useMemo, useState, useEffect } from "react";
import { LoadingDialog } from '../../../_metronic/_partials/controls';
import { useSubheader } from "../../../_metronic/layout";
import { Helmet } from "react-helmet-async";
import { useIntl } from 'react-intl';
import { useSelector, shallowEqual } from "react-redux";
import { NestedGridLayout } from "../WorkSpace/workspace-action/NestedGridLayout";
import query_opGetHomePageByUser from "../../../graphql/query_opGetHomePageByUser";
import { useQuery } from "@apollo/client";
import { transformWorkspaceDataFromAPI } from "../WorkSpace/workspace-action/utils/transformWorkspaceDataFromAPI";
import { SectionProvider } from "../WorkSpace/workspace-action/contexts/SectionContext";
import { presetRanges } from "./constant";
import { useHistory } from "react-router-dom";
import Select from "react-select";
import AuthorizationWrapper from "../../../components/AuthorizationWrapper";

const NewDashboard = () => {
    const { formatMessage } = useIntl();
    const suhbeader = useSubheader();
    suhbeader.setTitle(formatMessage({ defaultMessage: 'Tổng quan' }));
    const user = useSelector((state) => state.auth.user, shallowEqual);
    const userId = user?.id;
    const history = useHistory();

    // Preset time ranges - đã là Unix timestamp
    const presets = useMemo(() => presetRanges.map(item => ({
        key: item.value,
        label: item.label,
        range: item.range, // Đã là Unix timestamp
    })), []);

    const selectOptions = useMemo(
        () => presets.map(item => ({
            value: item.key,
            label: item.label,
            range: item.range, // Đã là Unix timestamp
        })),
        [presets]
    );

    const [rangeTimeType, setRangeTimeType] = useState('today');
    const [selectedPreset, setSelectedPreset] = useState(presets.find(item => item.key === 'today'));

    const { loading, data: dataHomePage, refetch } = useQuery(query_opGetHomePageByUser, {
        variables: { user_id: userId },
        fetchPolicy: 'network-only',
    });

    const apiWorkspaceData = dataHomePage?.opGetHomePageByUser;

    useEffect(() => {
        if (apiWorkspaceData?.filter?.rangeTime?.length === 2) {
            // Tìm preset phù hợp từ rangeTime API
            const matchedPreset = presets.find(preset => {
                if (!preset.range || !Array.isArray(preset.range)) return false;
                return preset.range[0] === apiWorkspaceData.filter.rangeTime[0] &&
                    preset.range[1] === apiWorkspaceData.filter.rangeTime[1];
            });
            if (matchedPreset) {
                setSelectedPreset(matchedPreset);
                setRangeTimeType(matchedPreset.key);
            }
        }
    }, [apiWorkspaceData, presets]);

    // Refetch khi rangeTimeType thay đổi
    useEffect(() => {
        if (userId && rangeTimeType) {
            refetch({ user_id: userId });
        }
    }, [rangeTimeType, userId, refetch]);

    const initialWorkspaceData = useMemo(
        () => apiWorkspaceData ? transformWorkspaceDataFromAPI(
            apiWorkspaceData,
            rangeTimeType,
            selectedPreset?.range // Truyền Unix timestamp range
        ) : null,
        [apiWorkspaceData, rangeTimeType, selectedPreset]
    );

    const handlePresetChange = (selectedOption) => {
        if (!selectedOption) return;
        const preset = presets.find(p => p.key === selectedOption.value);
        setSelectedPreset(preset);
        setRangeTimeType(selectedOption.value);
    };

    return (
        <Fragment>
            <Helmet
                titleTemplate={`${formatMessage({ defaultMessage: 'Tổng quan' })} - UpS`}
                defaultTitle={`${formatMessage({ defaultMessage: 'Tổng quan' })} - UpS`}
            >
                <meta name="description" content={`${formatMessage({ defaultMessage: 'Tổng quan' })} - UpS`} />
            </Helmet>

            <div>
                {loading ? (
                    <LoadingDialog isLoading={loading} />
                ) : (
                    <SectionProvider>
                        {/* ==== BỘ LỌC ==== */}
                        <div style={{ width: "100%", paddingTop: "18px", display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Select
                                options={selectOptions}
                                value={selectOptions.find(option => option.value == rangeTimeType) || null}
                                onChange={handlePresetChange}
                                menuPortalTarget={document.body}
                                styles={{
                                    container: (base) => ({ ...base, width: 200 }),
                                    control: (base) => ({
                                        ...base,
                                        minHeight: 30,
                                        height: 40,
                                        borderRadius: 8,
                                        border: "1px solid rgb(224, 224, 224)",
                                        boxShadow: "none"
                                    }),
                                    indicatorsContainer: (base) => ({ ...base, height: 40 }),
                                    valueContainer: (base) => ({ ...base, padding: '0 8px' }),
                                }}
                                components={{
                                    DropdownIndicator: (props) => (
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8 }}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#B3B3B3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="m6 9 6 6 6-6" />
                                            </svg>
                                        </div>
                                    ),
                                }}
                            />
                            <AuthorizationWrapper keys={["workspace_management_action"]}>
                                <div
                                    style={{ display: 'flex', alignItems: 'center', gap: 4 }}
                                    className="dashboard-customize-btn"
                                    onClick={() => { history.push('/workspace/list') }}
                                >
                                    <div style={{ width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <EditIcon />
                                    </div>
                                    <span style={{ cursor: 'pointer', fontSize: 13, color: '#555' }}>
                                        {formatMessage({ defaultMessage: 'Tùy chỉnh' })}
                                    </span>
                                    <style>
                                        {`
                                        .dashboard-customize-btn {
                                            cursor: pointer;
                                            transition: background 0.2s;
                                            border-radius: 8px;
                                            padding: 8px;
                                        }
                                        .dashboard-customize-btn:hover {
                                            background: rgb(224, 224, 224);
                                            border-radius: 8px;
                                        }
                                    `}
                                    </style>
                                </div>
                            </AuthorizationWrapper>
                        </div>

                        {/* ==== WORKSPACE VIEW ==== */}
                        <NestedGridLayout
                            key={`dashboard-${rangeTimeType}`}
                            workspace={apiWorkspaceData ? {
                                name: apiWorkspaceData.name || '',
                                filter: {
                                    ...(apiWorkspaceData.filter || {}),
                                    rangeTime: selectedPreset?.range || [], // Unix timestamp
                                    connectorChannelCode: apiWorkspaceData?.filter?.connectorChannelCode || "",
                                }
                            } : undefined}
                            initialWorkspaceData={initialWorkspaceData}
                            isHomepage={true}
                            isPreview={false}
                        />
                    </SectionProvider>
                )}
            </div>
        </Fragment>
    );
};

export default memo(NewDashboard);

const EditIcon = () => {
    return (
        <svg viewBox="64 64 896 896" focusable="false" data-icon="edit" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M257.7 752c2 0 4-.2 6-.5L431.9 722c2-.4 3.9-1.3 5.3-2.8l423.9-423.9a9.96 9.96 0 000-14.1L694.9 114.9c-1.9-1.9-4.4-2.9-7.1-2.9s-5.2 1-7.1 2.9L256.8 538.8c-1.5 1.5-2.4 3.3-2.8 5.3l-29.5 168.2a33.5 33.5 0 009.4 29.8c6.6 6.4 14.9 9.9 23.8 9.9zm67.4-174.4L687.8 215l73.3 73.3-362.7 362.6-88.9 15.7 15.6-89zM880 836H144c-17.7 0-32 14.3-32 32v36c0 4.4 3.6 8 8 8h784c4.4 0 8-3.6 8-8v-36c0-17.7-14.3-32-32-32z"></path></svg>
    );
};

