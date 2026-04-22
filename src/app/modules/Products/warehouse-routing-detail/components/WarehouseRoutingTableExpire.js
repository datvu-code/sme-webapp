import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card, CardBody, CardHeader } from "../../../../../_metronic/_partials/controls";
import Pagination from '../../../../../components/Pagination';
import { useHistory, useLocation, useParams } from "react-router-dom";
import queryString from 'querystring';
import _ from "lodash";
import { useToasts } from "react-toast-notifications";
import { useMutation, useQuery } from "@apollo/client";
import { Link } from 'react-router-dom';
import { Field, useFormikContext } from "formik";
import { formatNumberToCurrency } from "../../../../../utils";
import InfoProduct from "../../../../../components/InfoProduct";
import { defineMessages, useIntl } from 'react-intl';
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import LoadingDialog from "../../../Products/product-new/LoadingDialog";
import dayjs from "dayjs";
import ModalConfirm from "../dialogs/ModalConfirm";
import query_getWarehouseTransferItems from "../../../../../graphql/query_getWarehouseTransferItems";
import mutate_updateStatusWarehouseTransfer from "../../../../../graphql/mutate_updateStatusWarehouseTransfer";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";

const calculateRowSpan = (data, key) => {
    const rowSpanMap = {};
    let lastValue = null;
    let spanCount = 0;
    console.log(data)
    data.forEach((item, index) => {
        if (item[key] !== lastValue) {
            if (spanCount > 0) {
                rowSpanMap[lastValue] = spanCount;
            }
            lastValue = item[key];
            spanCount = 1;
        } else {
            spanCount++;
        }
    });

    if (spanCount > 0) {
        rowSpanMap[lastValue] = spanCount;
    }

    return rowSpanMap;
};

const WarehouseRoutingTableExpire = ({ status }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { validateForm, handleSubmit, setFieldValue, values, errors } = useFormikContext();
    const { id: idWarehouseBill } = useParams();
    const [selectedVariants, setSelectedVariants] = useState([])
    const [modalConfirm, setModalConfirm] = useState(null)

    const [updateStatusWarehouseTransfer, { loading: loadingUpdateStatusWarehouseTransfer }] = useMutation(mutate_updateStatusWarehouseTransfer, {
        awaitRefetchQueries: true,
        refetchQueries: ["warehouse_transfers", "warehouse_transfers_aggregate", "warehouse_transfers_by_pk"],
    });

    const page = useMemo(
        () => {
            try {
                let _page = Number(params.page);
                if (!Number.isNaN(_page)) {
                    return Math.max(1, _page)
                } else {
                    return 1
                }
            } catch (error) {
                return 1;
            }
        }, [params.page]
    );

    const limit = useMemo(
        () => {
            try {
                let _value = Number(params.limit)
                if (!Number.isNaN(_value)) {
                    return Math.max(25, _value)
                } else {
                    return 25
                }
            } catch (error) {
                return 25
            }
        }, [params.limit]
    );

    const { data, loading, error, refetch } = useQuery(query_getWarehouseTransferItems, {
        variables: {
            limit,
            offset: (page - 1) * limit,
            id: Number(idWarehouseBill),
        },
        fetchPolicy: "cache-and-network",
        onCompleted: (data) => {
            setSelectedVariants(data?.getWarehouseTransferItems?.warehouseTransferItems)
        }
    });

    let totalRecord = +data?.getWarehouseTransferItems?.total || 0
    let totalPage = Math.ceil(totalRecord / limit);

    const flattenedItems = selectedVariants?.flatMap(billItem => {
        return billItem?.items?.map(item => ({
            ...item,
            product: billItem?.product,
            variant: billItem?.variant,
            variant_id: billItem?.variant?.id,
            total_quantity_plan: billItem?.total_quantity_plan
        }));
    });

    const rowSpanMap = calculateRowSpan(flattenedItems || [], 'variant_id');

    const renderTableHeader = useMemo(
        () => {
            return (
                <tr className="text-left" >
                    <th style={{ fontSize: '14px', width:'35%' }} >
                        <span>{formatMessage({ defaultMessage: 'Sản phẩm' })}</span>
                    </th>
                    <th className="text-center" style={{ fontSize: '14px', width: '10%' }} >
                        <span>{formatMessage({ defaultMessage: 'ĐVT' })}</span>
                    </th>
                    <th style={{ fontSize: '14px', width:'15%' }}  className="text-center">
                        <span>{formatMessage({ defaultMessage: 'Thông tin hạn' })}</span>
                    </th>
                    <th style={{ fontSize: '14px', width: '20%' }} className="text-center" >
                        <span>{formatMessage({ defaultMessage: 'Số lượng xuất kho' })}</span>
                    </th>
                    <th style={{ fontSize: '14px', width:'20%' }} className="text-center" >
                        <span>{formatMessage({ defaultMessage: 'Ghi chú' })}</span>
                    </th>
                </tr>
            )
        }, [status]
    );

    return (
        <>
            <LoadingDialog show={loadingUpdateStatusWarehouseTransfer} />
            <Card>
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
                <CardHeader title={<div className="d-flex flex-column">
                    <span>{formatMessage({ defaultMessage: 'SẢN PHẨM CHUYỂN KHO' })}</span>
                </div>}>
                </CardHeader>

                <CardBody>
                    <div style={{
                        boxShadow: "inset -1px 0px 0px #D9D9D9, inset 1px 0px 0px #D9D9D9, inset 0px 1px 0px #D9D9D9, inset 0px -1px 0px #D9D9D9",
                        borderRadius: 6, minHeight: 220
                    }} >
                        <table className="table product-list  table-borderless table-vertical-center fixed">
                            <thead style={{
                                borderBottom: '1px solid #F0F0F0',
                            }}>
                                {renderTableHeader}
                            </thead>
                            <tbody>
                                {loading && <div className='text-center w-100 mt-4' style={{ position: 'absolute' }} >
                                    <span className="ml-3 spinner spinner-primary"></span>
                                </div>}
                                {!!error && !loading && (
                                    <div className="w-100 text-center mt-8" style={{ position: 'absolute' }} >
                                        <div className="d-flex flex-column justify-content-center align-items-center">
                                            <i className='far fa-times-circle text-danger' style={{ fontSize: 48, marginBottom: 8 }}></i>
                                            <p className="mb-6">{formatMessage({ defaultMessage: 'Xảy ra lỗi trong quá trình tải dữ liệu' })}</p>
                                            <button
                                                className="btn btn-primary btn-elevate"
                                                style={{ width: 100 }}
                                                onClick={e => {
                                                    e.preventDefault();
                                                    refetch();
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: 'Tải lại' })}
                                            </button>
                                        </div>
                                    </div>
                                )}
                                {
                                    !error && !loading && flattenedItems?.map(_wareHouseBill => {
                                        const linkProduct = () => {
                                            if (_wareHouseBill?.variant?.is_combo == 1) {
                                                return `/products/edit-combo/${_wareHouseBill?.variant?.product_id}`
                                            }
                                            if (_wareHouseBill?.variant?.attributes?.length > 0) {
                                                return `/products/stocks/detail/${_wareHouseBill?.variant_id}`
                                            } else {
                                                return `/products/edit/${_wareHouseBill?.variant?.product_id}`
                                            }
                                        }
                                        console.log(_wareHouseBill)
                                        const rowSpan = rowSpanMap[_wareHouseBill.variant_id] || 0;
                                        if (rowSpanMap[_wareHouseBill.variant_id] > 0) {
                                            rowSpanMap[_wareHouseBill.variant_id] = 0;
                                        }
                                        console.log(_wareHouseBill)
                                        return (
                                            <tr key={`warehouse-bill-item-${_wareHouseBill?.id}`} style={{ borderBottom: '1px solid #D9D9D9' }}>
                                                {rowSpan > 0 && <td rowSpan={rowSpan}>
                                                    <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'column'}}>
                                                        <div className='d-flex align-items-center'>
                                                            <OverlayTrigger
                                                                overlay={
                                                                <Tooltip title='#1234443241434'>
                                                                    <div style={{
                                                                    backgroundColor: '#F7F7FA',
                                                                    width: 160, height: 160,
                                                                    borderRadius: 4,
                                                                    overflow: 'hidden',
                                                                    minWidth: 160
                                                                    }} className='mr-2' >
                                                                    {
                                                                        !!_wareHouseBill?.variant?.assets[0]?.asset_url && <img src={_wareHouseBill?.variant?.assets[0]?.asset_url}
                                                                        style={{ width: 160, height: 160, objectFit: 'contain' }} />
                                                                    }
                                                                    </div>
                                                                </Tooltip>
                                                                }
                                                            >
                                                                <Link to={linkProduct()} target="_blank">
                                                                <div style={{
                                                                    backgroundColor: '#F7F7FA',
                                                                    width: 20, height: 20,
                                                                    borderRadius: 4,
                                                                    overflow: 'hidden',
                                                                    minWidth: 20
                                                                }} className='mr-2' >
                                                                    {
                                                                    !!_wareHouseBill?.variant?.assets[0]?.asset_url && <img src={_wareHouseBill?.variant?.assets[0]?.asset_url}
                                                                        style={{ width: 20, height: 20, objectFit: 'contain' }} />
                                                                    }
                                                                </div>
                                                                </Link>
                                                            </OverlayTrigger>
                                                            <div>
                                                                <div className='d-flex flex-column'>
                                                                    <InfoProduct
                                                                        name={_wareHouseBill?.product?.name}
                                                                        sku={_wareHouseBill?.variant?.sku}
                                                                        isSingle
                                                                        url={linkProduct()}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div>
                                                            {
                                                                !!_wareHouseBill?.variant?.attributes?.length > 0 && <p className='text-secondary-custom font-weight-normal mt-2' >
                                                                    {_wareHouseBill?.variant?.name?.replaceAll(' + ', ' - ')}
                                                                </p>
                                                            }
                                                        </div>
                                                    </div>
                                                </td>}
                                                {rowSpan > 0 && <td className="text-center" rowSpan={rowSpan}>{_wareHouseBill?.variant?.unit || '--'}</td>}
                                                <td className="text-center">
                                                    <p>{_wareHouseBill?.expired_info?.expiredDate ? dayjs(_wareHouseBill?.expired_info?.expiredDate*1000).format('DD/MM/YYYY') : '--'}</p>
                                                </td>
                                                <td className="text-center">
                                                    <span>{formatNumberToCurrency(_wareHouseBill?.quantity)}</span>
                                                </td>
                                                <td style={{ maxWidth: 200}}>
                                                    <span style={{wordWrap: 'break-word', overflowWrap: 'break-word'}}>{_wareHouseBill?.note}</span>
                                                </td>
                                            </tr>
                                        )
                                    })
                                }
                            </tbody>
                        </table>
                        {!error && !loading && (
                            <Pagination
                                page={page}
                                totalPage={totalPage}
                                loading={loading}
                                limit={limit}
                                totalRecord={totalRecord}
                                count={data?.getWarehouseTransferItems?.warehouseTransferItems?.length}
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
    )
}

export default memo(WarehouseRoutingTableExpire);