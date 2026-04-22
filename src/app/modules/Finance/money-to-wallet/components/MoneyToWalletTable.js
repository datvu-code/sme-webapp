import React, { useMemo, useState } from "react";
import { TABS } from "../common/Constants";
import queryString from "query-string";
import { useIntl } from "react-intl";
import { formatNumberToCurrency } from "../../../../../utils";
import dayjs from "dayjs";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useToasts } from "react-toast-notifications";
import PopupDetailMoneyWallet from "../dialog/PopupDetailMoneyToWallet";
import { TableBasic } from "../../../../../ui/common/TableBasic";
import { Tab } from "@/ui/common";
import Card from "@/ui/common/Card";
import { ExportIcon, ExportLeftIcon, PlaneIcon } from "../common/Constants";

const MoneyToWalletTable = ({
    pushToUrl,
    data,
    loading,
    selectedTransactions,
    setSelectedTransactions,
    dataCountTransactionAll,
    dataCountTransactionIn,
    dataCountTransactionOut,
    dataTransactionAmountFromList,
    dataCountTransactionOther
}) => {
    const { params, history, location } = pushToUrl;
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const MAX_NUM = 1000;

    const [openPopup, setOpenPopup] = useState(null);

    const page = useMemo(() => {
        try {
            let _page = Number(params.page);
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page);
            } else {
                return 1;
            }
        } catch (error) {
            return 1;
        }
    }, [params.page]);

    const per_page = useMemo(() => {
        try {
            let _value = Number(params.limit);
            if (!Number.isNaN(_value)) {
                return Math.max(25, _value);
            } else {
                return 25;
            }
        } catch (error) {
            return 25;
        }
    }, [params.limit]);

    const dataTable = useMemo(() => {
        if (!data || !data?.cfGetTransaction) return [];
        return data?.cfGetTransaction?.data?.data?.map((item) => {
            return {
                order_ref_id: item?.order_ref_id,
                finance_code: item?.finance_code,
                amount: item?.amount,
                transaction_date: item?.transaction_time,
                type: item?.transaction_type,
                description: item?.note,
                id: item?.id,
                erp_histories: item?.erp_histories,
                has_settlement_detail: !!item?.has_settlement_detail,
                sub_transaction_type: item?.sub_transaction_type,
                erp_push_type: item?.erp_push_type,
                erp_push_status_income: item?.erp_push_status_income,
                erp_push_status_expense: item?.erp_push_status_expense,
            };
        });
    }, [data?.cfGetTransaction?.data?.data]);

    const handleSelectOne = (e, transaction) => {
        if (!transaction) return;
        if (e?.target?.checked) {
            if (selectedTransactions?.length < MAX_NUM) {
                setSelectedTransactions((prev) => [
                    ...(prev || []),
                    transaction,
                ]);
            } else {
                // Ngăn không cho checkbox tự check
                e.preventDefault();
                addToast(
                    formatMessage(
                        { defaultMessage: "Chỉ chọn tối đa {count} phần tử" },
                        { count: MAX_NUM },
                    ),
                    { appearance: "error" },
                );
            }
        } else {
            setSelectedTransactions((prev) =>
                prev?.filter((item) => item.id !== transaction.id),
            );
        }
    };

    const isSelected = (id) =>
        selectedTransactions?.some((item) => item.id === id);

    const totalRecord = data?.cfGetTransaction?.data?.total || 0;
    const totalPage = Math.ceil(totalRecord / per_page) || 1;

    const allSelected =
        dataTable?.length > 0 && dataTable.every((item) => isSelected(item.id));

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedTransactions((prev) => {
                const ids = new Set(prev.map((item) => item.id));
                const newItems = dataTable.filter((item) => !ids.has(item.id));

                // Kiểm tra tổng số lượng sau khi thêm
                const totalAfterAdd = prev.length + newItems.length;

                if (totalAfterAdd > MAX_NUM) {
                    // Nếu vượt quá, chỉ lấy đủ số lượng cho phép
                    const itemsToAddCount = MAX_NUM - prev.length;

                    if (itemsToAddCount <= 0) {
                        addToast(
                            formatMessage(
                                {
                                    defaultMessage:
                                        "Đã đạt số lượng chọn tối đa ({count})",
                                },
                                { count: MAX_NUM },
                            ),
                            { appearance: "warning" },
                        );
                        return prev;
                    }

                    const itemsToAdd = newItems.slice(0, itemsToAddCount);
                    addToast(
                        formatMessage(
                            {
                                defaultMessage:
                                    "Chỉ chọn tối đa {count} phần tử. Đã thêm {added} phần tử còn lại trên trang này.",
                            },
                            { count: MAX_NUM, added: itemsToAdd.length },
                        ),
                        { appearance: "warning" },
                    );
                    return [...prev, ...itemsToAdd];
                }

                return [...prev, ...newItems];
            });
        } else {
            setSelectedTransactions((prev) =>
                prev.filter(
                    (item) => !dataTable.some((dt) => dt.id === item.id),
                ),
            );
        }
    };

    const columns = useMemo(() => {
        return [
            {
                title: (
                    <div className="d-flex align-items-center">
                        {!params?.is_old_order && (
                            <label className="checkbox checkbox-single checkbox-md mr-4">
                                <input
                                    type="checkbox"
                                    checked={allSelected}
                                    onChange={handleSelectAll}
                                />
                                <span></span>
                            </label>
                        )}
                        {formatMessage({ defaultMessage: "Mã đơn hàng" })}
                    </div>
                ),
                dataIndex: "order_ref_id",
                key: "order_ref_id",
                width: "20%",
                align: "left",

                render: (item, record) => {
                    const erpType = record?.erp_push_type || [];

                    const mapErpStatus = (status) => {
                        switch (Number(status)) {
                            case 0:
                                return {
                                    label: formatMessage({ defaultMessage: "Chưa đẩy" }),
                                    color: "#000",
                                };
                            case 1:
                                return {
                                    label: formatMessage({ defaultMessage: "UPS đang xử lý" }),
                                    color: "#000",
                                };
                            case 4:
                                return {
                                    label: formatMessage({ defaultMessage: "ERP đang xử lý" }),
                                    color: "#000",
                                };
                            case 2:
                                return {
                                    label: formatMessage({ defaultMessage: "Thành công" }),
                                    color: "#00DB6D",
                                };
                            case 3:
                                return {
                                    label: formatMessage({ defaultMessage: "Thất bại" }),
                                    color: "#FE5629",
                                };
                            default:
                                return {
                                    label: formatMessage({ defaultMessage: "Không xác định" }),
                                    color: "#000",
                                };
                        }
                    };
                    
                    // Đẩy tổng - 0
                    if (erpType.includes(0)) {
                        const latestErp = record?.erp_histories?.[0] || {};
                        const {
                            status,
                            erp_system,
                            last_send_at,
                            response,
                            branch_info,
                            error_message
                        } = latestErp;

                        const safeParse = (str) => {
                            try {
                                return JSON.parse(str || "{}");
                            } catch (e) {
                                return {};
                            }
                        };
                        const parsedInfo = safeParse(branch_info);
                        const parsedRes = safeParse(response);

                        const iconColor =
                            status == 2 // Thành công
                                ? "#00DB6D"
                                : status == 3 // Thất bại
                                ? "#FE5629"
                                : null;

                        return (
                            <div className="d-flex align-items-center">
                                {!params?.is_old_order && (
                                    <label className="checkbox checkbox-single checkbox-md mr-2">
                                        <input
                                            type="checkbox"
                                            checked={isSelected(record.id)}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                handleSelectOne(e, record);
                                            }}
                                        />
                                        <span></span>
                                    </label>
                                )}
                                <span>{record?.order_ref_id}</span>
                                
                                <OverlayTrigger
                                    placement="top"
                                    overlay={
                                        <Tooltip id={`tooltip-erp-${record.id}`}>
                                            <div>
                                                <strong>
                                                    {formatMessage({ defaultMessage: "Tên công ty nhận dữ liệu:" })}{" "}
                                                </strong>
                                                {parsedInfo?.organization_unit_name || formatMessage({ defaultMessage: "Không xác định" })}
                                            </div>
                                            <div>
                                                <strong>{formatMessage({ defaultMessage: "Thời gian đẩy:" })}{" "}</strong>
                                                {last_send_at ? dayjs(last_send_at).format("DD/MM/YYYY HH:mm") : "--"}
                                            </div>
                                            <div>
                                                <strong>
                                                    {formatMessage({ defaultMessage: "Trạng thái:" })}{" "}
                                                </strong>
                                                {mapErpStatus(status).label}
                                            </div>
                                            {/* Lỗi status = 3 */}
                                            {status == 3 && (
                                                <div>
                                                    <strong>{formatMessage({ defaultMessage: "Lỗi:" })}{" "}</strong> 
                                                    {parsedRes?.ErrorMessage || error_message || formatMessage({ defaultMessage: "Không xác định" })}
                                                </div>
                                            )}
                                            <div>
                                                <strong>{formatMessage({ defaultMessage: "Tên ERP đẩy:" })}{" "}</strong>
                                                {erp_system || formatMessage({ defaultMessage: "Không xác định" })} 
                                            </div>
                                        </Tooltip>
                                    }
                                >
                                    <PlaneIcon style={{ color: iconColor, marginLeft: 8 }}/>
                                </OverlayTrigger>
                            </div>
                        )
                    }

                    // Đẩy thu/chi
                    if (erpType.includes(1) || erpType.includes(2)) {
                        const histories = record?.erp_histories || [];

                        // tách income / expense
                        const incomeHistory = histories.find(h => h.document_type == "7");
                        const expenseHistory = histories.find(h => h.document_type == "8");

                        const incomeStatus = record?.erp_push_status_income;
                        const expenseStatus = record?.erp_push_status_expense;

                        const getErrorMessage = (history) => {
                            try {
                                const parsed = JSON.parse(history?.response || "{}");
                                return parsed?.ErrorMessage || history?.error_message || "Không xác định";
                            } catch {
                                return history?.error_message || "Không xác định";
                            }
                        };

                        const renderTooltip = (type, status, errorMessage) => (
                            <Tooltip id={`tooltip-erp-${record.id}-${type}`}>
                                <div>
                                    <strong>
                                        {type == "income"
                                            ? formatMessage({
                                                defaultMessage: "Đẩy theo chi tiết thu",
                                            })
                                            : formatMessage({
                                                defaultMessage: "Đẩy theo chi tiết chi",
                                            })}
                                    </strong>
                                </div>

                                <div style={{ textAlign: "left" }}>
                                    <strong>
                                        {formatMessage({
                                            defaultMessage: "Trạng thái",
                                        })}:{" "}
                                    </strong>
                                    {mapErpStatus(status).label}
                                </div>

                                {status == 3 && (
                                    <div style={{ textAlign: "left" }}>
                                        <strong>
                                            {formatMessage({
                                                id: "erp.tooltip.error",
                                                defaultMessage: "Lỗi",
                                            })}:{" "}
                                        </strong>
                                        {errorMessage}
                                    </div>
                                )}
                            </Tooltip>
                        );

                        return (
                            <div className="d-flex align-items-center">
                                <span>{record?.order_ref_id}</span>

                                {/* ICON THU */}
                                {incomeStatus && (
                                    <OverlayTrigger
                                        placement="top"
                                        overlay={renderTooltip(
                                            "income",
                                            incomeStatus,
                                            incomeStatus == 3 ? getErrorMessage(incomeHistory) : null
                                        )}
                                    >
                                        <ExportLeftIcon
                                            color={
                                                incomeStatus == 2
                                                    ? "#00DB6D"
                                                    : incomeStatus == 3
                                                    ? "#FE5629"
                                                    : "#000"
                                            }
                                            style={{ marginLeft: 8 }}
                                        />
                                    </OverlayTrigger>
                                )}

                                {/* ICON CHI */}
                                {expenseStatus && (
                                    <OverlayTrigger
                                        placement="top"
                                        overlay={renderTooltip(
                                            "expense",
                                            expenseStatus,
                                            expenseStatus == 3 ? getErrorMessage(expenseHistory) : null
                                        )}
                                    >
                                        <ExportIcon
                                            color={
                                                expenseStatus == 2
                                                    ? "#00DB6D"
                                                    : expenseStatus == 3
                                                    ? "#FE5629"
                                                    : "#000"
                                            }
                                            style={{ marginLeft: 8 }}
                                        />
                                    </OverlayTrigger>
                                )}
                            </div>
                        );
                    }

                    return (
                        <div className="d-flex align-items-center">
                            {!params?.is_old_order && (
                                <label className="checkbox checkbox-single checkbox-md mr-2">
                                    <input
                                        type="checkbox"
                                        checked={isSelected(record.id)}
                                        onChange={(e) => {
                                            e.stopPropagation();
                                            handleSelectOne(e, record);
                                        }}
                                    />
                                    <span></span>
                                </label>
                            )}
                            <span>{record?.order_ref_id}</span>
                        </div>
                    )
                }
            },
            {
                title: formatMessage({ defaultMessage: "Số chứng từ" }),
                dataIndex: "finance_code",
                key: "finance_code",
                width: "15%",
                align: "left",
                render: (item, record) => {
                    return <span>{record?.finance_code}</span>;
                },
            },
            {
                title: formatMessage({ defaultMessage: "Số tiền" }),
                dataIndex: "amount",
                key: "amount",
                width: "15%",
                align: "right",
                render: (item, record) => {
                    const color =
                        record?.amount > 0
                            ? "#00DB6D"
                            : record?.amount < 0
                                ? "#FE5629"
                                : "#000";
                    return (
                        <strong style={{ color: color }}>
                            {formatNumberToCurrency(record?.amount)}
                        </strong>
                    );
                },
            },
            {
                title: formatMessage({ defaultMessage: "Ngày giao dịch" }),
                dataIndex: "transaction_date",
                key: "transaction_date",
                width: "15%",
                align: "center",
                render: (item, record) => {
                    return (
                        <span>
                            {record?.transaction_date
                                ? dayjs(record?.transaction_date)?.format(
                                    "DD/MM/YYYY HH:mm",
                                )
                                : "--"}
                        </span>
                    );
                },
            },
            {
                title: formatMessage({ defaultMessage: "Loại giao dịch" }),
                dataIndex: "sub_transaction_type",
                key: "sub_transaction_type",
                width: "15%",
                align: "left",
                render: (value) => {
                    switch (value) {
                        case "ORDER":
                            return (
                                <span>
                                    {formatMessage({
                                        defaultMessage: "Doanh thu đơn hàng",
                                    })}
                                </span>
                            );

                        case "ADJUSTMENT":
                            return (
                                <span>
                                    {formatMessage({
                                        defaultMessage: "Điều chỉnh",
                                    })}
                                </span>
                            );

                        case "WITHDRAW":
                            return (
                                <span>
                                    {formatMessage({
                                        defaultMessage: "Rút tiền",
                                    })}
                                </span>
                            );

                        default:
                            return <span>--</span>;
                    }
                },
            },
            {
                title: formatMessage({ defaultMessage: "Dòng tiền" }),
                dataIndex: "type",
                key: "type",
                width: "10%",
                align: "left",
                render: (item, record) => {
                    const type =
                        record?.type == "IN"
                            ? "Tiền vào"
                            : record?.type == "OUT"
                                ? "Tiền ra"
                                : "Khác";
                    return <span>{!!record?.type ? type : "--"}</span>;
                },
            },
            {
                title: formatMessage({ defaultMessage: "Mô tả" }),
                key: "has_settlement_detail",
                dataIndex: "has_settlement_detail",
                width: "20%",
                align: "center",
                render: (item, record) => {
                    if (record?.has_settlement_detail) {
                        return (
                            <span
                                onClick={() =>
                                    setOpenPopup({
                                        show: true,
                                        id: record?.id,
                                    })
                                }
                                style={{ color: "#FF0000", cursor: "pointer" }}
                            >
                                {formatMessage({ defaultMessage: "Chi tiết" })}
                            </span>
                        );
                    }
                    return <></>;
                },
            },
        ];
    }, [dataTable, selectedTransactions]);

    const getCountByTab = (tabValue) => {
        switch (tabValue) {
            case "in":
                return dataCountTransactionIn?.cfCountTransaction?.count || 0;
            case "out":
                return dataCountTransactionOut?.cfCountTransaction?.count || 0;
            case "other":
                return dataCountTransactionOther?.cfCountTransaction?.count || 0;
            default:
                return dataCountTransactionAll?.cfCountTransaction?.count || 0;
        }
    }

    const tabs = useMemo(() => {
        return TABS.map((tab) => ({
            value: tab?.value,
            label: (
                <div className="d-flex align-items-center">
                    {tab?.tooltip ? (
                        <OverlayTrigger
                            overlay={<Tooltip>{tab?.tooltip}</Tooltip>}
                        >
                            <span>{formatMessage(tab?.label)}</span>
                        </OverlayTrigger>
                    ) : (
                        <span>{formatMessage(tab?.label)}</span>
                    )}
                    <span className="ml-2">({getCountByTab(tab?.value)})</span>
                </div>
            ),
            isActive: () =>
                !!params?.tab
                    ? params?.tab == tab?.value
                    : tab?.value == TABS[0]?.value,
            onClick: () => {
                history.push(
                    `${location.pathname}?${queryString.stringify({
                        ...params,
                        page: 1,
                        tab: tab?.value,
                    })}`,
                );
            },
        }));
    }, [params, TABS, dataCountTransactionAll, dataCountTransactionIn, dataCountTransactionOut, dataCountTransactionOther]);

    return (
        <>
            <Card isCardInline className="tw-mt-4">
                {!!openPopup?.show && (
                    <PopupDetailMoneyWallet
                        key={openPopup?.id}
                        isOpen={openPopup?.show}
                        onHide={() => setOpenPopup(null)}
                        transactionId={openPopup?.id}
                    />
                )}

                <Tab tabs={tabs} />

                <div className="mt-4 d-flex justify-content-between align-items-center">
                    <div>
                        <strong>
                            {formatMessage({ defaultMessage: "Tổng số tiền: " })}
                        </strong>

                        {!loading && (
                            <strong
                                className="ml-2"
                                style={{
                                    color:
                                        dataTransactionAmountFromList
                                            ?.cfGetTransactionAmountFromList?.total_amount > 0
                                            ? "#00DB6D"
                                            : dataTransactionAmountFromList
                                                ?.cfGetTransactionAmountFromList?.total_amount < 0
                                            ? "#FE5629"
                                            : "#000",
                                }}
                            >
                                {`${formatNumberToCurrency(
                                    dataTransactionAmountFromList
                                        ?.cfGetTransactionAmountFromList?.total_amount
                                )}đ`}
                            </strong>
                        )}
                    </div>

                    <span
                        style={{
                            color: "#FF8A00",
                        }}
                    >
                        {formatMessage({
                            defaultMessage:
                                "Với sàn Shopee thì cần nhập đủ thông tin phí dịch vụ thì mới có thể đẩy được dữ liệu hạch toán chi tiết giao dịch."
                        })}
                    </span>
                </div>
            </Card>
            <TableBasic
                // className="upbase-table"
                // style={loadingOrderByCustomer ? { opacity: 0.4 } : {}}
                columns={columns}
                data={dataTable || []}
                headerSticky
                pagination={
                    !loading && dataTable?.length
                        ? {
                            page,
                            totalPage,
                            loading,
                            limit: per_page,
                            totalRecord,
                            count: dataTable?.length,
                            basePath: "/finance/money-to-wallet",
                        }
                        : null
                }
            // emptyText={
            //     <div className="d-flex flex-column align-items-center justify-content-center my-10">
            //         <img
            //             src={toAbsoluteUrl('/media/empty.png')}
            //             alt="image"
            //             width={80}
            //         />
            //         <span className="mt-4">
            //             {formatMessage({
            //                 defaultMessage: 'Chưa có bản ghi nào',
            //             })}
            //         </span>
            //     </div>
            // }
            // tableLayout="auto"
            // sticky={{ offsetHeader: 45 }}
            />
        </>
    );
};

export default MoneyToWalletTable;