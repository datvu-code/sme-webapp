import { useQuery } from '@apollo/client';
import React, { memo, useMemo } from 'react';
import query_sme_catalog_product_variant_by_pk from '../../../../graphql/query_sme_catalog_product_variant_by_pk';
import InfoProduct from '../../../../components/InfoProduct';
import WarningTwoToneIcon from "@material-ui/icons/WarningTwoTone";
import CheckCircleOutlineTwoToneIcon from '@material-ui/icons/CheckCircleOutlineTwoTone';
// import { useToasts } from 'react-toast-notifications';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';

const [STEP_ALLOCATED, STEP_EXPORT_WAREHOUSE] = [1, 2];

const OrderComboVariant = ({ sme_variant_id, key, combo, smeWarehouseOrder, providerType, pack_status, openModalExpiry }) => {
    const { formatMessage } = useIntl()
    const { loading: loadingSmeProductVariant, data: dataSmeProductVariant, } = useQuery(query_sme_catalog_product_variant_by_pk, {
        variables: { id: sme_variant_id },
        fetchPolicy: "network-only",
        skip: !sme_variant_id
    });
    const linkProduct = useMemo(() => {
        if (dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.attributes?.length > 0) {
            return `/products/stocks/detail/${dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.id}`
        } else {
            return `/products/edit/${dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sme_catalog_product?.id}`
        }
    }, [dataSmeProductVariant]
    );

    const orderSteps = useMemo(() => {
        const stepOrder = Number(combo?.warehouse_step);
        // Step 1
        if (stepOrder == STEP_ALLOCATED) {
            if (combo?.warehouse_error_code === "E000") {
                return [{
                    id: 1,
                    name: formatMessage({ defaultMessage: 'Tạm giữ' }),
                    isError: false,
                    mssError: null
                }];
            } else {
                return [{
                    id: 1,
                    name: formatMessage({ defaultMessage: 'Tạm giữ' }),
                    isError: true,
                    mssError: combo?.warehouse_error_message
                }];
            }
        }

        // Step 2
        if (stepOrder == STEP_EXPORT_WAREHOUSE) {
            if (combo?.warehouse_error_code === "E000") {
                return [
                    { id: 1, name: formatMessage({ defaultMessage: 'Tạm giữ' }), isError: false, mssError: null },
                    { id: 2, name: formatMessage({ defaultMessage: 'Xuất kho' }), isError: false, mssError: null },
                ];
            } else {
                return [
                    { id: 1, name: formatMessage({ defaultMessage: 'Tạm giữ' }), isError: false, mssError: null },
                    { id: 2, name: formatMessage({ defaultMessage: 'Xuất kho' }), isError: true, mssError: combo?.warehouse_error_message },
                ];
            }
        }

        // Step > 2
        if (!!stepOrder && stepOrder != STEP_EXPORT_WAREHOUSE && stepOrder != STEP_ALLOCATED) {
            return [
                { id: 1, name: 'Tạm giữ', isError: false, mssError: null },
                { id: 2, name: 'Xuất kho', isError: false, mssError: null },
            ];
        }
    }, [combo]);
    const is_expired_date = !!dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sme_catalog_product?.is_expired_date;
    const stock_available = dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.inventories?.find(iv => iv?.sme_store_id == smeWarehouseOrder?.id)?.stock_available
    return (
        <tr key={key}>
            <td className='d-flex' style={{ border: 'none' }}>
                {loadingSmeProductVariant ? (
                    <span className='spinner spinner-primary' />
                ) : (
                    <>
                        <div
                            style={{
                                backgroundColor: "#F7F7FA",
                                width: 64,
                                height: 64,
                                borderRadius: 8,
                                overflow: "hidden",
                                minWidth: 64,
                                cursor: "pointer",
                            }}
                            onClick={(e) => {
                                e.preventDefault();
                                window.open(linkProduct, "_blank");
                            }}
                            className="mr-6"
                        >
                            {!!dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sme_catalog_product_variant_assets?.[0]?.asset_url ? (
                                <img src={dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sme_catalog_product_variant_assets?.[0]?.asset_url} style={{ width: 64, height: 64, objectFit: "contain" }} />
                            ) : null}
                        </div>
                        <div className='d-flex flex-column'>
                            <div className="d-flex">
                                <InfoProduct name={''} sku={dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sku} />
                            </div>
                            {dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.attributes?.length > 0 && (
                                <span className="font-weight-normal my-1 text-secondary-custom fs-12">
                                    {dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.name?.replaceAll(" + ", " - ")}
                                </span>
                            )}
                            <span className="font-weight-normal text-secondary-custom fs-12">
                                {formatMessage({ defaultMessage: 'Sẵn sàng bán' })}:{" "}
                                {stock_available}
                            </span>
                            <span className="font-weight-normal text-secondary-custom fs-12">ĐVT: {dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.unit || '--'}</span>
                        </div>
                    </>
                )}
            </td>
            {/* <td className='text-center' style={{ verticalAlign: 'top', borderTop: 'none', borderBottom: 'none', borderRight: 'none' }}>
                {dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.unit || '--'}
            </td> */}
            <td className='text-center' style={{ verticalAlign: 'top', borderTop: 'none', borderBottom: 'none', borderRight: '0.5px solid #cbced4' }}>
                {combo?.purchased_quantity || 0}
            </td>
            {providerType != 2 && (
                <td style={{ verticalAlign: 'top', borderTop: 'none', borderBottom: 'none', borderRight: '0.5px solid #cbced4' }}>
                    <div className="d-flex flex-column align-items-center">
                        <ul className='order-step-wrapper'>
                            {orderSteps?.map(_order => {
                                const isActivePoint = _order?.id == 2 || (_order?.id == 1 && _order?.isError)
                                return (
                                    <li className={`order-step ${isActivePoint ? 'active' : ''}`} key={`order-step-${_order?.id}`}>
                                        <div className='order-step-block d-flex flex-column gap-4'>
                                            <div className="d-flex align-items-center">
                                                <span className='order-step-title'>{`${_order?.name}: ${_order?.isError ? 0 : combo?.purchased_quantity}`}</span>
                                                {_order?.isError ? <OverlayTrigger
                                                    overlay={
                                                        <Tooltip>
                                                            <span>{_order?.mssError}</span>
                                                        </Tooltip>
                                                    }
                                                >
                                                    <WarningTwoToneIcon
                                                        className="ml-2"
                                                        style={{ color: "#ff5629" }}
                                                    />
                                                </OverlayTrigger> : <CheckCircleOutlineTwoToneIcon
                                                    className="ml-2"
                                                    style={{ color: "#00e676" }}
                                                />}
                                            </div>
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                </td>
            )}
            <td className="text-center" style={{ borderTop: 'none', borderBottom: 'none', borderRight: '0.5px solid #cbced4' }}>
                {!!combo?.show_change_inventory_location &&
                    <AuthorizationWrapper keys={['order_detail_update_expiry']}>
                        {!is_expired_date ?
                            <OverlayTrigger
                                overlay={
                                    <Tooltip>
                                        {formatMessage({ defaultMessage: "Hàng hoá không quản lý theo HSD" })}
                                    </Tooltip>
                                }>
                                <span style={{ fontSize: 14, cursor: "not-allowed", opacity: 0.6, color: "#ff5629" }}>
                                    {formatMessage({ defaultMessage: 'Cập nhật HSD' })}
                                </span>
                            </OverlayTrigger>
                            :
                            <a style={{ fontSize: 14, cursor: "pointer", color: "#ff5629" }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    openModalExpiry({
                                        variantId: sme_variant_id,
                                        warehouseId: smeWarehouseOrder?.id,
                                        totalRequired: combo?.purchased_quantity,
                                        item_id: combo?.id, is_combo_item: 1,
                                        currentData: combo?.list_expiry
                                    })
                                }}>
                                {formatMessage({ defaultMessage: 'Cập nhật HSD' })}
                            </a>}
                    </AuthorizationWrapper>}
            </td>
            {/* [Note 29/07]: Bỏ action https://jira.upbase.asia/browse/UT02-484 */}
            {/* <AuthorizationWrapper keys={['order_detail_product_connect_to_order']}> 
                {!isOrderManual && !is_gift && <td className='text-center' style={{ verticalAlign: 'top', borderTop: 'none', borderBottom: 'none', borderRight: 'none' }}>
                    {<a
                        style={{
                            fontSize: 14,
                            color: "#ff5629",
                            cursor: disabledAction ? "not-allowed" : "pointer",
                        }}
                        onClick={(e) => {
                            e.preventDefault();
                            if (disabledAction) return;

                            onChangeConnect(dataSmeProductVariant?.sme_catalog_product_variant_by_pk?.sku, order_item_id)
                        }}
                    >
                        {formatMessage({ defaultMessage: 'Đổi liên kết' })}
                    </a>}
                </td>}
            </AuthorizationWrapper> */}
        </tr>
    )
};

export default memo(OrderComboVariant);