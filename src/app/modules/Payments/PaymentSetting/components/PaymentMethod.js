import { useMutation, useQuery } from "@apollo/client";
import React, { useState, useMemo, useEffect } from "react";
import "react-bootstrap-table-next/dist/react-bootstrap-table2.min.css";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import query_pAllPortal from "../../../../../graphql/query_pAllPortal";
import query_pListContract from "../../../../../graphql/query_pListContract";
import query_pBankAccountMethod from "../../../../../graphql/query_pBankAccountMethod";
import ModalAddPaymentMethod from "../dialogs/ModalAddPaymentMethod";
import mutate_pUpsertBankAccountMethod from "../../../../../graphql/mutate_pUpsertBankAccountMethod";
import ConfirmDialog from "../dialogs/ConfirmDialog";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import BankAccountList from "./BankAccountList";
import SepayPaymentMethod from "./SepayPaymentMethod";
import Card from "@/ui/common/Card";
import { Button } from "@/ui/common";
import ModalAddSepayPaymentMethod from "../dialogs/ModalAddSepayPaymentMethod";
import query_pListProviderBankAccounts from "@/graphql/query_pListProviderBankAccounts";
import query_prvListProviderConnected from "@/graphql/query_prvListProviderConnected";
import query_pAvailablePaymentMethods from "@/graphql/query_pAvailablePaymentMethods";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import ModalDeleteConnectSepay from "../dialogs/ModalDeleteConnectSepay";
import mutate_prvDeleteSmeToProvider from "@/graphql/mutate_prvDeleteSmeToProvider";
import ModalConnectSepay from "../dialogs/ModalConnectSepay";
import { UnlinkIcon, PlusIcon } from "../constant";

export default function PaymentMethod() {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();

    const [showAddPaymentMethod, setShowAddPaymentMethod] = useState(null);
    const [showConfirm, setShowConfirm] = useState(null);
    const [listExpand, setListExpand] = useState([]);
    const [showAddSepayPaymentMethod, setShowAddSepayPaymentMethod] = useState(null);
    const [bankMethodId, setBankMethodId] = useState(null);
    const [showModalDelete, setShowModalDelete] = useState(false);
    const [isSepayConnected, setIsSepayConnected] = useState(false);
    const [sepayWebhookUrl, setSepayWebhookUrl] = useState("");
    const [showWebhookSecret, setShowWebhookSecret] = useState(false);
    const [copied, setCopied] = useState(false);
    const [showConnectSepay, setShowConnectSepay] = useState(null);

    const { data: pAllPortal, loading: loadingPAllPortal, error } = useQuery(
        query_pAllPortal,
        {
            fetchPolicy: "cache-and-network",
        },
    );

    const { data: pAvailablePaymentMethods } = useQuery(query_pAvailablePaymentMethods,
        {
            variables: { portal_code: "sepay" },
            fetchPolicy: "cache-and-network",
        }
    );

    const [prvDeleteSmeToProvider, { loading: loadingDeleteSmeToProvider }] = useMutation(mutate_prvDeleteSmeToProvider, {
        awaitRefetchQueries: true,
        refetchQueries: ['prvListProviderConnected'],
    });

    const { data: prvListConnectedData, loading: loadingPrvListConnectedData } = useQuery(query_prvListProviderConnected, {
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

    const { data: pListProviderBankAccounts, loading: loadingPListProviderBankAccounts } = useQuery(query_pListProviderBankAccounts, {
        variables: { bank_method_id: bankMethodId, provider_code: "sepay" },
        fetchPolicy: "cache-and-network",
        skip: !sepayProvider,
    });

    const { data: pListContract, loading: loadingPListContract } = useQuery(
        query_pListContract,
        {
            variables: { is_available: true, status: 1 },
            fetchPolicy: "cache-and-network",
        },
    );

    const {
        data: pBankAccountMethod,
        loading: loadingPBankAccountMethod,
    } = useQuery(query_pBankAccountMethod, {
        variables: { status: 1 },
        fetchPolicy: "cache-and-network",
    });

    const registeredBankAccounts = useMemo(() => {
        const list = pBankAccountMethod?.pBankAccountMethod?.data || [];
        return list.filter(item => item?.portal?.code === "sepay");
    }, [pBankAccountMethod]);

    const [pUpsertBankAccountMethod, { loading: loadingUpsert }] = useMutation(
        mutate_pUpsertBankAccountMethod,
        {
            awaitRefetchQueries: true,
            refetchQueries: ["pBankAccountMethod", "pListProviderBankAccounts"],
        },
    );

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
                },
            );
            setShowConfirm(null);
        } else {
            addToast(
                data?.pUpsertBankAccountMethod?.message ||
                    formatMessage({
                        defaultMessage: "Ngắt tài khoản thất bại",
                    }),
                { appearance: "error" },
            );
        }
    };

    const order = ["napas", "sepay", "manual"];
    const sortedPortals = [...(pAllPortal?.pAllPortal?.data || [])].sort(
        (a, b) => order.indexOf(a.code) - order.indexOf(b.code),
    );

    const handleAddBeneficiary = (portal) => {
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

    const renderExtraButton = (portal) => {
        if (!["napas", "sepay"].includes(portal?.code)) return null;

        // NAPAS
        if (portal?.code === "napas") {
            return (
                <Button
                    variant="secondary"
                    leftIcon={<PlusIcon />}
                    onClick={() => {
                        if (
                            !pListContract?.pListContract?.data
                                ?.map((item) => item?.portal_id)
                                ?.includes(portal?.id)
                        ) {
                            addToast(
                                formatMessage({
                                    defaultMessage:
                                        "Tài khoản của bạn chưa được tích hợp với cổng thanh toán...",
                                }),
                                { appearance: "error" },
                            );
                        } else {
                            setShowAddPaymentMethod({
                                show: true,
                                type: "napas",
                                portal: portal,
                            });
                        }
                    }}
                >
                    {formatMessage({
                        defaultMessage: "Thêm thông tin thụ hưởng",
                    })}
                </Button>
            );
        }

        // SEPAY
        if (portal?.code === "sepay") {
            return (
                <div className="tw-flex tw-items-center tw-gap-2">
                    <OverlayTrigger
                        placement="top"
                        overlay={
                            <Tooltip id="tooltip-unlink">
                                {formatMessage({
                                    defaultMessage:
                                        "Ngắt kết nối",
                                })}
                            </Tooltip>
                        }
                    >
                        <Button
                            variant="secondary"
                            onClick={() => setShowModalDelete(true)}
                        >
                            <UnlinkIcon />
                        </Button>
                    </OverlayTrigger>

                    {/* Button Thêm */}
                    <Button
                        leftIcon={<PlusIcon />}
                        variant="secondary"
                        onClick={() => handleAddBeneficiary(portal)}
                    >
                        {formatMessage({
                            defaultMessage: "Thêm thông tin thụ hưởng",
                        })}
                    </Button>
                </div>
            );
        }

        return null;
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

    useEffect(() => {
        const id = pAvailablePaymentMethods?.pAvailablePaymentMethods?.methods?.[0]?.id;

        if (id) {
            setBankMethodId(id);
        }
    }, [pAvailablePaymentMethods]);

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

    return (
        <>
            <LoadingDialog
                show={
                    loadingPAllPortal ||
                    loadingPListContract ||
                    loadingPBankAccountMethod ||
                    loadingUpsert ||
                    loadingPListProviderBankAccounts ||
                    loadingPrvListConnectedData
                }
            />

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

            {showModalDelete && (
                <ModalDeleteConnectSepay
                    show={showModalDelete}
                    onHide={() => setShowModalDelete(false)}
                    onConfirm={handleDisconnectSepay}
                />
            )}

            {showAddSepayPaymentMethod?.show && (
                <ModalAddSepayPaymentMethod
                    bankMethodId={bankMethodId}
                    onHide={() => setShowAddSepayPaymentMethod(null)}
                    isShow={showAddSepayPaymentMethod?.show}
                    pListProviderBankAccounts={pListProviderBankAccounts?.pListProviderBankAccounts?.bank_accounts}
                />
            )}

            {showAddPaymentMethod?.show && (
                <ModalAddPaymentMethod
                    onHide={() => setShowAddPaymentMethod(null)}
                    isShow={showAddPaymentMethod?.show}
                    pBankAccountMethod={
                        pBankAccountMethod?.pBankAccountMethod?.data
                    }
                    portal={showAddPaymentMethod?.portal}
                    method={showAddPaymentMethod?.method || {}}
                    onChoose={() => setShowAddPaymentMethod(null)}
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
            <div className="tw-flex tw-flex-col tw-gap-4">
                {!loadingPAllPortal &&
                    !error &&
                    sortedPortals?.map((portal) => {
                        return (
                            <Card
                                key={portal.id}
                                title={portal?.name}
                                extra={renderExtraButton(portal)}
                                className="tw-p-2"
                            >
                                {/* Napas */}
                                {portal?.code == "napas" && (
                                    <div className="d-flex justify-content-end">
                                        {/* <button
                                            type="button"
                                            onClick={() => {
                                                if (
                                                    !pListContract?.pListContract?.data
                                                        ?.map(
                                                            (item) =>
                                                                item?.portal_id,
                                                        )
                                                        ?.includes(portal?.id)
                                                ) {
                                                    addToast(
                                                        formatMessage({
                                                            defaultMessage:
                                                                "Tài khoản của bạn chưa được tích hợp với cổng thanh toán. Hãy vui lòng liên hệ với bộ phận chăm sóc khách hàng của UpS để được hỗ trợ.",
                                                        }),
                                                        {
                                                            appearance: "error",
                                                        },
                                                    );
                                                } else {
                                                    setShowAddPaymentMethod({
                                                        show: true,
                                                        type: "napas",
                                                        portal: portal,
                                                    });
                                                }
                                            }}
                                            className="btn btn-primary btn-elevate"
                                        >
                                            {formatMessage({
                                                defaultMessage:
                                                    "Thêm thông tin thụ hưởng",
                                            })}
                                        </button> */}
                                    </div>
                                )}

                                {/* SEPAY */}
                                {portal?.code === "sepay" && (
                                    <>
                                        {isSepayConnected ? (
                                            <>
                                                <p className="fs-14 mb-6">
                                                    <span className="tw-text-gray-900 tw-text-base">Webhook</span>: <span className="tw-font-semibold tw-text-gray-900 tw-text-base">{sepayWebhookUrl}</span>
                                                </p>
                            
                                                {/* Hiển thị Webhook Secret */}
                                                {sepayWebhookSecret && (
                                                    <div className="fs-14 mb-6 d-flex align-items-center">
                                                        <span className="tw-text-gray-900 tw-text-base">
                                                            {formatMessage({
                                                                defaultMessage: "Webhook Secret",
                                                            })}
                                                        </span>
                                                        :
                                                        <span className="tw-ml-1 tw-text-gray tw-font-semibold tw-text-base">
                                                            {showWebhookSecret
                                                                ? sepayWebhookSecret
                                                                : "***********"}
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
                                                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                    <path d="M7.1543 3.38404C8.70722 3.19897 10.278 3.52725 11.6269 4.31873C12.9757 5.11022 14.0284 6.32142 14.6243 7.76737C14.6799 7.91705 14.6799 8.08169 14.6243 8.23137C14.3793 8.82537 14.0555 9.38371 13.6616 9.89137M9.38828 9.43872C9.01108 9.80303 8.50588 10.0046 7.98148 10.0001C7.45709 9.99551 6.95546 9.78517 6.58465 9.41436C6.21383 9.04354 6.00349 8.54191 5.99894 8.01752C5.99438 7.49313 6.19597 6.98792 6.56028 6.61072M11.6517 11.6661C10.7674 12.1899 9.78068 12.5174 8.75861 12.6263C7.73654 12.7352 6.703 12.623 5.72812 12.2973C4.75324 11.9716 3.85983 11.44 3.10851 10.7386C2.35719 10.0371 1.76554 9.1823 1.3737 8.23206C1.31814 8.08239 1.31814 7.91774 1.3737 7.76806C1.96479 6.33463 3.00482 5.13156 4.3377 4.3394M1.33236 1.33337L14.6657 14.6667" stroke="black" stroke-opacity="0.65" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
                                                                </svg>
                                                            ) : (
                                                                // Eye SVG
                                                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                    <path d="M7.1543 3.38404C8.70722 3.19897 10.278 3.52725 11.6269 4.31873C12.9757 5.11022 14.0284 6.32142 14.6243 7.76737C14.6799 7.91705 14.6799 8.08169 14.6243 8.23137C14.3793 8.82537 14.0555 9.38371 13.6616 9.89137M9.38828 9.43872C9.01108 9.80303 8.50588 10.0046 7.98148 10.0001C7.45709 9.99551 6.95546 9.78517 6.58465 9.41436C6.21383 9.04354 6.00349 8.54191 5.99894 8.01752C5.99438 7.49313 6.19597 6.98792 6.56028 6.61072M11.6517 11.6661C10.7674 12.1899 9.78068 12.5174 8.75861 12.6263C7.73654 12.7352 6.703 12.623 5.72812 12.2973C4.75324 11.9716 3.85983 11.44 3.10851 10.7386C2.35719 10.0371 1.76554 9.1823 1.3737 8.23206C1.31814 8.08239 1.31814 7.91774 1.3737 7.76806C1.96479 6.33463 3.00482 5.13156 4.3377 4.3394M1.33236 1.33337L14.6657 14.6667" stroke="black" stroke-opacity="0.65" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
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
                                                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                    <path d="M2.66536 10.6667C1.93203 10.6667 1.33203 10.0667 1.33203 9.33337V2.66671C1.33203 1.93337 1.93203 1.33337 2.66536 1.33337H9.33203C10.0654 1.33337 10.6654 1.93337 10.6654 2.66671M6.66536 5.33337H13.332C14.0684 5.33337 14.6654 5.93033 14.6654 6.66671V13.3334C14.6654 14.0698 14.0684 14.6667 13.332 14.6667H6.66536C5.92899 14.6667 5.33203 14.0698 5.33203 13.3334V6.66671C5.33203 5.93033 5.92899 5.33337 6.66536 5.33337Z" stroke="black" stroke-opacity="0.65" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
                                                                </svg>
                                                            </span>
                                                        </OverlayTrigger>
                                                    </div>
                                                )}
                            
                                                {portal?.methods?.map((method) => {
                                                    const key = `${portal.code}_${method.code}`;
                                                return (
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
                                                                        prev.includes(key)
                                                                            ? prev.filter((item) => item !== key)
                                                                            : [...prev, key]
                                                                    )
                                                                }
                                                            >
                                                                {!listExpand.includes(key) ? (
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
                                                            expandKey={key}
                                                            portal={portal}
                                                            pListContract={pListContract}
                                                            onShowConfirm={(values) => {
                                                                setShowConfirm(values);
                                                            }}
                                                        />
                                                    </div>
                                                )})}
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
                                    // <SepayPaymentMethod
                                    //     portal={portal}
                                    //     pListContract={pListContract}
                                    //     pBankAccountMethod={pBankAccountMethod}
                                    //     onShowConfirm={(values) => {
                                    //         setShowConfirm(values);
                                    //     }}
                                    // />
                                )}

                                {/* Napas + Manual Methods */}
                                {portal?.code !== "sepay" &&
                                    portal?.methods?.map((method) => {
                                        const key = `${portal.code}_${method.code}`;
                                        const groupedBankAccounts = (
                                            pBankAccountMethod
                                                ?.pBankAccountMethod?.data || []
                                        )
                                            .filter(
                                                (bank_account) =>
                                                    bank_account?.portal_id ===
                                                        portal?.id &&
                                                    bank_account?.method
                                                        ?.code === method?.code,
                                            )
                                            .reduce((acc, bank_account) => {
                                                const bankId =
                                                    bank_account?.bankAccount
                                                        ?.bank_id;
                                                if (!bankId) return acc;

                                                if (!acc[bankId]) {
                                                    acc[bankId] = {
                                                        bank:
                                                            bank_account
                                                                ?.bankAccount
                                                                ?.bank,
                                                        accounts: [],
                                                    };
                                                }

                                                acc[bankId].accounts.push(
                                                    bank_account,
                                                );
                                                return acc;
                                            }, {});
                                        return (
                                            <div
                                                className="mb-8"
                                                key={method?.code}
                                            >
                                                <div
                                                    className="d-flex justify-content-between align-items-center"
                                                    style={{
                                                        fontWeight: 600,
                                                        paddingBottom: 5,
                                                    }}
                                                >
                                                    <p className="fs-14 tw-font-semibold tw-text-gray-900 tw-text-base">
                                                        {method?.name}
                                                    </p>

                                                    <div className="d-flex align-items-center">
                                                        {/* Button chỉ hiện với MANUAL */}
                                                        {method?.code === "MANUAL" && (
                                                            <Button
                                                                size="sm"
                                                                variant="secondary"
                                                                onClick={() => {
                                                                    setShowAddPaymentMethod({
                                                                        show: true,
                                                                        type: "manual",
                                                                        portal: portal,
                                                                        method: method,
                                                                    });
                                                                }}
                                                            >
                                                                <OverlayTrigger
                                                                    placement="top"
                                                                    overlay={
                                                                        <Tooltip id="tooltip-unlink">
                                                                            {formatMessage({
                                                                                defaultMessage:
                                                                                    "Thêm tài khoản thụ hưởng",
                                                                            })}
                                                                        </Tooltip>
                                                                    }
                                                                ><PlusIcon /></OverlayTrigger>
                                                            </Button>
                                                        )}

                                                        {/* Chevron */}
                                                        <span
                                                            className="d-flex align-items-center cursor-pointer tw-ml-4"
                                                            onClick={() => {
                                                                if (listExpand.includes(key)) {
                                                                    setListExpand((pre) => pre.filter((item) => item !== key));
                                                                } else {
                                                                    setListExpand((pre) => [...pre, key]);
                                                                }
                                                            }}
                                                        >
                                                            {!listExpand?.includes(key) ? (
                                                                <svg width="16" height="16" viewBox="0 0 16 16">
                                                                    <path d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708" />
                                                                </svg>
                                                            ) : (
                                                                <svg width="16" height="16" viewBox="0 0 16 16">
                                                                    <path d="M7.646 4.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1-.708.708L8 5.707l-5.646 5.647a.5.5 0 0 1-.708-.708z" />
                                                                </svg>
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                                {/* ListBank */}
                                                <BankAccountList
                                                    bankAccountsGrouped={
                                                        groupedBankAccounts
                                                    }
                                                    listExpand={listExpand}
                                                    method={method}
                                                    portal={portal}
                                                    expandKey={key}
                                                    pListContract={
                                                        pListContract
                                                    }
                                                    onShowConfirm={
                                                        setShowConfirm
                                                    }
                                                />
                                            </div>
                                        );
                                    })}
                            </Card>
                        );
                    })}
            </div>
        </>
    );
}
