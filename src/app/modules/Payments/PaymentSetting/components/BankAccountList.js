import React from "react";
import { useIntl } from "react-intl";
import { CONNECT_METHODS, UNLINK_ICON } from "../constant";
import { Tooltip, OverlayTrigger } from "react-bootstrap";
import { TableBasic, Button } from "@/ui/common";
import { UnlinkIcon } from "../constant";

export default function BankAccountList({
    bankAccountsGrouped = {},
    listExpand = [],
    method,
    portal,
    expandKey,
    pListContract,
    onShowConfirm,
}) {
    const { formatMessage } = useIntl();

    return (
        <>
            {Object.entries(bankAccountsGrouped).map(([bankId, bankData]) => {
                // Lấy thông tin ngân hàng và danh sách tài khoản
                const bankInfo =
                    bankData?.bank ||
                    bankData?.accounts?.[0]?.bankAccount?.bank;
                const accountList = bankData?.accounts || [];

                // Ẩn nếu chưa expand hoặc chưa liên kết (với napas)
                if (
                    (["napas"].includes(portal?.code) &&
                        !pListContract?.pListContract?.data
                            ?.map((item) => item?.portal_id)
                            ?.includes(portal?.id)) ||
                    !listExpand?.includes(expandKey)
                ) {
                    return <React.Fragment key={bankId}></React.Fragment>;
                }

                return (
                    <div key={bankId} className="mt-4 mb-4">
                        {/* Thông tin ngân hàng */}
                        <div className="fs-14 d-flex align-items-center">
                            <span className="ml-2">
                                <img
                                    src={bankInfo?.logo}
                                    style={{ height: 30, objectFit: "contain" }}
                                    alt={bankInfo?.name}
                                />
                                <strong className="ml-1">
                                    {bankInfo?.name}
                                </strong>
                                {bankInfo?.code && (
                                    <OverlayTrigger
                                        placement="top"
                                        overlay={
                                            <Tooltip
                                                id={`tooltip-bank-code-${bankId}`}
                                            >
                                                {formatMessage({
                                                    defaultMessage:
                                                        "Mã ngân hàng",
                                                })}
                                            </Tooltip>
                                        }
                                    >
                                        <span
                                            className="ml-3 text-muted"
                                            style={{
                                                fontSize: "13px",
                                                userSelect: "all",
                                                cursor: "text",
                                                background: "#f6f6f6",
                                                padding: "2px 6px",
                                                borderRadius: "6px",
                                            }}
                                        >
                                            {bankInfo?.code}
                                        </span>
                                    </OverlayTrigger>
                                )}
                            </span>
                        </div>

                        {/* Danh sách tài khoản */}
                        {/* {Array.isArray(accountList) &&
                        accountList.length > 0 ? (
                            accountList.map((account, index) => (
                                <div key={index} className="row mt-4">
                                    <div className="col-1"></div>

                                    <div className="col-4">
                                        <span className="mr-2">
                                            {formatMessage({
                                                defaultMessage:
                                                    "Phương thức liên kết:",
                                            })}
                                        </span>
                                        <span>
                                            {
                                                CONNECT_METHODS?.find(
                                                    (item) =>
                                                        item?.value ===
                                                        account?.bankAccount
                                                            ?.type
                                                )?.label
                                            }
                                        </span>
                                    </div>

                                    <div className="col-3">
                                        <span className="mr-2">
                                            {formatMessage({
                                                defaultMessage: "Số tài khoản:",
                                            })}
                                        </span>
                                        <span className="text-primary">
                                            {
                                                account?.bankAccount
                                                    ?.account_number
                                            }
                                        </span>
                                    </div>

                                    <div className="col-3">
                                        <span className="mr-2">
                                            {formatMessage({
                                                defaultMessage:
                                                    "Tên tài khoản:",
                                            })}
                                        </span>
                                        <span className="text-primary">
                                            {account?.bankAccount?.account_name}
                                        </span>
                                    </div>

                                    <div className="col-1">
                                        <span
                                            className="text-primary cursor-pointer"
                                            onClick={() =>
                                                onShowConfirm({
                                                    show: true,
                                                    bank_account_id:
                                                        account?.bank_account_id,
                                                    method_id:
                                                        account?.method_id,
                                                    portal_id:
                                                        account?.portal_id,
                                                    title:
                                                        "Tài khoản ngân hàng này sẽ không còn hiển thị để thực hiện các giao dịch thanh toán. Bạn có đồng ý tiếp tục ngắt liên kết",
                                                })
                                            }
                                        >
                                            {UNLINK_ICON}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="mt-3 text-muted">
                                {formatMessage({
                                    defaultMessage:
                                        "Không có tài khoản ngân hàng nào.",
                                })}
                            </div>
                        )} */}
                        <TableBasic
                            columns={[
                                {
                                    title: formatMessage({
                                        defaultMessage: "Phương thức liên kết",
                                    }),
                                    dataIndex: "type",
                                    key: "type",
                                    width: 200,
                                    render: (_, record) =>
                                        CONNECT_METHODS?.find(
                                            (item) =>
                                                item?.value ===
                                                record?.bankAccount?.type,
                                        )?.label,
                                },
                                {
                                    title: formatMessage({
                                        defaultMessage: "Số tài khoản",
                                    }),
                                    dataIndex: "account_number",
                                    key: "account_number",
                                    width: 160,
                                    render: (_, record) => (
                                        <span>
                                            {
                                                record?.bankAccount
                                                    ?.account_number
                                            }
                                        </span>
                                    ),
                                },
                                {
                                    title: formatMessage({
                                        defaultMessage: "Tên tài khoản",
                                    }),
                                    width: 200,
                                    dataIndex: "account_name",
                                    key: "account_name",
                                    render: (_, record) => (
                                        <span>
                                            {record?.bankAccount?.account_name}
                                        </span>
                                    ),
                                },
                                {
                                    title: formatMessage({
                                        defaultMessage: "Thao tác",
                                    }),
                                    key: "action",
                                    width: 120,
                                    align: "left",
                                    render: (_, record) => (
                                        <>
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
                                                    onClick={() =>
                                                        onShowConfirm({
                                                            show: true,
                                                            bank_account_id:
                                                                record?.bank_account_id,
                                                            method_id:
                                                                record?.method_id,
                                                            portal_id:
                                                                record?.portal_id,
                                                            title:
                                                                "Tài khoản ngân hàng này sẽ không còn hiển thị để thực hiện các giao dịch thanh toán. Bạn có đồng ý tiếp tục ngắt liên kết",
                                                        })
                                                    }
                                                >
                                                    <UnlinkIcon />
                                                </Button>
                                            </OverlayTrigger>
                                        </>
                                    ),
                                },
                            ]}
                            data={accountList}
                            rowKey="bank_account_id"
                            tableClassName="table-borderless"
                            // innerPaddingX={16}
                        />
                    </div>
                );
            })}
        </>
    );
}
