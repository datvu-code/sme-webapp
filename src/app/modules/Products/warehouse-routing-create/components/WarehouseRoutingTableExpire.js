import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card, CardBody, CardHeader, InputVerticalWithIncrease, TextArea } from "../../../../../_metronic/_partials/controls";
import Pagination from '../../../../../components/Pagination';
import { useHistory, useLocation, useParams } from "react-router-dom";
import queryString from 'querystring';
import { Dropdown, Modal } from 'react-bootstrap';
import _, { set } from "lodash";
import { useToasts } from "react-toast-notifications";
import { Link } from 'react-router-dom';
import { Field, useFormikContext } from "formik";
import * as Yup from "yup";
import { formatNumberToCurrency } from "../../../../../utils";
import InfoProduct from "../../../../../components/InfoProduct";
import { useIntl } from 'react-intl';
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { v4 as uuidv4 } from 'uuid';
import dayjs from "dayjs";
import ModalQuicklyAddProducts from "../dialogs/ModalQuicklyAddProducts";
import ExpireInfoSelectModal from "../dialogs/ExpireInfoSelectModal";

const customParseFormat = require("dayjs/plugin/customParseFormat");

dayjs.extend(customParseFormat);

const calculateRowSpan = (data, key) => {
    const rowSpanMap = {};
    let lastValue = null;
    let spanCount = 0;

    data.forEach((item, index) => {
        if (item != undefined && item[key] !== lastValue) {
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

const WarehouseRoutingTableExpire = ({ onSetSchema, brand, warehouse, typeProduct, selectedVariants, setSelectedVariants, statusType, validateSchema}) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();
    const location = useLocation();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { validateForm, handleSubmit, setFieldValue, values, errors } = useFormikContext();
    const [showAddProduct, setShowAddProduct] = useState(false);
    const [showExpireInfo, setShowExpireInfo] = useState(null);
    const state = location.state

    useEffect(() => {
        setSelectedVariants([])
    }, [warehouse, typeProduct, brand, statusType])

    useEffect(() => {
        if(state?.dataVariants) {
            const newSelectedVariants = state?.dataVariants?.map(item => {
                return {
                    ...item,
                    bill_items: item?.bill_items?.map(bill => {
                        return {
                            id: bill?.id,
                            expiration_date: dayjs(bill?.expire_info?.expiredDate, 'DD/MM/YYYY').isValid() ? dayjs(bill?.expire_info?.expiredDate, 'DD/MM/YYYY') : '',
                            qty: bill?.expire_info?.quantity != null ? bill?.expire_info?.quantity : undefined,
                            note: bill?.expire_info?.note || ''
                        }
                    })
                }
            })
            setSelectedVariants(newSelectedVariants)
        }
    }, [state])

    const page = useMemo(
        () => {
            try {
                let _page = Number(params.page);
                if(selectedVariants?.length == 0) {
                    return 1
                }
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

    let totalRecord = selectedVariants?.length || 0;
    let totalPage = Math.ceil(totalRecord / limit);

    useEffect(
        () => {
            if (!!selectedVariants) {
                let validateSchemaProd = {};

                selectedVariants?.forEach(
                    (bill) => {
                        const stockAvailableWarehouse = bill?.variant?.inventories?.find(iv => iv?.sme_store_id == values?.warehouseIdOut?.value)?.stock_available;

                        const isCheckStock = stockAvailableWarehouse <= 999999;
                        bill?.bill_items?.forEach((item) => {
                            if (bill?.bill_items?.length == 1 && !bill?.bill_items[0]?.expiration_date) {
                                validateSchemaProd[`bill-${bill?.variant?.id}-${item?.id}-qty`] = Yup.number()
                                    .required(formatMessage({ defaultMessage: 'Vui lòng nhập số lượng chuyển kho' }))
                                    .moreThan(0, formatMessage({ defaultMessage: 'Số lượng sản phẩm chuyển kho phải lớn hơn 0' }))
                                    .max(
                                        isCheckStock ? stockAvailableWarehouse : 999999,
                                        isCheckStock ? formatMessage({ defaultMessage: 'Số lượng sản phẩm chuyển kho phải nhỏ hơn số lượng sản phẩm sẵn sàng bán' }) : formatMessage({ defaultMessage: 'Số lượng sản phẩm phải nhỏ hơn 999.999' })
                                    )
                            }
                            validateSchemaProd[`bill-${bill?.variant?.id}-${item?.id}-note`] = Yup.string()
                                .notRequired()
                                .max(255, formatMessage({ defaultMessage: 'Ghi chú tối đa 255 ký tự' }))
                        })
                    }, {}
                );
                validateSchemaProd['note'] = Yup.string()
                    .notRequired()
                    .max(255, formatMessage({ defaultMessage: "Nội dung chuyển kho tối đa 255 ký tự" })),
                validateSchemaProd['warehouseIdIn'] = Yup.object()
                    .nullable()
                    .required(formatMessage({ defaultMessage: "Kho nhận không được bỏ trống" })),
                validateSchemaProd['warehouseIdOut'] = Yup.object()
                    .nullable()
                    .required(formatMessage({ defaultMessage: "Kho chuyển không được bỏ trống" })),
                validateSchemaProd['brandId'] = Yup.object()
                    .nullable()
                    .required(formatMessage({ defaultMessage: "Thương hiệu không được bỏ trống" })),
                validateSchemaProd['productType'] = Yup.object()
                    .nullable()
                    .required(formatMessage({ defaultMessage: "Loại sản phẩm không được bỏ trống" })),
                validateSchemaProd['statusType'] =  Yup.object()
                    .nullable()
                    .required(formatMessage({ defaultMessage: "Trạng thái không được bỏ trống" })),
                setTimeout(() => {
                    setFieldValue('__changed__', false)
                }, 100);

                onSetSchema(validateSchemaProd);
            }
        }, [selectedVariants, values]
    );

    const renderTableHeader = useMemo(
        () => {
                return (
                    <tr className="text-left" >
                        <th style={{ fontSize: '14px' }} width='30%'>
                            <span>{formatMessage({ defaultMessage: 'Sản phẩm' })}</span>
                        </th>
                        <th style={{ fontSize: '14px' }} className="text-center" width='10%'>
                            <span>
                                {formatMessage({ defaultMessage: 'Tồn kho sẵn sàng' })}
                            </span>
                        </th>
                        <th style={{ fontSize: '14px' }} className="text-center" width='10%'>
                            <span>
                                {formatMessage({ defaultMessage: 'Hạn sử dụng' })}
                            </span>
                        </th>
                        <th style={{ fontSize: '14px' }} className="text-center" width='20%'>
                            <span>{formatMessage({ defaultMessage: 'Số lượng chuyển kho' })}</span>
                        </th>
                        <th style={{ fontSize: '14px' }} className="text-center" width='20%'>
                            <span>{formatMessage({ defaultMessage: 'Ghi chú' })}</span>
                        </th>
                        <th style={{ fontSize: '14px' }} className='text-center' width='10%'>
                            <span>{formatMessage({ defaultMessage: 'Thao tác' })}</span>
                        </th>
                    </tr>
                )
        }, []
    );

    const onDeleteWarehouseBill = (variant_id, id) => {
        let newSelectedVariants = [...selectedVariants]
        const foundVariant = selectedVariants?.find(item => item?.variant?.id == variant_id);
        if (foundVariant?.bill_items?.length == 1) {
            newSelectedVariants = selectedVariants?.filter(item => item?.variant?.id != variant_id)
        } else {
            newSelectedVariants = selectedVariants?.map(item => {
                if (item?.variant?.id == variant_id) {
                    return {
                        ...item,
                        bill_items: item?.bill_items?.filter(item => item?.id != id)
                    }
                }
                return item
            })
        }
        setSelectedVariants(newSelectedVariants)
    };

    useEffect(
        () => {
            if (!!selectedVariants) {
                selectedVariants?.forEach(
                    (bill) => {
                            bill?.bill_items?.forEach((item) => {
                                if (bill?.bill_items?.length == 1 && !bill?.bill_items[0]?.expiration_date) {
                                        setFieldValue([`bill-${bill?.variant?.id}-${item?.id}-qty`], item?.qty != null ? item?.qty : undefined);
                                }
                                setFieldValue([`bill-${bill?.variant?.id}-${item?.id}-note`], item?.note || '');
                            })
                    }, {}
                );
            }
        }, [selectedVariants]
    );

    const flattenedItems = selectedVariants?.flatMap(billItem => {
        return billItem?.bill_items?.map(item => ({
            ...item,
            product: billItem?.product,
            variant: billItem?.variant,
            variant_id: billItem?.variant?.id,
        }));
    });
    const rowSpanMap = calculateRowSpan(flattenedItems || [], 'variant_id');
    return (
        <>
            <Card>
                <CardHeader title={<div className="d-flex flex-column">
                    <span>{formatMessage({ defaultMessage: 'SẢN PHẨM CHUYỂN KHO' })}</span>
                </div>}>
                </CardHeader>
                <ModalQuicklyAddProducts
                    show={showAddProduct}
                    warehouse={warehouse}
                    brand={brand}
                    onHide={() => setShowAddProduct(false)}
                    statusType={statusType}
                    selectedVariants={selectedVariants}
                    setSelectedVariants={setSelectedVariants}
                    isExpireItems={true}
                />
                {!!showExpireInfo?.show && <ExpireInfoSelectModal
                    variant={showExpireInfo?.variant}
                    warehouseId={showExpireInfo?.warehouseId}
                    onHide={() => setShowExpireInfo(null)}
                    selected={showExpireInfo?.selected}
                    onConfirm={(data) => {
                        let newBillItems = data?.map(item => {
                            return {
                                id: uuidv4(),
                                expiration_date: item?.expired_at,
                                qty: item?.qty
                            }
                        })
                        if (data?.length == 0) {
                            newBillItems = [{
                                id: uuidv4(),
                                expiration_date: null,
                                qty: 0
                            }]
                        }
                        const newSelectedVariants = selectedVariants?.map(item => {
                            if(item?.variant?.id == showExpireInfo?.variant?.variant?.id) {
                                return {
                                    ...item,
                                    bill_items: newBillItems
                                }
                            }
                            return item
                        })
                        setSelectedVariants(newSelectedVariants)
                        setShowExpireInfo(null)
                    }}
                />}
                <CardBody>
                    <div className="row mb-8 d-flex align-items-center">
                        <div className="col-12">
                            <AuthorizationWrapper keys={['warehouse_routing_create']}>
                                <button
                                    className="float-right btn btn-primary"
                                    onClick={() => setShowAddProduct(true)}
                                    disabled={!values?.warehouseIdIn || !values?.warehouseIdOut}
                                >
                                    {formatMessage({ defaultMessage: 'Thêm nhanh sản phẩm' })}
                                </button>
                            </AuthorizationWrapper>
                        </div>
                    </div>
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
                                {
                                    flattenedItems?.slice(limit * (page - 1), limit + limit * (page - 1))?.map(_wareHouseBill => {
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
                                        const stockAvailableWarehouse = _wareHouseBill?.variant?.inventories?.find(iv => iv?.sme_store_id == values?.warehouseIdOut?.value)?.stock_available;
                                        const rowSpan = rowSpanMap[_wareHouseBill?.variant_id] || 0;
                                        if (rowSpanMap[_wareHouseBill?.variant_id] > 0) {
                                            rowSpanMap[_wareHouseBill?.variant_id] = 0;
                                        }
                                        return (
                                            <tr key={`warehouse-bill-item-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}`} style={{ borderBottom: '1px solid #D9D9D9' }}>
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
                                                                        !!_wareHouseBill?.variant?.sme_catalog_product_variant_assets[0]?.asset_url && <img src={_wareHouseBill?.variant?.sme_catalog_product_variant_assets[0]?.asset_url}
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
                                                                    !!_wareHouseBill?.variant?.sme_catalog_product_variant_assets[0]?.asset_url && <img src={_wareHouseBill?.variant?.sme_catalog_product_variant_assets[0]?.asset_url}
                                                                        style={{ width: 20, height: 20, objectFit: 'contain' }} />
                                                                    }
                                                                </div>
                                                                </Link>
                                                            </OverlayTrigger>
                                                            <div>
                                                                <div className='d-flex flex-column'>
                                                                    <InfoProduct
                                                                        name={_wareHouseBill?.variant?.sme_catalog_product?.name}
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
                                                            <span className="text-secondary-custom mt-2">{_wareHouseBill?.variant?.unit || '--'}</span>
                                                        </div>
                                                    </div>
                                                </td>}
                                                
                                                {rowSpan > 0 &&  <td className="text-center" rowSpan={rowSpan}>
                                                {formatNumberToCurrency(stockAvailableWarehouse)}

                                                </td>}
                                                <td className="text-center">
                                                {_wareHouseBill?.expiration_date ? dayjs(_wareHouseBill?.expiration_date).format('DD/MM/YYYY') : '--'}
                                                </td>
                                                <td className="text-center">
                                                    {_wareHouseBill?.expiration_date ? <span>{_wareHouseBill?.qty}</span>:  <Field
                                                        name={`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-qty`}
                                                        component={InputVerticalWithIncrease}
                                                        label={''}
                                                        required={false}
                                                        customFeedbackLabel={' '}
                                                        cols={['', 'col-12']}
                                                        countChar
                                                        maxChar={'255'}
                                                        rows={4}
                                                    />}
                                                </td>
                                                <td className="text-center">
                                                    <Field
                                                        name={`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-note`}
                                                        component={TextArea}
                                                        placeholder={formatMessage({ defaultMessage: 'Nhập ghi chú' })}
                                                        required={false}
                                                        customFeedbackLabel={' '}
                                                        cols={['', 'col-12']}
                                                        countChar
                                                        rows={4}
                                                        maxChar={'255'}
                                                    />
                                                </td>
                                                <td className="text-center">
                                                    <AuthorizationWrapper keys={['warehouse_routing_create']}>
                                                        <Dropdown drop='down' >
                                                            <Dropdown.Toggle className='btn-outline-primary' >
                                                                {formatMessage({ defaultMessage: 'Chọn' })}
                                                            </Dropdown.Toggle>
                                
                                                            <Dropdown.Menu>
                                                                <Dropdown.Item className="mb-1 d-flex" onClick={() => {
                                                                    onDeleteWarehouseBill(_wareHouseBill?.variant?.id, _wareHouseBill?.id)
                                                                }}>{formatMessage({ defaultMessage: 'Xóa' })}</Dropdown.Item>
                                                                <Dropdown.Item className="mb-1 d-flex" onClick={() => {
                                                                    setShowExpireInfo({
                                                                        show: true,
                                                                        variant: _wareHouseBill,
                                                                        warehouseId: values?.warehouseIdOut?.value,
                                                                        selected: selectedVariants?.find(variant => variant?.variant?.id == _wareHouseBill?.variant?.id)
                                                                    })
                                                                }}>{formatMessage({ defaultMessage: 'Chọn hạn theo yêu cầu' })}</Dropdown.Item>
                                                            </Dropdown.Menu>
                                                        </Dropdown>
                                                    </AuthorizationWrapper>
                                                </td>
                                            </tr>
                                        )
                                    })
                                }
                            </tbody>
                        </table>
                        <Pagination
                            page={page}
                            totalPage={Math.ceil(selectedVariants?.length/limit)}
                            limit={limit}
                            totalRecord={selectedVariants?.length}
                            count={page * limit >= selectedVariants?.length ? selectedVariants?.length - (page-1)*limit : limit}
                            basePath={`/products/warehouse-routing/create`}
                            emptyTitle={formatMessage({ defaultMessage: 'Chưa có sản phẩm chuyển kho' })}
                        />
                    </div>
                </CardBody>
            </Card>
        </>
    )
}

export default memo(WarehouseRoutingTableExpire);