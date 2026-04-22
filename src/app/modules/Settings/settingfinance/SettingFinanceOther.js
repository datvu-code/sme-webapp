import React, { useMemo, useState } from "react";
import { TooltipWrapper } from "../../Finance/payment-reconciliation/common/TooltipWrapper";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import Select from "react-select";
import { useHistory, useLocation } from "react-router-dom";
import mutate_saveFinanceOrderSetting from "../../../../graphql/mutate_saveFinanceOrderSetting";
import _, { isArray, omitBy, pickBy } from "lodash";
import { useMutation, useQuery } from "@apollo/client";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import query_vrGetConfigVerify from "../../../../graphql/query_vrGetConfigVerify";
import query_cfGetConfigLoadTransaction from "../../../../graphql/query_cfGetConfigLoadTransaction";
import mutate_vrUpdateConfigVerify from "../../../../graphql/mutate_vrUpdateConfigVerify";
import mutate_cfUpdateConfigLoadTransaction from "../../../../graphql/mutate_cfUpdateConfigLoadTransaction";
import ModalConfirm from "./dialogs/ModalConfirm";
import query_opGetCostAllocateType from "../../../../graphql/query_opGetCostAllocateType";
import mutate_opUpdateCostAllocateType from "../../../../graphql/mutate_opUpdateCostAllocateType";
import mutate_cfUpdateIsCreateAllFinance from "../../../../graphql/mutate_cfUpdateIsCreateAllFinance";
import query_cfGetIsCreateAllFinance from "../../../../graphql/query_cfGetIsCreateAllFinance";
import Card from "@/ui/common/Card";
import { SwitchStandalone } from "@/ui/common/Switch";

const SettingFinanceOther = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const [showConfirm, setShowConfirm] = useState({
        show: false,
    });
    // Query here
    const {
        data: vrGetConfigVerify,
        loading: loadingVrGetConfigVerify,
    } = useQuery(query_vrGetConfigVerify, {
        fetchPolicy: "cache-and-network",
    });

    const {
        data: cfGetConfigLoadTransaction,
        loading: loadingCfGetConfigLoadTransaction,
    } = useQuery(query_cfGetConfigLoadTransaction, {
        fetchPolicy: "cache-and-network",
    });

    const {
        data: opGetCostAllocateType,
        loading: loadingOpGetCostAllocateType,
    } = useQuery(query_opGetCostAllocateType, {
        fetchPolicy: "cache-and-network",
    });

    const {
        data: cfGetIsCreateAllFinance,
        loading: loadingCfGetIsCreateAllFinance,
    } = useQuery(query_cfGetIsCreateAllFinance, {
        fetchPolicy: "cache-and-network",
    });
    // Mutate here

    const [
        vrUpdateConfigVerify,
        { loading: loadingVrUpdateConfigVerify },
    ] = useMutation(mutate_vrUpdateConfigVerify, {
        awaitRefetchQueries: true,
        refetchQueries: ["vrGetConfigVerify"],
    });

    const [
        opUpdateCostAllocateType,
        { loading: loadingOpUpdateCostAllocateType },
    ] = useMutation(mutate_opUpdateCostAllocateType, {
        awaitRefetchQueries: true,
        refetchQueries: ["opGetCostAllocateType"],
    });

    const [
        cfUpdateConfigLoadTransaction,
        { loading: loadingCfUpdateConfigLoadTransaction },
    ] = useMutation(mutate_cfUpdateConfigLoadTransaction, {
        awaitRefetchQueries: true,
        refetchQueries: ["cfGetConfigLoadTransaction"],
    });

    const [
        cfUpdateIsCreateAllFinance,
        { loading: loadingCfUpdateIsCreateAllFinance },
    ] = useMutation(mutate_cfUpdateIsCreateAllFinance, {
        awaitRefetchQueries: true,
        refetchQueries: ["cfGetIsCreateAllFinance"],
    });

    const [variables, setVariables] = useState({
        money_to_wallet: false,
        auto_reconciliation: false,
        cost_allocate_type: false,
        is_create_all_finance: false,
    });

    useMemo(() => {
        setVariables({
            money_to_wallet: !!cfGetConfigLoadTransaction
                ?.cfGetConfigLoadTransaction?.status,
            auto_reconciliation: !!vrGetConfigVerify?.vrGetConfigVerify?.status,
            cost_allocate_type:
                opGetCostAllocateType?.opGetCostAllocateType
                    ?.cost_allocate_type == 2,
            is_create_all_finance: !!cfGetIsCreateAllFinance
                ?.cfGetIsCreateAllFinance?.is_create_all_finance,
        });
    }, [
        vrGetConfigVerify,
        cfGetConfigLoadTransaction,
        opGetCostAllocateType,
        cfGetIsCreateAllFinance,
    ]);

    return (
        <Card>
            <div
                className="row col-7"
                style={{ display: "flex", flexDirection: "column" }}
            >
                <LoadingDialog
                    show={
                        loadingCfGetIsCreateAllFinance ||
                        loadingCfUpdateIsCreateAllFinance ||
                        loadingCfGetConfigLoadTransaction ||
                        loadingVrGetConfigVerify ||
                        loadingCfUpdateConfigLoadTransaction ||
                        loadingVrUpdateConfigVerify ||
                        loadingOpUpdateCostAllocateType ||
                        loadingOpGetCostAllocateType
                    }
                />
                {showConfirm?.show && (
                    <ModalConfirm
                        show={showConfirm?.show}
                        onHide={() => setShowConfirm({ show: false })}
                        title={showConfirm?.title}
                        onConfirm={async () => {
                            if (showConfirm?.isTransaction) {
                                let {
                                    data,
                                } = await cfUpdateConfigLoadTransaction({
                                    variables: { status: 0 },
                                });
                                if (
                                    data?.cfUpdateConfigLoadTransaction?.success
                                ) {
                                    addToast(
                                        formatMessage({
                                            defaultMessage:
                                                "Cập nhật cấu hình chạy giao dịch về ví thành công",
                                        }),
                                        { appearance: "success" },
                                    );
                                } else {
                                    addToast(
                                        data?.cfUpdateConfigLoadTransaction
                                            ?.message ||
                                            formatMessage({
                                                defaultMessage:
                                                    "Cập nhật cấu hình chạy giao dịch về ví thất bại",
                                            }),
                                        { appearance: "error" },
                                    );
                                }
                            } else if (showConfirm?.isUpdateCost) {
                                let { data } = await opUpdateCostAllocateType({
                                    variables: {
                                        cost_allocate_type:
                                            showConfirm?.cost_allocate_type,
                                    },
                                });
                                if (data?.opUpdateCostAllocateType?.success) {
                                    addToast(
                                        formatMessage({
                                            defaultMessage:
                                                "Cập nhật cấu hình hệ số phần bổ giá thành công",
                                        }),
                                        { appearance: "success" },
                                    );
                                } else {
                                    addToast(
                                        data?.opUpdateCostAllocateType
                                            ?.message ||
                                            formatMessage({
                                                defaultMessage:
                                                    "Cập nhật cấu hình hệ số phân bổ giá thất bại",
                                            }),
                                        { appearance: "error" },
                                    );
                                }
                            } else if (showConfirm?.isCreateAllFinance) {
                                let { data } = await cfUpdateIsCreateAllFinance(
                                    {
                                        variables: {
                                            is_create_all_finance: showConfirm?.isDisable
                                                ? 0
                                                : 1,
                                        },
                                    },
                                );

                                if (data?.cfUpdateIsCreateAllFinance?.success) {
                                    addToast(
                                        formatMessage({
                                            defaultMessage:
                                                "Cập nhật cấu hình tạo đơn bán hàng thành công",
                                        }),
                                        { appearance: "success" },
                                    );
                                } else {
                                    addToast(
                                        data?.cfUpdateIsCreateAllFinance
                                            ?.message ||
                                            formatMessage({
                                                defaultMessage:
                                                    "Bật cấu hình tạo đơn bán hàng thất bại",
                                            }),
                                        { appearance: "error" },
                                    );
                                }
                            } else {
                                let { data } = await vrUpdateConfigVerify({
                                    variables: { status: 0 },
                                });
                                if (data?.vrUpdateConfigVerify?.success) {
                                    addToast(
                                        formatMessage({
                                            defaultMessage:
                                                "Cập nhật cấu hình chạy đối soát dữ liệu thành công",
                                        }),
                                        { appearance: "success" },
                                    );
                                } else {
                                    addToast(
                                        data?.vrUpdateConfigVerify?.message ||
                                            formatMessage({
                                                defaultMessage:
                                                    "Cập nhật cấu hình chạy đối soát dữ liệu thất bại",
                                            }),
                                        { appearance: "error" },
                                    );
                                }
                            }
                            setShowConfirm({ show: false });
                        }}
                    />
                )}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "40% auto",
                        alignItems: "center",
                        zIndex: 97,
                    }}
                >
                    <div className="text-right tw-mr-3">
                        {formatMessage({
                            defaultMessage: "Chạy Giao dịch về ví",
                        })}
                    </div>
                    <div className="d-flex justify-contend-end">
                        <SwitchStandalone
                            checked={variables["money_to_wallet"]}
                            disabled={
                                loadingCfGetConfigLoadTransaction ||
                                loadingCfUpdateConfigLoadTransaction
                            }
                            style={{ transform: "scale(0.8)" }}
                            onChange={async (checked) => {
                                if (checked) {
                                    let {
                                        data,
                                    } = await cfUpdateConfigLoadTransaction({
                                        variables: { status: 1 },
                                    });
                                    if (
                                        data?.cfUpdateConfigLoadTransaction
                                            ?.success
                                    ) {
                                        addToast(
                                            formatMessage({
                                                defaultMessage:
                                                    "Cập nhật cấu hình chạy giao dịch về ví thành công",
                                            }),
                                            { appearance: "success" },
                                        );
                                    } else {
                                        addToast(
                                            data?.cfUpdateConfigLoadTransaction
                                                ?.message ||
                                                formatMessage({
                                                    defaultMessage:
                                                        "Cập nhật cấu hình chạy giao dịch về ví thất bại",
                                                }),
                                            { appearance: "error" },
                                        );
                                    }
                                } else {
                                    setShowConfirm({
                                        show: true,
                                        isTransaction: true,
                                        title:
                                            "Hệ thống sẽ dừng chạy dữ liệu nếu bạn tắt mục này. Bạn có đồng ý tắt?",
                                    });
                                }
                            }}
                        />
                    </div>
                </div>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "40% auto",
                        alignItems: "center",
                        zIndex: 97,
                    }}
                >
                    <div className="text-right tw-mr-3">
                        {formatMessage({
                            defaultMessage: "Chạy đối soát dữ liệu tự động",
                        })}
                    </div>
                    <div className="d-flex justify-contend-end">
                        <SwitchStandalone
                            checked={variables["auto_reconciliation"]}
                            disabled={loadingVrGetConfigVerify}
                            style={{ transform: "scale(0.8)" }}
                            onChange={async (checked) => {
                                if (checked) {
                                    let { data } = await vrUpdateConfigVerify({
                                        variables: { status: 1 },
                                    });
                                    if (data?.vrUpdateConfigVerify?.success) {
                                        addToast(
                                            formatMessage({
                                                defaultMessage:
                                                    "Cập nhật cấu hình chạy đối soát dữ liệu thành công",
                                            }),
                                            { appearance: "success" },
                                        );
                                    } else {
                                        addToast(
                                            data?.vrUpdateConfigVerify
                                                ?.message ||
                                                formatMessage({
                                                    defaultMessage:
                                                        "Cập nhật cấu hình chạy đối soát dữ liệu thất bại",
                                                }),
                                            { appearance: "error" },
                                        );
                                    }
                                } else {
                                    setShowConfirm({
                                        show: true,
                                        isTransaction: false,
                                        title:
                                            "Hệ thống sẽ dừng chạy dữ liệu nếu bạn tắt mục này. Bạn có đồng ý tắt?",
                                    });
                                }
                            }}
                        />
                    </div>
                </div>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "40% auto",
                        alignItems: "center",
                        zIndex: 97,
                    }}
                >
                    <div className="text-right tw-mr-3">
                        {formatMessage({
                            defaultMessage:
                                "Cấu hình hệ số phân bổ giá lưu theo phân số.",
                        })}
                    </div>
                    <div className="d-flex justify-contend-end">
                        <SwitchStandalone
                            checked={variables["cost_allocate_type"]}
                            style={{ transform: "scale(0.8)" }}
                            onChange={(checked) => {
                                if (checked) {
                                    setShowConfirm({
                                        show: true,
                                        isUpdateCost: true,
                                        title:
                                            "Hệ thống sẽ tính toán lại hệ số phân bổ và lưu theo phân số. Bạn có muốn bật cấu hình ?",
                                        cost_allocate_type: 2,
                                    });
                                } else {
                                    setShowConfirm({
                                        show: true,
                                        isUpdateCost: true,
                                        title:
                                            "Hệ thống sẽ tính toán lại hệ số phân bổ và lưu theo tỷ lệ phần trăm. Bạn có muốn tắt cấu hình ?",
                                        cost_allocate_type: 1,
                                    });
                                }
                            }}
                        />
                    </div>
                </div>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "40% auto",
                        alignItems: "center",
                        zIndex: 97,
                    }}
                >
                    <div className="text-right tw-mr-3">
                        {formatMessage({
                            defaultMessage:
                                "Cấu hình tạo đơn bán hàng khi phát sinh đơn",
                        })}
                        <TooltipWrapper
                            note={formatMessage({
                                defaultMessage:
                                    "Tạo đơn bán hàng khi phát sinh đơn để ghi nhận doanh thu trong báo cáo lợi nhuận",
                            })}
                        >
                            <i className="fas fa-info-circle fs-14 ml-2 mr-2"></i>
                        </TooltipWrapper>
                    </div>

                    <div className="d-flex justify-contend-end">
                        <SwitchStandalone
                            checked={variables["is_create_all_finance"]}
                            disabled={
                                loadingCfGetIsCreateAllFinance ||
                                loadingCfUpdateIsCreateAllFinance
                            }
                            style={{ transform: "scale(0.8)" }}
                            onChange={(checked) => {
                                if (checked) {
                                    setShowConfirm({
                                        show: true,
                                        isCreateAllFinance: true,
                                        title:
                                            "Hệ thống sẽ tạo đơn bán hàng và lưu trữ đơn đó từ khi phát sinh đơn hàng.",
                                    });
                                } else {
                                    setShowConfirm({
                                        show: true,
                                        isCreateAllFinance: true,
                                        isDisable: true,
                                        title:
                                            "Hệ thống sẽ tắt tạo đơn bán hàng và lưu trữ đơn đó từ khi phát sinh đơn hàng. Bạn có muốn tắt cấu hình?",
                                    });
                                }
                            }}
                        />
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default SettingFinanceOther;
