import React, { memo, useCallback, useMemo, useState } from "react";
import { Dropdown } from "react-bootstrap";
import dayjs from "dayjs";
import _ from "lodash";
import { useHistory } from "react-router-dom";
import { formatNumberToCurrency } from "../../../../../utils";
import { useIntl } from "react-intl";
import LoadingDialog from "../../../Products/product-new/LoadingDialog";
import { useMutation } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import mutate_deleteWarehouseTransfer from "../../../../../graphql/mutate_deleteWarehouseTransfer";
import mutate_updateStatusWarehouseTransfer from "../../../../../graphql/mutate_updateStatusWarehouseTransfer";
import ModalConfirm from "../dialogs/ModalConfirm";
import queryString from "querystring";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import mutate_printWarehouseTransfer from "../../../../../graphql/mutate_printWarehouseTransfer";
import HtmlPrint from "../../../Order/HtmlPrint";

const WarehouseRoutingRow = ({ key, warehouseRoutingBill, setHtml, setNamePrint }) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const { addToast } = useToasts();
    const [modalConfirm, setModalConfirm] = useState({});


    const [mutate, { loading: loadingDelete }] = useMutation(mutate_deleteWarehouseTransfer, {
        awaitRefetchQueries: true,
        refetchQueries: ["warehouse_transfers", "warehouse_transfers_aggregate"],
    });

    const [mutateApproved, { loading: loadingApproved }] = useMutation(mutate_updateStatusWarehouseTransfer, {
        awaitRefetchQueries: true,
        refetchQueries: ["warehouse_transfers", "warehouse_transfers_aggregate"],
    });
    const [printWarehouseTransfer, { loading: loadingPrintWarehouseTransfer }] = useMutation(mutate_printWarehouseTransfer, {
        awaitRefetchQueries: true,
        refetchQueries: ["warehouse_transfers", 'warehouse_transfers_aggregate'],
    });

    const onWarehousePrintBill = useCallback(
        async (id) => {
            let { data } = await printWarehouseTransfer({
                variables: { id },
            });
            if (data?.printWarehouseTransfer?.success) {
                setHtml(data?.printWarehouseTransfer?.data);
                setNamePrint(`${formatMessage({ defaultMessage: "Phiếu_chuyển_kho" })}`);
            } else {
                addToast(formatMessage({ defaultMessage: `In phiếu chuyển kho thất bại` }), { appearance: "error" });
            }
        },
        []
    );

    const creator = useMemo(() => {
        switch (warehouseRoutingBill?.status) {
            case "pending":
                return warehouseRoutingBill?.created_by?.name;
            case "approved":
                return warehouseRoutingBill?.approved_by?.name;
            case "transferring":
                return warehouseRoutingBill?.warehouse_bills?.find((bill) => bill?.type == "out")?.completed_by_name;
            case "completed":
                return warehouseRoutingBill?.warehouse_bills?.find((bill) => bill?.type == "in")?.completed_by_name;
            default:
                return warehouseRoutingBill?.canceled_by?.name;
        }
    }, [warehouseRoutingBill?.status]);
    const renderAction = useMemo(() => {
        return (
            <Dropdown drop="down">
                <Dropdown.Toggle className="btn-outline-secondary">{formatMessage({ defaultMessage: "Chọn" })}</Dropdown.Toggle>

                <Dropdown.Menu>
                    <Dropdown.Item
                        className="mb-1 d-flex"
                        onClick={(e) => {
                            e.preventDefault();
                            onWarehousePrintBill(warehouseRoutingBill?.id)
                        }}
                    >
                        {formatMessage({ defaultMessage: "In phiếu" })}
                    </Dropdown.Item>
                    <AuthorizationWrapper keys={['warehouse_routing_detail']}>
                        <Dropdown.Item
                            className="mb-1 d-flex"
                            onClick={async (e) => {
                                e.preventDefault();

                                history.push(`/products/warehouse-routing/${warehouseRoutingBill?.id}`);
                            }}
                        >
                            {formatMessage({ defaultMessage: "Chi tiết" })}
                        </Dropdown.Item>
                    </AuthorizationWrapper>
                    <AuthorizationWrapper keys={['warehouse_routing_action']}>
                        {warehouseRoutingBill?.status == "pending" && (
                            <>
                                <Dropdown.Item
                                    className="mb-1 d-flex"
                                    onClick={async (e) => {
                                        setModalConfirm({
                                            show: true,
                                            action: "delete",
                                            id: +warehouseRoutingBill?.id,
                                            title: "Hệ thống sẽ thực hiện xóa phiếu này, bạn có đồng ý xóa phiếu",
                                        });
                                    }}
                                >
                                    {formatMessage({ defaultMessage: "Xoá" })}
                                </Dropdown.Item>
                                <Dropdown.Item
                                    className="mb-1 d-flex"
                                    onClick={async (e) => {
                                        setModalConfirm({
                                            show: true,
                                            action: "approved",
                                            id: +warehouseRoutingBill?.id,
                                            title: "Hệ thống sẽ thực hiện tạo phiếu cần xuất để thực hiện chuyển kho. Bạn có đồng ý duyệt ?",
                                        });
                                    }}
                                >
                                    {formatMessage({ defaultMessage: "Duyệt phiếu" })}
                                </Dropdown.Item>
                            </>
                        )}

                        {warehouseRoutingBill?.status == "approved" && (
                            <Dropdown.Item
                                className="mb-1 d-flex"
                                onClick={async (e) => {
                                    setModalConfirm({
                                        show: true,
                                        action: "canceled",
                                        id: +warehouseRoutingBill?.id,
                                        title: "Hệ thống sẽ thực hiện hủy phiếu chuyển và phiếu cần xuất liên quan. Bạn có đồng ý hủy ?",
                                    });
                                }}
                            >
                                {formatMessage({ defaultMessage: "Huỷ phiếu" })}
                            </Dropdown.Item>
                        )}
                    </AuthorizationWrapper>
                </Dropdown.Menu>
            </Dropdown>
        );
    }, [warehouseRoutingBill]);



    const warehouseBillIn = warehouseRoutingBill?.warehouse_bills?.find(bill => bill?.type == 'in')
    const warehouseBillOut = warehouseRoutingBill?.warehouse_bills?.find(bill => bill?.type == 'out')

    const colorText = useMemo(() => {
        if (warehouseRoutingBill?.total_quantity == warehouseBillIn?.total_quantity) {
            return "#000";
        } else if (warehouseRoutingBill?.total_quantity < warehouseBillIn?.total_quantity) {
            return "#0ADC70";
        } else {
            return "#ff2a2d";
        }
    }, [warehouseRoutingBill, warehouseBillIn]);

    const statusRouting = useMemo(() => {
        switch (warehouseRoutingBill?.status) {
            case 'canceled':
                return 'Đã huỷ';
            case 'approved':
                return 'Chờ xuất';
            case 'transferring':
                return 'Chờ nhập';
            case 'completed':
                return 'Đã nhập';
            default:
                return '';
        }
    }, [warehouseRoutingBill]);

    return (
        <>
            <LoadingDialog show={loadingDelete || loadingApproved || loadingPrintWarehouseTransfer} />
            {!!modalConfirm?.show && (
                <ModalConfirm
                    show={modalConfirm?.show}
                    onHide={() => {
                        setModalConfirm(null);
                    }}
                    title={modalConfirm?.title}
                    onConfirm={async () => {
                        if (modalConfirm?.action == "delete") {
                            let { data } = await mutate({
                                variables: {
                                    ids: [modalConfirm?.id],
                                },
                            });
                            if (data?.deleteWarehouseTransfer?.success) {
                                addToast(formatMessage({ defaultMessage: "Xoá phiếu chuyển kho thành công" }), { appearance: "success" });
                            } else {
                                addToast(data?.deleteWarehouseTransfer?.message || data?.deleteWarehouseTransfer[0]?.message || formatMessage({ defaultMessage: "Xoá phiếu chuyển thất bại" }), {
                                    appearance: "error",
                                });
                            }
                        } else {
                            let { data } = await mutateApproved({
                                variables: {
                                    id: modalConfirm?.id,
                                    status: modalConfirm?.action,
                                },
                            });
                            if (data?.updateStatusWarehouseTransfer?.success) {
                                addToast(
                                    modalConfirm?.action == "approved"
                                        ? formatMessage({ defaultMessage: "Duyệt phiếu chuyển kho thành công" })
                                        : formatMessage({ defaultMessage: "Huỷ phiếu chuyển kho thành công" }),
                                    { appearance: "success" }
                                );
                            } else {
                                addToast(
                                    data?.updateStatusWarehouseTransfer?.message ||
                                    (modalConfirm?.action == "approved"
                                        ? formatMessage({ defaultMessage: "Duyệt phiếu chuyển kho thất bại" })
                                        : formatMessage({ defaultMessage: "Huỷ phiếu chuyển kho thất bại" })),
                                    { appearance: "error" }
                                );
                            }
                        }
                        setModalConfirm(null);
                    }}
                />
            )}
            <tr key={key} style={{ borderBottom: "1px solid #D9D9D9" }}>
                <td style={{ width: "20%", verticalAlign: "top" }}>
                    <div className="d-flex flex-column">
                        <span
                            className="my-0"
                            style={{ cursor: "pointer" }}
                            onClick={() => {
                                history.push(`/products/warehouse-routing/${warehouseRoutingBill?.id}`);
                            }}
                        >
                            {warehouseRoutingBill?.code || "--"}
                        </span>
                        <span className="text-secondary-custom mt-2">{formatMessage({ defaultMessage: "Mã xuất kho" })}:</span>
                        {warehouseRoutingBill?.warehouse_bills?.filter((item) => item?.type == "out")?.length > 0 ? (
                            warehouseRoutingBill?.warehouse_bills
                                ?.filter((item) => item?.type == "out")
                                ?.map((bill) => {
                                    return <span className="my-0"
                                        style={{ cursor: "pointer" }} onClick={() => {
                                            history.push(`/products/warehouse-bill/out/${bill?.id}`)
                                        }}>{bill?.code || "--"}</span>;
                                })
                        ) : (
                            <span className="my-0">--</span>
                        )}
                        <span className="text-secondary-custom mt-2">{formatMessage({ defaultMessage: "Mã nhập kho" })}:</span>
                        {warehouseRoutingBill?.warehouse_bills?.filter((item) => item?.type == "in")?.length > 0 ? (
                            warehouseRoutingBill?.warehouse_bills
                                ?.filter((item) => item?.type == "in")
                                ?.map((bill) => {
                                    return <span className="my-0"
                                        style={{ cursor: "pointer" }} onClick={() => {
                                            history.push(`/products/warehouse-bill/in/${bill?.id}`)
                                        }}>{bill?.code || "--"}</span>;
                                })
                        ) : (
                            <span className="my-0">--</span>
                        )}
                    </div>
                </td>
                <td style={{ width: "15%", verticalAlign: "top" }}>
                    <div className="d-flex flex-column">
                        <div className="d-flex align-items-center">
                            <span>{formatMessage({ defaultMessage: "Số lượng hàng hóa" })}:</span>
                            <span className="my-0 ml-2">
                                <strong>{formatNumberToCurrency(warehouseRoutingBill?.total_variant || 0)}</strong>
                            </span>
                        </div>
                        <div className="d-flex align-items-center mt-2">
                            {warehouseRoutingBill?.status != 'completed' && <>
                                <span>{formatMessage({ defaultMessage: "Số lượng cần chuyển" })}:</span>
                                <span className="my-0 ml-2">
                                    <strong>{formatNumberToCurrency(warehouseRoutingBill?.total_quantity || 0)}</strong>
                                </span>
                            </>}
                            {warehouseRoutingBill?.status == 'completed' && <>
                                <span>{formatMessage({ defaultMessage: "Số lượng chuyển" })}:</span>
                                <span className="my-0 ml-2">
                                    <strong style={{ color: colorText }}>{formatNumberToCurrency(warehouseBillIn?.total_quantity || 0)}</strong><strong>/{formatNumberToCurrency(warehouseRoutingBill?.total_quantity || 0)}</strong>
                                </span>
                            </>}
                        </div>
                    </div>
                </td>
                <td style={{ width: "15%", verticalAlign: "top" }}>
                    <p><span style={{ color: "#888484", marginRight: 2 }}>Nhãn hàng: </span>{warehouseRoutingBill?.brand?.name}</p>
                    <p style={{ color: "#888484" }}>Từ kho:</p>
                    <span>{warehouseRoutingBill?.from_warehouse?.name || "--"}</span>
                    <p style={{ color: "#888484" }}>Đến kho:</p>
                    <span>{warehouseRoutingBill?.to_warehouse?.name || "--"}</span>
                </td>
                <td style={{ width: "15%", verticalAlign: "top" }}>
                    {statusRouting}
                </td>
                <td style={{ width: "15%", verticalAlign: "top" }}>{creator || "--"}</td>
                <td style={{ width: "15%", verticalAlign: "top" }}>
                    <div className="d-flex flex-column">
                        <span className="text-secondary-custom">{formatMessage({ defaultMessage: "Thời gian tạo" })}:</span>
                        <span className="my-0">{dayjs(warehouseRoutingBill?.created_at).format("DD/MM/YYYY HH:mm")}</span>
                        <>
                            {warehouseRoutingBill?.status == "approved" && (
                                <>
                                    <span className="text-secondary-custom mt-2">{formatMessage({ defaultMessage: "Thời gian duyệt phiếu" })}:</span>
                                    <span className="my-0">{dayjs(warehouseBillOut?.created_at).format("DD/MM/YYYY HH:mm")}</span>
                                </>
                            )}
                            {warehouseRoutingBill?.status == "transferring" && (
                                <>
                                    <span className="text-secondary-custom mt-2">{formatMessage({ defaultMessage: "Thời gian xuất kho" })}:</span>
                                    <span className="my-0">{dayjs(warehouseBillOut?.processed_at).format("DD/MM/YYYY HH:mm")}</span>
                                </>
                            )}
                            {warehouseRoutingBill?.status == "completed" && (
                                <>
                                    <span className="text-secondary-custom mt-2">{formatMessage({ defaultMessage: "Thời gian nhập kho" })}:</span>
                                    <span className="my-0">{dayjs(warehouseBillIn?.processed_at).format("DD/MM/YYYY HH:mm")}</span>
                                </>
                            )}
                            {warehouseRoutingBill?.status == "canceled" && (
                                <>
                                    <span className="text-secondary-custom mt-2">{formatMessage({ defaultMessage: "Thời gian huỷ phiếu" })}:</span>
                                    <span className="my-0">{dayjs(warehouseRoutingBill?.canceled_at).format("DD/MM/YYYY HH:mm")}</span>
                                </>
                            )}
                        </>
                    </div>
                </td>

                <td style={{ width: "10%", verticalAlign: "top", textAlign: "center" }}>{renderAction}</td>
            </tr>
        </>
    );
};

export default memo(WarehouseRoutingRow);
