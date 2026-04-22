import { useLazyQuery, useQuery } from '@apollo/client';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import query_findOrderDetailForReturn from '../../../../../graphql/query_findOrderDetailForReturn';
import query_sc_stores_basic from '../../../../../graphql/query_sc_stores_basic';
import query_scGetShippingUnit from '../../../../../graphql/query_scGetShippingUnit';
import query_smeCatalogStores from '../../../../../graphql/query_smeCatalogStores';
import { BY_BUYER, handleGetStoreAndChannel, parse_warehouse_item, TYPE_RETURN_MONEY_ONLY } from './order-returned-helper';
import { ORDER_RETURNED_SCRIPT } from './order-returned-script';
import useOrderReturnedSchema from './useOrderReturnedSchema';
import { parse_shipping_unit, get_init_variants_from_order_item, get_init_section_info_customer } from './order-returned-init';
import query_findOrderDetailForRefetchProduct from '../../../../../graphql/query_findOrderDetailForRefetchProduct';

const OrderReturnedContext = createContext();

function useOrderReturnedContext() {
    return useContext(OrderReturnedContext);
}

/** type = create (tạo mới) | edit (chỉnh sửa) | detail (xem chi tiết) */
const OrderReturnedProvider = ({ children, type = 'create' }) => {
    const [variantsOrder, setVariantsOrder] = useState([]);
    const [variantsGift, setVariantsGift] = useState([]);
    const [loadingUploadFile, setLoadingUploadFile] = useState(false);
    const { get_base_info_schema, get_return_info_schema, get_refund_info_schema, get_transport_schema } = useOrderReturnedSchema()
    const baseInfoSchema = useMemo(() => {
        return get_base_info_schema()
    }, []);

    const returnInfoSchema = useMemo(() => {
        return get_return_info_schema()
    }, [])

    const refundInfoSchema = useMemo(() => {
        return get_refund_info_schema()
    }, [])

    const transportSchema = useMemo(() => {
        return get_transport_schema()
    }, [])

    const [getSmeWarehouse, { data: dataCatalogStores, loading: loadingWarehouse }] = useLazyQuery(query_smeCatalogStores);
    const [optionsSmeWarehouse] = useMemo(() => {
        const optionsCatalogStores = dataCatalogStores?.smeWarehouse?.data?.map(
            wh => parse_warehouse_item(wh)
        ) || [];
        return [optionsCatalogStores]
    }, [dataCatalogStores]);


    const [getDataStoreAndChannel, { data: dataStoreAndChannel }] = useLazyQuery(query_sc_stores_basic, {
        variables: {
            context: 'order'
        },
        fetchPolicy: "cache-and-network",
    });
    const dataStore = useMemo(() => {
        return handleGetStoreAndChannel(dataStoreAndChannel)
    }, [dataStoreAndChannel])

    useEffect(() => {
        if (type == "edit") getDataStoreAndChannel()
    }, [type])

    const [getOrderDetailRefetchProduct] = useLazyQuery(query_findOrderDetailForRefetchProduct);
    const onRefetchProduct = (orderId, setValues, values, setFieldValue) => {
        setFieldValue("loadingProduct", true)
        getOrderDetailRefetchProduct({
            variables: { id: orderId },
            fetchPolicy: "no-cache",
        }).then(async ({ data }) => {
            const detail = data?.findOrderDetail;
            if (!!detail) {
                const isRefund = values[ORDER_RETURNED_SCRIPT.return_type] == TYPE_RETURN_MONEY_ONLY
                const { _itemValues, _variantsGift, _variantsOrder } = await get_init_variants_from_order_item(detail?.orderItems || [], isRefund, true);
                setVariantsGift(_variantsGift)
                setVariantsOrder(_variantsOrder)
                setValues({
                    ...values,
                    ..._itemValues,
                    loadingProduct: false,
                })
            }
        })
    }
    const [getOrderDetail, { data: orderDetailData, loading: loadingDetail }] = useLazyQuery(query_findOrderDetailForReturn);
    const [orderDetail, setOrderDetail] = useState(null);
    useEffect(() => {
        setOrderDetail(orderDetailData?.findOrderDetail || null)
    }, [orderDetailData])

    const handleOrderDetail = async (detail, setValues, values, setFieldValue) => {
        try {
            // không được gọi bất kỳ lệnh setFieldValue trước setValues trong hàm này
            let warehouses = optionsSmeWarehouse // viết như này để chỉ cần gọi 1 lần lấy kho
            if (warehouses?.length == 0) {
                const { data: dataCatalogStores } = await getSmeWarehouse({
                    variables: {
                        limit: 1,
                        offset: 0,
                        where: {
                            id: { _eq: detail?.logisticsPackages?.[0]?.sme_warehouse_id }
                        }
                    }
                });
                warehouses = dataCatalogStores?.smeWarehouse?.data?.map(
                    wh => parse_warehouse_item(wh)
                ) || [];
            }
            const warehouse = warehouses?.find(wh => wh?.value == detail?.logisticsPackages?.[0]?.sme_warehouse_id);
            const infoCustomer = await get_init_section_info_customer(detail);
            let _dataStore = dataStore;
            if (!dataStoreAndChannel) {
                const { data: sc } = await getDataStoreAndChannel({
                    variables: {
                        context: 'order'
                    }
                });
                _dataStore = handleGetStoreAndChannel(sc)
            }
            const store = _dataStore?.stores?.find(s => s?.value == detail?.store_id);
            const channel = _dataStore?.channels?.find(c => c?.value == detail?.connector_channel_code);
            const isRefund = values[ORDER_RETURNED_SCRIPT.return_type] == TYPE_RETURN_MONEY_ONLY
            const { _itemValues, _variantsGift, _variantsOrder } = await get_init_variants_from_order_item(detail?.orderItems || [], isRefund);
            setVariantsGift(_variantsGift)
            setVariantsOrder(_variantsOrder)

            setValues({
                ...values,
                ..._itemValues,
                ...infoCustomer,
                [ORDER_RETURNED_SCRIPT.order_id]: detail.id,
                [ORDER_RETURNED_SCRIPT.sme_warehouse_id]: warehouse,
                [ORDER_RETURNED_SCRIPT.connector_channel_code]: channel,
                [ORDER_RETURNED_SCRIPT.store_id]: store,
                [ORDER_RETURNED_SCRIPT.shipping_chosen_by]: BY_BUYER,
                order_paid_price: detail?.paid_price,
                loadingDetail: false,
                __changed__: true,
                sale_type: store?.sale_type, // xử lý trước để sau này có thể cho phép sửa sale type của gian hàng
            })
        }
        catch (e) {
            console.error(e)
            setFieldValue("loadingDetail", false)
        }
    }

    const onConfirmSelectOrder = (orderId, setValues, values, setFieldValue) => { // chú ý xử lý cache hàm này để tránh re-render không cần thiết
        setFieldValue("loadingDetail", true)
        getOrderDetail({
            variables: { id: orderId },
        }).then(({ data }) => {
            const detail = data?.findOrderDetail;
            if (!!detail) {
                handleOrderDetail(detail, setValues, values, setFieldValue)
            }
        })
    }

    const [getShippingUnit, { data: dataShippingUnit, loading: loadingShippingUnit }] = useLazyQuery(query_scGetShippingUnit);
    const optionsShippingUnit = useMemo(() => {
        const options = dataShippingUnit?.scGetShippingUnit?.map(item => parse_shipping_unit(item));
        return options
    }, [dataShippingUnit]);

    const value = useMemo(() => {
        return {
            orderReturnedSchema: {
                ...baseInfoSchema,
                ...returnInfoSchema,
                ...refundInfoSchema,
                ...transportSchema
            },
            dataStore,
            orderDetail,
            setOrderDetail,
            loadingDetail,
            onConfirmSelectOrder,
            optionsSmeWarehouse,
            variantsOrder,
            variantsGift,
            loadingUploadFile,
            setLoadingUploadFile,
            getShippingUnit,
            loadingShippingUnit,
            optionsShippingUnit,
            getSmeWarehouse,
            setVariantsGift,
            setVariantsOrder,
            onRefetchProduct,
            getDataStoreAndChannel
        }
    }, [baseInfoSchema,
        returnInfoSchema,
        refundInfoSchema,
        transportSchema,
        dataStore,
        orderDetail,
        setOrderDetail,
        loadingDetail,
        optionsSmeWarehouse,
        onConfirmSelectOrder,
        variantsOrder,
        variantsGift,
        loadingUploadFile,
        setLoadingUploadFile,
        getShippingUnit,
        loadingShippingUnit,
        optionsShippingUnit,
        getSmeWarehouse,
        setVariantsGift,
        setVariantsOrder,
        onRefetchProduct,
        getDataStoreAndChannel
    ])



    return <OrderReturnedContext.Provider value={value}>
        {children}
    </OrderReturnedContext.Provider>
}

export { OrderReturnedProvider, useOrderReturnedContext };
