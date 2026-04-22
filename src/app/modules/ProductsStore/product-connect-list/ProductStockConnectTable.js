import { useQuery } from "@apollo/client";
import queryString from 'querystring';
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useIntl } from 'react-intl';
import { useLocation } from "react-router-dom";
import { useToasts } from 'react-toast-notifications';
import { TableBasic } from "@/ui/common";
import { Checkbox } from '@/ui/common/Checkbox';
import query_scGetProductVariants from '../../../../graphql/query_scGetProductVariants';
import DeleteProductConnectDialog from "../products-list/dialog/DeleteProductConnectDialog";
import ModalCombo from "../products-list/dialog/ModalCombo";
import ProductConnectVariantDialog from "../products-list/dialog/ProductConnectVariantDialog";
import ProductStockConnectRow from "./ProductStockConnectRow";

const ProductStockConnectTable = ({ onPaginationChange, hidePagination = false, ids = [], setIds = () => { } }) => {
    const { formatMessage } = useIntl();
    const params = queryString.parse(useLocation().search.slice(1, 100000))
    const { addToast } = useToasts();
    let currentChannel = params?.channel || 'shopee';
    const [scId, setScId] = useState(null);
    const [scVariantId, setScVariantId] = useState();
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

    const status = useMemo(() => {
        if (!params?.status) return {}

        return {
            product_status: Number(params?.status)
        }
    }, [params?.status]);

    let filter_map_sme = useMemo(() => {
        let filter_map_sme = Number(params?.filter_map_sme);
        if (!isNaN(filter_map_sme)) {
            return filter_map_sme
        }
        return null
    }, [params?.filter_map_sme]);

    const { data, loading, error, refetch } = useQuery(query_scGetProductVariants, {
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

    let totalRecord = data?.scGetProductVariants?.total || 0
    let totalPage = Math.ceil(totalRecord / limit);

    const variants = data?.scGetProductVariants?.variants ?? [];
    useEffect(() => {
        if (!onPaginationChange) return;
        onPaginationChange({
            page,
            totalPage,
            limit,
            totalRecord,
            count: variants.length,
            loading,
        });
    }, [onPaginationChange, page, totalPage, limit, totalRecord, variants.length, loading]);

    const selectedRowKeys = useMemo(() => ids.map((item) => item?.id), [ids]);
    const selectedRowKeySet = useMemo(() => new Set(selectedRowKeys), [selectedRowKeys]);
    const isSelectedAllCurrentPage = useMemo(
        () => variants.length > 0 && variants.every((item) => selectedRowKeySet.has(item.id)),
        [variants, selectedRowKeySet]
    );
    const handleSelectionChange = useCallback(
        (keys) => {
            if (!setIds) return;
            const keySet = new Set(keys);
            setIds(variants.filter((item) => keySet.has(item.id)));
        },
        [setIds, variants]
    );

    const columns = useMemo(() => [
        {
            key: 'selection',
            title: (
                <Checkbox
                    isSelected={isSelectedAllCurrentPage}
                    onChange={(e) => {
                        handleSelectionChange(e.target.checked ? variants.map((item) => item.id) : []);
                    }}
                />
            ),
            width: 48,
        },
        {
            key: 'platform_product',
            title: formatMessage({ defaultMessage: 'Sản phẩm hàng hóa' }),
            width: '35%',
        },
        {
            key: 'stock',
            title: formatMessage({ defaultMessage: 'Hàng hóa' }),
            width: '20%',
        },
        {
            key: 'warehouse_stock',
            title: formatMessage({ defaultMessage: 'Sản phẩm hàng hóa kho' }),
            width: '35%',
        },
        {
            key: 'actions',
            title: formatMessage({ defaultMessage: 'Thao tác' }),
            width: '10%',
            align: 'center',
        },
    ], [formatMessage, isSelectedAllCurrentPage, handleSelectionChange, variants]);

    const renderBody = useCallback(
        (list) => (
            <>
                {list.map((_variant) => (
                    <ProductStockConnectRow
                        key={`product-row-${_variant.id}`}
                        variant={_variant}
                        onLink={(id, sme_product_variant_id) => setScId({ id, sme_product_variant_id })}
                        onRemoveLink={(payload) => {
                            setRemoveConnect(true);
                            setSelectedValue((prev) => ({ ...prev, ...payload }));
                        }}
                        onLinkVariant={(id, sme_brand_id, sme_product_variant_id) => setScVariantId({ id, sme_brand_id, sme_product_variant_id })}
                        op_connector_channels={data?.op_connector_channels || []}
                        sc_stores={data?.sc_stores || []}
                        setDataCombo={setDataCombo}
                        checked={selectedRowKeys.includes(_variant.id)}
                        onToggleSelect={(checked) => {
                            const nextSelectedKeys = checked
                                ? Array.from(new Set([...selectedRowKeys, _variant.id]))
                                : selectedRowKeys.filter((id) => id !== _variant.id);
                            handleSelectionChange(nextSelectedKeys);
                        }}
                    />
                ))}
            </>
        ),
        [data?.op_connector_channels, data?.sc_stores, handleSelectionChange, selectedRowKeys]
    );

    return (
        <>
            <TableBasic
                columns={columns}
                data={variants}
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
                            count: variants.length,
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
            <ProductConnectVariantDialog
                show={!!scVariantId}
                onHide={() => setScVariantId()}
                scVariantId={scVariantId?.id}
                sme_product_variant_id={scVariantId?.sme_product_variant_id}
                sme_brand_id={scVariantId?.sme_brand_id}
            />
            <ModalCombo
                dataCombo={dataCombo}
                onHide={() => setDataCombo(null)}
            />
        </>
    )
};

export default memo(ProductStockConnectTable);