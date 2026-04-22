import { useQuery } from "@apollo/client";
import { find } from "lodash";
import React, { Fragment, memo, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import queryString from "querystring";
import { useIntl } from "react-intl";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import client from "../../../../../apollo";
import InfoProduct from "../../../../../components/InfoProduct";
import query_report_scproductGMV from "../../../../../graphql/query_report_scproductGMV";
import query_scGetProductVariants from "../../../../../graphql/query_scGetProductVariants";
import query_scGetProductVariantAssets from "../../../../../graphql/query_scGetProductVariantAssets";
import { formatNumberToCurrency } from "../../../../../utils";
import { TableBasic, Tooltip } from "../../../../../ui/common";

const queryGetScProductVariants = async (ids, limit) => {
    if (ids?.length == 0) return [];

    const { data } = await client.query({
        query: query_scGetProductVariants,
        variables: {
            variant_ids: ids,
            per_page: limit
        },
        fetchPolicy: "network-only",
    });

    return data?.scGetProductVariants?.variants || [];
}

const queryGetScProductVariantAssets = async (product_variants) => {
    if (product_variants?.length == 0) return [];

    const { data } = await client.query({
        query: query_scGetProductVariantAssets,
        variables: { product_variants },
        fetchPolicy: "network-only",
    });

    return data?.scGetProductVariantAssets || [];
}

const TableScProductGmv = ({ variables, dataStore }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [dataTable, setDataTable] = useState([]);
    const [loadingTable, setLoadingTable] = useState(false);

    const limit = useMemo(() => (params?.limit ? Number(params.limit) : 25), [params?.limit]);
    const page = useMemo(() => (params?.page ? Math.max(1, Number(params.page)) : 1), [params?.page]);

    const { data: dataScProductGMV, loading: loadingScProductGMV } = useQuery(query_report_scproductGMV, {
        variables: {
            ...variables,
            page,
            pageSize: limit
        },
        fetchPolicy: 'cache-and-network'
    });

    useEffect(() => {
        let isMounted = true;
        if (!dataScProductGMV?.report_scproductGMV_v2?.items || dataScProductGMV?.report_scproductGMV_v2?.items?.length == 0) {
            setDataTable([])
            return;
        };

        setLoadingTable(true);
        queryGetScProductVariants(dataScProductGMV?.report_scproductGMV_v2?.items?.map(
            product => product?.scVariantId
        ), limit)
            .then(dataMappingScProduct => {
                if (!isMounted) return;

                queryGetScProductVariantAssets(dataMappingScProduct?.map(
                    product => ({
                        sc_product_id: product?.product?.id,
                        sc_variant_id: product?.id,
                        sc_product_attributes_value: product?.sc_product_attributes_value
                    })
                )).then(dataAssets => {
                    const parseData = dataScProductGMV?.report_scproductGMV_v2?.items?.map(item => {
                        const findedScProduct = find(dataMappingScProduct || [], product => product?.id == item?.scVariantId);
                        const findedStore = find(dataStore?.sc_stores || [], store => store?.id == findedScProduct?.product?.store_id);

                        return {
                            ...item,
                            store: findedStore,
                            scProduct: {
                                ...findedScProduct,
                                asset: find(dataAssets, asset => asset?.sc_variant_id == item?.scVariantId)?.asset
                            }
                        }
                    })

                    setDataTable(parseData);
                })
                    .finally(() => {
                        setLoadingTable(false);
                    })
            })
            .catch(err => {
                setDataTable([]);
            })

        return () => {
            isMounted = false;
        }
    }, [dataScProductGMV, dataStore, limit]);

    const columns = [
        {
            title: 'STT',
            dataIndex: 'name',
            key: 'name',
            align: 'center',
            width: '5%',
            render: (item, record, index) => {
                return <span>{(page - 1) * limit + index + 1}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Sản phẩm' }),
            dataIndex: 'scProduct',
            key: 'scProduct',
            align: 'left',
            width: '45%',
            render: (item, record, index) => {
                let imgOrigin = (item?.product?.productAssets || []).find(_asset => _asset?.type == 4)
                const productAsset = !!imgOrigin && !!imgOrigin.template_image_url ? imgOrigin?.sme_url : (item?.product?.productAssets || []).filter(_asset => _asset?.type == 1)[0]?.sme_url

                return (
                    <div style={{ verticalAlign: 'center', display: 'flex', flexDirection: 'row' }}>
                        <div
                            style={{
                                backgroundColor: '#F7F7FA',
                                width: 60, height: 60,
                                borderRadius: 8,
                                overflow: 'hidden',
                                minWidth: 60,
                                cursor: 'pointer'
                            }}
                            onClick={e => {
                                e.preventDefault();
                            }}
                            className='mr-6'
                        >
                            <img
                                src={item?.asset?.sme_url || productAsset}
                                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                onClick={() => window.open(`/report/product/${item?.id}?${queryString.stringify({ type: 'channel' })}`, '_blank')}
                            />
                        </div>
                        <div className="w-100" style={{ display: 'flex', flexDirection: 'column' }}>
                            <InfoProduct
                                url={() => window.open(`/report/product/${item?.id}?${queryString.stringify({ type: 'channel' })}`, '_blank')}
                                short={true}
                                name={item?.product?.name}
                                sku={item?.sku}
                                productOrder={true}
                            />
                            <div>
                                {item?.product?.productVariantAttributes?.length > 0 ? item?.name : ''}
                            </div>
                        </div>
                    </div>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Gian hàng' }),
            dataIndex: 'store',
            key: 'store',
            align: 'center',
            width: '15%',
            render: (item, record, index) => {
                return !!item ? <div className="d-flex justify-content-center align-items-center">
                    <img
                        className="mr-2"
                        src={toAbsoluteUrl(`/media/logo_${item?.connector_channel_code}.png`)}
                        style={{ width: 20, height: 20, objectFit: "contain" }}
                    />
                    <span>
                        {item?.name}
                    </span>
                </div> : '--'
            }
        },
        {
            title: (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%" }}>
                    <span>{formatMessage({ defaultMessage: "Doanh số hiệu quả" })}</span>
                    <Tooltip
                        content={formatMessage({
                            defaultMessage:
                                "Doanh số của sản phẩm đó ở tất cả các đơn hàng (không bao gồm đơn hoàn, huỷ) trong khoảng thời gian đã chọn, được thống kê dựa trên thời gian đặt hàng.",
                        })}
                    >
                        <span className="ml-2" style={{ display: "inline-flex", alignItems: "center" }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                            </svg>
                        </span>
                    </Tooltip>
                </div>
            ),
            dataIndex: 'totalPaid',
            key: 'totalPaid',
            align: 'center',
            width: '15%',
            render: (item) => {
                return <span>{formatNumberToCurrency(item)}đ</span>
            }
        },
        {
            title: (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%" }}>
                    <span>{formatMessage({ defaultMessage: "Tỷ lệ" })}</span>
                    <Tooltip
                        content={formatMessage({
                            defaultMessage:
                                "Doanh số của sản phẩm đó chia cho tổng doanh số ở tất cả các đơn hàng(không bao gồm đơn hoàn, huỷ) trong khoảng thời gian đã chọn, được thống kê dựa trên thời gian đặt hàng.",
                        })}
                    >
                        <span className="ml-2" style={{ display: "inline-flex", alignItems: "center" }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                            </svg>
                        </span>
                    </Tooltip>
                </div>
            ),
            dataIndex: 'ratio',
            key: 'ratio',
            align: 'center',
            width: '10%',
            render: (item, record, index) => {
                return <span>{item != 0 ? formatNumberToCurrency((item * 100).toFixed(2)) : item}%</span>
            }
        },
        {
            title: (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%" }}>
                    <span>{formatMessage({ defaultMessage: "Thay đổi" })}</span>
                    <Tooltip
                        content={formatMessage({
                            defaultMessage: "Thay đổi về doanh số của các sản phẩm so với khoảng thời gian trước đó (tính theo %).",
                        })}
                    >
                        <span className="ml-2" style={{ display: "inline-flex", alignItems: "center" }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-info-circle" viewBox="0 0 16 16">
                                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                            </svg>
                        </span>
                    </Tooltip>
                </div>
            ),
            dataIndex: 'increase',
            key: 'increase',
            align: 'center',
            width: '10%',
            render: (item, record) => {
                return <div className="d-flex justify-content-center align-items-center">
                    {item >= 0 ? (
                        <i
                            className={`fas fa-sort-up mr-2`}
                            style={{ color: '#00DB6D', position: 'relative', top: 3 }}
                        />
                    ) : (
                        <i
                            className={`fas fa-sort-down mr-1`}
                            style={{ color: '#FF0000', position: 'relative', top: -2 }}
                        />
                    )}
                    {item == record?.totalPaid ? (
                        <Tooltip content={formatMessage({ defaultMessage: "Tăng trưởng mới, do giá trị của kỳ trước là 0" })}>
                            <span style={{ display: "inline-flex", alignItems: "center" }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="bi bi-infinity" viewBox="0 0 18 18">
                                    <path d="M5.68 5.792 7.345 7.75 5.681 9.708a2.75 2.75 0 1 1 0-3.916ZM8 6.978 6.416 5.113l-.014-.015a3.75 3.75 0 1 0 0 5.304l.014-.015L8 8.522l1.584 1.865.014.015a3.75 3.75 0 1 0 0-5.304l-.014.015zm.656.772 1.663-1.958a2.75 2.75 0 1 1 0 3.916z" />
                                </svg>
                            </span>
                        </Tooltip>
                    ) : (
                        <span>{item != 0 ? formatNumberToCurrency(Math.abs((item * 100).toFixed(2))) : item}%</span>
                    )}
                </div>
            }
        },
    ];

    const totalPage = dataScProductGMV?.report_scproductGMV_v2?.totalPage ?? 0;
    const totalRecord = (dataScProductGMV?.report_scproductGMV_v2?.totalPage ?? 0) * limit;
    const count = dataScProductGMV?.report_scproductGMV_v2?.items?.length ?? 0;

    return (
        <Fragment>
            <TableBasic
                columns={columns}
                data={loadingTable || loadingScProductGMV ? [] : dataTable}
                loading={loadingTable || loadingScProductGMV}
                emptyMessage={
                    <div className="d-flex flex-column align-items-center justify-content-center my-10">
                        <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
                        <span className="mt-4">{formatMessage({ defaultMessage: "Chưa có dữ liệu" })}</span>
                    </div>
                }
                pagination={
                    totalPage > 0
                        ? {
                            page,
                            totalPage: totalPage > 4 ? 4 : totalPage,
                            limit,
                            totalRecord,
                            count,
                            loading: loadingTable || loadingScProductGMV,
                            basePath: location.pathname,
                        }
                        : undefined
                }
            />
        </Fragment>
    );
};

export default memo(TableScProductGmv);