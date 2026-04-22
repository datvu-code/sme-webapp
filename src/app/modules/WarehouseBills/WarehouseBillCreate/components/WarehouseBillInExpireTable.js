import { useMutation, useQuery } from "@apollo/client";
import { Field, useFormikContext, ErrorMessage } from "formik";
import _ from "lodash";
import queryString from 'querystring';
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { defineMessages, useIntl } from 'react-intl';
import { Link, useHistory, useLocation, useParams } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import * as Yup from "yup";
import { Card, CardBody, CardHeader, Checkbox, InputVertical, InputVerticalWithIncrease } from "../../../../../_metronic/_partials/controls";
import InfoProduct from "../../../../../components/InfoProduct";
import Pagination from '../../../../../components/Pagination';
import { formatNumberToCurrency } from "../../../../../utils";
import ModalCombo from "../../../Products/products-list/dialog/ModalCombo";
import { UNIT_ADDONS } from "../../WarehouseBillsUIHelper";
import ModalQuicklyAddProducts from "../../components/ModalQuicklyAddProducts";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import DatePicker from 'rsuite/DatePicker';
import dayjs from "dayjs";
import { v4 as uuidv4 } from 'uuid';

const calculateRowSpan = (data, key) => {
    const rowSpanMap = {};
    let lastValue = null;
    let spanCount = 0;
    data.forEach((item, index) => {
        if (item != undefined && item?.[key] !== lastValue) {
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


const customParseFormat = require("dayjs/plugin/customParseFormat");

dayjs.extend(customParseFormat);

const TableWarehouseBillInExpire = ({ onSetSchema, brand, warehouse, typeProduct, isFocus, setIsFocus, selectedVariants, setSelectedVariants, statusType }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const history = useHistory();
    const location = useLocation();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { handleSubmit, setFieldValue, values, validateForm, errors, touched, setValues } = useFormikContext();
    const [dataCombo, setDataCombo] = useState(null);
    const [showAddProduct, setShowAddProduct] = useState(false);
    const state = useLocation().state

    useEffect(() => {
        setSelectedVariants([])
    }, [warehouse, typeProduct, brand, statusType])
    useEffect(() => {
        if(state?.dataVariants) {
            setSelectedVariants(state?.dataVariants)
        }
    }, [state])

    const page = useMemo(
        () => {
            try {
                if(selectedVariants?.length == 0) {
                    return 1
                }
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

    let totalRecord = selectedVariants?.length || 0;
    let totalPage = Math.ceil(totalRecord / limit);

    useMemo(() => {
        if (!!selectedVariants) {
            const fieldValues = { ...values }
            const warehouseBillItems = selectedVariants?.reduce(
                (result, bill) => {
                    if(!params?.billId) {
                        bill?.bill_items?.forEach(item => {
                            fieldValues[`bill-${bill?.variant?.id}-${item?.id}-qty`] = values[`bill-${bill?.variant?.id}-${item?.id}-qty`] || (item?.expire_info?.quantity != null ? item?.expire_info?.quantity : undefined);
                            fieldValues[`bill-${bill?.variant?.id}-${item?.id}-expirationDate`] = values[`bill-${bill?.variant?.id}-${item?.id}-expirationDate`] || (item?.expire_info ? dayjs(item?.expire_info?.expiredDate, 'DD-MM-YYYY').startOf('day').unix() : undefined);
                            fieldValues[`bill-${bill?.variant?.id}-${item?.id}-lot-code`] = values[`bill-${bill?.variant?.id}-${item?.id}-lot-code`] || (item?.expire_info ? item?.expire_info?.lotSerial : undefined);
                            fieldValues[`bill-${bill?.variant?.id}-${item?.id}-productionDate`] = values[`bill-${bill?.variant?.id}-${item?.id}-productionDate`] || (item?.expire_info ? dayjs(item?.expire_info?.manufactureDate, 'DD-MM-YYYY').startOf('day').unix(): undefined);

                        })
                    }
                    return result;
                }, {}
            );
            setTimeout(() => {
                setFieldValue('__changed__', false)
            }, 50);
            setValues(fieldValues)
        }
    }, [selectedVariants?.length, params?.billId])
    useMemo(() => {
        if (!!selectedVariants) {
            let validateSchema = {};
            const currentDate = dayjs().startOf('day').unix();
            const warehouseBillItems = selectedVariants?.reduce(
                (result, bill) => {
                    bill?.bill_items?.forEach(item => {
                        validateSchema[`bill-${bill?.variant?.id}-${item?.id}-qty`] = Yup.number()
                            .required(formatMessage({ defaultMessage: 'Vui lòng nhập số lượng nhập kho' }))
                            .min(1, formatMessage({ defaultMessage: 'Số lượng nhập kho phải lớn hơn 0.' }))
                            .max(999999, formatMessage({ defaultMessage: 'Số lượng sản phẩm phải nhỏ hơn 999.999' }))
                        validateSchema[`bill-${bill?.variant?.id}-${item?.id}-lot-code`] = Yup.string()
                            .nullable()
                            .max(35, 'Mã lô tối đa 35 kí tự')
                        validateSchema[`bill-${bill?.variant.id}-${item?.id}-expirationDate`] =  Yup.number()
                            .nullable()
                            .required('Ngày hết hạn là bắt buộc')
                            .when(`bill-${bill?.variant.id}-${item?.id}-productionDate`, {
                                is: (productionDate) => !!productionDate,
                                then: Yup.number()
                                    .test(
                                        'is-greater-than-production-date',
                                        'Ngày hết hạn phải sau ngày sản xuất',
                                        function(value) {
                                            const productionDate = this.resolve(Yup.ref(`bill-${bill?.variant.id}-${item?.id}-productionDate`));
                                            return value ? value > productionDate : true;
                                        }
                                    )
                            })
                            .test(
                                'is-greater-than-now',
                                'Ngày hết hạn phải sau ngày hiện tại',
                                function (value) {
                                    const statusType = this.resolve(Yup.ref(`statusType`));
                                    if (statusType?.value == 'new') {
                                        return value ? value > currentDate : true
                                    } else {
                                        return !!value
                                    }
                                }
                            );
                    })
                    return result;
                }, {}
            );

            validateSchema[`note`] = Yup.string()
                .notRequired()
                .max(255, formatMessage({ defaultMessage: 'Ghi chú tối đa 255 ký tự' }))
            validateSchema[`bill-vat`] = Yup.number()
                .max(100, formatMessage({ defaultMessage: 'Thuế tối đa 100%' }))

            onSetSchema(Yup.object().shape(validateSchema))
        }
    }, [selectedVariants, values]);




    const renderTableHeader = useMemo(
        () => {
            return (
                <tr className="text-left" >
                    <th style={{ fontSize: '14px' }} width='30%'>
                        <span>{formatMessage({ defaultMessage: 'Sản phẩm' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} width='8%' className="text-center">
                        <span>{formatMessage({ defaultMessage: 'ĐVT' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} width='8%' className="text-center">
                        <span>{formatMessage({ defaultMessage: 'Mã lô' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} width='15%' className="text-center">
                        <span>{formatMessage({ defaultMessage: 'Ngày sản xuất' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} width='15%' className="text-center">
                        <span>{formatMessage({ defaultMessage: 'Hạn sử dụng' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} className="text-center" width='14%'>
                        <span>{formatMessage({ defaultMessage: 'Số lượng nhập kho' })}</span>
                    </th>
                    <th style={{ fontSize: '14px' }} className='text-center' width='10%'>
                        <span>{formatMessage({ defaultMessage: 'Thao tác' })}</span>
                    </th>
                </tr>
            )
        }, []
    );

    const onDeleteWarehouseBill = (variant_id, id) => {
        let newSelectedVariants = [...selectedVariants];
        const foundVariant = selectedVariants?.find(item => item?.variant?.id == variant_id)
        if (foundVariant?.bill_items?.length == 1) {
            newSelectedVariants = selectedVariants?.filter(item => item?.variant?.id != variant_id)
        } else {
            newSelectedVariants = selectedVariants?.map(item => {
                if (item?.variant?.id == variant_id) {
                    item.bill_items = item?.bill_items?.filter(item => item?.id != id)
                }
                return item
            })
        }
        setSelectedVariants(newSelectedVariants)
        setIsFocus(false)
    };    

    const flattenedItems = selectedVariants?.flatMap(billItem => {
        return billItem?.bill_items?.map(item => ({
            ...item,
            variant: billItem?.variant,
            variant_id: billItem?.variant?.id,
        }));
    });
    const rowSpanMap = calculateRowSpan(flattenedItems || [], 'variant_id');
    return (
        <>
            <Card>
                <CardHeader title={<div className="d-flex flex-column">
                    <span>{formatMessage({ defaultMessage: 'SẢN PHẨM NHẬP KHO' })}</span>
                </div>}>
                </CardHeader>
                <ModalCombo
                    dataCombo={dataCombo}
                    onHide={() => setDataCombo(null)}
                />
                <ModalQuicklyAddProducts
                    show={showAddProduct}
                    type="in"
                    warehouse={warehouse}
                    brand={brand}
                    statusType={statusType}
                    onHide={() => setShowAddProduct(false)}
                    selectedVariants={selectedVariants}
                    setSelectedVariants={setSelectedVariants}
                    isExpireItems={true}
                />
                
                <CardBody>
                        <div className="row mb-8 d-flex align-items-center justify-content-end">
                            <div className="col-3">
                                <AuthorizationWrapper keys={['warehouse_bill_in_create']}>
                                    <button
                                        className="float-right btn btn-primary"
                                        onClick={() => setShowAddProduct(true)}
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
                        <table className="table product-list table-borderless table-vertical-center fixed">
                            <thead style={{
                                borderBottom: '1px solid #F0F0F0',
                                borderLeft: '1px solid #d9d9d9'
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

                                        const rowSpan = rowSpanMap[_wareHouseBill?.variant_id] || 0;
                                        if (rowSpanMap[_wareHouseBill?.variant_id] > 0) {
                                            rowSpanMap[_wareHouseBill?.variant_id] = 0;
                                        }
                                        return (
                                            <tr key={`warehouse-bill-item-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}`} style={{ borderBottom: '1px solid #D9D9D9' }}>
                                                {rowSpan > 0 && <td rowSpan={rowSpan}>
                                                    <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row', marginBottom: 16 }}>
                                                        <Link to={linkProduct()} target="_blank">
                                                            <div style={{
                                                                backgroundColor: '#F7F7FA',
                                                                width: 80, height: 80,
                                                                borderRadius: 8,
                                                                overflow: 'hidden',
                                                                minWidth: 80
                                                            }} className='mr-6' >
                                                                {
                                                                    !!_wareHouseBill?.variant?.sme_catalog_product_variant_assets?.length && <img src={_wareHouseBill?.variant?.sme_catalog_product_variant_assets[0]?.asset_url}
                                                                        style={{ width: 80, height: 80, objectFit: 'contain' }} />
                                                                }
                                                            </div>
                                                        </Link>
                                                        <div>
                                                            <InfoProduct
                                                                name={_wareHouseBill?.variant?.sme_catalog_product?.name}
                                                                sku={_wareHouseBill?.variant?.sku}
                                                                setDataCombo={setDataCombo}
                                                                combo_items={_wareHouseBill?.variant?.combo_items}
                                                                url={linkProduct()}
                                                            />

                                                            {
                                                                !!_wareHouseBill?.variant?.attributes?.length > 0 && <p className='text-secondary-custom mt-2'>
                                                                    {_wareHouseBill?.variant?.name?.replaceAll(' + ', ' - ')}
                                                                </p>
                                                            }
                                                        </div>
                                                    </div>
                                                    {rowSpan < 10 && <div className="d-flex align-items-center">
                                                        <span className="text-primary cursor-pointer" onClick={() => {
                                                            const newSelectedVariants = selectedVariants?.map(item => {
                                                                if (item?.variant?.id == _wareHouseBill?.variant?.id) {
                                                                    item.bill_items.push({
                                                                        id: uuidv4(),
                                                                        qty: 0,
                                                                        lot_code: '',
                                                                        production_date: null,
                                                                        expiration_date: null,
                                                                    })
                                                                }
                                                                return item
                                                            })
                                                            setSelectedVariants(newSelectedVariants)
                                                        }}>{formatMessage({ defaultMessage: '+ Thêm hạn sử dụng'})}</span>
                                                    </div>}
                                                </td>}
                                                {rowSpan > 0 && <td className="text-center" rowSpan={rowSpan}>{_wareHouseBill?.variant?.unit || '--'}</td>}
                                                <td className="text-center">
                                                    <Field 
                                                        name={`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-lot-code`}
                                                        component={InputVertical}
                                                        label={''}
                                                        required={false}
                                                        customFeedbackLabel={' '}
                                                        cols={['', 'col-12']}
                                                        rows={4}
                                                    />
                                                </td>
                                                <td className="text-center">
                                                    <DatePicker onChange={date => {
                                                            setIsFocus(true)
                                                            setFieldValue(`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-productionDate`, date? dayjs(date).startOf('day').unix() : null)
                                                        }}
                                                        format={"dd/MM/yyyy"}
                                                        placeholder="Chọn ngày sản xuất"
                                                        value={values[`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-productionDate`] ? new Date(values[`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-productionDate`]*1000): null}
                                                    />
                                                </td>
                                                <td className="text-center">
                                                    <DatePicker onChange={date => {
                                                            let dateArr = []
                                                            selectedVariants?.forEach(bill => {
                                                                if (bill?.variant?.id == _wareHouseBill?.variant?.id) {
                                                                    bill?.bill_items?.forEach(item => {
                                                                        dateArr.push(values[`bill-${bill?.variant_id}-${item?.id}-expirationDate`])
                                                                    })
                                                                }
                                                            })
                                                            if(dateArr?.includes(dayjs(date).startOf('day').unix())) {
                                                                addToast(formatMessage({ defaultMessage: 'Ngày hết hạn không được trùng nhau' }), { appearance: 'error', autoDismiss: true });
                                                                return
                                                            }
                                                            setFieldValue(`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-expirationDate`, date ? dayjs(date).startOf('day').unix() : null)
                                                            setIsFocus(true)
                                                        }}
                                                        format={"dd/MM/yyyy"}
                                                        placeholder="Chọn ngày hết hạn"
                                                        value={values[`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-expirationDate`] ? new Date(values[`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-expirationDate`]*1000) : null}
                                                        className={`${isFocus && errors[`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-expirationDate`] ? 'error-border' : ''}`}
                                                            />
                                                    {isFocus && errors[`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-expirationDate`] && (
                                                        <p className="text-danger">{errors[`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-expirationDate`]}</p>
                                                    )}
                                                </td>
                                                <td className="text-center">
                                                    <Field
                                                        name={`bill-${_wareHouseBill?.variant?.id}-${_wareHouseBill?.id}-qty`}
                                                        component={InputVerticalWithIncrease}
                                                        label={''}
                                                        required={false}
                                                        customFeedbackLabel={' '}
                                                        cols={['', 'col-12']}
                                                        countChar
                                                        maxChar={'255'}
                                                        rows={4}
                                                    />

                                                    {/* {(!!_wareHouseBill.stock_preallocate > 0) && (
                                                        <>
                                                            <div className="mt-2 mb-2">
                                                                <span className="text-primary">{formatMessage({defaultMessage: 'Tồn tạm ứng'})}: {formatNumberToCurrency(_wareHouseBill.stock_preallocate)}</span>
                                                            </div>
                                                            <div className="d-flex align-items-center justify-content-center">
                                                                <Checkbox
                                                                    size="checkbox-md"
                                                                    inputProps={{
                                                                        "aria-label": "checkbox",
                                                                    }}
                                                                    isSelected={values[`bill-${_wareHouseBill?.variant?.id}-stock_preallocate`]}
                                                                    onChange={(e) => {
                                                                        setFieldValue([`bill-${_wareHouseBill?.variant?.id}-stock_preallocate`], !values[`bill-${_wareHouseBill?.variant?.id}-stock_preallocate`]);
                                                                    }}
                                                                />

                                                                <span>{formatMessage({defaultMessage: 'Bao gồm tạm ứng'})}</span>
                                                            </div>
                                                        </>
                                                    )} */}
                                                </td>
                                                <td className="text-center">
                                                    <AuthorizationWrapper keys={['warehouse_bill_in_create']}>
                                                        <i
                                                            class="fas fa-trash-alt"
                                                            role="button"
                                                            style={{ color: 'red' }}
                                                            onClick={() => {
                                                                setFieldValue('__changed__', true);
                                                                onDeleteWarehouseBill(_wareHouseBill?.variant?.id, _wareHouseBill?.id)
                                                            }}
                                                        />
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
                            totalPage={totalPage}
                            limit={limit}
                            totalRecord={selectedVariants?.length}
                            count={page * limit >= selectedVariants?.length ? selectedVariants?.length - (page-1)*limit : limit}
                            basePath={`/products/warehouse-bill/create`}
                            emptyTitle={formatMessage({ defaultMessage: 'Chưa có sản phẩm nhập kho' })}
                        />
                    </div>
                </CardBody>
            </Card>
        </>
    )
}

export default memo(TableWarehouseBillInExpire);