import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card, CardBody, CardHeader } from "../../../../../_metronic/_partials/controls";
import Pagination from "../../../../../components/Pagination";
import { useHistory, useLocation, useParams } from "react-router-dom";
import queryString from "querystring";
import _ from "lodash";
import { useToasts } from "react-toast-notifications";
import { useMutation, useQuery } from "@apollo/client";
import { Link } from "react-router-dom";
import { Field, useFormikContext } from "formik";
import { formatNumberToCurrency } from "../../../../../utils";
import InfoProduct from "../../../../../components/InfoProduct";
import { defineMessages, useIntl } from "react-intl";
import LoadingDialog from "../../../Products/product-new/LoadingDialog";
import query_warehouse_transfer_items from "../../../../../graphql/query_warehouse_transfer_items";
import mutate_updateStatusWarehouseTransfer from "../../../../../graphql/mutate_updateStatusWarehouseTransfer";
import ModalConfirm from "../dialogs/ModalConfirm";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";

const WarehouseRoutingTable = ({ status }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();
    const location = useLocation();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { validateForm, handleSubmit, setFieldValue, values } = useFormikContext();
    const { id: idWarehouseBill } = useParams();
    const [modalConfirm, setModalConfirm] = useState(null);

    // const [mutateCancel, {loading: loadingCancelBill}] = useMutation(mutate_warehouseUserCancelBill,
    //     {
    //         awaitRefetchQueries: true,
    //         refetchQueries: ['warehouse_bills', 'warehouse_bill_items', 'warehouse_bills_by_pk']
    //     }
    // )

    // const [mutateDelete, {loading: loadingDelete}] = useMutation(mutate_warehouseUserDeleteBill,
    //     {
    //         awaitRefetchQueries: true,
    //         refetchQueries: ['warehouse_bills', 'warehouse_bill_items', 'warehouse_bills_by_pk']
    //     }
    // )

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

    const limit = useMemo(() => {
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

    const [updateStatusWarehouseTransfer, { loading: loadingUpdateStatusWarehouseTransfer }] = useMutation(mutate_updateStatusWarehouseTransfer, {
        awaitRefetchQueries: true,
        refetchQueries: ["warehouse_transfers", "warehouse_transfers_aggregate", "warehouse_transfers_by_pk"],
    });

    const { data, loading, error, refetch } = useQuery(query_warehouse_transfer_items, {
        variables: {
            limit,
            offset: (page - 1) * limit,
            where: {
                warehouse_transfer_id: { _eq: Number(idWarehouseBill) },
            },
        },
        fetchPolicy: "cache-and-network",
    });

    let totalRecord = data?.warehouse_transfer_items_aggregate?.aggregate?.count || 0;
    let totalPage = Math.ceil(totalRecord / limit);

    const renderTableHeader = useMemo(() => {
        return (
            <tr className="text-left">
                <th style={{ fontSize: "14px" }} width="35%">
                    <span>{formatMessage({ defaultMessage: "Sản phẩm" })}</span>
                </th>
                <th style={{ fontSize: "14px" }} width="10%" className="text-center">
                    <span>{formatMessage({ defaultMessage: "ĐVT" })}</span>
                </th>
                <th style={{ fontSize: "14px" }} width="20%" className="text-center">
                    <span>{formatMessage({ defaultMessage: "Tồn kho sẵn sàng" })}</span>
                </th>
                <th style={{ fontSize: "14px" }} className="text-center" width="15%">
                    <span>{formatMessage({ defaultMessage: "Số lượng cần chuyển" })}</span>
                </th>
                <th style={{ fontSize: "14px" }} className="text-center" width="20%">
                    <span>{formatMessage({ defaultMessage: "Ghi chú" })}</span>
                </th>
            </tr>
        );
    }, [status]);

    return (
        <>
            <LoadingDialog show={loadingUpdateStatusWarehouseTransfer} />
            {!!modalConfirm?.show && (
                <ModalConfirm
                    show={modalConfirm?.show}
                    onHide={() => {
                        setModalConfirm(null);
                    }}
                    title={modalConfirm?.title}
                    onConfirm={async () => {
                        let { data } = await updateStatusWarehouseTransfer({
                            variables: {
                                id: Number(idWarehouseBill),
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
                        setModalConfirm(null);
                    }}
                />
            )}
            <Card>
                <CardHeader
                    title={
                        <div className="d-flex flex-column">
                            <span>{formatMessage({ defaultMessage: "SẢN PHẨM CHUYỂN KHO" })}</span>
                        </div>
                    }
                ></CardHeader>
                <CardBody>
                    <div
                        style={{
                            boxShadow: "inset -1px 0px 0px #D9D9D9, inset 1px 0px 0px #D9D9D9, inset 0px 1px 0px #D9D9D9, inset 0px -1px 0px #D9D9D9",
                            borderRadius: 6,
                            minHeight: 220,
                        }}
                    >
                        <table className="table product-list  table-borderless table-vertical-center fixed">
                            <thead
                                style={{
                                    borderBottom: "1px solid #F0F0F0",
                                }}
                            >
                                {renderTableHeader}
                            </thead>
                            <tbody>
                                {loading && (
                                    <div className="text-center w-100 mt-4" style={{ position: "absolute" }}>
                                        <span className="ml-3 spinner spinner-primary"></span>
                                    </div>
                                )}
                                {!!error && !loading && (
                                    <div className="w-100 text-center mt-8" style={{ position: "absolute" }}>
                                        <div className="d-flex flex-column justify-content-center align-items-center">
                                            <i className="far fa-times-circle text-danger" style={{ fontSize: 48, marginBottom: 8 }}></i>
                                            <p className="mb-6">{formatMessage({ defaultMessage: "Xảy ra lỗi trong quá trình tải dữ liệu" })}</p>
                                            <button
                                                className="btn btn-primary btn-elevate"
                                                style={{ width: 100 }}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    refetch();
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: "Tải lại" })}
                                            </button>
                                        </div>
                                    </div>
                                )}
                                {!error &&
                                    !loading &&
                                    data?.warehouse_transfer_items?.map((_wareHouseBill) => {
                                        const linkProduct = () => {
                                            if (_wareHouseBill?.variant?.is_combo == 1) {
                                                return `/products/edit-combo/${_wareHouseBill?.variant?.product_id}`;
                                            }
                                            if (_wareHouseBill?.variant?.attributes?.length > 0) {
                                                return `/products/stocks/detail/${_wareHouseBill?.variant_id}`;
                                            } else {
                                                return `/products/edit/${_wareHouseBill?.variant?.product_id}`;
                                            }
                                        };

                                        return (
                                            <tr key={`warehouse-bill-item-${_wareHouseBill?.id}`} style={{ borderBottom: "1px solid #D9D9D9" }}>
                                                <td>
                                                    <div style={{ verticalAlign: "top", display: "flex", flexDirection: "row", marginBottom: 16 }}>
                                                        <Link to={linkProduct()} target="_blank">
                                                            <div
                                                                style={{
                                                                    backgroundColor: "#F7F7FA",
                                                                    width: 80,
                                                                    height: 80,
                                                                    borderRadius: 8,
                                                                    overflow: "hidden",
                                                                    minWidth: 80,
                                                                }}
                                                                className="mr-6"
                                                            >
                                                                {!!_wareHouseBill?.variant?.sme_catalog_product_variant_assets[0]?.asset_url && (
                                                                    <img
                                                                        src={_wareHouseBill?.variant?.sme_catalog_product_variant_assets[0]?.asset_url}
                                                                        style={{ width: 80, height: 80, objectFit: "contain" }}
                                                                    />
                                                                )}
                                                            </div>
                                                        </Link>
                                                        <div className="w-100">
                                                            <InfoProduct
                                                                name={_wareHouseBill?.variant?.sme_catalog_product?.name}
                                                                sku={_wareHouseBill?.variant?.sku}
                                                                combo_items={_wareHouseBill?.variant?.combo_items}
                                                                url={linkProduct()}
                                                            />

                                                            {!!_wareHouseBill?.variant?.attributes?.length > 0 && (
                                                                <p className="font-weight-normal mt-2" style={{ color: "black" }}>
                                                                    {_wareHouseBill?.variant?.name?.replaceAll(" + ", " - ")}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="text-center">{_wareHouseBill?.variant?.unit || "--"}</td>
                                                <td className="text-center">{formatNumberToCurrency(_wareHouseBill?.stock_available)}</td>
                                                <td className="text-center">
                                                    <span>{formatNumberToCurrency(_wareHouseBill?.quantity)}</span>
                                                </td>
                                                <td style={{ maxWidth: 200 }}>
                                                    <span style={{ wordWrap: "break-word", overflowWrap: "break-word" }}>{_wareHouseBill?.note}</span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                            </tbody>
                        </table>
                        {!error && !loading && (
                            <Pagination
                                page={page}
                                totalPage={totalPage}
                                loading={loading}
                                limit={limit}
                                totalRecord={totalRecord}
                                count={data?.warehouse_transfer_items?.length}
                                basePath={`/products/warehouse-routing/${idWarehouseBill}`}
                                emptyTitle={formatMessage({ defaultMessage: "Chưa có sản phẩm chuyển kho" })}
                            />
                        )}
                    </div>
                </CardBody>
            </Card>

            <div className="form-group d-flex justify-content-end mt-8 group-button-fixed-bottom pr-10">
                <button
                    className="btn btn-secondary mr-2"
                    style={{ width: 150 }}
                    onClick={(e) => {
                        e.preventDefault();
                        history.push("/products/warehouse-routing/list");
                    }}
                >
                    {formatMessage({ defaultMessage: "Quay lại" })}
                </button>
                <AuthorizationWrapper keys={['warehouse_routing_action']}>
                    {status == "pending" && (
                        <>
                            <button
                                className="btn btn-primary mr-2"
                                style={{ width: 150 }}
                                onClick={() => {
                                    setModalConfirm({
                                        show: true,
                                        title: "Hệ thống sẽ thực hiện tạo phiếu cần xuất để thực hiện chuyển kho. Bạn có đồng ý duyệt ?",
                                        action: "approved",
                                    });
                                }}
                            >
                                {formatMessage({ defaultMessage: "Duyệt phiếu" })}
                            </button>
                        </>
                    )}
                    {status == "approved" && (
                        <button
                            className="btn btn-primary"
                            style={{ width: 150 }}
                            onClick={() => {
                                setModalConfirm({
                                    show: true,
                                    title: "Hệ thống sẽ thực hiện hủy phiếu chuyển và phiếu cần xuất liên quan. Bạn có đồng ý hủy ?",
                                    action: "canceled",
                                });
                            }}
                        >
                            {formatMessage({ defaultMessage: "Hủy phiếu" })}
                        </button>
                    )}
                </AuthorizationWrapper>
            </div>
        </>
    );
};

export default memo(WarehouseRoutingTable);
