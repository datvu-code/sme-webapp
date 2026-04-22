import React, { memo, useMemo, useCallback, useEffect, useState } from "react";
import { useIntl } from "react-intl";
import dayjs from "dayjs";
import queryString from "querystring";
import DateRangePicker from "rsuite/DateRangePicker";
import { omit } from "lodash";
import {
    optionsSearch,
    optionsSearchByTimes,
    optionsTransactionOrderType,
    optionsSubTransactionType,
    SALE_DOCUMENT_STATUS,
    optionsErpTypes,
    exportFileOptions,
    optionsErpStatus,
} from "../common/Constants";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import { useQuery, useMutation } from "@apollo/client";
import { HistoryRounded } from "@material-ui/icons";
import mutate_cfExportTransaction from "../../../../../graphql/mutate_cfExportTransaction";
import { useToasts } from "react-toast-notifications";
import { TooltipWrapper } from "../../payment-reconciliation/common/TooltipWrapper";
import query_verify_last_sync_status from "../../../../../graphql/query_verify_last_sync_status";
import query_prvListProviderConnected from "../../../../../graphql/query_prvListProviderConnected";
import { LoadingDialog } from "../../../../../_metronic/_partials/controls";
import mutate_cfSendTransactionToERP from "../../../../../graphql/mutate_cfSendTransactionToERP";
import ResultsDialog from "../dialog/ResultsDialog";
import Card from "@/ui/common/Card";
import { ReSelectStandalone, Input, Button } from "@/ui/common";
import { ReloadIcon } from "./icons";
import Skeleton from "react-loading-skeleton";
import DropdownWrapper from "@/ui/common/Dropdown";
import { Tooltip } from "../../../../../ui/common/Tooltip";

const MAX_NUM = 1000;

const MoneyToWalletFilter = ({
    pushToUrl,
    variables,
    selectedTransactions,
    setSelectedTransactions,
    refetchTableData,
}) => {
    const { params, history, location } = pushToUrl;

    const { formatMessage } = useIntl();

    const { addToast } = useToasts();

    const [inputSearchValue, setInputSearchValue] = useState("");
    const [valueRangeTime, setValueRangeTime] = useState(null);
    const [dialogResult, setDialogResult] = useState(null);

    const { data: dataStore, loading: loadingStore } = useQuery(
        query_sc_stores_basic,
        {
            variables: {
                context: "order",
            },
            fetchPolicy: "cache-and-network",
        },
    );

    const {
        data: dataListProviderConnected,
        loading: loadingListProviderConnected,
    } = useQuery(query_prvListProviderConnected, {
        variables: {
            category_code: "sme_erp",
        },
        fetchPolicy: "cache-and-network",
    });

    const [cfExportTransaction, { loading: loadingExport }] = useMutation(
        mutate_cfExportTransaction,
        {},
    );

    const [cfSendTransactionToERP, { loading: loadingSendToErp }] = useMutation(
        mutate_cfSendTransactionToERP,
        {
            onCompleted: (data) => {
                const response = data?.cfSendTransactionToERP;
                const mappedErrors = (response?.errors || []).map((error) => {
                    const transaction = selectedTransactions.find(
                        (t) => t.id === error.transaction_id,
                    );
                    return {
                        code: transaction?.finance_code || null,
                        message: error?.message,
                    };
                });

                const newDialogResult = {
                    type: "send",
                    total: selectedTransactions?.length,
                    total_error: response?.errors?.length || 0,
                    errors: mappedErrors,
                };

                const hasErrors = (response?.errors || []).length > 0;
                if (hasErrors) {
                    addToast(
                        formatMessage({ defaultMessage: "Có lỗi xảy ra" }),
                        { appearance: "error" },
                    );
                } else {
                    addToast(
                        formatMessage({
                            defaultMessage: "Hoàn tất đẩy dữ liệu",
                        }),
                        { appearance: "success" },
                    );
                }

                setDialogResult(newDialogResult);
                setSelectedTransactions([]);
                if (refetchTableData) {
                    refetchTableData();
                }
            },
            onError: (error) => {
                const errorResult = {
                    type: "send",
                    total: selectedTransactions?.length,
                    total_error: selectedTransactions?.length,
                    errors: selectedTransactions?.map((t) => ({
                        code: t?.finance_code || null,
                        message: error.message,
                    })),
                };
                setDialogResult(errorResult);
                addToast(error.message, { appearance: "error" });
            },
        },
    );

    const erpProvider = useMemo(() => {
        if (!dataListProviderConnected) return null;

        const providers =
            dataListProviderConnected?.prvListProviderConnected?.data || [];
        const amisProvider = providers.find((p) => p.system_code === "amis");

        return amisProvider || providers[0] || null;
    }, [dataListProviderConnected]);

    const handlePushToERP = (type) => {
        if (!erpProvider) {
            return;
        }

        if (!selectedTransactions || selectedTransactions?.length === 0) {
            return;
        }

        const list_transaction_id = selectedTransactions.map((t) => t.id);

        cfSendTransactionToERP({
            variables: {
                erp_provider_connected_id: erpProvider?.id,
                list_transaction_id: list_transaction_id,
                transaction_document_type: type, // Bổ sung param này
            },
        });
    };

    const handleExportFile = async (status) => {
        try {
            let { data } = await cfExportTransaction({
                variables: {
                    ...variables,
                    transaction_document_type: status,
                },
            });

            if (data?.cfExportTransaction?.success) {
                addToast(
                    formatMessage({
                        defaultMessage: "Xuất dữ liệu thành công",
                    }),
                    { appearance: "success" },
                );

                history.push(
                    `/finance/exportfile-money-to-wallet?is_old_order=${
                        params?.is_old_order ? 1 : 0
                    }&status=${status}`,
                );
            } else {
                addToast(
                    data?.cfExportTransaction?.message ||
                        formatMessage({
                            defaultMessage: "Xuất dữ liệu thất bại",
                        }),
                    { appearance: "error" },
                );
            }
        } catch (error) {
            addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra" }), {
                appearance: "error",
            });
        }
    };

    const checkTimeSearchOption = optionsSearchByTimes;

    useEffect(() => {
        setInputSearchValue(params?.q || "");
    }, [params]);

    const search_type_time = useMemo(() => {
        return params?.search_type_time || "transaction_time";
    }, [params?.search_type_time]);

    const search_type = useMemo(() => {
        return params?.search_type || "order_ref_id";
    }, [params?.search_type]);

    useMemo(() => {
        if (!params?.gt || !params?.lt) {
            if (!!params?.is_old_order) {
                setValueRangeTime([
                    new Date(
                        dayjs()
                            .subtract(156, "day")
                            .startOf("day"),
                    ),
                    new Date(
                        dayjs()
                            .subtract(150, "day")
                            .endOf("day"),
                    ),
                ]);
            } else {
                setValueRangeTime([
                    new Date(
                        dayjs()
                            .subtract(6, "day")
                            .startOf("day"),
                    ),
                    new Date(dayjs().endOf("day")),
                ]);
            }
        } else {
            let rangeTimeConvert = [params?.gt, params?.lt]?.map(
                (_range) => new Date(_range * 1000),
            );
            setValueRangeTime(rangeTimeConvert);
        }
    }, [params?.is_old_order]);

    const disabledFutureDate = useCallback(
        (date) => {
            const unixDate = dayjs(date).unix();
            const fromDate = dayjs()
                .startOf("day")
                .add(-149, "day")
                .unix();
            const toDate = !!params?.is_old_order
                ? dayjs()
                      .endOf("day")
                      .add(-150, "day")
                      .unix()
                : dayjs()
                      .endOf("day")
                      .unix();

            return !!params?.is_old_order
                ? unixDate > toDate
                : unixDate < fromDate || unixDate > toDate;
        },
        [params?.is_old_order],
    );

    const [currentValueChannel, optionsChannel] = useMemo(() => {
        let _options = dataStore?.op_connector_channels?.map((_channel) => ({
            label: _channel?.name,
            logo: _channel?.logo_asset_url,
            value: _channel?.code,
        }));

        let _current = !!params?.channel
            ? _options?.filter(
                  (_channel) =>
                      !!_channel?.value &&
                      params?.channel
                          ?.split(",")
                          .some((_param) => _param == _channel.value),
              )
            : [];

        return [_current, _options];
    }, [dataStore, params?.channel]);

    const [currentStore, optionsStore] = useMemo(() => {
        let _options = currentValueChannel?.length
            ? dataStore?.sc_stores
                  ?.filter(
                      (_store) =>
                          !!currentValueChannel &&
                          currentValueChannel?.some(
                              (ii) =>
                                  ii.value == _store.connector_channel_code ||
                                  !ii.value,
                          ),
                  )
                  ?.map((_store) => {
                      let _channel = dataStore?.op_connector_channels?.find(
                          (_ccc) => _ccc.code == _store.connector_channel_code,
                      );
                      return {
                          label: _store.name,
                          value: _store.id,
                          logo: _channel?.logo_asset_url,
                      };
                  })
            : dataStore?.sc_stores?.map((_store) => {
                  let _channel = dataStore?.op_connector_channels?.find(
                      (_ccc) => _ccc.code == _store.connector_channel_code,
                  );
                  return {
                      label: _store.name,
                      value: _store.id,
                      logo: _channel?.logo_asset_url,
                  };
              });

        let _current = !!params?.store
            ? _options?.filter(
                  (_store) =>
                      !!_store?.value &&
                      params?.store
                          ?.split(",")
                          .some((_param) => _param == _store.value),
              )
            : [];

        return [_current, _options];
    }, [dataStore, params, currentValueChannel]);

    const store_id = useMemo(() => {
        if (!params?.store) {
            if (params?.channel) {
                return optionsStore?.map((item) => +item?.value);
            }
            return [];
        }
        return params?.store?.split(",")?.map((item) => +item);
    }, [optionsStore, params?.store, params?.channel]);

    const { data: dataLastSync, loading: loadingDataLastSync } = useQuery(
        query_verify_last_sync_status,
        {
            variables: {
                source: ["platform"],
                verify_object: "transaction",
                store_id: store_id,
            },
            fetchPolicy: "cache-and-network",
        },
    );

    const listOrderCheckingView = useMemo(() => {
        const failed = dataLastSync?.verify_last_sync_status?.failed;

        const viewTick = !failed ? (
            <>
                <span className="mx-2">
                    {formatMessage({
                        defaultMessage: "Tất cả giao dịch được cập nhật",
                    })}
                </span>
            </>
        ) : (
            <>
                <span className="mx-2">
                    {formatMessage({
                        defaultMessage: "Cập nhật thiếu giao dịch",
                    })}
                </span>
            </>
        );

        const lastSyncTime = dataLastSync?.verify_last_sync_status?.last_sync_at
            ? dayjs(dataLastSync?.verify_last_sync_status?.last_sync_at).format(
                  "HH:mm DD/MM/YYYY",
              )
            : "--";

        return (
            <div className="tw-flex tw-items-center tw-gap-2">
                <span className="tw-flex tw-items-center tw-gap-2">
                    <span
                        className={`tw-inline-block tw-w-2 tw-h-2 tw-rounded-full ${
                            failed ? "tw-bg-red-500" : "tw-bg-green-600"
                        }`}
                    />
                    {viewTick}
                </span>

                <span className="tw-text-gray-500 tw-font-medium">•</span>

                <span
                    className="mx-2 d-flex align-items-center"
                    style={{ color: "gray" }}
                >
                    {lastSyncTime}
                </span>

                <ReloadIcon
                    onClick={() =>
                        history.push("/auto-reconciliation?page=1&type=7")
                    }
                    style={{ cursor: "pointer" }}
                />
            </div>
        );
    }, [dataLastSync]);

    return (
        <>
            <Card>
                <LoadingDialog
                    show={loadingStore || loadingListProviderConnected}
                />

                <ResultsDialog
                    result={dialogResult}
                    onHide={() => setDialogResult(null)}
                />

                <div className="row" style={{ zIndex: 95 }}>
                    <div className="col-5 row">
                        <div style={{ zIndex: 23 }} className="col-5 mr-0 pr-0">
                            <ReSelectStandalone
                                isFilter
                                hideBottom
                                options={checkTimeSearchOption}
                                className="w-100 custom-select-order tw-rounded-r-none"
                                style={{ padding: 0 }}
                                value={checkTimeSearchOption.find(
                                    (_op) => _op.value == search_type_time,
                                )}
                                onChange={(value) => {
                                    if (!!value) {
                                        history.push(
                                            `${
                                                location.pathname
                                            }?${queryString.stringify({
                                                ...params,
                                                search_type_time: value?.value,
                                            })}`,
                                        );
                                    }
                                }}
                                formatOptionLabel={(option) => {
                                    return (
                                        <div>
                                            {formatMessage(option?.label)}
                                        </div>
                                    );
                                }}
                            />
                        </div>
                        <div className="col-7 ml-0 pl-0">
                            <DateRangePicker
                                style={{ float: "right", width: "100%" }}
                                character={" - "}
                                className="custome__style__input__date_filter"
                                format={"dd/MM/yyyy"}
                                value={valueRangeTime}
                                placeholder={"dd/mm/yyyy - dd/mm/yyyy"}
                                placement={"bottomEnd"}
                                disabledDate={disabledFutureDate}
                                cleanable={false}
                                onChange={(values) => {
                                    let queryParams = {};
                                    setValueRangeTime(values);

                                    if (!!values) {
                                        let [gtCreateTime, ltCreateTime] = [
                                            dayjs(values[0])
                                                .startOf("day")
                                                .unix(),
                                            dayjs(values[1])
                                                .endOf("day")
                                                .unix(),
                                        ];
                                        queryParams = {
                                            ...params,
                                            page: 1,
                                            gt: gtCreateTime,
                                            lt: ltCreateTime,
                                        };
                                        let rangeTimeConvert = [
                                            gtCreateTime,
                                            ltCreateTime,
                                        ]?.map(
                                            (_range) => new Date(_range * 1000),
                                        );
                                        setValueRangeTime(rangeTimeConvert);
                                    } else {
                                        queryParams = omit(
                                            { ...params, page: 1 },
                                            ["gt", "lt"],
                                        );
                                    }
                                    history.push(
                                        `${
                                            location.pathname
                                        }?${queryString.stringify(
                                            queryParams,
                                        )}`,
                                    );
                                }}
                                locale={{
                                    sunday: "CN",
                                    monday: "T2",
                                    tuesday: "T3",
                                    wednesday: "T4",
                                    thursday: "T5",
                                    friday: "T6",
                                    saturday: "T7",
                                    ok: formatMessage({
                                        defaultMessage: "Đồng ý",
                                    }),
                                    today: formatMessage({
                                        defaultMessage: "Hôm nay",
                                    }),
                                    yesterday: formatMessage({
                                        defaultMessage: "Hôm qua",
                                    }),
                                    hours: formatMessage({
                                        defaultMessage: "Giờ",
                                    }),
                                    minutes: formatMessage({
                                        defaultMessage: "Phút",
                                    }),
                                    seconds: formatMessage({
                                        defaultMessage: "Giây",
                                    }),
                                    formattedMonthPattern: "MM/yyyy",
                                    formattedDayPattern: "dd/MM/yyyy",
                                    last7Days: formatMessage({
                                        defaultMessage: "7 ngày qua",
                                    }),
                                }}
                            />
                        </div>
                    </div>
                    <div className="col-4">
                        <ReSelectStandalone
                            hideBottom
                            options={optionsChannel}
                            className="select-report-custom"
                            placeholder="Sàn"
                            isClearable
                            isMulti={true}
                            value={currentValueChannel}
                            isLoading={loadingStore}
                            onChange={(values) => {
                                if (!!values?.length) {
                                    history.push(
                                        `/finance/money-to-wallet?${queryString.stringify(
                                            omit(
                                                {
                                                    ...params,
                                                    channel: values
                                                        .map(
                                                            (item) =>
                                                                item?.value,
                                                        )
                                                        .join(","),
                                                },
                                                ["store"],
                                            ),
                                        )}`?.replace("%2C", ","),
                                    );
                                } else {
                                    history.push(
                                        `/finance/money-to-wallet?${queryString.stringify(
                                            omit(params, ["store", "channel"]),
                                        )}`,
                                    );
                                }
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return (
                                    <div className="d-flex align-items-center">
                                        {!!option?.logo && (
                                            <img
                                                src={option?.logo}
                                                alt=""
                                                style={{
                                                    width: 15,
                                                    height: 15,
                                                    marginRight: 8,
                                                }}
                                            />
                                        )}
                                        {option?.label}
                                    </div>
                                );
                            }}
                        />
                    </div>
                    <div className="col-3">
                        <ReSelectStandalone
                            value={currentStore?.map((_store) => {
                                let { label } = _store;
                                let labelStore =
                                    label?.length < 10
                                        ? label
                                        : `${label?.slice(0, 10)}...`;

                                return {
                                    ..._store,
                                    label: labelStore,
                                };
                            })}
                            options={optionsStore}
                            isMulti={true}
                            placeholder={formatMessage({
                                defaultMessage: "Gian hàng",
                            })}
                            isClearable
                            isLoading={loadingStore}
                            onChange={(values) => {
                                if (!!values?.length) {
                                    history.push(
                                        `/finance/money-to-wallet?${queryString.stringify(
                                            {
                                                ...params,
                                                store: values
                                                    .map((item) => item?.value)
                                                    .join(","),
                                            },
                                        )}`?.replace("%2C", ","),
                                    );
                                } else {
                                    history.push(
                                        `/finance/money-to-wallet?${queryString.stringify(
                                            omit(params, ["store"]),
                                        )}`,
                                    );
                                }
                            }}
                            formatOptionLabel={(option) => {
                                return (
                                    <div className="d-flex align-items-center">
                                        {!!option?.logo && (
                                            <img
                                                src={option?.logo}
                                                alt=""
                                                style={{
                                                    width: 15,
                                                    height: 15,
                                                    marginRight: 8,
                                                }}
                                            />
                                        )}
                                        {option?.label}
                                    </div>
                                );
                            }}
                        />
                    </div>
                </div>

                {/* Row 2 */}
                <div className="mt-4 row" style={{ zIndex: 95 }}>
                    <div className="col-5 row">
                        <div className="col-5 pr-0" style={{ zIndex: 20 }}>
                            <ReSelectStandalone
                                isFilter
                                hideBottom
                                options={optionsSearch}
                                className="w-100 custom-select-order tw-rounded-r-none"
                                style={{ borderRadius: 0 }}
                                value={
                                    optionsSearch.find(
                                        (_op) => _op.value == search_type,
                                    ) || optionsSearch[1]
                                }
                                onChange={(value) => {
                                    if (!!value) {
                                        history.push(
                                            `/finance/money-to-wallet?${queryString.stringify(
                                                {
                                                    ...params,
                                                    search_type: value.value,
                                                },
                                            )}`,
                                        );
                                    }
                                }}
                                formatOptionLabel={(option, labelMeta) => {
                                    return (
                                        <div>{formatMessage(option.label)}</div>
                                    );
                                }}
                            />
                        </div>
                        <div
                            className="col-7 input-icon pl-0"
                            style={{ height: "fit-content" }}
                        >
                            <Input
                                type="text"
                                style={{
                                    borderRadius: 0,
                                    borderTopRightRadius: 4,
                                    borderBottomRightRadius: 4,
                                }}
                                placeholder={formatMessage({
                                    defaultMessage: "Tìm đơn hàng",
                                })}
                                onChange={(e) => {
                                    setInputSearchValue(e.target.value);
                                }}
                                value={inputSearchValue}
                                leftIcon={
                                    <i className="flaticon2-search-1 icon-md" />
                                }
                                onKeyDown={(e) => {
                                    if (e.keyCode == 13) {
                                        if (inputSearchValue == params?.q) {
                                            return;
                                        }
                                        history.push(
                                            `/finance/money-to-wallet?${queryString.stringify(
                                                {
                                                    ...params,
                                                    page: 1,
                                                    q: inputSearchValue,
                                                },
                                            )}`,
                                        );
                                    }
                                }}
                            />
                            <span>
                                <i className="flaticon2-search-1 icon-md ml-6"></i>
                            </span>
                        </div>
                    </div>
                    <div className="col-4">
                        <ReSelectStandalone
                            options={optionsSubTransactionType}
                            placeholder="Loại giao dịch"
                            isClearable
                            value={
                                optionsSubTransactionType.find(
                                    (item) =>
                                        item.value ==
                                        params?.sub_transaction_type,
                                ) || null
                            }
                            onChange={(value) => {
                                if (!!value) {
                                    history.push(
                                        `/finance/money-to-wallet?${queryString.stringify(
                                            {
                                                ...params,
                                                sub_transaction_type:
                                                    value?.value,
                                            },
                                        )}`,
                                    );
                                } else {
                                    history.push(
                                        `/finance/money-to-wallet?${queryString.stringify(
                                            omit(params, [
                                                "sub_transaction_type",
                                            ]),
                                        )}`,
                                    );
                                }
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{formatMessage(option.label)}</div>;
                            }}
                        />
                    </div>
                    <div className="col-3 d-flex justify-content-end">
                        <ReSelectStandalone
                            options={optionsTransactionOrderType}
                            placeholder="Thông tin kèm giao dịch"
                            isClearable
                            value={
                                optionsTransactionOrderType.find(
                                    (item) =>
                                        item.value == +params?.has_order_id,
                                ) || null
                            }
                            onChange={(value) => {
                                if (!!value) {
                                    history.push(
                                        `/finance/money-to-wallet?${queryString.stringify(
                                            {
                                                ...params,
                                                has_order_id: value?.value,
                                            },
                                        )}`,
                                    );
                                } else {
                                    history.push(
                                        `/finance/money-to-wallet?${queryString.stringify(
                                            omit(params, ["has_order_id"]),
                                        )}`,
                                    );
                                }
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{option.label}</div>;
                            }}
                        />
                    </div>
                </div>

                <div className="mt-4 row" style={{ zIndex: 94 }}>
                    <div className="col-5 row">
                        <div className="col-12">
                            <ReSelectStandalone
                                options={SALE_DOCUMENT_STATUS}
                                placeholder="Trạng thái đẩy dữ liệu chứng từ bán hàng gốc"
                                isClearable
                                value={
                                    SALE_DOCUMENT_STATUS.find(
                                        (item) =>
                                            item.value ==
                                            params?.sale_document_origin_status,
                                    ) || null
                                }
                                onChange={(value) => {
                                    if (!!value) {
                                        history.push(
                                            `/finance/money-to-wallet?${queryString.stringify(
                                                {
                                                    ...params,
                                                    sale_document_origin_status:
                                                        value?.value,
                                                },
                                            )}`,
                                        );
                                    } else {
                                        history.push(
                                            `/finance/money-to-wallet?${queryString.stringify(
                                                omit(params, [
                                                    "sale_document_origin_status",
                                                ]),
                                            )}`,
                                        );
                                    }
                                }}
                            />
                        </div>
                    </div>
                    <div className="col-4">
                        <ReSelectStandalone
                            options={optionsErpStatus}
                            placeholder={formatMessage({
                                defaultMessage:
                                    "Trạng thái đẩy sang phần mềm kế toán",
                            })}
                            isMulti={true}
                            isClearable
                            value={
                                Array.isArray(params?.erp_status)
                                    ? optionsErpStatus.filter((item) =>
                                          params.erp_status.includes(
                                              String(item.value),
                                          ),
                                      )
                                    : typeof params?.erp_status === "string"
                                    ? optionsErpStatus.filter((item) =>
                                          params.erp_status
                                              .split(",")
                                              .includes(String(item.value)),
                                      )
                                    : []
                            }
                            onChange={(values) => {
                                if (values?.length) {
                                    const selectedValues = values
                                        .map((v) => v.value)
                                        .join(",");

                                    history.push(
                                        `/finance/money-to-wallet?${queryString.stringify(
                                            {
                                                ...params,
                                                erp_status: selectedValues,
                                            },
                                        )}`.replace(/%2C/g, ","),
                                    );
                                } else {
                                    history.push(
                                        `/finance/money-to-wallet?${queryString.stringify(
                                            omit(params, ["erp_status"]),
                                        )}`,
                                    );
                                }
                            }}
                            formatOptionLabel={(option) => (
                                <div>{option?.label?.defaultMessage}</div>
                            )}
                        />
                    </div>
                    <div className="col-3">
                        <ReSelectStandalone
                            options={optionsErpTypes}
                            placeholder={formatMessage({
                                defaultMessage: "Loại dữ liệu đẩy",
                            })}
                            isClearable
                            value={
                                optionsErpTypes?.find(
                                    (item) =>
                                        item.value == params?.erp_push_type,
                                ) || null
                            }
                            onChange={(value) => {
                                if (!!value) {
                                    history.push(
                                        `${
                                            location?.pathname
                                        }?${queryString.stringify({
                                            ...params,
                                            erp_push_type: value?.value,
                                        })}`,
                                    );
                                } else {
                                    history.push(
                                        `${
                                            location?.pathname
                                        }?${queryString.stringify(
                                            omit(params, ["erp_push_type"]),
                                        )}`,
                                    );
                                }
                            }}
                            formatOptionLabel={(option) => (
                                <div>
                                    {option?.label?.defaultMessage ||
                                        option?.label}
                                </div>
                            )}
                        />
                    </div>
                </div>
            </Card>

            <Card>
                <div className="tw-flex tw-items-center tw-gap-2">
                    {loadingDataLastSync ? (
                        <div
                            style={{
                                display: "flex",
                                marginLeft: "auto",
                                alignItems: "center",
                            }}
                        >
                            <Skeleton
                                style={{
                                    width: 370,
                                    height: 40,
                                    borderRadius: 4,
                                }}
                            />
                        </div>
                    ) : (
                        listOrderCheckingView
                    )}
                </div>

                <div className="mt-4 row align-items-center">
                    <div className="col-md-6 d-flex align-items-center">
                        {!params?.is_old_order && (
                            <>
                                <div className="mr-4">
                                    <DropdownWrapper
                                        variant="primary"
                                        drop="down"
                                        toggle={formatMessage({
                                            defaultMessage:
                                                "Đẩy theo chi tiết giao dịch",
                                        })}
                                        toggleProps={{
                                            disabled:
                                                !selectedTransactions?.length ||
                                                loadingSendToErp,
                                        }}
                                        options={[
                                            {
                                                label: (
                                                    <>
                                                        {formatMessage({
                                                            defaultMessage:
                                                                "Đẩy thu tiền theo đơn hàng",
                                                        })}
                                                        <Tooltip
                                                            content={formatMessage(
                                                                {
                                                                    defaultMessage:
                                                                        "Hệ thống đẩy lên dữ liệu doanh thu của đơn hàng, số tiền dương",
                                                                },
                                                            )}
                                                        >
                                                            <i className="fas fa-info-circle ml-2" />
                                                        </Tooltip>
                                                    </>
                                                ),
                                                onClick: () =>
                                                    handlePushToERP(5),
                                            },
                                            {
                                                label: (
                                                    <>
                                                        {formatMessage({
                                                            defaultMessage:
                                                                "Đẩy chi phí theo đơn hàng",
                                                        })}
                                                        <Tooltip
                                                            content={formatMessage(
                                                                {
                                                                    defaultMessage:
                                                                        "Hệ thống đẩy lên dữ liệu chi phí của đơn hàng, số tiền âm",
                                                                },
                                                            )}
                                                        >
                                                            <i className="fas fa-info-circle ml-2" />
                                                        </Tooltip>
                                                    </>
                                                ),
                                                onClick: () =>
                                                    handlePushToERP(6),
                                            },
                                        ]}
                                    />
                                </div>

                                <div className="mr-4">
                                    <Button
                                        type="submit"
                                        className={`btn btn-primary`}
                                        onClick={() => handlePushToERP(0)}
                                        disabled={
                                            !selectedTransactions?.length ||
                                            loadingSendToErp
                                        }
                                    >
                                        {formatMessage({
                                            defaultMessage: "Đẩy theo tổng ",
                                        })}
                                        <Tooltip
                                            content={formatMessage(
                                                {
                                                    defaultMessage:
                                                        "Hệ thống đẩy lên tổng số tiền về ví phát sinh của giao dịch",
                                                },
                                            )}
                                        >
                                            <i className="fas fa-info-circle ml-2" />
                                        </Tooltip>
                                    </Button>
                                </div>

                                <div style={{ fontSize: "14px" }}>
                                    {formatMessage({
                                        defaultMessage: "Đã chọn: ",
                                    })}{" "}
                                    {selectedTransactions.length}/{MAX_NUM}
                                </div>
                            </>
                        )}
                    </div>

                    <div className="col-md-6 d-flex justify-content-end align-items-center">
                        <DropdownWrapper
                            drop="down"
                            variant="primary"
                            toggle={formatMessage({
                                defaultMessage: "Xuất dữ liệu",
                            })}
                            options={exportFileOptions.map((item) => ({
                                label: formatMessage(item?.message),
                                onClick: () => handleExportFile(item?.value),
                            }))}
                        />

                        <Button
                            className="btn btn-secondary btn-elevate ml-4 mr-8"
                            variant="secondary"
                            onClick={(e) => {
                                e.preventDefault();
                                history.push(
                                    `/finance/exportfile-money-to-wallet?is_old_order=${
                                        params?.is_old_order ? 1 : 0
                                    }`,
                                );
                            }}
                        >
                            <HistoryRounded />
                        </Button>
                    </div>
                </div>
            </Card>
        </>
    );
};

export default memo(MoneyToWalletFilter);
