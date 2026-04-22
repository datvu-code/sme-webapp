import { useQuery, useMutation } from "@apollo/client";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import React, { useEffect, useMemo, useState } from "react";
import query_prvListProviderConnected from "../../../../../graphql/query_prvListProviderConnected";
import query_pListProviderBankAccounts from "../../../../../graphql/query_pListProviderBankAccounts";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import ModalConnectSepay from "../dialogs/ModalConnectSepay";
import ModalAddSepayPaymentMethod from "../dialogs/ModalAddSepayPaymentMethod";
import query_pAvailablePaymentMethods from "../../../../../graphql/query_pAvailablePaymentMethods";
import BankAccountList from "./BankAccountList";
import mutate_pUpsertBankAccountMethod from "../../../../../graphql/mutate_pUpsertBankAccountMethod";
import ConfirmDialog from "../dialogs/ConfirmDialog";
import mutate_prvDeleteSmeToProvider from "../../../../../graphql/mutate_prvDeleteSmeToProvider";
import ModalDeleteConnectSepay from "../dialogs/ModalDeleteConnectSepay";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { UnlinkIcon } from "../constant";

export default function SepayPaymentMethod({
    portal,
    pListContract,
    onShowConfirm,
    pBankAccountMethod,
}) {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();

    const [showAddSepayPaymentMethod, setShowAddSepayPaymentMethod] = useState(
        null
    );
    const [showConnectSepay, setShowConnectSepay] = useState(null);
    const [isSepayConnected, setIsSepayConnected] = useState(false);
    const [sepayWebhookUrl, setSepayWebhookUrl] = useState("");
    const [bankMethodId, setBankMethodId] = useState(null);
    const [showModalDelete, setShowModalDelete] = useState(false);
    const [showConfirm, setShowConfirm] = useState(null);
    const [listExpand, setListExpand] = useState([]);

    const [showWebhookSecret, setShowWebhookSecret] = useState(false);
    const [copied, setCopied] = useState(false);

    const {
        data: prvListConnectedData,
        loading: loadingPrvListConnectedData,
    } = useQuery(query_prvListProviderConnected, {
        fetchPolicy: "cache-and-network",
    });

    const sepayProvider = useMemo(
        () =>
            prvListConnectedData?.prvListProviderConnected?.data?.find(
                (item) => item?.provider_name === "SePay"
            ),
        [prvListConnectedData]
    );

    const sepayWebhookSecret = useMemo(
        () => sepayProvider?.webhook_secret || "",
        [sepayProvider]
    );

    const handleCopySecret = () => {
        if (!sepayWebhookSecret) return;
        navigator.clipboard
            .writeText(sepayWebhookSecret)
            .then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            })
            .catch((err) => {
            });
    };

    const {
        data: pAvailablePaymentMethods,
        loading: loadingPAvailablePaymentMethods,
    } = useQuery(query_pAvailablePaymentMethods, {
        variables: { portal_code: "sepay" },
        fetchPolicy: "cache-and-network",
        onCompleted: (data) => {
            setBankMethodId(data?.pAvailablePaymentMethods?.methods?.[0]?.id);
        },
    });

    const {
        data: pListProviderBankAccounts,
        loading: loadingPListProviderBankAccounts,
    } = useQuery(query_pListProviderBankAccounts, {
        variables: { bank_method_id: bankMethodId, provider_code: "sepay" },
        fetchPolicy: "cache-and-network",
        skip: !sepayProvider,
    });

    const registeredBankAccounts = useMemo(() => {
        const list = pBankAccountMethod?.pBankAccountMethod?.data || [];
        return list.filter(item => item?.portal?.code === "sepay");
    }, [pBankAccountMethod]);

    const [pUpsertBankAccountMethod, { loading: loadingUpsert }] = useMutation(
        mutate_pUpsertBankAccountMethod,
        {
            awaitRefetchQueries: true,
            refetchQueries: ["pBankAccountMethod"],
        }
    );

    const [
        prvDeleteSmeToProvider,
        { loading: loadingDeleteSmeToProvider },
    ] = useMutation(mutate_prvDeleteSmeToProvider, {
        awaitRefetchQueries: true,
        refetchQueries: ['prvListProviderConnected'],
    });

    useEffect(() => {
        if (sepayProvider) {
            setIsSepayConnected(true);
            setSepayWebhookUrl(
                sepayProvider?.link_webhook ||
                    sepayProvider?.settings?.link_webhook ||
                    ""
            );
        } else {
            setIsSepayConnected(false);
            setSepayWebhookUrl("");
        }
    }, [sepayProvider]);

    const handleAddBeneficiary = () => {
        const isContracted = pListContract?.pListContract?.data
            ?.map((item) => item?.portal_id)
            ?.includes(portal?.id);

        if (!isContracted) {
            addToast(
                formatMessage({
                    defaultMessage:
                        "Tài khoản của bạn chưa được tích hợp với cổng thanh toán. Hãy vui lòng liên hệ với bộ phận chăm sóc khách hàng của UpS để được hỗ trợ.",
                }),
                { appearance: "error" }
            );
        } else {
            setShowAddSepayPaymentMethod({ show: true });
        }
    };

    const groupedBankAccounts = useMemo(() => {
        if (!registeredBankAccounts?.length) return {};

        return registeredBankAccounts.reduce((acc, item) => {
            const bankId = item?.bankAccount?.id;
            if (!bankId) return acc;

            // Nếu chưa có group cho bank này thì tạo mới
            if (!acc[bankId]) {
                acc[bankId] = {
                    bank: {
                        id: bankId,
                        name: item?.bankAccount?.bank?.name,
                        logo: item?.bankAccount?.bank?.logo,
                        code: item?.bankAccount?.bank?.code,
                    },
                    accounts: [],
                };
            }

            // Push từng tài khoản thuộc ngân hàng này
            acc[bankId].accounts.push({
                bankAccount: {
                    bank: {
                        name: item?.bankAccount?.bank?.name,
                        logo: item?.bankAccount?.bank?.logo,
                        code: item?.bankAccount?.bank?.code,
                    },
                    account_number: item?.bankAccount?.account_number,
                    account_name: item?.bankAccount?.account_name,
                    type: "bank_transfer",
                },
                bank_account_id: item?.bank_account_id,
                method_id: item?.method_id,
                portal_id: item?.portal_id,
            });

            return acc;
        }, {});
    }, [registeredBankAccounts]);

    const handleConfirm = async () => {
        let { data } = await pUpsertBankAccountMethod({
            variables: {
                status: 0,
                bank_account_id: showConfirm?.bank_account_id,
                method_id: showConfirm?.method_id,
                portal_id: showConfirm?.portal_id,
            },
        });

        if (data?.pUpsertBankAccountMethod?.success) {
            addToast(
                formatMessage({ defaultMessage: "Ngắt tài khoản thành công" }),
                {
                    appearance: "success",
                }
            );
            setShowConfirm(null);
        } else {
            addToast(
                data?.pUpsertBankAccountMethod?.message ||
                    formatMessage({
                        defaultMessage: "Ngắt tài khoản thất bại",
                    }),
                { appearance: "error" }
            );
        }
    };

    const handleDisconnectSepay = async () => {
        try {
            const { data } = await prvDeleteSmeToProvider({
                variables: { provider_connected_id: sepayProvider?.id },
            });

            if (data?.prvDeleteSmeToProvider?.success) {
                addToast(
                    formatMessage({
                        defaultMessage: "Ngắt kết nối SePay thành công",
                    }),
                    { appearance: "success" }
                );
                setShowModalDelete(false);
                setIsSepayConnected(false);
            } else {
                addToast(
                    data?.prvDeleteSmeToProvider?.message ||
                        formatMessage({
                            defaultMessage: "Ngắt kết nối thất bại",
                        }),
                    { appearance: "error" }
                );
            }
        } catch {
            addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra" }), {
                appearance: "error",
            });
        }
    };

    return (
        <>
            <LoadingDialog
                show={
                    loadingPrvListConnectedData ||
                    loadingPListProviderBankAccounts ||
                    loadingUpsert ||
                    loadingDeleteSmeToProvider
                }
            />

            {showAddSepayPaymentMethod?.show && (
                <ModalAddSepayPaymentMethod
                    bankMethodId={bankMethodId}
                    onHide={() => setShowAddSepayPaymentMethod(null)}
                    isShow={showAddSepayPaymentMethod?.show}
                    pListProviderBankAccounts={
                        pListProviderBankAccounts?.pListProviderBankAccounts
                            ?.bank_accounts
                    }
                />
            )}

            {showModalDelete && (
                <ModalDeleteConnectSepay
                    show={showModalDelete}
                    onHide={() => setShowModalDelete(false)}
                    onConfirm={handleDisconnectSepay}
                />
            )}

            {showConfirm?.show && (
                <ConfirmDialog
                    action={handleConfirm}
                    onHide={() => setShowConfirm(null)}
                    show={showConfirm?.show}
                    title={showConfirm.title}
                />
            )}

            {showConnectSepay?.show && (
                <ModalConnectSepay
                    onHide={() => setShowConnectSepay(null)}
                    onConnected={() => {
                        setIsSepayConnected(true);
                        setShowConnectSepay(null);
                    }}
                    isShow={showConnectSepay?.show}
                />
            )}

            {isSepayConnected ? (
                <>
                    <div
                        role="button"
                        className="d-flex justify-content-end align-items-center"
                    >
                        <OverlayTrigger
                            placement="top"
                            overlay={
                                <Tooltip id="tooltip-unlink">
                                    {formatMessage({
                                        defaultMessage:
                                            "Ngắt kết nối với cổng thanh toán Sepay",
                                    })}
                                </Tooltip>
                            }
                        >
                            <span
                                className="d-flex align-items-center"
                                onClick={() => setShowModalDelete(true)}
                                style={{ cursor: "pointer" }}
                            >
                                <UnlinkIcon />
                            </span>
                        </OverlayTrigger>
                        <button
                            type="button"
                            onClick={handleAddBeneficiary}
                            className="btn btn-primary btn-elevate ml-3"
                        >
                            {formatMessage({
                                defaultMessage: "Thêm thông tin thụ hưởng",
                            })}
                        </button>
                    </div>

                    <p className="fs-14 mb-6">
                        <strong>Webhook</strong>: {sepayWebhookUrl}
                    </p>

                    {/* Hiển thị Webhook Secret */}
                    {sepayWebhookSecret && (
                        <div className="fs-14 mb-6 d-flex align-items-center">
                            <strong>
                                {formatMessage({
                                    defaultMessage: "Webhook Secret",
                                })}
                            </strong>
                            :
                            <span className="ml-2 font-monospace">
                                {showWebhookSecret
                                    ? sepayWebhookSecret
                                    : "••••••••••••••••••••"}
                            </span>
                            {/* Toggle show/hide */}
                            <span
                                className="ml-4"
                                style={{ cursor: "pointer" }}
                                onClick={() =>
                                    setShowWebhookSecret((prev) => !prev)
                                }
                                title={
                                    showWebhookSecret
                                        ? formatMessage({
                                              defaultMessage: "Ẩn",
                                          })
                                        : formatMessage({
                                              defaultMessage: "Hiển thị",
                                          })
                                }
                            >
                                {showWebhookSecret ? (
                                    // EyeSlash SVG
									<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#FF5629" class="bi bi-eye-slash-fill" viewBox="0 0 16 16">
										<path d="m10.79 12.912-1.614-1.615a3.5 3.5 0 0 1-4.474-4.474l-2.06-2.06C.938 6.278 0 8 0 8s3 5.5 8 5.5a7 7 0 0 0 2.79-.588M5.21 3.088A7 7 0 0 1 8 2.5c5 0 8 5.5 8 5.5s-.939 1.721-2.641 3.238l-2.062-2.062a3.5 3.5 0 0 0-4.474-4.474z"/>
										<path d="M5.525 7.646a2.5 2.5 0 0 0 2.829 2.829zm4.95.708-2.829-2.83a2.5 2.5 0 0 1 2.829 2.829zm3.171 6-12-12 .708-.708 12 12z"/>
									</svg>
                                ) : (
                                    // Eye SVG
									<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#FF5629" class="bi bi-eye" viewBox="0 0 16 16">
										<path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
										<path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
									</svg>
                                )}
                            </span>
                            {/* Copy secret */}
                            <OverlayTrigger
                                overlay={
                                    <Tooltip title="#1234443241434" style={{ color: "red" }}>
                                    {copied ? `Copied!` : `Copy to clipboard`}
                                    </Tooltip>
                                }
                                >
                                <span
                                    onClick={handleCopySecret}
                                    className="ml-2 cursor-pointer"
                                >
                                    <i style={{ fontSize: 12 }} className="far fa-copy text-primary"></i>
                                </span>
                            </OverlayTrigger>
                        </div>
                    )}

                    {portal?.methods?.map((method) => (
                        <div className="mb-8" key={method.code}>
                            <div
                                className="d-flex justify-content-between align-items-center"
                                style={{
                                    fontWeight: 600,
                                    paddingBottom: 5,
                                    borderBottom: "1px solid #d6d6d6",
                                }}
                            >
                                <p className="fs-14">{method.name}</p>
                                <span
                                    className="d-flex align-items-center cursor-pointer"
                                    onClick={() =>
                                        setListExpand((prev) =>
                                            prev.includes(method.code)
                                                ? prev.filter(
                                                      (item) =>
                                                          item !== method.code
                                                  )
                                                : [...prev, method.code]
                                        )
                                    }
                                >
                                    {!listExpand.includes(method.code) ? (
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="16"
                                            height="16"
                                            fill="currentColor"
                                            className="bi bi-chevron-down"
                                            viewBox="0 0 16 16"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"
                                            />
                                        </svg>
                                    ) : (
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="16"
                                            height="16"
                                            fill="currentColor"
                                            className="bi bi-chevron-up"
                                            viewBox="0 0 16 16"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M7.646 4.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1-.708.708L8 5.707l-5.646 5.647a.5.5 0 0 1-.708-.708z"
                                            />
                                        </svg>
                                    )}
                                </span>
                            </div>

                            <BankAccountList
                                bankAccountsGrouped={groupedBankAccounts}
                                listExpand={listExpand}
                                method={method}
                                portal={portal}
                                pListContract={pListContract}
                                onShowConfirm={onShowConfirm}
                            />
                        </div>
                    ))}
                </>
            ) : (
                <div className="d-flex justify-content-center py-5">
                    <button
                        type="button"
                        className="btn btn-primary btn-elevate"
                        onClick={() => setShowConnectSepay({ show: true })}
                    >
                        {formatMessage({ defaultMessage: "Kết nối SePay" })}
                    </button>
                </div>
            )}
        </>
    );
}
