import { useQuery } from "@apollo/client";
import queryString from 'querystring';
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useIntl } from 'react-intl';
import { useLocation } from "react-router-dom";
import { useToasts } from 'react-toast-notifications';
import { TableBasic } from "@/ui/common";
import query_ScGetSmeProducts from '../../../../graphql/query_ScGetSmeProducts';
import DeleteProductConnectDialog from "../products-list/dialog/DeleteProductConnectDialog";
import ModalCombo from "../products-list/dialog/ModalCombo";
import ProductConnectDialog from "../products-list/dialog/ProductConnectDialog";
import ProductConnectRow from "./ProductConnectRow";

// import LoadingDialog from "./dialog/LoadingDialog";

const ProductConnectListTable = ({ onPaginationChange, hidePagination = false }) => {
    const { formatMessage } = useIntl();
    const params = queryString.parse(useLocation().search.slice(1, 100000))
    const { addToast } = useToasts();
    let currentChannel = params?.channel || 'shopee';
    const [scId, setScId] = useState(null);
    const [isRemoveConnect, setRemoveConnect] = useState(false);
    const [selectedValue, setSelectedValue] = useState({
        sme_product_id: '',
        sc_product_id: null,
        sc_variant_id: null,
        sme_variant_id: '',
        action: '',
    });
    const [dataCombo, setDataCombo] = useState(null);

    let page = useMemo(() => {
        try {
            let _page = Number(params.page)
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page)
            } else {
                return 1
            }
        } catch (error) {
            return 1
        }
    }, [params.page]);

    const status = useMemo(() => {
        if (!params?.status) return {}

        return {
            status: Number(params?.status)
        }
    }, [params?.status]);

    let limit = useMemo(() => {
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
    }, [params.limit]);

    let store_id = useMemo(() => {
        try {
            let store = !!params?.store ? parseInt(params?.store) : null
            if (!store || Number.isNaN(store)) {
                return null
            }
            return store
        } catch (error) {
            return null
        }
    }, [params.store])

    let filter_map_sme = useMemo(() => {
        let filter_map_sme = Number(params?.filter_map_sme);
        if (!isNaN(filter_map_sme)) {
            return filter_map_sme
        }
        return null
    }, [params?.filter_map_sme]);

    const { data, loading, error, refetch } = useQuery(query_ScGetSmeProducts, {
        variables: {
            per_page: limit,
            page: page,
            q: !!params.name ? params.name : '',
            connector_channel_code: currentChannel,
            store_id: store_id,
            filter_map_sme,
            ...status
        },
        fetchPolicy: 'network-only',
    });

    let totalRecord = data?.ScGetSmeProducts?.total || 0
    let totalPage = Math.ceil(totalRecord / limit);

    const products = data?.ScGetSmeProducts?.products ?? [];
    useEffect(() => {
        if (!onPaginationChange) return;
        onPaginationChange({
            page,
            totalPage,
            limit,
            totalRecord,
            count: products.length,
            loading,
        });
    }, [onPaginationChange, page, totalPage, limit, totalRecord, products.length, loading]);

    const columns = useMemo(() => [
        {
            key: 'platform_product',
            title: formatMessage({ defaultMessage: 'Sản phẩm sàn' }),
            width: '35%',
        },
        {
            key: 'sku',
            title: formatMessage({ defaultMessage: 'SKU' }),
            width: '20%',
        },
        {
            key: 'warehouse_product',
            title: formatMessage({ defaultMessage: 'Sản phẩm kho' }),
            width: '35%',
        },
        {
            key: 'actions',
            title: formatMessage({ defaultMessage: 'Thao tác' }),
            width: '10%',
            align: 'center',
        },
    ], [formatMessage]);

    const renderBody = useCallback(
        (list) => (
            <>
                {list.map((_product) => (
                    <ProductConnectRow
                        key={`product-row-${_product.id}`}
                        product={_product}
                        onLink={(id, brand, sme_product_id) => setScId({ id, brand, sme_product_id })}
                        onRemoveLink={(payload) => {
                            setRemoveConnect(true);
                            setSelectedValue((prev) => ({ ...prev, ...payload }));
                        }}
                        op_connector_channels={data?.op_connector_channels || []}
                        sc_stores={data?.sc_stores || []}
                        setDataCombo={setDataCombo}
                    />
                ))}
            </>
        ),
        [data?.op_connector_channels, data?.sc_stores]
    );

    return (
        <>
            <TableBasic
                columns={columns}
                data={products}
                renderBody={renderBody}
                loading={loading}
                error={error}
                refetch={refetch}
                emptyMessage={formatMessage({ defaultMessage: 'Chưa có sản phẩm nào' })}
                headerSticky
                headerStickyTop={119}
                tableClassName="mb-0 product-list table-vertical-center"
                rowKey="id"
                innerPaddingX={16}
                pagination={
                    !hidePagination
                        ? {
                            page,
                            totalPage,
                            limit,
                            totalRecord,
                            count: products.length,
                            loading,
                            basePath: '/product-stores/connect',
                        }
                        : undefined
                }
            />
            <DeleteProductConnectDialog
                show={isRemoveConnect}
                onHide={() => setRemoveConnect(false)}
                sme_product_id={selectedValue.sme_product_id}
                sc_product_id={selectedValue.sc_product_id}
                sc_variant_id={selectedValue.sc_variant_id}
                action={selectedValue.action}
            />
            <ProductConnectDialog
                show={!!scId}
                scId={scId?.id}
                sme_product_id={scId?.sme_product_id}
                sme_brand_id={scId?.brand}
                onHide={() => setScId(null)}
                setDataCombo={setDataCombo}
            />

            <ModalCombo
                dataCombo={dataCombo}
                onHide={() => setDataCombo(null)}
            />
        </>
    )
};

export default memo(ProductConnectListTable);