import React, { Fragment, memo, useCallback, useEffect, useMemo, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { Dropdown, Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import Select from "react-select";
import queryString from "querystring";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import _, { omit } from "lodash";
import DateRangePicker from "rsuite/DateRangePicker";
import dayjs from "dayjs";
import { HistoryRounded } from "@material-ui/icons";
import DrawerModal from "../../../../../components/DrawerModal";
import OrderFilterDrawer from "./OrderFilterDrawer";
import mutate_reloadFinanceOrderCostPrice from "../../../../../graphql/mutate_reloadFinanceOrderCostPrice";
import mutate_reloadFinanceOrderVatRate from "../../../../../graphql/mutate_reloadFinanceOrderVatRate";
import { useIntl } from "react-intl";
import { useMutation, useQuery } from "@apollo/client";
import { TooltipWrapper } from "../../payment-reconciliation/common/TooltipWrapper";
import { useToasts } from "react-toast-notifications";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import { CHILD_TAB_WITH_BKAV, MAX_NUM, OPTIONS_ORDERS_STATUS, OPTIONS_SOURCE_ORDER,TAB_SELL_PRODUCT} from "../constants";
import ResultsDialog from "../dialogs/resultsDialog";
import makeAnimated from "react-select/animated";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { formatNumberToCurrency } from "../../../../../utils";
import { OPTIONS_ORDER, PRICE_IN_ORDER_OPTION, ORDER_STATUS_TYPE, RETURN_CANCEL_TYPE } from "../../../Order/OrderUIHelpers";
import ModalConfirm from "../dialogs/ModalConfirm";
import mutate_updateInVCToExported from "../../../../../graphql/mutate_updateInVCToExported";
import ModalResult from "../dialogs/ModalResult";
import mutate_deleteMultipleInvoice from "../../../../../graphql/mutate_deleteMultipleInvoice";
import ModalResultCancel from "../dialogs/ModalResultCancel";
import mutate_cancelMultipleInvoice from "../../../../../graphql/mutate_cancelMultipleInvoice";
import mutate_triggerRetrySyncStatusInvoice from "../../../../../graphql/mutate_triggerRetrySyncStatusInvoice";
import ModalTriggerRetrySyncStatusInvoice from "../dialogs/ModalTriggerRetrySyncStatusInvoice";
import ModalProgress from "../dialogs/ModalProgress";
import mutate_fniRecreateMultipleInvoice from "../../../../../graphql/mutate_fniRecreateMultipleInvoice";
import OrderCount from "./OrderCount";
import { useSelector } from "react-redux";
import mutate_cfCreateMultipleInputInvoice from "../../../../../graphql/mutate_cfCreateMultipleInputInvoice";
import mutate_cfTriggerRetrySyncStatusInputInvoice from "../../../../../graphql/mutate_cfTriggerRetrySyncStatusInputInvoice";
import mutate_cfAdjustmentMultipleInputInvoice from "../../../../../graphql/mutate_cfAdjustmentMultipleInputInvoice";
import mutate_cfReplacementMultipleInputInvoice from "../../../../../graphql/mutate_cfReplacementMultipleInputInvoice";

const OrderFilter = memo(
    ({
        storesAndChannel,
        whereConditionPayments,
        valueRangeTime,
        setValueRangeTime,
        ids,
        setIds,
        refetchListFinanceOrder,
        openDialogExportFile,
        totalPaidPrice,
        dataWarehouse,
        loadingDataWarehouse,
        whereCondition,
    }) => {
        const location = useLocation();
        const history = useHistory();
        const { formatMessage } = useIntl();
        const { addToast } = useToasts();
        const animatedComponents = makeAnimated();
        const params = queryString.parse(location.search.slice(1, 100000));
        const user = useSelector((state) => state.auth.user)
        const [isOpenDrawer, setOpenDrawer] = useState(false);

        const onToggleDrawer = useCallback(() => setOpenDrawer((prev) => !prev), [setOpenDrawer]);
        const [search, setSearch] = useState(params?.q || "");
        const [searchType, setSearchType] = useState(1);
        const [result, setResult] = useState(null);
        const [showConfirm, setShowConfirm] = useState(false);
        const [showProgress, setShowProgress] = useState(false);
        const [showModalTrigger, setShowModalTrigger] = useState(false);
        const [dataResult, setDataResult] = useState(null);
        const [dataResultCancel, setDataResultCancel] = useState(null);
        const [typeUpdate, setTypeUpdate] = useState(null);
        const [statusOrder, setStatusOrder] = useState(null);

        const { loadingGetChannel, currentChannels, channelsActive, currentStores, optionsStores } = storesAndChannel ?? {};

        const disabledFutureDate = useCallback(
            (date) => {
                const unixDate = dayjs(date).unix();
                const fromDate = dayjs()
                    .startOf("day")
                    .add(-89, "day")
                    .unix();
                const toDate = dayjs()
                    .endOf("day")
                    .unix();

                return !!params?.is_old_order ? unixDate > toDate : unixDate < fromDate || unixDate > toDate;
            },
            [params?.is_old_order]
        );

        useEffect(() => {
            setSearch(params.q);
        }, [params.q]);

        useEffect(() => {
            setSearchType(params.search_type || 1);
        }, [params.search_type]);

        const placeholderInput = useMemo(() => {
            return searchType == 1 ? formatMessage({ defaultMessage: "Tìm chứng từ" }) : formatMessage({ defaultMessage: "Tìm đơn hàng" });
        }, [searchType]);

        const checkedFilterBoxOrders = useMemo(() => {
            const KEYS_IN_BOX_SEARCH = ["capital_price_status", "payments", "warehouse_status", "order_type", "is_lower_cost_price", "order_status_type"];

            let checked = KEYS_IN_BOX_SEARCH?.some((_key) => _key in params);

            return checked;
        }, [location.search]);

        const OPTIONS_WAREHOUSE_STATUS = [
            {
                value: 2,
                label: formatMessage({ defaultMessage: "Đã xuất kho" }),
            },
            {
                value: 1,
                label: formatMessage({ defaultMessage: "Đã nhập kho" }),
            },
            {
                value: 3,
                label: formatMessage({ defaultMessage: "Chưa nhập kho" }),
            },
        ];

        const OPTIONS_VERIFY_STATUS = [
            {
                value: 1,
                label: formatMessage({ defaultMessage: "Đơn chưa đối soát" }),
            },
            {
                value: 2,
                label: formatMessage({ defaultMessage: "Đơn thành công sau đối soát" }),
            },
            {
                value: 3,
                label: formatMessage({ defaultMessage: "Đơn lỗi sau đối soát" }),
            },
        ];

        const STATUS_ORDER_FIlTER_DRAWER = [
            {
                value: "SHIPPED",
                label: formatMessage({ defaultMessage: "Đã giao cho ĐVVC" }),
            },
            {
                value: "COMPLETED",
                label: formatMessage({ defaultMessage: "Hoàn thành" }),
            },
            {
                value: "TO_CONFIRM_RECEIVE",
                label: formatMessage({ defaultMessage: "Đã giao cho người mua" }),
            },
            {
                value: "CANCELLED",
                label: formatMessage({ defaultMessage: "Hủy" }),
            },
        ];

        const CAPITAL_PRICE_STATUS = [
            {
                value: 1,
                label: formatMessage({ defaultMessage: "Giá vốn = 0" }),
            },
            {
                value: 2,
                label: formatMessage({ defaultMessage: "Giá vốn > 0" }),
            },
        ];

        const optionsSearch = [
            {
                value: 1,
                label: formatMessage({ defaultMessage: "Số chứng từ" }),
            },
            {
                value: 2,
                label: formatMessage({ defaultMessage: "Mã đơn hàng" }),
            },
            {
                value: 3,
                label: formatMessage({ defaultMessage: "SKU hàng hóa" }),
            },
            {
                value: 4,
                label: formatMessage({ defaultMessage: "Mã tra cứu hoá đơn" }),
            },
            {
                value: 5,
                label: formatMessage({ defaultMessage: "Số hoá đơn" }),
            },
        ];

        const optionsSearchByTimes = [
            {
                value: "order_at",
                label: formatMessage({ defaultMessage: "Thời gian đặt hàng" }),
            },
            {
                value: "completed_at",
                label: formatMessage({ defaultMessage: "Ngày hoàn thành" }),
            },
            {
                value: "received_at",
                label: formatMessage({ defaultMessage: "Thời gian giao cho người mua" }),
            },
            {
                value: "wh_exported_at",
                label: formatMessage({ defaultMessage: "Thời gian xuất kho" }),
            },
            {
                value: "payout_time",
                label: formatMessage({ defaultMessage: "Thời gian quyết toán" }),
            },
            {
                value: "shipped_at",
                label: formatMessage({ defaultMessage: "Thời gian giao hàng cho ĐVVC" }),
            },
        ];

        const optionsSearchByTimesReturnOrder = [
            {
                value: "order_at",
                label: formatMessage({ defaultMessage: "Thời gian phát sinh đơn hàng" }),
            },
            {
                value: "returned_time",
                label: formatMessage({ defaultMessage: "Tạo đơn trả hàng bán" }),
            },
            {
                value: "wh_imported_at",
                label: formatMessage({ defaultMessage: "Thời gian nhập kho" }),
            },
            {
                value: "reverse_request_time",
                label: formatMessage({ defaultMessage: "Thời gian yêu cầu hoàn" }),
            },
            {
                value: "shipped_at",
                label: formatMessage({ defaultMessage: "Thời gian bàn giao ĐVVC" })
            }
        ];

        const optionsWarehouse = useMemo(() => {
            if (!dataWarehouse?.smeWarehouse?.data) return [];
            return dataWarehouse?.smeWarehouse?.data?.map((wh) => {
                return {
                    label: wh?.name,
                    value: wh?.id,
                };
            });
        }, [dataWarehouse]);

        let currentWh = useMemo(() => {
            return !!params?.warehouses ? optionsWarehouse?.filter((wh) => !!wh?.value && params?.warehouses?.split(",").some((_param) => _param == wh.value)) : [];
        }, [params?.warehouses, optionsWarehouse]);

        useMemo(() => {
            if (!params?.gt || !params?.lt) return;

            let rangeTimeConvert = [params?.gt, params?.lt]?.map((_range) => new Date(_range * 1000));
            setValueRangeTime(rangeTimeConvert);
        }, [params?.gt, params?.lt]);

        useMemo(() => {
            if (!params?.refund) {
                setStatusOrder(null)
            } else {
                setStatusOrder(params?.refund)
            }
        }, [params?.refund]);

        const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, { fetchPolicy: "cache-and-network" });

        const filterBlock = useMemo(() => {
            let parseParamsCapitalPriceStatus = params?.capital_price_status;
            let blockCapitalPriceStatus = CAPITAL_PRICE_STATUS?.find((_option) => parseParamsCapitalPriceStatus == _option?.value);

            let blockWarehouseStatus = OPTIONS_WAREHOUSE_STATUS?.find((status) => status?.value == params?.warehouse_status);
            let blockVerifyStatus = OPTIONS_VERIFY_STATUS?.find((status) => status?.value == params?.verify_status);
            let blockOrderStatus = STATUS_ORDER_FIlTER_DRAWER?.find((status) => status?.value == params?.order_status);
            let blockOrderType = OPTIONS_ORDER?.find((type) => type?.value == params?.order_type);
            let blockOrderStatusType = ORDER_STATUS_TYPE?.find((type) => type?.value == params?.order_status_type);
            let blockPriceInOrderType = PRICE_IN_ORDER_OPTION?.find((type) => type?.value == params?.is_lower_cost_price);
            let blockReturnCancelType = RETURN_CANCEL_TYPE?.find((type) => type?.value == params?.return_cancel_type);

            const blockListSource = OPTIONS_SOURCE_ORDER?.filter((_option) => params?.list_source?.split(",")?.some((param) => param == _option?.value));

            let blockPayments = params?.payments;
            return (
                <div className="d-flex flex-wrap" style={{ gap: 10 }}>
                    {blockCapitalPriceStatus && (
                        <span
                            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                            style={{ border: "1px solid #ff6d49", borderRadius: 20, background: "rgba(255,109,73, .1)" }}
                        >
                            <span>{`${formatMessage({ defaultMessage: "Giá vốn" })}: ${blockCapitalPriceStatus?.label}`}</span>
                            <i
                                className="fas fa-times icon-md ml-4"
                                style={{ cursor: "pointer" }}
                                onClick={() => {
                                    history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "capital_price_status") })}`.replaceAll("%2C", ","));
                                }}
                            />
                        </span>
                    )}

                    {blockPayments?.length > 0 && (
                        <span
                            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                            style={{
                                border: "1px solid #ff6d49",
                                borderRadius: 20,
                                background: "rgba(255,109,73, .1)",
                            }}
                        >
                            <span>{`${formatMessage({ defaultMessage: "Hình thức thanh toán" })}: ${blockPayments}`}</span>
                            <i
                                className="fas fa-times icon-md ml-4"
                                style={{ cursor: "pointer" }}
                                onClick={() => {
                                    history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "payments") })}`.replaceAll("%2C", ","));
                                }}
                            />
                        </span>
                    )}

                    {blockWarehouseStatus && (
                        <span
                            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                            style={{
                                border: "1px solid #ff6d49",
                                borderRadius: 20,
                                background: "rgba(255,109,73, .1)",
                            }}
                        >
                            <span>{`${formatMessage({ defaultMessage: "Tình trạng kho" })}: ${blockWarehouseStatus?.label}`}</span>
                            <i
                                className="fas fa-times icon-md ml-4"
                                style={{ cursor: "pointer" }}
                                onClick={() => {
                                    history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "warehouse_status") })}`.replaceAll("%2C", ","));
                                }}
                            />
                        </span>
                    )}

                    {blockVerifyStatus && (
                        <span
                            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                            style={{
                                border: "1px solid #ff6d49",
                                borderRadius: 20,
                                background: "rgba(255,109,73, .1)",
                            }}
                        >
                            <span>{`${formatMessage({ defaultMessage: "Trạng thái đối soát" })}: ${blockVerifyStatus?.label}`}</span>
                            <i
                                className="fas fa-times icon-md ml-4"
                                style={{ cursor: "pointer" }}
                                onClick={() => {
                                    history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "verify_status") })}`.replaceAll("%2C", ","));
                                }}
                            />
                        </span>
                    )}

                    {blockOrderStatus && (
                        <span
                            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                            style={{
                                border: "1px solid #ff6d49",
                                borderRadius: 20,
                                background: "rgba(255,109,73, .1)",
                            }}
                        >
                            <span>{`${formatMessage({
                                defaultMessage: "Trạng thái đơn",
                            })}: ${blockOrderStatus?.label}`}</span>
                            <i
                                className="fas fa-times icon-md ml-4"
                                style={{ cursor: "pointer" }}
                                onClick={() => {
                                    history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "order_status") })}`.replaceAll("%2C", ","));
                                }}
                            />
                        </span>
                    )}

                    {blockReturnCancelType && (
                        <span
                            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                            style={{
                                border: "1px solid #ff6d49",
                                borderRadius: 20,
                                background: "rgba(255,109,73, .1)",
                            }}
                        >
                            <span>{`${formatMessage({
                                defaultMessage: "Loại đơn",
                            })}: ${blockReturnCancelType?.label}`}</span>
                            <i
                                className="fas fa-times icon-md ml-4"
                                style={{ cursor: "pointer" }}
                                onClick={() => {
                                    history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "return_cancel_type") })}`.replaceAll("%2C", ","));
                                }}
                            />
                        </span>
                    )}

                    {blockOrderType && (
                        <span
                            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                            style={{
                                border: "1px solid #ff6d49",
                                borderRadius: 20,
                                background: "rgba(255,109,73, .1)",
                            }}
                        >
                            <span>{`${formatMessage({
                                defaultMessage: "Đơn thay đổi liên kết",
                            })}: ${blockOrderType?.label}`}</span>
                            <i
                                className="fas fa-times icon-md ml-4"
                                style={{ cursor: "pointer" }}
                                onClick={() => {
                                    history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "order_type") })}`.replaceAll("%2C", ","));
                                }}
                            />
                        </span>
                    )}

                    {blockOrderStatusType && (
                        <span
                            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                            style={{
                                border: "1px solid #ff6d49",
                                borderRadius: 20,
                                background: "rgba(255,109,73, .1)",
                            }}
                        >
                            <span>{`${formatMessage({
                                defaultMessage: "Loại trạng thái đơn",
                            })}: ${blockOrderStatusType?.label}`}</span>
                            <i
                                className="fas fa-times icon-md ml-4"
                                style={{ cursor: "pointer" }}
                                onClick={() => {
                                    history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "order_status_type") })}`.replaceAll("%2C", ","));
                                }}
                            />
                        </span>
                    )}

                    {blockPriceInOrderType && (
                        <span
                            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                            style={{
                                border: "1px solid #ff6d49",
                                borderRadius: 20,
                                background: "rgba(255,109,73, .1)",
                            }}
                        >
                            <span>{`${formatMessage({
                                defaultMessage: "Giá vốn trong đơn",
                            })}: ${blockPriceInOrderType?.label}`}</span>
                            <i
                                className="fas fa-times icon-md ml-4"
                                style={{ cursor: "pointer" }}
                                onClick={() => {
                                    history.push(`${location.pathname}?${queryString.stringify({ ..._.omit(params, "is_lower_cost_price") })}`.replaceAll("%2C", ","));
                                }}
                            />
                        </span>
                    )}

                    {blockListSource?.length > 0 && (
                        <span
                            className="mb-4 py-2 px-4 d-flex justify-content-between align-items-center"
                            style={{
                                border: "1px solid #ff6d49",
                                borderRadius: 20,
                                background: "rgba(255,109,73, .1)",
                            }}
                        >
                            <span>{`${formatMessage({
                                defaultMessage: "Nguồn phát sinh",
                            })}: ${_.map(blockListSource, (item) => formatMessage(item.label))?.join(", ")}`}</span>
                            <i
                                className="fas fa-times icon-md ml-4"
                                style={{ cursor: "pointer" }}
                                onClick={() => {
                                    history.push(
                                        `${location.pathname}?${queryString.stringify({
                                            ..._.omit(params, "list_source"),
                                        })}`.replaceAll("%2C", ",")
                                    );
                                }}
                            />
                        </span>
                    )}
                </div>
            );
        }, [location?.search, dataStore]);

        // ==================================== mutate ==========================================

        const [reloadFinanceOrderCostPrice, { loading: loadingReloadFinance }] = useMutation(mutate_reloadFinanceOrderCostPrice, { refetchQueries: ["getListFinanceOrder"] });

        const [cfCreateMultipleInputInvoice] = useMutation(mutate_cfCreateMultipleInputInvoice);

        const [cfAdjustmentMultipleInputInvoice] = useMutation(mutate_cfAdjustmentMultipleInputInvoice);

        const [cfReplacementMultipleInputInvoice] = useMutation(mutate_cfReplacementMultipleInputInvoice);

        const [reloadFinanceOrderVatRate, { loading: loadingReloadFinanceOrderVatRate }] = useMutation(mutate_reloadFinanceOrderVatRate, { refetchQueries: ["getListFinanceOrder"] });

        const [updateInVCToExported, { loading: loadingUpdateInVCToExported }] = useMutation(mutate_updateInVCToExported, { refetchQueries: ["getListFinanceOrder"] });

        const [cfTriggerRetrySyncStatusInputInvoice] = useMutation(mutate_cfTriggerRetrySyncStatusInputInvoice);

        // ==================================== mutation ==============================

        const handleReloadFinanceOrderVatRate = async () => {
            const { data } = await reloadFinanceOrderVatRate({
                variables: {
                    list_finance_order_id: ids?.map((item) => item?.id),
                },
            });

            if (!!data?.reloadFinanceOrderVatRate?.success) {
                addToast(formatMessage({ defaultMessage: "Thành công" }), { appearance: "success" });
                return;
            }
            addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra" }), { appearance: "error" });
        };

        async function recursiveRetryAction(ids, index = 0, type) {
			try {
				if (index >= ids.length) {
					refetchListFinanceOrder();
					return;
				}
				const id = ids[index];

				let retryFunction;
				let variables;

				switch (type) {
					case "cfCreateMultipleInputInvoice":
						retryFunction = cfCreateMultipleInputInvoice;
						variables = {
							finance_order_ids: [id?.id],
						};
						break;
					case "cfReplacementMultipleInputInvoice":
						retryFunction = cfReplacementMultipleInputInvoice;
						variables = {
							finance_order_ids: [id?.id],
						};
						break;
					case "cfAdjustmentMultipleInputInvoice":
						retryFunction = cfAdjustmentMultipleInputInvoice;
						variables = {
							finance_order_ids: [id?.id],
						};
						break;
					default:
						throw new Error(`Unknown type: ${type}`);
				}

				const { data } = await retryFunction({
					variables,
				});

				if (!!data?.[`${type}`]?.success) {
					if (data?.[`${type}`]?.errors?.length == 0) {
						setIds((prev) => {
							let newIds = prev?.map((item) => {
								if (item?.id == id?.id) {
									return {
										...item,
										isDone: true,
										isSuccess: true,
										message: "",
									};
								}
								return item;
							});
							return newIds;
						});
					} else {
						setIds((prev) => {
							let newIds = prev?.map((item) => {
								if (item?.id == id?.id) {
									return {
										...item,
										isDone: true,
										isSuccess: false,
										message: data?.[`${type}`]?.errors[0]?.message,
									};
								}
								return item;
							});
							return newIds;
						});
					}
				} else {
					setIds((prev) => {
						let newIds = prev?.map((item) => {
							if (item?.id == id?.id) {
								return {
									...item,
									isDone: true,
									isSuccess: false,
									message: data?.[`${type}`]?.message,
								};
							}
							return item;
						});
						return newIds;
					});
				}
				recursiveRetryAction(ids, index + 1, type);
			} catch (error) {
				console.log(error);
				return;
			}
		}

        const handleCreateMultipleInvoice = () => {
			setShowProgress(true);
			recursiveRetryAction(ids, 0, "cfCreateMultipleInputInvoice");
			setTypeUpdate("create");
		};

        const handleReplacementMultipleInvoice = () => {
			setShowProgress(true);
			recursiveRetryAction(ids, 0, "cfReplacementMultipleInputInvoice");
			setTypeUpdate("replace");
		};

		const handleAdjustmentMultipleInvoice = () => {
			setShowProgress(true);
			recursiveRetryAction(ids, 0, "cfAdjustmentMultipleInputInvoice");
			setTypeUpdate("adjust");
		};

        const updateCostPrice = async () => {
            const { data } = await reloadFinanceOrderCostPrice({
                variables: {
                    list_finance_order_id: ids?.map((item) => item?.id),
                },
            });
            if (!!data?.reloadFinanceOrderCostPrice?.success) {
                addToast(formatMessage({ defaultMessage: "Thành công" }), { appearance: "success" });
                setIds([]);
                return;
            }
            addToast(data?.reloadFinanceOrderCostPrice?.message || formatMessage({ defaultMessage: "Có lỗi xảy ra" }), { appearance: "error" });
            return;
        };

        async function recursiveRetry(ids, index = 0) {
            try {
                    if (index >= ids.length) {
                        refetchListFinanceOrder();
                        return;
                    }
                    const id = ids[index];
                    let { data: dataRes } = await cfTriggerRetrySyncStatusInputInvoice({
                        variables: {
                            finance_order_id: id?.id,
                        },
                    });
                    if (dataRes?.cfTriggerRetrySyncStatusInputInvoice?.success) {
                        setIds((prev) => {
                            let newIds = prev?.map((item) => {
                                if (item?.id == id?.id) {
                                    return {
                                        ...item,
                                        isLoading: false,
                                        isSuccess: true,
                                        message: "",
                                    };
                                }
                                return item;
                            });
                            return newIds;
                        });
                    } else {
                        setIds((prev) => {
                            let newIds = prev?.map((item) => {
                                if (item?.id == id?.id) {
                                    return {
                                        ...item,
                                        isLoading: false,
                                        isSuccess: false,
                                        message: dataRes?.cfTriggerRetrySyncStatusInputInvoice?.message,
                                    };
                                }
                                return item;
                            });
                            return newIds;
                        });
                    }
                    recursiveRetry(ids, index + 1);
            } catch (error) {
                console.log(error);
                return;
            }
        }
        const handleTriggerRetrySyncStatusInvoice = () => {
            setShowModalTrigger(true);
            recursiveRetry(ids);
        };

        const valueTimeType = useMemo(() => {
                return optionsSearchByTimes?.find((_op) => _op.value == (params?.time_type || "order_at"));
        }, [optionsSearchByTimes, params?.time_type]);
        return (
            <Fragment>
                {showModalTrigger && !!ids?.length && (
                    <ModalTriggerRetrySyncStatusInvoice
                        ids={ids}
                        onHide={() => {
                            setShowModalTrigger(false);
                            setResult({
                                type: 'retry',
                                total: ids?.length,
                                total_error: ids?.filter((item) => item?.isSuccess == false)?.length,
                                errors: ids
                                    ?.filter((item) => item?.isSuccess == false)
                                    ?.map((item) => {
                                        return {
                                            code: item?.code,
                                            message: item?.message,
                                        };
                                    }),
                            });
                            setIds([]);
                        }}
                    />
                )}
                <LoadingDialog show={loadingReloadFinance || loadingReloadFinanceOrderVatRate || loadingUpdateInVCToExported} />
                <ResultsDialog
                    result={result}
                    onHide={() => {
                        setResult(null);
                        // history.push(`/finance/manage-input-invoice?${queryString.stringify({ ...params, page: 1, invoice: 1, })}`)
                    }}
                />
                {showProgress && !!ids?.length && (
                    <ModalProgress
                        ids={ids}
                        typeUpdate={typeUpdate}
                        onHide={() => {
                            setShowProgress(false);
                            setResult({
                                type: typeUpdate,
                                total: ids?.length,
                                total_error: ids?.filter((item) => item?.isSuccess == false)?.length,
                                errors: ids
                                    ?.filter((item) => item?.isSuccess == false)
                                    ?.map((item) => {
                                        return {
                                            code: item?.code,
                                            message: item?.message,
                                        };
                                    }),
                            });
                            setIds([]);
                        }}
                    />
                )}
                {showConfirm && (
                    <ModalConfirm
                        show={showConfirm}
                        onHide={() => {
                            setShowConfirm(false);
                        }}
                        onConfirm={async () => {
                            const { data } = await updateInVCToExported({
                                variables: {
                                    list_id: ids?.map((item) => item?.id),
                                },
                            });
                            if (!!data?.updateInVCToExported?.success) {
                                setDataResult({
                                    total: data?.updateInVCToExported?.finance_order_codes_pass?.length + data?.updateInVCToExported?.finance_order_codes_error?.length,
                                    total_error: data?.updateInVCToExported?.finance_order_codes_error?.length,
                                    errors: data?.updateInVCToExported?.finance_order_codes_error,
                                });
                                setIds([]);
                                setShowConfirm(false);
                                return;
                            }
                        }}
                    />
                )}
                {!!dataResult && (
                    <ModalResult
                        result={dataResult}
                        onHide={() => {
                            setDataResult(null);
                        }}
                    />
                )}
                {!!dataResultCancel && (
                    <ModalResultCancel
                        result={dataResultCancel}
                        onHide={() => {
                            setDataResultCancel(null);
                        }}
                    />
                )}
                <DrawerModal open={isOpenDrawer} onClose={onToggleDrawer} direction="right" size={500} enableOverlay={true}>
                    <OrderFilterDrawer
                        CAPITAL_PRICE_STATUS={CAPITAL_PRICE_STATUS}
                        isOpenDrawer={isOpenDrawer}
                        onToggleDrawer={onToggleDrawer}
                        STATUS_ORDER_FIlTER_DRAWER={STATUS_ORDER_FIlTER_DRAWER}
                        OPTIONS_WAREHOUSE_STATUS={OPTIONS_WAREHOUSE_STATUS}
                        OPTIONS_VERIFY_STATUS={OPTIONS_VERIFY_STATUS}
                        dataStore={dataStore}
                        whereCondition={whereConditionPayments}
                    />
                </DrawerModal>

                <div className="d-flex align-items-center py-2 px-4 mb-4" style={{ backgroundColor: "#CFF4FC", border: "1px solid #B6EFFB", borderRadius: 4 }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" style={{ color: "#055160" }} className="bi bi-lightbulb mr-2" viewBox="0 0 16 16">
                        <path d="M2 6a6 6 0 1 1 10.174 4.31c-.203.196-.359.4-.453.619l-.762 1.769A.5.5 0 0 1 10.5 13a.5.5 0 0 1 0 1 .5.5 0 0 1 0 1l-.224.447a1 1 0 0 1-.894.553H6.618a1 1 0 0 1-.894-.553L5.5 15a.5.5 0 0 1 0-1 .5.5 0 0 1 0-1 .5.5 0 0 1-.46-.302l-.761-1.77a1.964 1.964 0 0 0-.453-.618A5.984 5.984 0 0 1 2 6zm6-5a5 5 0 0 0-3.479 8.592c.263.254.514.564.676.941L5.83 12h4.342l.632-1.467c.162-.377.413-.687.676-.941A5 5 0 0 0 8 1z" />
                    </svg>
                    <span className="fs-14" style={{ color: "#055160" }}>
                        {formatMessage({ defaultMessage: "Các đơn hàng có thời gian hơn 90 ngày sẽ được chuyển vào Lịch sử và không thể xử lý được nữa." })}
                    </span>
                </div>
                <div className="d-flex w-100 mb-4" style={{ zIndex: 1 }}>
                    <div style={{ flex: 1 }}>
                        <ul className="nav nav-tabs">
                            {[
                                { key: 1, title: formatMessage({ defaultMessage: "Trong vòng 90 ngày" }) },
                                { key: 2, title: formatMessage({ defaultMessage: "Lịch sử" }) },
                            ].map((tab) => {
                                const isTabActive = (tab.key == 1 && !params?.is_old_order) || (tab.key == 2 && !!params?.is_old_order);
                                return (
                                    <li
                                        key={`tab-${tab.key}`}
                                        onClick={() => {
                                            history.push(`${location.pathname}?${queryString.stringify({ page: 1, tab: params?.tab, ...(tab.key == 2 ? { is_old_order: 1 } : {}) })}`);
                                        }}
                                    >
                                        <a style={{ fontSize: "16px" }} className={`nav-link ${isTabActive ? "active" : ""}`}>
                                            {tab.title}
                                        </a>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>

                <div className="mb-4">
                    <div className="row">
                        <div className="col-3 mr-0 pr-0">
                            <Select
                                options={optionsSearchByTimes}
                                className="w-100 custom-select-order"
                                isLoading={loadingStore}
                                style={{ padding: 0 }}
                                value={valueTimeType}
                                styles={{
                                    container: (styles) => ({
                                        ...styles,
                                        zIndex: 99,
                                    }),
                                }}
                                onChange={(value) => {
                                    if (!!value) {
                                        history.push(
                                            `${location.pathname}?${queryString.stringify({
                                                ...params,
                                                time_type: value.value,
                                            })}`
                                        );
                                    }
                                }}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div>{option.label}</div>;
                                }}
                            />
                        </div>
                        <div className="col-3 ml-0 pl-0">
                            <DateRangePicker
                                style={{ float: "right", width: "100%" }}
                                character={" - "}
                                className="custome__style__input__date"
                                format={"dd/MM/yyyy HH:mm"}
                                value={valueRangeTime}
                                placeholder={"DD/MM/YYYY HH:mm - DD/MM/YYYY HH:mm"}
                                placement={"bottomEnd"}
                                disabledDate={disabledFutureDate}
                                onChange={(values) => {
                                    let queryParams = {};
                                    setValueRangeTime(values);

                                    if (!!values) {
                                        let [gtCreateTime, ltCreateTime] = [
                                            dayjs(values[0])
                                                .unix(),
                                            dayjs(values[1])
                                                .unix(),
                                        ];
                                        queryParams = _.omit({ ...params, gt: gtCreateTime, lt: ltCreateTime, page: 1 }, ["payments"]);
                                        let rangeTimeConvert = [gtCreateTime, ltCreateTime]?.map((_range) => new Date(_range * 1000));
                                        setValueRangeTime(rangeTimeConvert);
                                    } else {
                                        queryParams = _.omit({ ...params, page: 1 }, ["payments", "gt", "lt"]);
                                    }
                                    history.push(`/finance/manage-input-invoice?${queryString.stringify(queryParams)}`);
                                }}
                                locale={{
                                    sunday: "CN",
                                    monday: "T2",
                                    tuesday: "T3",
                                    wednesday: "T4",
                                    thursday: "T5",
                                    friday: "T6",
                                    saturday: "T7",
                                    ok: formatMessage({ defaultMessage: "Đồng ý" }),
                                    today: formatMessage({ defaultMessage: "Hôm nay" }),
                                    yesterday: formatMessage({ defaultMessage: "Hôm qua" }),
                                    hours: formatMessage({ defaultMessage: "Giờ" }),
                                    minutes: formatMessage({ defaultMessage: "Phút" }),
                                    seconds: formatMessage({ defaultMessage: "Giây" }),
                                    formattedMonthPattern: "MM/yyyy",
                                    formattedDayPattern: "dd/MM/yyyy",
                                    // for DateRangePicker
                                    last7Days: formatMessage({ defaultMessage: "7 ngày qua" }),
                                }}
                            />
                        </div>
                        <div className="col-3" style={{ zIndex: 95 }}>
                            <div className="d-flex align-items-center">
                                <Select
                                    options={channelsActive}
                                    className="w-100 select-report-custom"
                                    placeholder="Chọn sàn"
                                    components={animatedComponents}
                                    isClearable
                                    isMulti
                                    value={currentChannels}
                                    isLoading={loadingGetChannel}
                                    onChange={(values) => {
                                        const channelsPush = values?.length > 0 ? _.map(values, "value")?.join(",") : undefined;
                                        history.push(`/finance/manage-input-invoice?${queryString.stringify(omit({ ...params, page: 1, channel: channelsPush }, ["stores"]))}`.replaceAll("%2C", ","));
                                    }}
                                    formatOptionLabel={(option, labelMeta) => {
                                        return (
                                            <div className="d-flex align-items-center">
                                                {!!option.logo && <img src={option.logo} alt="" style={{ width: 15, height: 15, marginRight: 4 }} />}
                                                <span>{option.label}</span>
                                            </div>
                                        );
                                    }}
                                />
                            </div>
                        </div>
                        <div className="col-3" style={{ zIndex: 95 }}>
                            <div className="d-flex align-items-center">
                                <Select
                                    options={optionsStores}
                                    className="w-100 select-report-custom"
                                    placeholder="Chọn gian hàng"
                                    components={animatedComponents}
                                    isClearable
                                    isMulti
                                    value={currentStores}
                                    isLoading={loadingGetChannel}
                                    onChange={(values) => {
                                        const stores = values?.length > 0 ? _.map(values, "value")?.join(",") : undefined;

                                        history.push(`/finance/manage-input-invoice?${queryString.stringify({ ...params, page: 1, stores: stores })}`.replaceAll("%2C", ","));
                                    }}
                                    formatOptionLabel={(option, labelMeta) => {
                                        return (
                                            <div className="d-flex align-items-center">
                                                {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 4 }} />}
                                                <span>{option.label}</span>
                                            </div>
                                        );
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <div className="form-group row my-4">
                        <div className="col-3 pr-0" style={{ zIndex: 91 }}>
                            <Select
                                options={optionsSearch}
                                className="w-100 custom-select-order"
                                style={{ borderRadius: 0 }}
                                isLoading={loadingStore}
                                value={optionsSearch.find((_op) => _op.value == searchType)}
                                onChange={(value) => {
                                    setSearchType(value);
                                    if (!!value) {
                                        history.push(`/finance/manage-input-invoice?${queryString.stringify({ ...params, page: 1, search_type: value.value })}`);
                                    } else {
                                        history.push(
                                            `/finance/manage-input-invoice?${queryString.stringify({
                                                ...params,
                                                page: 1,
                                                search_type: undefined,
                                            })}`
                                        );
                                    }
                                }}
                                formatOptionLabel={(option, labelMeta) => {
                                    return <div>{option.label}</div>;
                                }}
                            />
                        </div>
                        <div className={`col-3 input-icon pl-0`} style={{ height: "fit-content" }}>
                            <input
                                type="text"
                                className="form-control"
                                placeholder={placeholderInput}
                                style={{ height: 37, borderRadius: 0, paddingLeft: "50px" }}
                                onBlur={(e) => {
                                    if (e.target.value == search) {
                                        refetchListFinanceOrder();
                                    }
                                    history.push(
                                        `/finance/manage-input-invoice?${queryString.stringify({
                                            ...params,
                                            page: 1,
                                            q: e.target.value,
                                        })}`
                                    );
                                }}
                                value={search || ""}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                }}
                                onKeyDown={(e) => {
                                    if (e.keyCode == 13) {
                                        if (e.target.value == search) {
                                            refetchListFinanceOrder();
                                        }
                                        history.push(
                                            `/finance/manage-input-invoice?${queryString.stringify({
                                                ...params,
                                                page: 1,
                                                q: e.target.value,
                                            })}`
                                        );
                                    }
                                }}
                            />
                            <span>
                                <i className="flaticon2-search-1 icon-md ml-6"></i>
                            </span>
                        </div>
                        <div className="col-3" style={{ zIndex: 91 }}>
                            <Select
                                options={optionsWarehouse}
                                className="w-100 select-report-custom"
                                placeholder="Chọn kho"
                                components={animatedComponents}
                                isClearable
                                isMulti
                                value={currentWh}
                                isLoading={loadingDataWarehouse}
                                onChange={(values) => {
                                    const warehouses = values?.length > 0 ? _.map(values, "value")?.join(",") : undefined;

                                    history.push(`/finance/manage-input-invoice?${queryString.stringify({ ...params, page: 1, warehouses: warehouses })}`.replaceAll("%2C", ","));
                                }}
                                formatOptionLabel={(option, labelMeta) => {
                                    return (
                                        <div className="d-flex align-items-center">
                                            <span>{option.label}</span>
                                        </div>
                                    );
                                }}
                            />
                        </div>
                        <div className="col-3">
                            <div
                                className="d-flex align-items-center justify-content-between px-4 py-2"
                                style={{
                                    color: checkedFilterBoxOrders ? "#ff6d49" : "",
                                    border: `1px solid ${checkedFilterBoxOrders ? "#ff6d49" : "#ebecf3"}`,
                                    borderRadius: 6,
                                    height: 40,
                                    cursor: "pointer",
                                }}
                                onClick={onToggleDrawer}
                            >
                                <span>{formatMessage({ defaultMessage: "Lọc đơn hàng nâng cao" })}</span>
                                <span>
                                    <i style={{ color: checkedFilterBoxOrders ? "#ff6d49" : "" }} className="fas fa-filter icon-md ml-6"></i>
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4">{filterBlock}</div>
                </div>
                <div className="row">
                    <div className="col-3">
                        <span>{formatMessage({ defaultMessage: "Tổng tiền thanh toán" })}: </span>
                        <span style={{ color: "#FE5629" }}>{formatNumberToCurrency(totalPaidPrice)} đ</span>
                    </div>
                </div>
                <div style={{ position: "sticky", top: 45, background: "#fff", zIndex: 90 }}>
                    <div className={`col-12 d-flex align-items-center py-4 ${!params?.is_old_order ? "justify-content-between" : "justify-content-end"}`}>
                        <div className="d-flex align-items-center">
                            {!!params?.invoice ? (
                                <Dropdown drop="down">
                                    <Dropdown.Toggle disabled={!ids.length} className={`${ids?.length ? "btn-primary" : "btn-darkk"} btn`}>
                                        {formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                                    </Dropdown.Toggle>
                                    <Dropdown.Menu>
                                        {/* Chưa xuất hoá đơn */}
                                        {params?.invoice == 1 && (
                                            <>
                                                {["has_vat", "not_has_vat", "need_update_info"].includes(params?.sub_tab) && (
                                                    <>
                                                        <AuthorizationWrapper keys={["finance_order_cost_price_process"]}>
                                                            <Dropdown.Item className="mb-1 d-flex" onClick={updateCostPrice}>
                                                                {formatMessage({ defaultMessage: "Cập nhật giá vốn" })}
                                                                <TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}>
                                                                    <i className="fas fa-info-circle fs-14 ml-2"></i>
                                                                </TooltipWrapper>
                                                            </Dropdown.Item>
                                                        </AuthorizationWrapper>
                                                        <AuthorizationWrapper keys={["finance_order_manage_export"]}>
                                                            <Dropdown.Item className="mb-1 d-flex" onClick={handleCreateMultipleInvoice}>
                                                                {formatMessage({ defaultMessage: "Xuất hoá đơn" })}
                                                            </Dropdown.Item>
                                                        </AuthorizationWrapper>
                                                        <AuthorizationWrapper keys={["finance_order_vat_rate_reload"]}>
                                                            <Dropdown.Item className="mb-1 d-flex" onClick={handleReloadFinanceOrderVatRate}>
                                                                {formatMessage({ defaultMessage: "Cập nhật VAT" })}
                                                            </Dropdown.Item>
                                                        </AuthorizationWrapper>
                                                    </>
                                                )}
                                            </>
                                        )}
                                        {/* Chờ cấp mã */}
                                        {params?.invoice == 2 && (
                                            <>
                                                <AuthorizationWrapper keys={["finance_order_cost_price_process"]}>
                                                    <Dropdown.Item className="mb-1 d-flex" onClick={updateCostPrice}>
                                                        {formatMessage({ defaultMessage: "Cập nhật giá vốn" })}
                                                        <TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}>
                                                            <i className="fas fa-info-circle fs-14 ml-2"></i>
                                                        </TooltipWrapper>
                                                    </Dropdown.Item>
                                                </AuthorizationWrapper>
                                                <AuthorizationWrapper keys={["finance_order_manage_export"]}>
                                                    <Dropdown.Item className="mb-1 d-flex" onClick={handleTriggerRetrySyncStatusInvoice}>
                                                        {formatMessage({ defaultMessage: "Cập nhật lại trạng thái hóa đơn" })}
                                                    </Dropdown.Item>
                                                </AuthorizationWrapper>
                                            </>
                                        )}
                                        {/* Đã cấp mã */}
                                        {params?.invoice == 3 && (
                                            <>
                                                <AuthorizationWrapper keys={["finance_order_cost_price_process"]}>
                                                    <Dropdown.Item className="mb-1 d-flex" onClick={updateCostPrice}>
                                                        {formatMessage({ defaultMessage: "Cập nhật giá vốn" })}
                                                        <TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}>
                                                            <i className="fas fa-info-circle fs-14 ml-2"></i>
                                                        </TooltipWrapper>
                                                    </Dropdown.Item>
                                                </AuthorizationWrapper>
                                                <AuthorizationWrapper keys={["finance_order_manage_export"]}>
                                                    <Dropdown.Item className="mb-1 d-flex" onClick={handleTriggerRetrySyncStatusInvoice}>
                                                        {formatMessage({ defaultMessage: "Cập nhật lại trạng thái hóa đơn" })}
                                                    </Dropdown.Item>
                                                </AuthorizationWrapper>
                                                {params?.sub_tab == "returned" && (
                                                    <>
                                                        <AuthorizationWrapper keys={["finance_order_manage_export"]}>
                                                            <Dropdown.Item className="mb-1 d-flex" onClick={handleAdjustmentMultipleInvoice}>
                                                                {formatMessage({ defaultMessage: "Điều chỉnh hoá đơn" })}
                                                            </Dropdown.Item>
                                                        </AuthorizationWrapper>
                                                        <AuthorizationWrapper keys={["finance_order_manage_export"]}>
                                                            <Dropdown.Item className="mb-1 d-flex" onClick={handleReplacementMultipleInvoice}>
                                                                {formatMessage({ defaultMessage: "Thay thế hoá đơn" })}
                                                            </Dropdown.Item>
                                                        </AuthorizationWrapper>
                                                    </>
                                                )}
                                            </>
                                        )}
                                        {/* Điều chỉnh */}
                                        {params?.invoice == 5 && params?.sub_tab == "pending" && (
                                            <>
                                                <AuthorizationWrapper keys={["finance_order_cost_price_process"]}>
                                                    <Dropdown.Item className="mb-1 d-flex" onClick={updateCostPrice}>
                                                        {formatMessage({ defaultMessage: "Cập nhật giá vốn" })}
                                                        <TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}>
                                                            <i className="fas fa-info-circle fs-14 ml-2"></i>
                                                        </TooltipWrapper>
                                                    </Dropdown.Item>
                                                </AuthorizationWrapper>
                                                <AuthorizationWrapper keys={["finance_order_manage_export"]}>
                                                    <Dropdown.Item className="mb-1 d-flex" onClick={handleTriggerRetrySyncStatusInvoice}>
                                                        {formatMessage({ defaultMessage: "Cập nhật lại trạng thái hóa đơn" })}
                                                    </Dropdown.Item>
                                                </AuthorizationWrapper>
                                            </>
                                        )}
                                        {/* Thay thế */}
                                        {params?.invoice == 7 && params?.sub_tab == "pending" && (
                                            <>
                                                <AuthorizationWrapper keys={["finance_order_cost_price_process"]}>
                                                    <Dropdown.Item className="mb-1 d-flex" onClick={updateCostPrice}>
                                                        {formatMessage({ defaultMessage: "Cập nhật giá vốn" })}
                                                        <TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}>
                                                            <i className="fas fa-info-circle fs-14 ml-2"></i>
                                                        </TooltipWrapper>
                                                    </Dropdown.Item>
                                                </AuthorizationWrapper>
                                                <AuthorizationWrapper keys={["finance_order_manage_export"]}>
                                                    <Dropdown.Item className="mb-1 d-flex" onClick={handleTriggerRetrySyncStatusInvoice}>
                                                        {formatMessage({ defaultMessage: "Cập nhật lại trạng thái hóa đơn" })}
                                                    </Dropdown.Item>
                                                </AuthorizationWrapper>
                                            </>
                                        )}
                                        {/* Bị từ chối */}
                                        {params?.invoice == 8 && (
                                            <>
                                                <AuthorizationWrapper keys={["finance_order_cost_price_process"]}>
                                                    <Dropdown.Item className="mb-1 d-flex" onClick={updateCostPrice}>
                                                        {formatMessage({ defaultMessage: "Cập nhật giá vốn" })}
                                                        <TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}>
                                                            <i className="fas fa-info-circle fs-14 ml-2"></i>
                                                        </TooltipWrapper>
                                                    </Dropdown.Item>
                                                </AuthorizationWrapper>
                                            </>
                                        )}
                                        {/* Đã huỷ */}
                                        {params?.invoice == 4 && (
                                            <>
                                                <AuthorizationWrapper keys={["finance_order_cost_price_process"]}>
                                                    <Dropdown.Item className="mb-1 d-flex" onClick={updateCostPrice}>
                                                        {formatMessage({ defaultMessage: "Cập nhật giá vốn" })}
                                                        <TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}>
                                                            <i className="fas fa-info-circle fs-14 ml-2"></i>
                                                        </TooltipWrapper>
                                                    </Dropdown.Item>
                                                </AuthorizationWrapper>
                                                <AuthorizationWrapper keys={["finance_order_vat_rate_reload"]}>
                                                    <Dropdown.Item className="mb-1 d-flex" onClick={handleReloadFinanceOrderVatRate}>
                                                        {formatMessage({ defaultMessage: "Cập nhật VAT" })}
                                                    </Dropdown.Item>
                                                </AuthorizationWrapper>
                                                {/* <Dropdown.Item className="mb-1 d-flex" onClick={handleFniRecreateMultipleInvoice}>
                                                    {formatMessage({ defaultMessage: "Đẩy lại hóa đơn" })}
                                                </Dropdown.Item> */}
                                            </>
                                        )}
                                    </Dropdown.Menu>
                                </Dropdown>
                            ) : (
                                <Fragment>
                                    <AuthorizationWrapper keys={["finance_order_cost_price_process"]}>
                                        <button
                                            type="button"
                                            className="btn btn-elevate btn-primary mr-3 px-4"
                                            disabled={ids?.length == 0}
                                            style={{ color: "white", width: "max-content", background: ids?.length == 0 ? "#6c757d" : "", border: ids?.length == 0 ? "#6c757d" : "" }}
                                            onClick={updateCostPrice}
                                        >
                                            {formatMessage({ defaultMessage: "Cập nhật giá vốn" })}
                                            <TooltipWrapper note={formatMessage({ defaultMessage: "Giá vốn của sản phẩm trong đơn sẽ được lấy từ sản phẩm kho hiện tại." })}>
                                                <i className="fas fa-info-circle fs-14 ml-2"></i>
                                            </TooltipWrapper>
                                        </button>
                                    </AuthorizationWrapper>
                                </Fragment>
                            )}
                        </div>

                        <div className="d-flex justify-content-end" style={{ gap: 10 }}>
                            <div className="pr-0">
                                <button
                                    className="btn btn-primary btn-elevate w-100"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        openDialogExportFile();
                                    }}
                                    style={{ flex: 1 }}
                                >
                                    {formatMessage({ defaultMessage: "Xuất dữ liệu" })}
                                </button>
                            </div>
                            <div>
                                <button
                                    className="btn btn-secondary btn-elevate"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        history.push(`/finance/exportfile-finance-order?type=${params?.tab || TAB_SELL_PRODUCT}`);
                                    }}
                                >
                                    <HistoryRounded />
                                </button>
                            </div>
                        </div>
                    </div>
                    <p className="ml-2">{formatMessage({defaultMessage: 'Đã chọn: {count}/{max}'}, {count: ids?.length, max: MAX_NUM})}</p>
                        <div className="d-flex w-100 mt-2" style={{ background: "#fff", zIndex: 1, borderBottom: "none" }}>
                            <div style={{ flex: 1 }}>
                                <ul className="nav nav-tabs" id="myTab" role="tablist">
                                    {CHILD_TAB_WITH_BKAV?.map((_tab, index) => {
                                        const { title, status, children } = _tab;
                                        const isActive = status == (params?.invoice || "");
                                        const defaultChild = children?.find((child) => !!child?.default);
                                        return (
                                            <>
                                                <li style={{ cursor: "pointer" }} key={`tab-order-${index}`} className={`nav-item ${isActive ? "active" : ""}`}>
                                                    <span
                                                        className={`nav-link font-weight-normal ${isActive ? "active" : ""}`}
                                                        style={{ fontSize: "13px" }}
                                                        onClick={() => {
                                                            setIds([]);
                                                            const filteredParams = Object.fromEntries(
                                                                Object.entries({
                                                                    ...params,
                                                                    page: 1,
                                                                    invoice: status,
                                                                    sub_tab: defaultChild?.status,
                                                                    refund: null
                                                                }).filter(([_, v]) => v != null) // filters out null and undefined
                                                            );
                                                            history.push(`${location.pathname}?${queryString.stringify(filteredParams)}`);
                                                        }}
                                                    >
                                                        {formatMessage(title)}
                                                        <span className="mx-2">
                                                            <OrderCount whereCondition={whereCondition} status={status} />
                                                        </span>
                                                    </span>
                                                </li>
                                            </>
                                        );
                                    })}
                                </ul>
                                {CHILD_TAB_WITH_BKAV?.find((tab) => tab?.status == (params?.invoice || ""))?.children?.length > 0 && (
                                    <div
                                        className="d-flex flex-wrap py-2"
                                        style={{
                                            position: "sticky",
                                            top: 90,
                                            background: "#fff",
                                            zIndex: 1,
                                            gap: 20,
                                            marginBottom: "5px",
                                        }}
                                    >
                                        {CHILD_TAB_WITH_BKAV?.find((tab) => tab?.status == (params?.invoice || ""))
                                            ?.children?.map((sub_status, index) => {
                                                const isActiveSub = sub_status?.status == params?.sub_tab;
                                                return sub_status?.status == "need_update_info" ? (
                                                    <OverlayTrigger
                                                        overlay={
                                                            <Tooltip>
                                                                {formatMessage({
                                                                    defaultMessage: "Hóa đơn bán trên sàn, người mua yêu cầu xuất hóa đơn nên cần cập nhật lại thông tin trước khi xuất hóa đơn.",
                                                                })}
                                                            </Tooltip>
                                                        }
                                                    >
                                                        <span
                                                            key={`sub-status-order-${index}`}
                                                            className="py-2 px-6 d-flex justify-content-between align-items-center"
                                                            style={{
                                                                borderRadius: 20,
                                                                background: !!isActiveSub ? "#ff6d49" : "#828282",
                                                                color: "#fff",
                                                                cursor: "pointer",
                                                            }}
                                                            onClick={() => {
                                                                if (!isActiveSub) {
                                                                    setIds([]);
                                                                }
                                                                history.push(`${location?.pathname}?${queryString.stringify(omit({ ...params, page: 1, sub_tab: sub_status?.status }, ['refund']))}`);
                                                                setStatusOrder(null)
                                                            }}
                                                        >
                                                            {sub_status?.title}
                                                            <span className="mx-2">
                                                                <OrderCount
                                                                    whereCondition={whereCondition}
                                                                    status={
                                                                        CHILD_TAB_WITH_BKAV?.find((tab) => tab?.status == (params?.invoice || ""))?.status
                                                                    }
                                                                    childStatus={sub_status?.status}
                                                                />
                                                            </span>
                                                        </span>
                                                    </OverlayTrigger>
                                                ) : (
                                                    <span
                                                        key={`sub-status-order-${index}`}
                                                        className="py-2 px-6 d-flex justify-content-between align-items-center"
                                                        style={{
                                                            borderRadius: 20,
                                                            background: !!isActiveSub ? "#ff6d49" : "#828282",
                                                            color: "#fff",
                                                            cursor: "pointer",
                                                        }}
                                                        onClick={() => {
                                                            if (!isActiveSub) {
                                                                setIds([]);
                                                            }
                                                            history.push(`${location?.pathname}?${queryString.stringify(omit({ ...params, page: 1, sub_tab: sub_status?.status }, ['refund']))}`);
                                                        }}
                                                    >
                                                        {sub_status?.title}
                                                        <span className="mx-2">
                                                            <OrderCount
                                                                whereCondition={whereCondition}
                                                                status={CHILD_TAB_WITH_BKAV?.find((tab) => tab?.status == (params?.invoice || ""))?.status}
                                                                childStatus={sub_status?.status}
                                                            />
                                                        </span>
                                                    </span>
                                                );
                                            })}
                                    </div>
                                )}
                                {params?.invoice == 1 && <div className="d-flex p-4 align-items-center" style={{zIndex: 100, width: '40%'}}>
                                    <p className="mb-2 font-weight-bold" style={{width: '40%'}}>{formatMessage({ defaultMessage: "Loại trạng thái đơn" })}</p>  
                                    <Select
                                        className="w-100 select-report-custom"
                                        placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                                        value={OPTIONS_ORDERS_STATUS?.find(option => option?.value ==statusOrder) || null}
                                        onChange={values => {
                                            history.push(`/finance/manage-input-invoice?${queryString.stringify({ ...params, page: 1, refund: values?.value })}`.replaceAll("%2C", ","));
                                        }}
                                        formatOptionLabel={(option, labelMeta) => {
                                            return <div>{option.label}</div>
                                        }}
                                        options={OPTIONS_ORDERS_STATUS}
                                        isClearable
                                    />
                                </div>}
                            </div>
                        </div>
                </div>
            </Fragment>
        );
    }
);

export default OrderFilter;
