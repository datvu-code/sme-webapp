import { useLazyQuery, useQuery } from '@apollo/client';
import React, { createContext, useContext, useMemo, useState } from 'react';
import query_smeCatalogStores from '../../../../graphql/query_smeCatalogStores';
import useSchema from './useSchema';
import { useSelector } from 'react-redux';
import query_userGetSubUsers from '../../../../graphql/query_userGetSubUsers';
import query_sc_stores_basic from '../../../../graphql/query_sc_stores_basic';
import query_scListSmeWHMapping from '../../../../graphql/query_scListSmeWHMapping';
import query_scGetShippingUnit from '../../../../graphql/query_scGetShippingUnit';
import query_coGetListSettingShippingConfigFee from '../../../../graphql/query_coGetListSettingShippingConfigFee';
import query_crmFindCustomerUnified2 from '../../../../graphql/query_crmFindCustomerUnified2';

const OrderV2Context = createContext();

function useOrderContext() {
    return useContext(OrderV2Context);
}

/** type = create (tạo mới) | isSale (tạo đơn sau bán) */
const OrderV2Provider = ({ children, type = 'create' }) => {
    // const enableTrigger = useRef(false) // Dùng để đánh dấu là có field tác động đến giá đã được sửa đổi chủ động => enable auto trigger estimate loyalty
    const [wh_export_code, set_wh_export_code] = useState("") // màn sửa mới set lại giá trị này
    const [variantsOrder, setVariantsOrder] = useState([]);
    const [variantsGift, setVariantsGift] = useState([]);
    const [isAutoRouting, setAutoRouting] = useState(0)
    const [smeWarehouseSelected, setSmeWarehouseSelected] = useState(null);
    const [shippingType, setShippingType] = useState(2);
    const [loadingUploadFile, setLoadingUploadFile] = useState(false);
    const [transportUnit, setTransportUnit] = useState(false)
    const [isRecalculateCod, setIsRecalculateCod] = useState(false);
    const { get_base_schemal, get_transport_schema, get_shipping_carrier_schema, get_product_schema, get_gift_schema } = useSchema()

    const { data: dataCatalogStores, loading: loadingWarehouse } = useQuery(query_smeCatalogStores, {
        fetchPolicy: 'cache-and-network'
    });

    const [optionsSmeWarehouse, defaultWarehouse] = useMemo(() => {
        const optionsCatalogStores = dataCatalogStores?.smeWarehouse?.data?.map(
            _store => ({
                value: _store?.id,
                label: _store?.name,
                isDefault: _store?.is_default,
                ..._store
            })
        ) || [];

        let smeWarehouseDefault = optionsCatalogStores?.find(wh => wh?.isDefault);
        if (!smeWarehouseDefault) smeWarehouseDefault = optionsCatalogStores?.find(wh => !!wh)
        return [optionsCatalogStores, smeWarehouseDefault]
    }, [dataCatalogStores]);

    const shipping_carrier_schema = useMemo(() => {
        return get_shipping_carrier_schema(shippingType, transportUnit)
    }, [shippingType, transportUnit])

    const transport_schema = useMemo(() => {
        if (transportUnit) {
            return get_transport_schema()
        }
        return {}
    }, [transportUnit])

    const base_schema = useMemo(() => {
        return get_base_schemal()
    }, [])

    const product_schema = useMemo(() => {
        return get_product_schema(smeWarehouseSelected, variantsOrder, isAutoRouting, wh_export_code)
    }, [smeWarehouseSelected, variantsOrder, isAutoRouting, wh_export_code])

    const gift_schema = useMemo(() => {
        return get_gift_schema(smeWarehouseSelected, variantsGift, isAutoRouting, wh_export_code)
    }, [smeWarehouseSelected, variantsGift, isAutoRouting, wh_export_code])

    // get list sub-user
    const [optionSubUsers, setOptioinSubUsers] = useState([])
    const [loadingSubUser, setLoadingSubUser] = useState(false)
    const [getSubUsers] = useLazyQuery(query_userGetSubUsers)
    const user = useSelector(state => state.auth.user)

    /** hàm này lấy ds các tk thuộc sme hiện tại */
    const onGetSubUser = async () => {
        if (!!optionSubUsers.length) return;
        const pageSize = 10000;
        let page = 1;
        setLoadingSubUser(true)
        const { data: dataSubUser } = await getSubUsers({
            variables: {
                page, pageSize
            }
        })
        const _ = dataSubUser?.userGetSubUsers?.items || []
        setOptioinSubUsers([{ value: user?.id + "", label: user?.email }, ..._.map(su => ({ value: su?.id + "", label: su?.username }))])
        setLoadingSubUser(false)
    }

    const { data: dataStoreAndChannel, loading: loadingStoreAndChannel } = useQuery(query_sc_stores_basic,
        {
            variables: {
                context: 'order',
                context_channel: 'order'
            }
        });

    const [stores, channels] = useMemo(() => {
        const sc_stores = [...(dataStoreAndChannel?.sc_stores || [])];
        const op_connector_channels = dataStoreAndChannel?.op_connector_channels || [];
        return [
            sc_stores.sort((s1, s2) => s1.connector_channel_code.localeCompare(s2.connector_channel_code))
                .map(s => ({
                    value: s?.id,
                    label: s?.name,
                    logo: op_connector_channels?.find(channel => channel?.code == s?.connector_channel_code)?.logo_asset_url,
                    connector_channel_code: s?.connector_channel_code,
                    ref_shop_id: s?.ref_shop_id,
                    sale_type: s?.sale_type,
                    enable_map_multiple_wh: s?.enable_map_multiple_wh,
                    sme_brand_id: s?.sme_brand_id
                })),
            op_connector_channels.map(c => ({ value: c?.code, label: c?.name, logo: c?.logo_asset_url }))
        ]
    }, [dataStoreAndChannel])

    const [getWhMapped, { data: whMappedData, loading: loadingWhMappedData }] = useLazyQuery(query_scListSmeWHMapping)

    const [getShippingConfigFee, { data: dataShippingConfigFee, loading: loadingShippingConfigFee }] = useLazyQuery(
        query_coGetListSettingShippingConfigFee,
        { fetchPolicy: "network-only" }
    )

    const [getShippingUnit, { data: dataShippingUnit, loading: loadingShippingUnit }] = useLazyQuery(query_scGetShippingUnit);

    const optionsShippingUnit = useMemo(() => {
        const options = dataShippingUnit?.scGetShippingUnit?.map(item => ({
            label: item?.name,
            value: item?.key
        }));

        return options
    }, [dataShippingUnit]);

    const [ getInfoCustomer, { loading: loadingCustomer }] = useLazyQuery(query_crmFindCustomerUnified2);

    const value = useMemo(() => {
        return {
            variantsOrder, setVariantsOrder,
            isAutoRouting, setAutoRouting,
            optionsSmeWarehouse, loadingWarehouse,
            smeWarehouseSelected, setSmeWarehouseSelected,
            shippingType, setShippingType,
            variantsGift, setVariantsGift,
            loadingUploadFile, setLoadingUploadFile,
            transportUnit, setTransportUnit,
            isRecalculateCod, setIsRecalculateCod,
            orderSchema: {
                ...base_schema,
                ...shipping_carrier_schema,
                ...product_schema,
                ...gift_schema,
                ...transport_schema
            },
            defaultWarehouse,
            set_wh_export_code,
            onGetSubUser,
            loadingSubUser,
            optionSubUsers,
            loadingStoreAndChannel, stores, channels,
            getWhMapped, whMappedData, loadingWhMappedData,
            getShippingUnit, loadingShippingUnit, optionsShippingUnit,
            getShippingConfigFee, loadingShippingConfigFee, dataShippingConfigFee,
            getInfoCustomer, loadingCustomer,
            // enableTrigger
        }
    }, [variantsOrder, setVariantsOrder,
        isAutoRouting,
        optionsSmeWarehouse, defaultWarehouse,
        smeWarehouseSelected, setSmeWarehouseSelected,
        shippingType, setShippingType,
        variantsGift, setVariantsGift,
        loadingUploadFile, setLoadingUploadFile,
        transportUnit, setTransportUnit,
        isRecalculateCod, setIsRecalculateCod,
        base_schema, shipping_carrier_schema,
        loadingSubUser, optionSubUsers,
        loadingStoreAndChannel, stores, channels,
        whMappedData, loadingWhMappedData,
        getShippingUnit, loadingShippingUnit, optionsShippingUnit,
        getShippingConfigFee, loadingShippingConfigFee, dataShippingConfigFee,
        getInfoCustomer, loadingCustomer,
        // enableTrigger
    ])

    return <OrderV2Context.Provider value={value}>
        {children}
    </OrderV2Context.Provider>
}

export { OrderV2Provider, useOrderContext };
