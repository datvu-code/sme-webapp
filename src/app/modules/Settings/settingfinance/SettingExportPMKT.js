import React, { useMemo, useState, useEffect } from "react";
import { useIntl } from "react-intl";
import { useQuery, useMutation } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import Select from "react-select";
import query_stores_channel from "../../../../graphql/query_stores_channel";
import mutate_cfConfigErpSetting from "../../../../graphql/mutate_cfConfigErpSetting";
import { DOCUMENT_TYPES, TIME_PIVOT_OPTIONS, TIME_OPTIONS } from "./constant";
import { Checkbox } from "../../../../_metronic/_partials/controls";
import DatePicker from "rsuite/DatePicker";
import dayjs from "dayjs";
import query_prvListProviderConnected from "../../../../graphql/query_prvListProviderConnected";
import { LoadingDialog } from "../../../../_metronic/_partials/controls";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import { useLocation, useHistory } from "react-router-dom";
import queryString from "querystring";
import clsx from "clsx";
import query_cfGetConfigErpSetting from "../../../../graphql/query_cfGetConfigErpSetting";
import { Tab, Button, ReSelectStandalone } from "@/ui/common";
import { SwitchStandalone } from "../../../../ui/common/Switch";
import Card from "@/ui/common/Card";

const SettingExportPMKT = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));

    const [formData, setFormData] = useState({
        erp_system: null,
        is_auto: false,
        time_export_type: "custom",
        stores: [],
        document_types: [],
        auto_export_time: null,
        start_sync_at: null,
        is_verified: false,
        provider_connected_id: null,
    });

    const { data: dataStores, loading: loadingDataStores } = useQuery(
        query_stores_channel,
        {
            variables: {
                context: "order",
            },
            fetchPolicy: "cache-and-network",
        },
    );

    const {
        data: dataProviderConnected,
        loading: loadingDataProviderConnected,
    } = useQuery(query_prvListProviderConnected, {
        variables: {
            category_code: "sme_erp",
        },
        fetchPolicy: "cache-and-network",
        onCompleted: (data) => {
            if (data?.prvListProviderConnected?.data?.length) {
                setFormData((prev) => ({
                    ...prev,
                    erp_system: {
                        label:
                            data?.prvListProviderConnected?.data?.[0]
                                ?.provider_name,
                        value:
                            data?.prvListProviderConnected?.data?.[0]
                                ?.system_code,
                    },
                    provider_connected_id:
                        data?.prvListProviderConnected?.data?.[0]?.id,
                }));
            }
        },
    });

    const accountingOptions = useMemo(() => {
        const list =
            dataProviderConnected?.prvListProviderConnected?.data || [];
        return list.map((item) => ({
            label: item?.provider_name,
            value: item?.system_code,
        }));
    }, [dataProviderConnected]);

    const { data: dataErpConfig, loading: loadingErpConfig } = useQuery(
        query_cfGetConfigErpSetting,
        {
            variables: {
                erp_system: params?.sub_tab
                    ? params?.sub_tab
                    : accountingOptions?.[0]?.value,
            },
            fetchPolicy: "cache-and-network",
            skip:
                params?.tab !== "settingExportPMKT" ||
                !accountingOptions?.length,
        },
    );

    const optionStores = useMemo(() => {
        if (!dataStores?.sc_stores?.length) return [];

        return dataStores?.sc_stores
            ?.filter((store) => store?.status === 1)
            ?.map((store) => {
                const channelLogo = dataStores?.op_connector_channels?.find(
                    (channel) =>
                        channel?.code === store?.connector_channel_code,
                )?.logo_asset_url;

                return {
                    value: store?.id,
                    label: store?.name,
                    logo: channelLogo || "",
                    connector_channel_code: store?.connector_channel_code,
                };
            });
    }, [dataStores]);

    // Map API data to form state when both queries complete
    console.log(formData);
    useEffect(() => {
        if (!accountingOptions?.length) return;

        if (dataErpConfig?.cfGetConfigErpSetting?.data) {
            const apiData = dataErpConfig?.cfGetConfigErpSetting?.data;

            // Map document types từ array of numbers thành array of objects
            const mappedDocumentTypes =
                apiData?.document_type
                    ?.map((typeId) =>
                        DOCUMENT_TYPES.find((type) => type.value === typeId),
                    )
                    .filter(Boolean) || [];

            setFormData((prev) => ({
                ...prev,
                erp_system: accountingOptions.find(
                    (opt) => opt.value === apiData?.erp_system,
                ),
                is_auto: apiData?.is_auto === 1,
                stores: apiData?.apply_store_ids || [],
                document_types: mappedDocumentTypes,
                auto_export_time: apiData?.auto_export_time || null,
                time_export_type: apiData?.auto_export_time
                    ? "custom"
                    : "default",
                start_sync_at: apiData?.start_sync_at
                    ? dayjs(apiData?.start_sync_at).toDate()
                    : null,
                is_verified: apiData?.is_verified === 1,
                provider_connected_id: apiData?.provider_connected_id,
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                is_auto: false,
                time_export_type: "default",
                stores: [],
                document_types: [],
                auto_export_time: null,
                start_sync_at: null,
                is_verified: false,
            }));
        }
    }, [dataErpConfig, accountingOptions]);

    // Update handlers
    const handleAutoExportChange = () => {
        setFormData((prev) => ({
            ...prev,
            is_auto: !prev.is_auto,
        }));
    };

    const handleTimeExportTypeChange = ({ value }) => {
        setFormData((prev) => ({
            ...prev,
            time_export_type: value,
            // Reset auto_export_time khi chuyển về default, initialize với default khi chuyển sang custom
            auto_export_time:
                value === "default"
                    ? null
                    : prev.auto_export_time?.length > 0
                    ? prev.auto_export_time
                    : ["03:00:00", "06:00:00"],
        }));
    };

    const disabledPastDate = (date) => {
        return dayjs(date).isBefore(dayjs().startOf("day"), "day");
    };

    const handleStartDateChange = (date) => {
        setFormData((prev) => ({
            ...prev,
            start_sync_at: date,
        }));
    };

    // Mutation for updating ERP config
    const [configErpSetting, { loading: loadingUpdateConfig }] = useMutation(
        mutate_cfConfigErpSetting,
        {
            awaitRefetchQueries: true,
            refetchQueries: ["cfGetConfigErpSetting"],
            onError: (error) => {
                addToast(
                    error.message ||
                        formatMessage({
                            defaultMessage:
                                "Có lỗi xảy ra khi cập nhật cài đặt",
                        }),
                    {
                        appearance: "error",
                    },
                );
            },
            onCompleted: (data) => {
                if (data?.cfConfigErpSetting?.success) {
                    addToast(
                        data?.cfConfigErpSetting?.message ||
                            formatMessage({
                                defaultMessage: "Cập nhật cài đặt thành công",
                            }),
                        { appearance: "success" },
                    );
                } else {
                    addToast(
                        data?.cfConfigErpSetting?.message ||
                            formatMessage({
                                defaultMessage: "Cập nhật cài đặt thất bại",
                            }),
                        { appearance: "error" },
                    );
                }
            },
        },
    );

    const handleSubmit = async () => {
        try {
            const submitData = {
                erp_system: formData.erp_system?.value || null,
                is_auto: formData.is_auto ? 1 : 0,
                provider_connected_id: formData.provider_connected_id || null,
            };

            // Nếu is_auto = true → chỉ thêm các trường auto
            if (formData.is_auto) {
                submitData.apply_store_ids = formData.stores || [];
                submitData.document_type =
                    formData.document_types?.map((type) => type.value) || [];
                submitData.is_verified = formData.is_verified ? 1 : 0;
                submitData.start_sync_at = formData.start_sync_at
                    ? dayjs(formData.start_sync_at).format(
                          "YYYY-MM-DD HH:mm:ss",
                      )
                    : null;
                if (formData.time_export_type === "custom") {
                    submitData.auto_export_time = formData.auto_export_time
                        ?.length
                        ? formData.auto_export_time
                        : [];
                } else {
                    submitData.auto_export_time = null;
                }
            }

            await configErpSetting({ variables: submitData });
        } catch (error) {
            addToast(
                error.message ||
                    formatMessage({ defaultMessage: "Có lỗi xảy ra" }),
                { appearance: "error" },
            );
        }
    };

    const currentSubTab = params?.sub_tab;

    const tabs = (accountingOptions || []).map((tab, index) => ({
        value: tab?.value,
        label: tab?.label,

        isActive: () =>
            currentSubTab ? currentSubTab == tab?.value : index === 0,

        onClick: () => {
            const matchedProvider = dataProviderConnected?.prvListProviderConnected?.data?.find(
                (item) => item?.system_code === tab?.value,
            );

            setFormData((prev) => ({
                ...prev,
                erp_system: tab,
                provider_connected_id: matchedProvider?.provider_id || null,
            }));

            history.push(
                `/setting/setting-finance?${queryString.stringify({
                    ...params,
                    sub_tab: tab?.value,
                })}`,
            );
        },
    }));

    return (
        <>
            <LoadingDialog
                show={
                    loadingDataProviderConnected ||
                    loadingDataStores ||
                    loadingUpdateConfig
                }
            />
            <Card>
                {!!accountingOptions?.length && (
                    <Tab tabs={tabs} />
                )}

                {!accountingOptions?.length ? (
                    <div className="d-flex justify-content-between w-100">
                        <strong>
                            {formatMessage({
                                defaultMessage: "Chưa kết nối với ERP nào",
                            })}
                        </strong>
                    </div>
                ) : (
                    <div
                        className="row col-7"
                        style={{ display: "flex", flexDirection: "column" }}
                    >
                        {/* Row 1 - Phần mềm kế toán liên kết */}
                        {/* <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "30% auto",
                            alignItems: "center",
                            zIndex: 98,
                        }}
                    >
                        <div className="text-right mr-2">
                            {formatMessage({
                                defaultMessage: "Phần mềm kế toán liên kết",
                            })}
                        </div>
                        <div>
                            <Select
                                isClearable
                                isMulti={false}
                                placeholder={formatMessage({
                                    defaultMessage: "Chọn phần mềm kế toán liên kết",
                                })}
                                className="w-100 custom-select-warehouse"
                                theme={(theme) => ({
                                    ...theme,
                                    borderRadius: 0,
                                    colors: {
                                        ...theme.colors,
                                        primary: "#ff5629",
                                    },
                                })}
                                value={formData.erp_system}
                                options={accountingOptions}
                                onChange={handleChangeErpSystem}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div>{option.label}</div>;
                                }}
                            />
                        </div>
                    </div> */}
                        {/* Row 2 - Tự động đẩy dữ liệu lên PMKT */}
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "30% auto",
                                alignItems: "center",
                                zIndex: 95,
                            }}
                        >
                            <div className="text-right mr-2">
                                {formatMessage({
                                    defaultMessage: "Tự động đẩy dữ liệu lên PMKT",
                                })}
                            </div>
                            <div className="d-flex justify-contend-end">
                                <SwitchStandalone
                                    name="auto-export"
                                    checked={formData?.is_auto}
                                    onChange={() => handleAutoExportChange()}
                                />
                                {/* <span
                                    className="switch"
                                    style={{ transform: "scale(0.8)" }}
                                >
                                    <label>
                                        <input
                                            // disabled={loadingGetFinanceOrder}
                                            type={"checkbox"}
                                            onChange={handleAutoExportChange}
                                            checked={formData.is_auto}
                                            style={{
                                                background: "#F7F7FA",
                                                border: "none",
                                            }}
                                        />
                                        <span></span>
                                    </label>
                                </span> */}
                            </div>
                        </div>

                        {/* Expand */}
                        {formData.is_auto && (
                            <>
                                {/* Row 3 - Gian hàng áp dụng */}
                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: "30% auto",
                                        alignItems: "center",
                                        zIndex: 97,
                                        marginBottom: 16
                                    }}
                                >
                                    <div className="text-right mr-2">
                                        {formatMessage({
                                            defaultMessage: "Gian hàng áp dụng",
                                        })}
                                    </div>
                                    <ReSelectStandalone
                                        placeholder={formatMessage({
                                            defaultMessage: "Chọn gian hàng",
                                        })}
                                        isMulti={true}
                                        isClearable={true}
                                        value={optionStores?.filter((opt) =>
                                            formData.stores?.includes(opt.value),
                                        )}
                                        options={optionStores}
                                        onChange={(values) => {
                                            if (!values?.length) {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    stores: [],
                                                }));
                                            } else {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    stores: values.map(
                                                        (item) => item.value,
                                                    ),
                                                }));
                                            }
                                        }}
                                        formatOptionLabel={(option, labelMeta) => {
                                            return (
                                                <div>
                                                    {" "}
                                                    <img
                                                        src={option.logo}
                                                        alt=""
                                                        style={{
                                                            width: 20,
                                                            height: 20,
                                                            marginRight: 8,
                                                        }}
                                                    />{" "}
                                                    {option.label}
                                                </div>
                                            );
                                        }}
                                    />
                                </div>
                                {/* Row 4 - Loại chứng từ cần đẩy */}
                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: "30% auto",
                                        alignItems: "center",
                                        zIndex: 96,
                                    }}
                                >
                                    <div className="text-right mr-2">
                                        {formatMessage({
                                            defaultMessage: "Loại chứng từ cần đẩy",
                                        })}
                                    </div>
                                    <ReSelectStandalone
                                        // className="w-100 custom-select-warehouse"
                                        // theme={(theme) => ({
                                        //     ...theme,
                                        //     borderRadius: 0,
                                        //     colors: {
                                        //         ...theme.colors,
                                        //         primary: "#ff5629",
                                        //     },
                                        // })}
                                        placeholder={formatMessage({
                                            defaultMessage: "Chọn loại chứng từ",
                                        })}
                                        isMulti={true}
                                        isClearable={true}
                                        value={formData.document_types}
                                        options={DOCUMENT_TYPES}
                                        onChange={(values) => {
                                            if (!values?.length) {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    document_types: [],
                                                }));
                                            } else {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    document_types: values,
                                                }));
                                            }
                                        }}
                                        formatOptionLabel={(option) => {
                                            return <div>{option.label}</div>;
                                        }}
                                    />
                                </div>
                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: "30% auto",
                                        alignItems: "center",
                                    }}
                                >
                                    <div className="text-right mr-2">
                                        {formatMessage({
                                            defaultMessage:
                                                "Trạng thái đối soát dữ liệu của đơn",
                                        })}
                                    </div>
                                    <div className="d-flex justify-contend-end">
                                        <SwitchStandalone
                                            name="is-verified"
                                            checked={formData.is_verified}
                                            onChange={(checked) => {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    is_verified: checked,
                                                }));
                                            }}
                                        />
                                    </div>
                                </div>
                                {/* Row 6 - Mốc thời gian xuất tự động */}
                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: "30% auto",
                                        alignItems: "center",
                                        zIndex: 95,
                                    }}
                                >
                                    <div className="text-right mr-2">
                                        {formatMessage({
                                            defaultMessage:
                                                "Mốc thời gian xuất tự động",
                                        })}
                                    </div>
                                    <div>
                                        <ReSelectStandalone
                                            // isLoading={loadingInvoiceSetting}
                                            value={TIME_PIVOT_OPTIONS.find(
                                                (opt) =>
                                                    opt.value ===
                                                    formData.time_export_type,
                                            )}
                                            options={TIME_PIVOT_OPTIONS}
                                            onChange={handleTimeExportTypeChange}
                                            formatOptionLabel={(
                                                option,
                                                labelMeta,
                                            ) => {
                                                return <div>{option.label}</div>;
                                            }}
                                        />
                                    </div>
                                </div>
                                {/* Row 7 - Khung giờ */}
                                {formData.time_export_type === "custom" && (
                                    <>
                                        <div
                                            style={{
                                                display: "grid",
                                                gridTemplateColumns: "30% auto",
                                                alignItems: "center",
                                                marginBottom: 10,
                                            }}
                                        >
                                            <div></div>
                                            <div
                                                className="d-flex"
                                                style={{ gap: 10 }}
                                            >
                                                <span>
                                                    {formatMessage({
                                                        defaultMessage:
                                                            "Khung giờ:",
                                                    })}
                                                </span>
                                                {TIME_OPTIONS?.map((opt) => {
                                                    return (
                                                        <div className="d-flex justify-content-center">
                                                            <div className="d-flex">
                                                                <Checkbox
                                                                    inputProps={{
                                                                        "aria-label":
                                                                            "checkbox",
                                                                    }}
                                                                    size="checkbox-md"
                                                                    isSelected={formData.auto_export_time?.includes(
                                                                        opt?.value,
                                                                    )}
                                                                    onChange={() => {
                                                                        if (
                                                                            formData.auto_export_time?.includes(
                                                                                opt?.value,
                                                                            )
                                                                        ) {
                                                                            if (
                                                                                formData
                                                                                    .auto_export_time
                                                                                    ?.length <=
                                                                                1
                                                                            ) {
                                                                                addToast(
                                                                                    formatMessage(
                                                                                        {
                                                                                            defaultMessage:
                                                                                                "Tối thiểu phải chọn 1 mốc thời gian",
                                                                                        },
                                                                                    ),
                                                                                    {
                                                                                        appearance:
                                                                                            "error",
                                                                                    },
                                                                                );
                                                                                return;
                                                                            }
                                                                            setFormData(
                                                                                (
                                                                                    prev,
                                                                                ) => ({
                                                                                    ...prev,
                                                                                    auto_export_time: prev.auto_export_time.filter(
                                                                                        (
                                                                                            item,
                                                                                        ) =>
                                                                                            item !==
                                                                                            opt?.value,
                                                                                    ),
                                                                                }),
                                                                            );
                                                                        } else if (
                                                                            !formData.auto_export_time?.includes(
                                                                                opt?.value,
                                                                            )
                                                                        ) {
                                                                            setFormData(
                                                                                (
                                                                                    prev,
                                                                                ) => ({
                                                                                    ...prev,
                                                                                    auto_export_time: [
                                                                                        ...prev.auto_export_time,
                                                                                        opt?.value,
                                                                                    ],
                                                                                }),
                                                                            );
                                                                        }
                                                                    }}
                                                                />
                                                                <span>
                                                                    {opt?.label}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </>
                                )}
                                {/* Row 8 - Thời gian bắt đầu xuất hoá đơn */}
                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: "30% auto",
                                        alignItems: "center",
                                    }}
                                >
                                    <div className="text-right mr-2">
                                        {formatMessage({
                                            defaultMessage:
                                                "Thời gian bắt đầu xuất hoá đơn",
                                        })}
                                    </div>
                                    <div>
                                        <DatePicker
                                            // disabled={!variables.providerConnectedId}
                                            // value={variables['fromTime']}
                                            // disabledDate={disabledPastDate}
                                            format={"dd/MM/yyyy"}
                                            placeholder="Thời gian bắt đầu"
                                            className="w-100 custome__style__input__date_filter"
                                            value={formData.start_sync_at}
                                            onChange={handleStartDateChange}
                                            disabledDate={disabledPastDate}
                                        />
                                    </div>
                                </div>
                            </>
                        )}
                        <AuthorizationWrapper keys={["setting_finance_action"]}>
                            <div className="d-flex justify-content-end mt-5">
                                <Button
                                    // className="btn btn-primary"
                                    onClick={handleSubmit}
                                    disabled={
                                        loadingUpdateConfig || loadingErpConfig
                                    }
                                >
                                    {formatMessage({ defaultMessage: "Cập nhật" })}
                                </Button>
                            </div>
                        </AuthorizationWrapper>
                    </div>
                )}
            </Card>
        </>
    );
};

export default SettingExportPMKT;
