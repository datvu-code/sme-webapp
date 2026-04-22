import React, { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import { formatNumberToCurrency } from '../../../../utils';
import dayjs from 'dayjs';
import queryString from 'query-string';
import { useLocation } from 'react-router-dom';
import InfoProduct from '../../../../components/InfoProduct';
import HoverImage from '../../../../components/HoverImage';
import { useQuery } from '@apollo/client';
import { queryGetScProductVariants3 } from '../Constants';
import query_mktListAllWarningVariantPrice from '../../../../graphql/query_mktListAllWarningVariantPrice';
import ModalDetailCampaignPrice2 from './ModalDetailCampaignPrice2';
import _ from 'lodash';
import { TableBasic } from '@/ui/common';

const key1 = "violation_level";
const key2 = "from_time";

const WarningPriceTableDetail = ({ dataStoreAndChannel, onPaginationChange }) => {
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { formatMessage } = useIntl();
    const [dataTable, setDataTable] = useState([]);
    const [sorts, setSort] = useState([{ field: key1, sorting: "desc" }, { field: key2, sorting: "asc" }]);

    const [limit, page] = useMemo(() => {
        return [params?.limit ? Number(params?.limit) : 25, params?.page ? Number(params?.page) : 1]
    }, [params?.limit, params?.page]);

    const channel = useMemo(() => {
        return params?.channel || ""
    }, [params?.channel])

    const name = useMemo(() => {
        return params?.name || ""
    }, [params?.name])

    const storeID = useMemo(() => {
        return (params?.store?.split(",") || [])?.filter(Boolean)?.map(s => Number(s));
    }, [params?.store]);

    const [showModalDetailCampaignPrice, setShowModalDetailCampaignPrice] = useState(null);
    const { data: warningPriceData, loading: loadingGetWarning, error, refetch: refetchWarningPrice } = useQuery(query_mktListAllWarningVariantPrice, {
        variables: {
            ...(!!channel ? { connector_channel_code: channel } : {}),
            page: page,
            per_page: limit,
            ...(!!name ? { search_keyword: name } : {}),
            ...(!!storeID ? { store_ids: storeID } : {}),
            sorts: sorts
        }
    });

    const totalRecord = warningPriceData?.mktWarningVariantPriceAggregate?.count || 0;
    const count = warningPriceData?.mktListAllWarningVariantPrice?.length;

    const combinationVariant = (variant) => {
        const result = [];
        const _sc_product_attributes_value = variant?.sc_product_attributes_value ? JSON.parse(variant?.sc_product_attributes_value) : [];
        const _sc_product_variant_attr = variant?.product?.productVariantAttributes || [];
        const _variantAttributeValue = variant?.product?.variantAttributeValues?.filter(v => {
            return _sc_product_attributes_value.includes(v.ref_index);
        }) || [];
        _variantAttributeValue.forEach(variant_attr_value => {
            _sc_product_variant_attr.forEach(variant_attr => {
                if (variant_attr_value.sc_variant_attribute_id == variant_attr.id) {
                    result.push(variant_attr_value.value);
                }
            });
        });
        return result.join(' - ');
    };

    useEffect(() => {
        const list = warningPriceData?.mktListAllWarningVariantPrice;
        if (!list?.length) {
            setDataTable([]);
            return;
        }
        const scVariantIds = list.map(row => row?.sc_variant_id);
        (async () => {
            const scVariants = await queryGetScProductVariants3(scVariantIds);
            setDataTable(list.map(v => {
                const variant = scVariants?.find(sv => sv?.id == v?.sc_variant_id);
                if (!variant) return { ...v, _rowKey: `${v.sc_variant_id}_${v.store_id}_${v.from_time}` };
                let _asset = null;
                const productId = variant?.product?.id;
                try {
                    const _sc_product_attributes_value = JSON.parse(variant.sc_product_attributes_value);
                    const _variantAttributeValue = variant?.product?.variantAttributeValues?.find(av => {
                        return av.scVariantValueAssets?.length > 0 && _sc_product_attributes_value.some(ref => ref == av.ref_index);
                    });
                    if (!!_variantAttributeValue) {
                        _asset = _variantAttributeValue.scVariantValueAssets[0];
                    }
                } catch (e) { }
                try {
                    if (!_asset) {
                        const sorted = _.sortBy(variant?.product?.productAssets || [], 'position');
                        if (!!sorted?.length) {
                            _asset = sorted[0];
                        }
                    }
                } catch (e) { }

                return {
                    ...v,
                    variant_asset: _asset?.sme_url,
                    variant_name_attr: combinationVariant(variant),
                    productId,
                    _rowKey: v.id ?? `${v.sc_variant_id}_${v.store_id}_${v.from_time}`,
                };
            }));
        })();
    }, [warningPriceData?.mktListAllWarningVariantPrice]);

    const onSort = (key, c1, c2) => {
        const sort = sorts.find(s => s?.field === key);
        const _sorts = sorts.filter(s => s?.field !== key);
        if (!sort) _sorts.push({ field: key, sorting: c1 });
        else if (sort?.sorting === c2) _sorts.push({ field: key, sorting: c1 });
        setSort(_sorts);
    };

    const columns = useMemo(() => [
        {
            title: <div className='d-flex' style={{ alignItems: "center" }}>{formatMessage({ defaultMessage: 'Hàng hoá' })} {loadingGetWarning && <CircleProgress />}</div>,
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: '30%',
            render: (_item, record) => {
                return <div style={{ verticalAlign: 'top', display: 'flex', flexDirection: 'row' }}>
                    <div style={{
                        backgroundColor: '#F7F7FA',
                        width: 40, height: 40,
                        borderRadius: 8,
                        overflow: 'hidden',
                        minWidth: 40
                    }} className='tw-mr-2' >
                        {!!record?.variant_asset && <HoverImage
                            placement="right"
                            defaultSize={{ width: 40, height: 40 }}
                            size={{ width: 320, height: 320 }}
                            url={record?.variant_asset}
                        />}
                    </div>
                    <div>
                        <InfoProduct
                            name={record?.warningVariant?.name}
                            short={true}
                            sku={record?.warningVariant?.sku}
                            url={`/product-stores/edit/${record?.productId}`}
                        />
                        <p style={{ fontSize: 12 }} className="text-secondary-custom">{record?.variant_name_attr}</p>
                    </div>
                </div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Gian hàng' }),
            dataIndex: 'store_id',
            key: 'store',
            align: 'center',
            width: '10%',
            render: (_item, record) => {
                const storeId = record?.store_id;
                const store = dataStoreAndChannel?.sc_stores?.find(item => item?.id == storeId);
                const channel = dataStoreAndChannel?.op_connector_channels?.find(item => item?.code == store?.connector_channel_code);
                return <div className='tw-flex tw-items-center'> <img src={channel?.logo_asset_url} style={{ width: 20, height: 20, marginRight: 8 }} alt="" /> <p> {store?.name} </p></div>;
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Giá tối thiểu' }),
            dataIndex: 'min_price',
            key: 'min_price',
            align: 'center',
            width: '10%',
            render: (_item, record) => {
                return <span>{formatNumberToCurrency(_item)}đ</span>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Giá cuối' }),
            dataIndex: 'apply_campaign_price',
            key: 'apply_campaign_price',
            align: 'center',
            width: '10%',
            render: (_item, record) => {
                return <span>{formatNumberToCurrency(_item)}đ</span>
            }
        },
        {
            title: <div className='d-flex' style={{ justifyContent: "center", alignItems: "center" }}>
                {formatMessage({ defaultMessage: 'Mức vi phạm' })}
                <div className='ml-2'>
                    <div className='d-flex cursor-pointer' style={{ height: "12px" }}
                        onClick={() => {
                            if (loadingGetWarning) return
                            onSort(key1, "asc", "desc")
                        }}>
                        <Up fill={(sorts.some(s => s?.field === key1 && s?.sorting === "asc")) ? "#ff5629" : "#959595"} /></div>
                    <div className='d-flex cursor-pointer' style={{ height: "12px" }}
                        onClick={() => {
                            if (loadingGetWarning) return
                            onSort(key1, "desc", "asc")
                        }}>
                        <Down fill={(sorts.some(s => s?.field === key1 && s?.sorting === "desc")) ? "#ff5629" : "#959595"} /></div>
                </div>
            </div>,
            dataIndex: 'price',
            key: 'price',
            align: 'center',
            width: '15%',
            render: (_item, record) => {
                return <span>{record?.min_price ? ((record?.apply_campaign_price - record?.min_price) / record?.min_price * 100).toFixed(1) : 0}%</span>;
            }
        }, {
            title: <div className='d-flex' style={{ justifyContent: "center", alignItems: "center" }}>
                {formatMessage({ defaultMessage: 'Khung giờ vi phạm' })}
                <div className='ml-2'>
                    <div className='d-flex cursor-pointer' style={{ height: "12px" }}
                        onClick={() => {
                            if (loadingGetWarning) return
                            onSort(key2, "asc", "desc")
                        }}
                    ><Up fill={(sorts.some(s => s?.field === key2 && s?.sorting === "asc")) ? "#ff5629" : "#959595"} /></div>
                    <div className='d-flex cursor-pointer' style={{ height: "12px" }}
                        onClick={() => {
                            if (loadingGetWarning) return
                            onSort(key2, "desc", "asc")
                        }}> <Down fill={(sorts.some(s => s?.field === key2 && s?.sorting === "desc")) ? "#ff5629" : "#959595"} /></div>
                </div>
            </div>,
            dataIndex: 'from_time',
            key: 'from_time',
            align: 'center',
            width: '15%',
            render: (_item, record) => {
                return <div><div>{dayjs(record.from_time).format('DD/MM/YYYY HH:mm')}-</div><div>{dayjs(record.to_time).format('DD/MM/YYYY HH:mm')}</div></div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Chương trình' }),
            dataIndex: 'total_warning_price',
            key: 'total_warning_price',
            align: 'center',
            width: '12%',
            render: (_item, record) => {
                return <span className='text-primary cursor-pointer'
                    onClick={() => {
                        setShowModalDetailCampaignPrice(record)
                    }}>
                    {record?.warningVariantCampaigns?.length || 0}&nbsp; {formatMessage({ defaultMessage: 'chương trình' })}</span>
            }
        },

    ], [dataStoreAndChannel, sorts, loadingGetWarning, formatMessage]);

    const pagination = useMemo(() => ({
        page,
        totalPage: Math.ceil(totalRecord / limit) || 0,
        loading: loadingGetWarning,
        limit,
        totalRecord,
        count: count ?? 0,
        basePath: location.pathname,
        showOptions: true,
    }), [page, limit, totalRecord, loadingGetWarning, count, location.pathname]);

    useEffect(() => {
        if (typeof onPaginationChange === 'function') {
            onPaginationChange(pagination);
        }
    }, [onPaginationChange, pagination]);

    const getRowKey = (record) => record.id ?? record._rowKey ?? `${record.sc_variant_id}_${record.store_id}_${record.from_time}`;

    return (
        <div className="tw-w-full">
            <TableBasic
                columns={columns}
                data={dataTable}
                rowKey={getRowKey}
                tableLayout="auto"
                loading={loadingGetWarning}
                error={!!error}
                refetch={refetchWarningPrice}
                emptyMessage={formatMessage({ defaultMessage: 'Không có hàng hoá nào bị cảnh báo' })}
            />
            {!!showModalDetailCampaignPrice && (
                <ModalDetailCampaignPrice2
                    currentVariantData={showModalDetailCampaignPrice}
                    onHide={() => setShowModalDetailCampaignPrice(null)}
                />
            )}
        </div>
    );
}

export default WarningPriceTableDetail

const Up = ({ fill = "#959595" }) => <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill={fill} className="bi bi-caret-up-fill" viewBox="0 0 16 16">
    <path d="m7.247 4.86-4.796 5.481c-.566.647-.106 1.659.753 1.659h9.592a1 1 0 0 0 .753-1.659l-4.796-5.48a1 1 0 0 0-1.506 0z" />
</svg>;

const Down = ({ fill = "#959595" }) => <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill={fill} className="bi bi-caret-down-fill" viewBox="0 0 16 16">
    <path d="M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z" />
</svg>;

const CircleProgress = () => {
    return (
        <div className="circle-progress ml-1 h-15px">
            <div className="rotate-ifinite w-15px h-15px" />
        </div>
    );
};