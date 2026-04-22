import React, { Fragment, useState, memo, useCallback, useLayoutEffect, useMemo } from 'react';
import { useIntl } from 'react-intl';
import { Helmet } from 'react-helmet-async';
import { useSubheader } from '../../../../_metronic/layout';
import CostSection from './components/CostSection';
import { Formik } from 'formik';
import 'rc-table/assets/index.css';
import { useToasts } from 'react-toast-notifications';
import { useParams, useLocation } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import * as Yup from 'yup'
import POBillInfo from './components/POBillInfo';
import query_sme_brands from '../../../../graphql/query_sme_brands';
import { OPTIONS_GROUP, PROTOCOL_IN, STATUS_TYPE } from '../WarehouseBillsUIHelper';
import query_sme_product_status from '../../../../graphql/query_sme_product_status';
import query_sme_suppliers from '../../../../graphql/query_sme_suppliers';
import query_sme_purchase_orders_by_pk from '../../../../graphql/query_sme_purchase_orders_by_pk';
import LoadingDialog from '../../FrameImage/LoadingDialog';
import SectionProduct from './components/SectionProduct';
import query_sme_purchase_order_items from '../../../../graphql/query_sme_purchase_order_items';
import queryString from 'querystring'
import query_smeWarehouse from '../../../../graphql/query_smeWarehouse';
import EvidenceSection from './components/EvidenceSection';


const POCreateLayout = memo(() => {
    const { formatMessage } = useIntl();
    const {id} = useParams();
    const location = useLocation()
    const { addToast } = useToasts();
    const [validateSchema, setValidateSchema] = useState({});
    const [variantsOrder, setVariantsOrder] = useState([]);
    const params = queryString.parse(location.search.slice(1, 100000))
    const state = location.state

    const page = useMemo(
        () => {
            try {
                let _page = Number(params?.page);
                if (!Number.isNaN(_page)) {
                    return Math.max(1, _page)
                } else {
                    return 1
                }
            } catch (error) {
                return 1;
            }
        }, [params?.page]
    );

    const limit = useMemo(
        () => {
            try {
                let _value = Number(params?.limit)
                if (!Number.isNaN(_value)) {
                    return Math.max(25, _value)
                } else {
                    return 25
                }
            } catch (error) {
                return 25
            }
        }, [params?.limit]
    );

    const searchText = useMemo(
        () => {
            try {
                if (params?.q) {
                    return params?.q
                }
                return ''
            } catch (error) {
                return ''
            }
        }, [params?.q]
    );

    const { data: dataWarehouse, loading: loadingDataWarehouse } = useQuery(query_smeWarehouse, {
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

    const { data: dataBrand, loading: loadingDataBrand } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network',
    });

    const { data: dataProductStatus, loading: loadingDataProductStatus } = useQuery(query_sme_product_status, {
        fetchPolicy: 'cache-and-network',
    });

    const { data: dataSupplier, loading: loadingSupplier } = useQuery(query_sme_suppliers, {
        fetchPolicy: 'cache-and-network',
    });

    const { data: dataPOBill, loading, error, refetch } = useQuery(query_sme_purchase_orders_by_pk, {
        variables: {
            id: Number(id)
        },
        fetchPolicy: 'cache-and-network',
        skip: !id,
    });
    
    const {data, loading: loadingProduct} = useQuery(query_sme_purchase_order_items, {
        variables: {
            limit: limit,
            offset: (page - 1) * limit,
            where: {
                purchase_order_id: {
                    _eq: Number(id)
                },
                variant: {
                    _or: [
                        { variant_full_name: { _ilike: `%${searchText.trim()}%` } },
                        { sku: { _ilike: `%${searchText.trim()}%` } }
                    ]
                }
            }
        },
        skip: !id,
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
            } else {
                setVariantsOrder([])
            }
            return {
                ...result,
                linkWhBill: dataPOBill?.sme_purchase_orders_by_pk?.warehouse_bills,
                id: dataPOBill?.sme_purchase_orders_by_pk?.id,
                status: dataPOBill?.sme_purchase_orders_by_pk?.status,
                code: dataPOBill?.sme_purchase_orders_by_pk?.code,
                totalQuantityVariant: dataPOBill?.sme_purchase_orders_by_pk?.total_quantity,
                totalPriceBeforeVAT: dataPOBill?.sme_purchase_orders_by_pk?.total_price + dataPOBill?.sme_purchase_orders_by_pk?.total_subsidies_price,
                totalPriceAfterVAT: dataPOBill?.sme_purchase_orders_by_pk?.total_amount_after_vat,
                totalDiscountVariant: dataPOBill?.sme_purchase_orders_by_pk?.total_subsidies_price,
                totalVATValue: dataPOBill?.sme_purchase_orders_by_pk?.total_amount_after_vat - dataPOBill?.sme_purchase_orders_by_pk?.total_price,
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
                expectReceiveTime: dataPOBill?.sme_purchase_orders_by_pk?.estimate_arrival_at ? new Date(dataPOBill?.sme_purchase_orders_by_pk?.estimate_arrival_at) : null,
                __changed__: false
            }
        }
        return {}
    }, [dataPOBill, dataWarehouse, dataBrand, dataSupplier, data])

    return (
        <>
            <LoadingDialog show={loading || loadingDataBrand || loadingDataProductStatus || loadingDataWarehouse || loadingSupplier || loadingProduct} />
            <Formik
                initialValues={initialValues}
                validationSchema={validateSchema}
                enableReinitialize
            >
                {({}) => {

                    return <Fragment>
                        <div className='row' data-sticky-container>
                            <div className='col-9'>
                                <POBillInfo dataBrand={dataBrand} dataWarehouse={dataWarehouse} PRODUCT_STATUS_TYPE={PRODUCT_STATUS_TYPE} dataSupplier={dataSupplier}/>
                                <SectionProduct variantsOrder={variantsOrder} setVariantsOrder={setVariantsOrder} data={data}/>
                            </div>
                            <div className='col-3'>
                                <CostSection/>
                                {dataPOBill?.sme_purchase_orders_by_pk?.status == 'completed' && <EvidenceSection 
                                    dataPOBill={dataPOBill?.sme_purchase_orders_by_pk}
                                />}
                            </div>
                        </div>
                    </Fragment>
                }}
            </Formik>
        </>
    )
})

export default memo(() => {
    const { setBreadcrumbs } = useSubheader()
    const { formatMessage } = useIntl()
    const location = useLocation()
    const titleCrumb = formatMessage({ defaultMessage: 'Chi tiết phiếu đặt hàng' })
    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: titleCrumb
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