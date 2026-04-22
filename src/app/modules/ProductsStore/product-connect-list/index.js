import _ from 'lodash';
import queryString from 'querystring';
import React, { memo, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import SVG from "react-inlinesvg";
import { useIntl } from 'react-intl';
import { useLocation, useHistory } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import { Tab } from "@/ui/common";
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import ButtonAutoLink from '../products-list/filter/ButtonAutoLink';
import ProductAutoLink from '../products-list/dialog/ProductAutoLink';
import ProductAutoLinkInfo from '../products-list/dialog/ProductAutoLinkInfo';
import ProductConnectFilter from './ProductConnectFilter';
import ProductConnectListTable from './ProductConnectListTable';
import ProductStockConnectTable from './ProductStockConnectTable';
import ProductCount from './ProductCount';
import ProductStockCount from './ProductStockCount';
import Pagination from "@/ui/common/Pagination";
import { DropdownWrapper } from '@/ui/common';
import useExportFileProduct from './useExportFileProduct';
import { Spinner } from 'react-bootstrap';

export default memo(() => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const currentType = params?.type || 'product';
    const product_type = currentType === 'product' ? 1 : 2;

    const [showAutoLinkDialog, setShowAutoLinkDialog] = useState(false);
    const [showAutoLinkInfoDialog, setShowAutoLinkInfoDialog] = useState(false);
    const [paginationMeta, setPaginationMeta] = useState(null);
    const [ids, setIds] = useState([]);
    const { onExportFileProduct, loadingExportFileProduct } = useExportFileProduct();

    const { data: dataStore, loading: loadingDataStore } = useQuery(query_sc_stores_basic, {
        fetchPolicy: 'cache-and-network',
    });

    const connectKeys = currentType === 'product' ? ['product_store_connect'] : ['product_store_variant_connect'];

    const store_id = useMemo(() => {
        try {
            const store = params?.store ? parseInt(params.store, 10) : null;
            return store && !Number.isNaN(store) ? store : null;
        } catch {
            return null;
        }
    }, [params?.store]);

    const statusProduct = useMemo(() => {
        if (!params?.status) return {};
        return { status: Number(params.status) };
    }, [params?.status]);

    const statusVariant = useMemo(() => {
        if (!params?.status) return {};
        return { product_status: Number(params.status) };
    }, [params?.status]);

    const filterMapSme = useMemo(() => {
        let filter_map_sme = Number(params?.filter_map_sme);
        if (!isNaN(filter_map_sme)) {
            return filter_map_sme
        }
        return null
    }, [params?.filter_map_sme]);

    const currentChannel = params?.channel || 'shopee';
    const q = params?.name ? params.name : '';

    const statusTabs = useMemo(() => {
        if (currentType === 'product') {
            return [
                {
                    value: 'all',
                    label: (
                        <>
                            {formatMessage({ defaultMessage: 'Tất cả' })} (
                            <ProductCount
                                whereCondition={{
                                    q,
                                    connector_channel_code: currentChannel,
                                    store_id,
                                    filter_map_sme: undefined,
                                    ...statusProduct,
                                }}
                            />
                            )
                        </>
                    ),
                    isActive: () => Number.isNaN(Number(params?.filter_map_sme)),
                    onClick: () => {
                        history.push(`/product-stores/connect?${queryString.stringify(_.omit({ ...params, page: 1 }, ['filter_map_sme', 'title']))}`);
                    },
                },
                {
                    value: 3,
                    label: (
                        <>
                            {formatMessage({ defaultMessage: 'Chưa liên kết' })} (
                            <ProductCount
                                whereCondition={{
                                    q,
                                    connector_channel_code: currentChannel,
                                    store_id,
                                    filter_map_sme: 3,
                                    ...statusProduct,
                                }}
                            />
                            )
                        </>
                    ),
                    isActive: () => Number(params?.filter_map_sme) === 3,
                    onClick: () => {
                        history.push(`/product-stores/connect?${queryString.stringify({ ...params, page: 1, filter_map_sme: 3 })}`);
                    },
                },
                {
                    value: 2,
                    label: (
                        <>
                            {formatMessage({ defaultMessage: 'Đã liên kết' })} (
                            <ProductCount
                                whereCondition={{
                                    q,
                                    connector_channel_code: currentChannel,
                                    store_id,
                                    filter_map_sme: 2,
                                    ...statusProduct,
                                }}
                            />
                            )
                        </>
                    ),
                    isActive: () => Number(params?.filter_map_sme) === 2,
                    onClick: () => {
                        history.push(`/product-stores/connect?${queryString.stringify({ ...params, page: 1, filter_map_sme: 2 })}`);
                    },
                },
            ];
        }
        return [
            {
                value: 'all',
                label: (
                    <>
                        {formatMessage({ defaultMessage: 'Tất cả' })} (
                        <ProductStockCount
                            whereCondition={{
                                q,
                                connector_channel_code: currentChannel,
                                store_id,
                                filter_map_sme: undefined,
                                ...statusVariant,
                            }}
                        />
                        )
                    </>
                ),
                isActive: () => Number.isNaN(Number(params?.filter_map_sme)),
                onClick: () => {
                    setIds([]);
                    history.push(`/product-stores/connect?${queryString.stringify(_.omit({ ...params, page: 1 }, ['filter_map_sme', 'title']))}`);
                },
            },
            {
                value: 0,
                label: (
                    <>
                        {formatMessage({ defaultMessage: 'Chưa liên kết' })} (
                        <ProductStockCount
                            whereCondition={{
                                q,
                                connector_channel_code: currentChannel,
                                store_id,
                                filter_map_sme: 0,
                                ...statusVariant,
                            }}
                        />
                        )
                    </>
                ),
                isActive: () => Number(params?.filter_map_sme) === 0,
                onClick: () => {
                    setIds([]);
                    history.push(`/product-stores/connect?${queryString.stringify({ ...params, page: 1, filter_map_sme: 0 })}`);
                },
            },
            {
                value: 1,
                label: (
                    <>
                        {formatMessage({ defaultMessage: 'Đã liên kết' })} (
                        <ProductStockCount
                            whereCondition={{
                                q,
                                connector_channel_code: currentChannel,
                                store_id,
                                filter_map_sme: 1,
                                ...statusVariant,
                            }}
                        />
                        )
                    </>
                ),
                isActive: () => Number(params?.filter_map_sme) === 1,
                onClick: () => {
                    setIds([]);
                    history.push(`/product-stores/connect?${queryString.stringify({ ...params, page: 1, filter_map_sme: 1 })}`);
                },
            },
        ];
    }, [currentType, currentChannel, store_id, q, params, statusProduct, statusVariant, formatMessage, history]);

    const typeTabs = [
        {
            value: 'product',
            label: formatMessage({ defaultMessage: 'Sản phẩm' }),
            isActive: () => currentType === 'product',
            onClick: () => {
                history.push(`/product-stores/connect?${queryString.stringify(_.omit({ ...params, page: 1, type: 'product' }, ['channel', 'filter_map_sme', 'store']))}`);
            },
        },
        {
            value: 'stock',
            label: formatMessage({ defaultMessage: 'Hàng hóa' }),
            isActive: () => currentType === 'stock',
            onClick: () => {
                history.push(`/product-stores/connect?${queryString.stringify(_.omit({ ...params, page: 1, type: 'stock' }, ['channel', 'filter_map_sme', 'store']))}`);
            },
        },
    ];

    return (
        <>
            <Helmet
                titleTemplate={`${formatMessage({ defaultMessage: 'Quản lý liên kết' })} - UpS`}
                defaultTitle={`${formatMessage({ defaultMessage: 'Quản lý liên kết' })} - UpS`}
            >
                <meta name="description" content={`${formatMessage({ defaultMessage: 'Quản lý liên kết' })} - UpS`} />
            </Helmet>

            {/* Tab loại: Sản phẩm / Hàng hóa */}
            <div className="tw-mb-4">
                <Tab tabs={typeTabs} size="large" />
            </div>

            {/* Card: Hàng kênh + Hàng ô lọc  */}
            <ProductConnectFilter product_type={product_type} />

            {/* Div: Nút Liên kết tự động + Tab trạng thái + Bảng */}
            <div className="tw-mt-4 tw-bg-white tw-rounded-lg tw-shadow-sm">
                {/* Nút không stick */}
                <div className="tw-px-4 tw-pt-4">
                    <div className="tw-flex tw-gap-2 tw-items-center tw-justify-between">
                        {currentType === 'stock' && (
                            <AuthorizationWrapper keys={['product_store_connect_view']}>
                                <span className="tw-text-body tw-font-normal">
                                    <span className="tw-text-body">{formatMessage({ defaultMessage: "Đã chọn" })}: </span>
                                    <span className={(ids?.length ?? 0) > 0 ? "tw-text-primary" : "tw-text-body"}>
                                        {ids?.length ?? 0} {formatMessage({ defaultMessage: "hàng hoá" })}
                                    </span>
                                </span>
                            </AuthorizationWrapper>
                        )}

                        <div className="tw-flex tw-items-center tw-gap-3 tw-ml-auto">
                            {currentType === 'stock' && (
                                <AuthorizationWrapper keys={['product_store_connect_view']}>
                                    <DropdownWrapper
                                        variant="secondary"
                                        toggle={loadingExportFileProduct
                                            ? <Spinner animation="border" size="sm" />
                                            : formatMessage({ defaultMessage: "Xuất file" })}
                                        toggleProps={{
                                            className: "btn-elevate",
                                            disabled: loadingExportFileProduct,
                                        }}
                                        options={[
                                            {
                                                label: formatMessage({ defaultMessage: "Xuất theo bộ lọc" }),
                                                onClick: () => {
                                                    onExportFileProduct({
                                                        q,
                                                        connector_channel_code: currentChannel,
                                                        store_id,
                                                        filter_map_sme: filterMapSme,
                                                        page: paginationMeta?.page || 1,
                                                        per_page: paginationMeta?.limit || 25,
                                                        ...statusVariant,
                                                    });
                                                },
                                                className: "mb-1 d-flex",
                                                props: { disabled: loadingExportFileProduct },
                                            },
                                            {
                                                label: formatMessage({ defaultMessage: "Xuất theo tuỳ chọn" }),
                                                onClick: () => {
                                                    onExportFileProduct({
                                                        variant_ids: ids.map((item) => item?.id).filter(Boolean),
                                                    });
                                                },
                                                className: "mb-1 d-flex",
                                                props: { disabled: (ids?.length ?? 0) === 0 || loadingExportFileProduct },
                                            },
                                        ]}
                                    />
                                </AuthorizationWrapper>
                            )}

                            <AuthorizationWrapper keys={connectKeys}>
                                <ButtonAutoLink
                                    onAutoLinkProduct={() => setShowAutoLinkDialog(true)}
                                    onAutoLinkProductInfo={() => setShowAutoLinkInfoDialog(true)}
                                    product_type={product_type}
                                />
                            </AuthorizationWrapper>
                        </div>
                    </div>
                </div>
                {/* Chỉ Tab trạng thái stick */}
                <div
                    className="tw-px-4 tw-pb-4"
                    style={{
                        position: "sticky",
                        top: 60,
                        zIndex: 93,
                        background: "#fff",
                        borderRadius: "8px 8px 0 0",
                    }}
                >
                    <Tab tabs={statusTabs} />
                </div>
                {currentType === 'product' ? (
                    <ProductConnectListTable
                        onPaginationChange={setPaginationMeta}
                        hidePagination
                    />
                ) : (
                    <ProductStockConnectTable
                        onPaginationChange={setPaginationMeta}
                        hidePagination
                        ids={ids}
                        setIds={setIds}
                    />
                )}
            </div>

            {/* Pagination bên ngoài */}
            {paginationMeta && !paginationMeta.loading && (
                <div className="tw-mt-4">
                    <Pagination
                        page={paginationMeta.page}
                        totalPage={paginationMeta.totalPage}
                        limit={paginationMeta.limit}
                        totalRecord={paginationMeta.totalRecord}
                        count={paginationMeta.count}
                        loading={paginationMeta.loading}
                        basePath="/product-stores/connect"
                    />
                </div>
            )}

            <ProductAutoLink
                product_type={product_type}
                show={showAutoLinkDialog}
                onHide={() => setShowAutoLinkDialog(false)}
                dataStore={dataStore}
                loadingDataStore={loadingDataStore}
                onShowInfo={() => setShowAutoLinkInfoDialog(true)}
            />
            <ProductAutoLinkInfo
                product_type={product_type}
                show={showAutoLinkInfoDialog}
                onHide={() => setShowAutoLinkInfoDialog(false)}
                showStep1={() => setShowAutoLinkDialog(true)}
            />

            <div
                id="kt_scrolltop1"
                className="scrolltop"
                style={{ bottom: 80 }}
                onClick={() => {
                    window.scrollTo({
                        left: 0,
                        top: document.body.scrollHeight,
                        behavior: 'smooth',
                    });
                }}
            >
                <span className="svg-icon">
                    <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title={' '} />
                </span>
            </div>
        </>
    );
});
