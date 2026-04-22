import React, { Fragment, useState, memo, useCallback, useLayoutEffect, useMemo } from 'react';
import { useIntl } from 'react-intl';
import { Helmet } from 'react-helmet-async';
import { useSubheader } from '../../../../_metronic/layout';
import CostSection from './components/CostSection';
import { Formik } from 'formik';
import 'rc-table/assets/index.css';
import { useToasts } from 'react-toast-notifications';
import { useParams, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import { useQuery } from '@apollo/client';
import { RouterPrompt } from '../../../../components/RouterPrompt';
import * as Yup from 'yup'
import POBillInfo from './components/POBillInfo';
import query_sme_brands from '../../../../graphql/query_sme_brands';
import { OPTIONS_GROUP, PROTOCOL_IN, STATUS_TYPE } from '../WarehouseBillsUIHelper';
import query_sme_product_status from '../../../../graphql/query_sme_product_status';
import query_sme_suppliers from '../../../../graphql/query_sme_suppliers';
import SectionProduct from './components/SectionProduct';
import query_sme_purchase_orders_by_pk from '../../../../graphql/query_sme_purchase_orders_by_pk';
import query_sme_purchase_order_items from '../../../../graphql/query_sme_purchase_order_items';
import queryString from 'querystring'
import LoadingDialog from '../../Products/product-edit/LoadingDialog';
import query_smeWarehouse from '../../../../graphql/query_smeWarehouse';

const POCreateLayout = memo(() => {
    const { formatMessage } = useIntl();
    // const params = useParams();
    const location = useLocation()
    const { addToast } = useToasts();
    const [validateSchema, setValidateSchema] = useState({});
    const [variantsOrder, setVariantsOrder] = useState([]);
    const params = queryString.parse(location.search.slice(1, 100000))
    const state = location.state

    const { data: dataWarehouse } = useQuery(query_smeWarehouse, {
        fetchPolicy: 'cache-and-network',
        variables: {
            where: {
                fulfillment_by: {
                    _in: [4, 2, 1]
                },
                status: {_eq: 10}
            }
        }
    })

    const { data: dataBrand } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network',
    });

    const { data: dataProductStatus } = useQuery(query_sme_product_status, {
        fetchPolicy: 'cache-and-network',
    });

    const { data: dataSupplier } = useQuery(query_sme_suppliers, {
        fetchPolicy: 'cache-and-network',
    });

    const { data: dataPOBill, loading, error, refetch } = useQuery(query_sme_purchase_orders_by_pk, {
        variables: {
            id: Number(params?.billId)
        },
        fetchPolicy: 'cache-and-network',
        skip: !params?.billId,
    });
    
    const {data, loading: loadingProduct} = useQuery(query_sme_purchase_order_items, {
        variables: {
            where: {
                purchase_order_id: {
                    _eq: Number(params?.billId)
                },
            }
        },
        skip: !params?.billId,
        fetchPolicy: 'cache-and-network',
    })

    const warehouseIdDefault = () => {
        let sme_warehouses = dataWarehouse?.smeWarehouse?.data || []
        let warehouse = {}
        if (sme_warehouses.length > 0) {
            warehouse = sme_warehouses.find((element) => element.is_default == 1)
            if(state?.warehouseId) {
                warehouse = sme_warehouses.find((element) => element?.id == state?.warehouseId)
            }
            return ({
                label: warehouse?.name,
                value: warehouse?.id
            })
        }
        return null
    }

    const supplierDefault = () => {
        let sme_suppliers = dataSupplier?.sme_suppliers || []
        let supplier = {}
        if (sme_suppliers.length > 0) {
            supplier = sme_suppliers.find((element) => element.is_default == 1)
            if(state?.supplierId) {
                supplier = sme_suppliers.find((element) => element?.id == state?.supplierId)
            }
            return ({
                label: supplier?.name,
                value: supplier?.id
            })
        }
        return null
    }

    const brandIdDefault = () => {
        let sme_brands = dataBrand?.sme_brands || []
        let brand = {}
        if (sme_brands.length > 0) {
            brand = sme_brands.find((element) => element.is_default == 1)
            if(state?.brandId) {
                brand = sme_brands.find((element) => element?.id == state?.brandId)
            }
            return ({
                label: brand?.name,
                value: brand?.id
            })
        }
        return null
    }

    const PRODUCT_STATUS_TYPE = useMemo(() => {
        if (!dataProductStatus?.sme_product_status) {
            return [{
                label: 'Mới',
                value: 'NEW',
            }]
        }
        return [{
            label: 'Mới',
            value: 'NEW',
        }].concat(dataProductStatus?.sme_product_status?.filter((status) => status?.status)?.map(item =>({ label: item?.name, value: item?.status_code})))
    }, [dataProductStatus])

    useMemo(() => {
        let schema = {};

        schema['promotion_seller_amount'] = Yup.number()
            .max(120000000, formatMessage({ defaultMessage: "{name} tối đa {max}đ" }, { max: '120.000.000', name: formatMessage({ defaultMessage: "Giảm giá thêm" }) })),
        schema[`note`] = Yup.string()
            .notRequired()
            .max(255, formatMessage({ defaultMessage: 'Ghi chú tối đa 255 ký tự' }));
        (variantsOrder || []).forEach(variant => {
            schema[`variant_${variant?.variant?.id}_vat`] = Yup.number()
                .nullable()
                .required(formatMessage({defaultMessage: 'Vui lòng nhập thuế GTGT'}))
                .min(0, formatMessage({defaultMessage: 'Thuế GTGT tối thiểu 0%'}))
                .max(100, formatMessage({defaultMessage: 'Thuế GTGT tối đa 100%'})),
            schema[`variant_${variant?.variant?.id}_discount_price`] = Yup.number()
                .nullable()
                .notRequired()
                .test(
                    'max-discount',
                    formatMessage({ defaultMessage: 'Chiết khấu không được lớn hơn đơn giá nhân với số lượng' }),
                    function (value) {
                      const { [`variant_${variant?.variant?.id}_price`]: price, [`variant_${variant?.variant?.id}_quantity`]: quantity } = this.parent;
                      if (typeof price === 'number' && typeof quantity === 'number') {
                        return typeof value !== 'number' || value <= price * quantity;
                      }
                      return true;
                    }),
            schema[`variant_${variant?.variant?.id}_price`] = Yup.number()
                .nullable()
                .required(formatMessage({ defaultMessage: 'Vui lòng nhập đơn giá' }))
                .max(1000000000, formatMessage({ defaultMessage: 'Đơn giá trước chiết khấu tối đa 1.000.000.000đ' }))
            schema[`variant_${variant?.variant?.id}_quantity`] = Yup.number()
                .nullable()
                .required(formatMessage({ defaultMessage: 'Vui lòng nhập số lượng hàng hóa' }))
                .moreThan(0, formatMessage({ defaultMessage: 'Số lượng hàng hóa phải lớn hơn 0' }))
                .lessThan(1000000, formatMessage({ defaultMessage: 'Số lượng hàng hóa phải nhỏ hơn 999,999' }))
        })

        setValidateSchema(Yup.object().shape(schema))
    }, [variantsOrder]);

    const initialValues = useMemo(() => {
        if(dataPOBill?.sme_purchase_orders_by_pk) {
            const result = {}
            const warehouse = dataWarehouse?.smeWarehouse?.data?.find(wh => wh?.id == dataPOBill?.sme_purchase_orders_by_pk?.warehouse_id)
            const brand = dataBrand?.sme_brands?.find(br => br?.id == dataPOBill?.sme_purchase_orders_by_pk?.brand_id)
            const supplier = dataSupplier?.sme_suppliers?.find(sp => sp?.id == dataPOBill?.sme_purchase_orders_by_pk?.supplier_id)
            if(data?.sme_purchase_order_items?.length) {
                setVariantsOrder(data?.sme_purchase_order_items)
                data?.sme_purchase_order_items?.forEach(variant => {
                    result[`variant_${variant?.variant?.id}_price`] = variant?.price;
                    result[`variant_${variant?.variant?.id}_total_price_before_vat`] = variant?.total_price;
                    result[`variant_${variant?.variant?.id}_total_price_after_vat`] = variant?.total_amount_after_vat;
                    result[`variant_${variant?.variant?.id}_vat`] = variant?.vat;
                    result[`variant_${variant?.variant?.id}_vat_value`] = variant?.vat * variant?.total_price / 100;
                    result[`variant_${variant?.variant?.id}_discount_price`] = variant?.discount_price;
                    result[`variant_${variant?.variant?.id}_quantity`] = variant?.quantity_plan;
                });
            }
            return {
                ...result,
                id: dataPOBill?.sme_purchase_orders_by_pk?.id,
                status: dataPOBill?.sme_purchase_orders_by_pk?.status,
                code: dataPOBill?.sme_purchase_orders_by_pk?.code,
                totalQuantityVariant: dataPOBill?.sme_purchase_orders_by_pk?.total_quantity_plan,
                totalPriceVariant: dataPOBill?.sme_purchase_orders_by_pk?.total_price,
                promotion_seller_amount: dataPOBill?.sme_purchase_orders_by_pk?.discount_price,
                total_subsidies_price: dataPOBill?.sme_purchase_orders_by_pk?.total_subsidies_price,
                supplier: {
                    label: supplier?.name,
                    value: supplier?.id
                } || supplierDefault(),
                warehouseId: {
                    label: warehouse?.name,
                    value: warehouse?.id
                } || warehouseIdDefault(),
                brandId: {
                    label: brand?.name,
                    value: brand?.id
                } || brandIdDefault(),
                protocol:  _.find(PROTOCOL_IN, _bill => _bill.value == dataPOBill?.sme_purchase_orders_by_pk?.protocol),
                note: dataPOBill?.sme_purchase_orders_by_pk?.note || '',
                productStatusType: PRODUCT_STATUS_TYPE?.find(item => item?.value == dataPOBill?.sme_purchase_orders_by_pk?.product_status_code),
                expectReceiveTime: dataPOBill?.sme_purchase_orders_by_pk?.estimate_arrival_at ? dayjs(dataPOBill?.sme_purchase_orders_by_pk?.estimate_arrival_at).unix() : null,
                __changed__: false
            }
        }
        return {
            productStatusType: PRODUCT_STATUS_TYPE?.find(item => item?.value == "NEW"),
            supplier: supplierDefault(),
            warehouseId: warehouseIdDefault(),
            brandId: brandIdDefault(),
            promotion_seller_amount: 0,
            protocol: state?.protocol 
                ? _.find(PROTOCOL_IN, _bill => _bill.value == state?.protocol) 
                :_.find(PROTOCOL_IN, _bill => _bill.value == 2),
            note: state?.note ? state?.note : '',
            expectReceiveTime: state?.estimated_delivery_at ? state?.estimated_delivery_at : null,
            statusType: state?.statusType ? STATUS_TYPE?.find(option => option?.value == state?.statusType) : STATUS_TYPE?.find(option => option?.value == 'new'),
            related_warehouse_bill_id: state?.related_warehouse_bill_id || null,
            __changed__: false
        }
    }, [dataPOBill, data, dataWarehouse, dataSupplier, dataBrand])
    return (
        <Formik
            initialValues={initialValues}
            validationSchema={validateSchema}
            enableReinitialize
        >
            {({
                handleSubmit,
                values,
                validateForm
            }) => {
                const changed = values['__changed__'];

                return <Fragment>
                    <RouterPrompt
                        when={changed}
                        title={formatMessage({ defaultMessage: 'Bạn đang tạo phiếu đặt hàng. Mọi thông tin bạn tạo trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?' })}
                        cancelText={formatMessage({ defaultMessage: 'Không' })}
                        okText={formatMessage({ defaultMessage: 'Có, Thoát' })}
                        onOK={() => true}
                        onCancel={() => false}
                    />
                    <LoadingDialog show={loadingProduct ||loading} />
                    <div className='row' data-sticky-container>
                        <div className='col-9'>
                            <POBillInfo setVariantsOrder={setVariantsOrder} status={'pending'} dataBrand={dataBrand} dataWarehouse={dataWarehouse} PRODUCT_STATUS_TYPE={PRODUCT_STATUS_TYPE} dataSupplier={dataSupplier}/>
                            <SectionProduct variantsOrder={variantsOrder} setVariantsOrder={setVariantsOrder}/>
                        </div>
                        <div className='col-3'>
                            <CostSection variantsOrder={variantsOrder} setVariantsOrder={setVariantsOrder}/>
                        </div>
                    </div>
                </Fragment>
            }}
        </Formik>
    )
})

export default memo(() => {
    const { setBreadcrumbs } = useSubheader()
    const { formatMessage } = useIntl()
    const location = useLocation()
    const titleCrumb = formatMessage({ defaultMessage: 'Tạo phiếu đặt hàng' })
    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: titleCrumb,
                pathname: `products/warehouse-bill/po-create`
            }
        ])
    }, [])

    return <>
        <Helmet
            titleTemplate={titleCrumb + "- UpS"}
            defaultTitle={titleCrumb + "- UpS"}
        >
            <meta name="description" content={titleCrumb + "- UpS"} />
        </Helmet>
        <POCreateLayout />
    </>
});