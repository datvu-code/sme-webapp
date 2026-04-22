import { useQuery } from "@apollo/client";
import dayjs from "dayjs";
import { find } from "lodash";
import React, { Fragment, memo, useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import queryString from "querystring";
import { useIntl } from "react-intl";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import client from "../../../../../apollo";
import InfoProduct from "../../../../../components/InfoProduct";
import query_report_smeproduct_improve_GMV_pagination from "../../../../../graphql/query_report_smeproduct_improve_GMV_pagination";
import query_sme_catalog_product_variant from "../../../../../graphql/query_sme_catalog_product_variant";
import { formatNumberToCurrency } from "../../../../../utils";
import { TableBasic, Tooltip } from "../../../../../ui/common";
import ModalSmeProductConnect from "../components/ModalSmeProductConnect";

const queryGetSmeProductVariants = async (ids) => {
    if (ids?.length == 0) return [];

    const { data } = await client.query({
        query: query_sme_catalog_product_variant,
        variables: {
            where: {
                id: { _in: ids },
            },
        },
        fetchPolicy: "network-only",
    });

    return data?.sme_catalog_product_variant || [];
}

const PAGE_SIZE = 10;

const TableSmeProductImproveGmv = ({ variables, dataStore }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const [dataTable, setDataTable] = useState([]);
    const [loadingTable, setLoadingTable] = useState(false);
    const [currentVariantConnect, setCurrentVariantConnect] = useState(null);

    const limit = useMemo(() => (params?.limit ? Number(params.limit) : PAGE_SIZE), [params?.limit]);
    const page = useMemo(() => (params?.page ? Math.max(1, Number(params.page)) : 1), [params?.page]);

    const { data: dataSmeProductImproveGMV, loading: loadingSmeProductImproveGMV } = useQuery(query_report_smeproduct_improve_GMV_pagination, {
        variables: {
            ...variables,
            page,
            pageSize: limit,
        },
        fetchPolicy: "cache-and-network",
    });

    useEffect(() => {
        let isMounted = true;
        if (!dataSmeProductImproveGMV?.report_smeproduct_improve_GMV_pagination?.items?.length) {
            setDataTable([]);
            return;
        }
        const run = async () => {
            try {
                setLoadingTable(true);
                const dataMappingSmeProduct = await queryGetSmeProductVariants(dataSmeProductImproveGMV?.report_smeproduct_improve_GMV_pagination?.items?.map((product) => product?.variantId));
                if (!isMounted) return;
                const parseData = dataSmeProductImproveGMV?.report_smeproduct_improve_GMV_pagination?.items?.map((item) => {
                    const findedSmeProduct = find(dataMappingSmeProduct || [], (product) => product?.id == item?.variantId);
                    return { ...item, smeProduct: findedSmeProduct };
                });
                setDataTable(parseData);
            } catch (err) {
                if (isMounted) setDataTable([]);
            } finally {
                if (isMounted) setLoadingTable(false);
            }
        };
        run();
        return () => { isMounted = false; };
    }, [dataSmeProductImproveGMV?.report_smeproduct_improve_GMV_pagination?.items]);

    const parseAttributes = useCallback((item_attributes) => {
        let attributes = [];
        if (item_attributes && item_attributes.length > 0) {
            for (let index = 0; index < item_attributes.length; index++) {
                const element = item_attributes[index];
                attributes.push(`${element.sme_catalog_product_attribute_value?.name}`);
            }
            return attributes.join(" - ");
        }
        return null;
    }, []);

    const parseDateTime = useCallback((time_diff) => {
        return dayjs.unix(variables?.date).add(time_diff, 'day').format('DD/MM')
    }, [variables?.date]);

    const columns = [
        {
            title: 'STT',
            dataIndex: 'name',
            key: 'name',
            align: 'center',
            width: '5%',
            render: (item, record, index) => {
                return <span>{index + (page - 1) * limit + 1}</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Sản phẩm' }),
            dataIndex: 'smeProduct',
            key: 'smeProduct',
            align: 'left',
            width: '40%',
            render: (item) => {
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
                                src={item?.sme_catalog_product_variant_assets[0]?.asset_url}
                                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                onClick={() => window.open(`/report/product/${item?.id}?${queryString.stringify({type: 'warehouse'})}`, '_blank')}
                            />
                        </div>
                        <div className="w-100" style={{ display: 'flex', flexDirection: 'column' }}>
                            <InfoProduct
                                url={() => window.open(`/report/product/${item?.id}?${queryString.stringify({type: 'warehouse'})}`, '_blank')}
                                short={true}
                                name={item?.variant_full_name}
                                sku={item?.sku}
                                productOrder={true}
                            />
                            <div style={{ width: "max-content" }}>
                                {parseAttributes(item?.attributes) || ''}
                            </div>
                        </div>
                    </div>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Liên kết' }),
            dataIndex: 'id',
            key: 'id',
            align: 'center',
            width: '15%',
            render: (item, record, index) => {
                const countVariantLinked = record?.smeProduct?.sc_variant_linked?.length;

                return <span
                    className="text-primary cursor-pointer"
                    onClick={() => setCurrentVariantConnect(record?.smeProduct?.id)}
                >
                    {formatMessage({ defaultMessage: '{count} liên kết' }, { count: countVariantLinked })}
                </span>
            }
        },
        {
            title: <span>{formatMessage({ defaultMessage: 'Doanh thu ({from} - {to})' }, { from: parseDateTime(-14), to: parseDateTime(-7) })}</span>,
            dataIndex: 'totalPaid14',
            key: 'totalPaid14',
            align: 'center',
            width: '15%',
            render: (item) => {
                return <span>{formatNumberToCurrency(item)}đ</span>
            }
        },
        {
            title: <span>{formatMessage({ defaultMessage: 'Doanh thu ({from} - {to})' }, { from: parseDateTime(-6), to: parseDateTime(0) })}</span>,
            dataIndex: 'totalPaid7',
            key: 'totalPaid7',
            align: 'center',
            width: '15%',
            render: (item) => {
                return <span>{formatNumberToCurrency(item)}đ</span>
            }
        },
        {
            title: (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%" }}>
                    <span>{formatMessage({ defaultMessage: "Thay đổi" })}</span>
                    <Tooltip
                        content={formatMessage({
                            defaultMessage: "Tỷ lệ tăng trưởng Doanh số của 7 ngày gần nhất so với cùng kỳ trước đó.",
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
            render: (item) => {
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
                    <span>{item != 0 ? formatNumberToCurrency(Math.abs((item * 100).toFixed(2))) : item}%</span>
                </div>
            }
        },
    ];

    const totalRecord = dataSmeProductImproveGMV?.report_smeproduct_improve_GMV_pagination?.totalPage ?? 0;
    const totalPage = totalRecord > 0 ? Math.ceil(totalRecord / limit) : 0;
    const count = dataSmeProductImproveGMV?.report_smeproduct_improve_GMV_pagination?.items?.length ?? 0;

    return (
        <Fragment>
            {!!currentVariantConnect && (
                <ModalSmeProductConnect
                    dataStore={dataStore}
                    variantId={currentVariantConnect}
                    onHide={() => setCurrentVariantConnect(null)}
                />
            )}
            <TableBasic
                columns={columns}
                data={loadingTable || loadingSmeProductImproveGMV ? [] : dataTable}
                loading={loadingTable || loadingSmeProductImproveGMV}
                emptyMessage={
                    <div className="d-flex flex-column align-items-center justify-content-center my-10">
                        <img src={toAbsoluteUrl("/media/empty.png")} alt="" width={80} />
                        <span className="mt-4">{formatMessage({ defaultMessage: "Chưa có dữ liệu" })}</span>
                    </div>
                }
                headerStickyTop={45}
                pagination={
                    totalPage > 0
                        ? {
                              page,
                              totalPage,
                              limit,
                              totalRecord,
                              count,
                              loading: loadingTable || loadingSmeProductImproveGMV,
                              basePath: location.pathname,
                          }
                        : undefined
                }
            />
        </Fragment>
    );
};

export default memo(TableSmeProductImproveGmv);