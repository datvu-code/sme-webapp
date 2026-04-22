// React bootstrap table next =>
// DOCS: https://react-bootstrap-table.github.io/react-bootstrap-table2/docs/
// STORYBOOK: https://react-bootstrap-table.github.io/react-bootstrap-table2/storybook/index.html
import React, { useEffect, useMemo, useRef, useState, memo } from "react";
import { Checkbox } from "../../../../ui/common/Checkbox";
import { useMutation, useQuery } from "@apollo/client";
import ModalInventoryExport from './components/ModalInventoryExport'
import { useHistory, useLocation } from "react-router-dom";
import queryString from 'querystring'
import { useProductsUIContext } from "../ProductsUIContext";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import Card from "../../../../ui/common/Card";
import Tab from "../../../../ui/common/Tab";
import Button from "../../../../ui/common/Button";
import DropdownWrapper from "../../../../ui/common/Dropdown";
import { ReSelectStandalone, Tooltip as CommonTooltip } from "../../../../ui/common";
import { SortDownIcon, SortUpIcon, InfoCircleLineIcon } from "../../Order/order-list-batch/icons";
import { formatNumberToCurrency } from "../../../../utils";
import query_sme_catalog_inventories_sum_value from "../../../../graphql/query_sme_catalog_inventories_sum_value";
import mutate_ScUpdateManualProductVariantInventory from "../../../../graphql/mutate_ScUpdateManualProductVariantInventory";
import client from "../../../../apollo";
import ModalCombo from "../products-list/dialog/ModalCombo";
import ModalProductConnectVariant from "../products-list/dialog/ModalProductConnectVariant";
import { useToasts } from "react-toast-notifications";
import { HomeOutlined, AddShoppingCartOutlined, AssignmentTurnedInOutlined, LocalShippingOutlined, WarningTwoTone, HistoryRounded, ChevronRightOutlined, LayersOutlined } from "@material-ui/icons";
import { useIntl } from "react-intl";
import { TableBasic } from '../../../../ui/common/TableBasic';
import { Link } from 'react-router-dom'
import InfoProduct from "../../../../components/InfoProduct";
import InfoTicketDialog from "./dialog/InfoTicketDialog";
import DetailsVariantUnit from "./dialog/DetailsVariantUnit";
import LoadingDialog from "../../ProductsStore/product-new/LoadingDialog";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import query_inventoryCountTab from "../../../../graphql/query_inventoryCountTab";
import query_userListInventoryItems from "../../../../graphql/query_userListInventoryItems";
import query_sme_catalog_product_variant_stock from "../../../../graphql/query_sme_catalog_product_variant_stock";
import { useSelector } from "react-redux";
import WarehouseBillList from "./dialog/WarehouseBillList";
import query_smeWarehouse from "../../../../graphql/query_smeWarehouse";

const queryGetSmeProductVariants = async (ids) => {
    if (ids?.length == 0) return [];

    const { data } = await client.query({
        query: query_sme_catalog_product_variant_stock,
        variables: {
            where: {
                id: { _in: ids },
            },
        },
        fetchPolicy: "network-only",
    });

    return data?.sme_catalog_product_variant || [];
}

const querySmeStores = async (ids) => {
    if (ids?.length == 0) return [];

    const { data } = await client.query({
        query: query_smeWarehouse,
        variables: {
            where: {
                id: { _in: ids },
            },
        },
        fetchPolicy: "network-only",
    });

    return data?.smeWarehouse?.data || [];
}

function ProductsStockTable({ showUpdatePrice, showUpdateStockWarning, onDelete, onHide, onShow, onCreateMutilTag, filterSectionRef, stickyHeaderTop }) {
    const params = queryString.parse(useLocation().search.slice(1, 100000))
    const { ids, setIds } = useProductsUIContext();
    const history = useHistory()
    const [count, setCount] = useState(null)
    const [dataCombo, setDataCombo] = useState(null);
    const [currentProductVariantLinked, setCurrentProductVariantLinked] = useState(null);
    const [sort, setSort] = useState('DESC');
    const [openModalInventory, setOpenModalInventory] = useState(false)
    const { addToast } = useToasts();
    const [currentSku, setCurrentSku] = useState(null);
    const [showDetailWhBill, setShowDetailWhBill] = useState(null);
    const [currentSmeWarehouse, setCurrentSmeWarehouse] = useState(null);
    const [openDetailVariantUnit, setOpenDetailVariantUnit] = useState(false);
    const [variblesGetUnit, setVariblesGetUnit] = useState({});
    const [itemInventory, setItemInventory] = useState([]);
    const user = useSelector((state) => state.auth.user);
    const { formatMessage } = useIntl()

    useMemo(
        () => {
            setSort(params?.sort ?? 'DESC')
        }, [params?.sort]
    );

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
    }, [params.page])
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
    let type = useMemo(() => {
        if (!params.type) {
            return {}
        }
        if (params.type == 'near_out_stock') {
            return { is_near_out_stock: { _eq: 1 } }
        }
        if (params.type == 'out_stock') {
            return { is_out_stock: { _eq: 1 } }
        }
        if (params.type == 'stocking') {
            return { is_out_stock: { _eq: 0 } }
        }
        if (params.type == 'stock_preallocate') {
            return { stock_preallocate: { _gt: 0 } }
        }
        return {}
    }, [params.type]);

    let brands = useMemo(() => {
        if (!params?.brands) return null
        return +params?.brands
    }, [params?.brands])

    let status = useMemo(() => {
        if (!params.type) {
            return {}
        }
        if (params.type == 'near_out_stock') {
            return { status: 'near_out_stock' }
        }
        if (params.type == 'out_stock') {
            return { status: 'out_stock' }
        }
        if (params.type == 'stocking') {
            return { status: 'stocking' }
        }
        if (params.type == 'stock_preallocate') {
            return { status: 'preallocate' }
        }
        return {}
    }, [params.type]);

    const optionOrderBy = [
        {
            value: 'stock_actual',
            label: formatMessage({ defaultMessage: 'Tồn thực tế' })
        },
        {
            value: 'stock_available',
            label: formatMessage({ defaultMessage: 'Tồn sẵn bán' })
        },
        {
            value: 'sku',
            label: formatMessage({ defaultMessage: 'SKU hàng hoá' })
        },
        {
            value: 'variant_full_name',
            label: formatMessage({ defaultMessage: 'Tên hàng hoá' })
        }
    ]

    const [orderBy, setOrderBy] = useState(optionOrderBy[0]);

    useMemo(
        () => {
            setOrderBy(optionOrderBy.find(element => element.value == params?.order_by) ?? optionOrderBy[0])
        }, [params?.order_by]
    );

    const variable = useMemo(() => {
        return {
            ...(!!params?.warehouseid ? {
                wareshouseId: +params?.warehouseid
            } : {}),
            ...(!!params?.category ? {
                catalog_category_ids: params?.category?.split(',')?.map(item => +item)
            } : {}),
            ...(!!params?.name ? {
                searchText: params.name.trim().replace(/%/g, ' '),
            } : {}),
            ...(!!params?.status ? {
                is_product_status: 1
            } : {}),
            ...(!!params?.products_status ? {
                product_status_id: +params?.products_status
            } : {}),
            ...(!!params?.typeProduct ? {
                type: params?.typeProduct == 'manual' ? 'normal' : (params?.typeProduct == 'is_multi_unit' ? 'multi_unit' : params?.typeProduct)
            } : {}),
            ...(!!params?.brands ? {
                sme_brand_id: brands
            } : {}),
        }
    }, [params?.category, params?.warehouseid, params.name, type, params.type, params?.typeProduct, params?.status, params?.products_status, brands, params?.brands])

    const { data: dataTotal, loading: loadingDataTotal } = useQuery(query_sme_catalog_inventories_sum_value, {
        variables: variable,
        fetchPolicy: 'no-cache',
        onCompleted: (data) => {
            setCount({
                ...count,
                sumAvailable: data.inventorySumValuActual?.sum_price,
                sumSum: data.inventorySumValuActual?.sum_stock,
            })
        }
    });

    const { data: dataTab, loading: loadingDataTab } = useQuery(query_inventoryCountTab, {
        variables: variable,
        fetchPolicy: 'cache-and-network',
        onCompleted: (data) => {
            setCount({
                ...count,
                all: data?.inventoryCountTab?.total_count,
                nearOutStock: data?.inventoryCountTab?.near_out_stock,
                outStock: data?.inventoryCountTab?.out_stock,
                countStockPreallocate: data?.inventoryCountTab?.stock_preallocate,
                inStock: data?.inventoryCountTab?.in_stock
            })
        }
    });

    const { data: dataInventory, loading, error, refetch } = useQuery(query_userListInventoryItems, {
        variables: {
            ...variable,
            limit,
            offset: (page - 1) * limit,
            ...status,
            sort: sort,
            order_by: orderBy?.value
        },
        fetchPolicy: 'cache-and-network',
        onCompleted: async (data) => {
            if (data?.userListInventoryItems?.data?.length > 0) {
                const dataSmeVariants = await queryGetSmeProductVariants(data?.userListInventoryItems?.data?.map(item => item?.variant_id))
                const dataWarehouse = await querySmeStores(data?.userListInventoryItems?.data?.map(item => item?.sme_store_id))
                console.log(dataWarehouse)
                const mockInventory = data?.userListInventoryItems?.data?.map(item => {
                    return {
                        ...item,
                        variant: dataSmeVariants?.find(_v => _v?.id == item?.variant_id),
                        sme_store: dataWarehouse?.find(wh => wh?.id == item?.sme_store_id)
                    }
                })
                setItemInventory({ sme_catalog_inventory_items: mockInventory })
            } else {
                setItemInventory([])
            }
        }
    })

    let totalRecord = useMemo(() => {
        if (!params.type) {
            return count?.all
        }
        if (params.type == 'near_out_stock') {
            return count?.nearOutStock
        }
        if (params.type == 'out_stock') {
            return count?.outStock
        }
        if (params.type == 'stocking') {
            return count?.inStock
        }
        if (params.type == 'stock_preallocate') {
            return count?.countStockPreallocate
        }
    }, [params?.type, count])
    let totalPage = Math.ceil(totalRecord / limit)

    const isSelectAll = ids.length > 0 && ids.filter(x => {
        return itemInventory?.sme_catalog_inventory_items?.filter(id => id?.sme_store_id == x.sme_store_id)?.some(pro => pro?.variant?.id === x?.variant?.id);
    })?.length == itemInventory?.sme_catalog_inventory_items?.length;

    const _attributes = (product) => {

        let attributes = [];
        if (product?.variant?.attributes && product?.variant?.attributes.length > 0) {
            for (let index = 0; index < product?.variant?.attributes.length; index++) {
                const element = product?.variant?.attributes[index];
                attributes.push(`${element.sme_catalog_product_attribute_value?.name}`);

            }
            return attributes.join(' - ');
        }
        return null
    }

    const columns = [
        {
            title: (
                <div className="d-flex align-items-center">
                    <Checkbox
                        size="checkbox-sm"
                        isSelected={isSelectAll}
                        onChange={() => {
                            if (isSelectAll) {
                                setIds(ids.filter(x => {
                                    return !itemInventory?.sme_catalog_inventory_items?.filter(id => id?.sme_store_id == x.sme_store_id).some(pro => pro?.variant?.id === x?.variant?.id);
                                }));
                            } else {
                                const tempArray = [...ids];
                                (itemInventory?.sme_catalog_inventory_items || []).forEach(_pro => {
                                    if (_pro && !ids.filter(id => id?.sme_store_id == _pro.sme_store_id).some(item => item?.variant?.id === _pro?.variant?.id)) {
                                        tempArray.push(_pro);
                                    }
                                });
                                setIds(tempArray);
                            }
                        }}
                        title="SKU"
                    />
                </div>
            ),
            dataIndex: 'sku',
            key: 'sku',
            align: 'left',
            width: 280,
            fixed: 'left',
            render: (item) => {
                return (
                    <div className='d-flex align-items-center'>
                        <Checkbox
                            size="checkbox-sm"
                            title=""
                            isSelected={ids?.filter(id => id?.sme_store_id == item.sme_store_id)?.some(_id => _id.variant_id == item.variant_id)}
                            onChange={() => {
                                if (ids?.filter(id => id?.sme_store_id == item.sme_store_id)?.some(_id => _id.variant_id == item.variant_id)) {
                                    setIds(prev => prev.filter(_id => {
                                        if (_id?.sme_store_id == item.sme_store_id) {
                                            return _id?.variant_id != item?.variant_id;
                                        }
                                        return _id;
                                    }));
                                } else {
                                    setIds(prev => prev.concat([item]));
                                }
                            }}
                        />
                        <div className='d-flex ml-2'>
                            <Link style={{ color: 'black' }} to={`/products/${item?.variant?.is_combo == 1 ? 'edit-combo/' + item.product_id : item?.variant?.attributes?.length > 0 ? 'stocks/detail/' + item?.variant?.id : 'edit/' + item?.product_id}`} target="_blank" >
                                <InfoProduct
                                    sku={item?.variant?.sku}
                                // isSingle
                                />
                            </Link>

                        </div>
                    </div>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Hàng hóa' }),
            dataIndex: 'product',
            key: 'product',
            align: 'left',
            width: 250,
            render: (item) => {
                return (
                    <>
                        <div className='d-flex align-items-center'>
                            <OverlayTrigger
                                overlay={
                                    <Tooltip title='#1234443241434'>
                                        <div style={{
                                            backgroundColor: '#F7F7FA',
                                            width: 160, height: 160,
                                            borderRadius: 4,
                                            overflow: 'hidden',
                                            minWidth: 160
                                        }} className='mr-2' >
                                            {
                                                !!item?.asset_url && <img src={item?.asset_url}
                                                    style={{ width: 160, height: 160, objectFit: 'contain' }} />
                                            }
                                        </div>
                                    </Tooltip>
                                }
                            >
                                <Link to={!item?.variant?.attributes?.length > 0 ? `/products/${item?.variant?.is_combo == 1 ? 'edit-combo' : 'edit'}/${item?.product_id}` : `/products/stocks/detail/${item?.variant?.id}`} target="_blank">
                                    <div style={{
                                        backgroundColor: '#F7F7FA',
                                        width: 20, height: 20,
                                        borderRadius: 4,
                                        overflow: 'hidden',
                                        minWidth: 20
                                    }} className='mr-2' >
                                        {
                                            !!item?.asset_url && <img src={item?.asset_url}
                                                style={{ width: 20, height: 20, objectFit: 'contain' }} />
                                        }
                                    </div>
                                </Link>
                            </OverlayTrigger>
                            <div>
                                <div className='d-flex'>
                                    <InfoProduct
                                        name={item?.variant?.sme_catalog_product?.name}
                                        isSingle
                                        url={!item?.variant?.attributes?.length ? `/products/${item?.is_combo == 1 ? 'edit-combo' : 'edit'}/${item.product_id}` : `/products/stocks/detail/${item?.variant?.id}`}
                                    />
                                </div>
                            </div>
                        </div>
                        {!!_attributes(item) && <div className='mt-2'><span className='text-secondary-custom font-weight-normal fs-12'>{_attributes(item)}</span></div>}
                    </>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: 'ĐVT' }),
            dataIndex: 'variant_unit',
            key: 'variant_unit',
            align: 'left',
            width: 100,
            render: (item) => {
                return (
                    <div>{item || '--'}</div>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Trạng thái' }),
            dataIndex: 'variant_status',
            key: 'variant_status',
            align: 'left',
            width: 100,
            render: (record) => {
                let typeProducts = "";
                if (params?.status) {
                    let words = record?.split(" ")

                    for (let i = 0; i < words?.length; i++) {
                        typeProducts += words[i][0].toUpperCase();
                    }
                }
                return (
                    <>
                        {!params?.status && <div>Mới</div>}
                        {!!params?.status && <div>{typeProducts}</div>}
                    </>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Loại' }),
            dataIndex: 'type',
            key: 'type',
            align: 'left',
            width: 100,
            render: (item, record) => {
                return (
                    <div>{!!item?.is_multi_unit ?
                        <span onClick={() => {
                            setVariblesGetUnit({ id: record?.sme_catalog_product_id, name: record?.attributes[0]?.sme_catalog_product_attribute_value?.name })
                            setOpenDetailVariantUnit(true)
                        }} style={{ cursor: 'pointer', color: "#1F59AF" }}>Nhiều ĐVT</span> :
                        item?.is_combo ? <span style={{ color: "#FE5629", cursor: 'pointer' }} onClick={() => setDataCombo(record?.product?.variant?.combo_items)}
                        >Combo</span> :
                            formatMessage({ defaultMessage: "Thường" })}</div>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Tồn kho thực tế' }),
            dataIndex: 'stock_actual',
            key: 'stock_actual',
            width: 150,
            align: 'left',
            render: (item) => {
                return <b>{formatNumberToCurrency(item)}</b>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Tồn kho tạm giữ' }),
            dataIndex: 'stock_allocated',
            key: 'stock_allocated',
            width: 150,
            align: 'left',
            render: (item, record) => {
                return <div className="d-flex align-items-center">
                    <b className="mr-2">{formatNumberToCurrency(item)}</b>
                    <svg
                        onClick={() => {
                            setShowDetailWhBill({
                                show: true,
                                idVariant: record?.product?.variant?.id,
                                sme_store_id: record?.sku?.sme_store_id,
                                sme_store_name: record?.sku?.sme_store?.name,
                                stock_allocated: item,
                                skuVariant: record?.product?.variant?.sku,
                            })
                        }}
                        xmlns="http://www.w3.org/2000/svg" color="#ff5629" width="18" height="18" fill="currentColor" className="cursor-pointer bi bi-file-earmark-text" viewBox="0 0 16 16"
                    >
                        <path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1h-5zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5z" />
                        <path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5L9.5 0zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5z" />
                    </svg>
                </div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Tồn dự trữ' }),
            dataIndex: 'stock_reserve',
            key: 'stock_reserve',
            width: 120,
            align: 'left',
            render: (item, record) => {
                return <div className="d-flex align-items-center">
                    <b className="mr-2">{formatNumberToCurrency(item)}</b>
                    <svg
                        onClick={() => {
                            setCurrentSku(record?.product?.variant?.sku);
                            setCurrentSmeWarehouse({
                                name: record?.sku?.sme_store?.name,
                                sme_store_id: record?.sku?.sme_store_id
                            });
                        }}
                        xmlns="http://www.w3.org/2000/svg" color="#ff5629" width="18" height="18" fill="currentColor" className="cursor-pointer bi bi-file-earmark-text" viewBox="0 0 16 16"
                    >
                        <path d="M5.5 7a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1h-5zM5 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5z" />
                        <path d="M9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.5L9.5 0zm0 1v2A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5z" />
                    </svg>
                </div>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Tồn kho sẵn sàng bán' }),
            dataIndex: 'stock_available',
            key: 'stock_available',
            width: 200,
            align: 'left',
            render: (item) => {
                return <b>{formatNumberToCurrency(item)}</b>
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Tồn kho đang vận chuyển' }),
            dataIndex: 'stock_shipping',
            key: 'stock_shipping',
            width: 200,
            align: 'left',
            render: (item) => {
                return <b>{formatNumberToCurrency(item)}</b>
            }
        },
        // {
        //     title: formatMessage({ defaultMessage: 'Tồn đang hoàn về' }),
        //     dataIndex: 'stock_returning',
        //     key: 'stock_returning',
        //     width: 200,
        //     align: 'left',
        //     render: (item) => {
        //         return <b>{formatNumberToCurrency(item)}</b>
        //     }
        // },
        {
            title: formatMessage({ defaultMessage: 'Cảnh báo tồn hàng hóa' }),
            dataIndex: 'stock_warning',
            key: 'stock_warning',
            width: 200,
            align: 'left',
            render: (item) => {
                return <b>{typeof item == 'number' ? formatNumberToCurrency(item) : '--'}</b>
            }
        },
        {
            title: <div className="d-flex align-items-center">
                {formatMessage({ defaultMessage: 'Tạm ứng' })}
                <OverlayTrigger
                    overlay={
                        <Tooltip title='#1234443241434'>
                            {formatMessage({ defaultMessage: 'Số lượng tồn kho tạm ứng được sử dụng để đảm bảo có thể xử lý đơn hàng khi tồn thực tế không đủ trong kho' })}
                        </Tooltip>
                    }
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="ml-2 bi bi-info-circle" viewBox="0 0 16 16">
                        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                        <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                    </svg>
                </OverlayTrigger>
            </div>,
            dataIndex: 'stock_preallocate',
            key: 'stock_preallocate',
            width: 120,
            align: 'left',
            render: (item) => {
                return <b>{formatNumberToCurrency(item)}</b>
            }
        },
        ((!user?.is_subuser || user?.permissions?.includes('finance_cost_price_manage_view')) && {
            title: formatMessage({ defaultMessage: 'Giá vốn' }),
            dataIndex: 'cost',
            key: 'cost_price',
            width: 120,
            align: 'left',
            render: (item) => {
                return (
                    <div className='d-flex align-items-center'>
                        <span>{typeof item?.price == 'number' ? formatNumberToCurrency(item?.cost_price) + ' đ' : '--'}</span>
                    </div>
                )
            }
        }),
        {
            title: formatMessage({ defaultMessage: 'Giá bán' }),
            dataIndex: 'cost',
            key: 'cost',
            width: 120,
            align: 'left',
            render: (item) => {
                return (
                    <OverlayTrigger
                        overlay={
                            <Tooltip title=''>
                                <div className='d-flex flex-column align-items-start'>
                                    <p style={{ marginBottom: 1, marginTop: 2 }} ><b> {formatMessage({ defaultMessage: 'Giá bán' })}: {typeof item?.price == 'number' ? formatNumberToCurrency(item?.price) + ' đ' : '--'}</b></p>
                                    <p style={{ marginBottom: 1, marginTop: 2 }} >{formatMessage({ defaultMessage: 'Giá bán tối thiểu' })}: {typeof item?.price_minimum == 'number' ? formatNumberToCurrency(item?.price_minimum) + ' đ' : '--'}</p>
                                </div>
                            </Tooltip>
                        }
                    >
                        <div className='d-flex align-items-center cursor-pointer'>
                            <span>{typeof item?.price == 'number' ? formatNumberToCurrency(item?.price) + ' đ' : '--'}</span>
                        </div>
                    </OverlayTrigger>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Kho' }),
            dataIndex: 'warehouse',
            key: 'warehouse',
            width: 130,
            align: 'left',
            render: (item) => {
                return item;
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Nhãn hàng' }),
            dataIndex: 'brand',
            key: 'brand',
            width: 160,
            align: 'left',
            render: (item) => {
                return item;
            }
        },
    ];

    const dataTable = useMemo(() => {
        return itemInventory?.sme_catalog_inventory_items?.map(product => {

            return {
                attributes: product?.variant?.attributes,
                sku: product,
                sme_store_id: product?.sme_store_id,
                sme_brand_id: product?.variant?.sme_brand_id,
                main_variant_id: product?.variant?.variant_unit?.main_variant_id,
                product: {
                    is_combo: product?.variant?.is_combo,
                    asset_url: product?.variant?.sme_catalog_product_variant_assets[0]?.asset_url || '',
                    product_id: product?.product_id,
                    variant: product?.variant,
                    name: product?.variant?.sme_catalog_product?.name,
                    comboItem: product?.variant?.combo_items,
                },
                type: {
                    is_multi_unit: !!product?.variant?.is_multi_unit,
                    is_combo: !!product?.variant?.is_combo
                },
                stock_actual: product?.stock_actual,
                stock_allocated: product?.stock_allocated,
                stock_reserve: product?.stock_reserve,
                sme_catalog_product_id: product?.variant?.sme_catalog_product?.id,
                stock_available: product?.stock_available,
                stock_shipping: product?.stock_shipping,
                stock_warning: product?.variant?.stock_warning,
                stock_returning: product?.stock_returning,
                stock_preallocate: product?.stock_preallocate,
                cost: product?.variant,
                warehouse: product?.sme_store?.name,
                brand: product?.variant?.sme_brand?.name,
                variant_id: product?.variant_id,
                product_id: product?.product_id,
                variant_unit: product?.variant?.unit,
                variant_status: product?.variant?.product_status_name
            }
        })

    }, [itemInventory])

    const [updateManualProduct, { loading: loadingUpdateManualProduct }] = useMutation(mutate_ScUpdateManualProductVariantInventory, {
        refetchQueries: ['sme_catalog_inventory_items'],
        onCompleted: () => {
            setIds([])
        }
    })

    return (
        <>
            <LoadingDialog show={loadingUpdateManualProduct} />
            {openDetailVariantUnit && <DetailsVariantUnit
                data={variblesGetUnit}
                show={openDetailVariantUnit} onHide={() => setOpenDetailVariantUnit(false)} />}
            {!!currentSku && <InfoTicketDialog
                skuVariant={currentSku}
                currentSmeWarehouse={currentSmeWarehouse}
                onHide={() => {
                    setCurrentSku(null)
                    setCurrentSmeWarehouse(null);
                }}
            />}
            {!!showDetailWhBill?.show && <WarehouseBillList
                idVariant={showDetailWhBill?.idVariant}
                skuVariant={showDetailWhBill?.skuVariant}
                stockAllocated={showDetailWhBill?.stock_allocated}
                currentSmeWarehouse={{
                    id: showDetailWhBill?.sme_store_id,
                    name: showDetailWhBill?.sme_store_name
                }}
                onHide={() => {
                    setShowDetailWhBill(null)
                }}
            />}
            <ModalProductConnectVariant
                variantId={currentProductVariantLinked}
                onHide={() => setCurrentProductVariantLinked(null)}
            />
            {openModalInventory && <ModalInventoryExport openModal={setOpenModalInventory} />}
            <div ref={filterSectionRef} style={{ position: "sticky", top: 60, background: "#fff", zIndex: 54 }}>
            <Card
                className="tw-mt-4"
                isCardInline
            >
                <p className="tw-flex tw-items-center tw-gap-4 mb-2" style={{ fontSize: 14 }}>
                    <span className="tw-flex tw-items-center tw-gap-1">
                        {formatMessage({ defaultMessage: 'Tổng giá trị hàng tồn kho hiện có' })}
                        <CommonTooltip content={formatMessage({ defaultMessage: 'Tổng giá trị tồn kho = Giá vốn hàng hóa x Số lượng tồn hiện tại' })}>
                            <InfoCircleLineIcon style={{ marginLeft: '4px', cursor: 'pointer' }} />
                        </CommonTooltip>
                        : <b>{!!loading ? "-" : formatNumberToCurrency(count?.sumAvailable || 0)}</b><b>đ</b>
                    </span>
                    <span className="tw-flex tw-items-center tw-gap-1 ml-4">
                        {formatMessage({ defaultMessage: 'Tổng hàng tồn kho hiện có' })}
                        <CommonTooltip content={formatMessage({ defaultMessage: 'Tổng hàng tồn kho hiện có được tính bằng tổng tồn thực tế của những sản phẩm trong kho ngoại trừ sản phẩm combo.' })}>
                            <InfoCircleLineIcon style={{ marginLeft: '4px', cursor: 'pointer' }} />
                        </CommonTooltip>
                        : <b>{!!loading ? "-" : formatNumberToCurrency(count?.sumSum || 0)}</b>
                    </span>
                </p>
                <div className="d-flex justify-content-between tw-items-center py-2">
                    <div className="d-flex align-items-center" style={{ gap: 10 }}>
                        <DropdownWrapper
                            variant="secondary"
                            toggle={formatMessage({ defaultMessage: 'Thao tác hàng loạt' })}
                            toggleProps={{ disabled: !ids.length }}
                            options={[
                                { label: formatMessage({ defaultMessage: 'Cập nhật cảnh báo tồn' }), onClick: () => { if (ids.length == 0) addToast(formatMessage({ defaultMessage: 'Vui lòng chọn sản phẩm' }), { appearance: 'warning' }); else showUpdateStockWarning(true); }, className: 'mb-1 d-flex', authKeys: ['product_stock_warning_update'] },
                                ...(!params?.status ? [{ label: formatMessage({ defaultMessage: 'Cập nhật giá' }), onClick: () => { if (ids.length == 0) addToast(formatMessage({ defaultMessage: 'Vui lòng chọn sản phẩm' }), { appearance: 'warning' }); else showUpdatePrice(true); }, className: 'mb-1 d-flex', authKeys: ['product_stock_price_update'] }] : []),
                                { label: formatMessage({ defaultMessage: 'In mã vạch' }), onClick: () => { if (ids.length == 0) addToast(formatMessage({ defaultMessage: 'Vui lòng chọn sản phẩm' }), { appearance: 'warning' }); else history.push('/products/print-barcode', { products: ids }); }, className: 'd-flex', authKeys: ['product_print_barcode'] },
                                { label: formatMessage({ defaultMessage: 'Đẩy tồn' }), onClick: async () => { if (ids.length == 0) { addToast(formatMessage({ defaultMessage: 'Vui lòng chọn sản phẩm' }), { appearance: 'warning' }); return; } const { data } = await updateManualProduct({ variables: { products: ids?.map(product => ({ sme_product_id: product?.product_id, sme_variant_id: product?.variant_id, sme_warehouse_id: product?.sme_store_id, stock: product?.stock_available })) } }); if (data?.scUpdateManualProductVariantInventory?.success) { addToast(formatMessage({ defaultMessage: 'Đẩy tồn thành công.' }), { appearance: 'success' }); history.push('/product-stores/list-stock-tracking/'); } else { addToast(formatMessage({ defaultMessage: 'Đẩy tồn thất bại.' })); } }, className: 'd-flex', authKeys: ['product_stock_inventory_update'] },
                            ]}
                        />
                        <span className={ids?.length > 0 ? 'text-primary' : ''}>{formatMessage({ defaultMessage: 'Đã chọn' })}: {ids?.length ?? 0} {formatMessage({ defaultMessage: 'sản phẩm' })}</span>
                    </div>
                    <div className="d-flex tw-items-center" style={{ gap: 10 }}>
                        <AuthorizationWrapper keys={['product_inventory_view']}>
                            <Button variant="secondary" onClick={() => history.push('/products/inventory/list')}>
                                {formatMessage({ defaultMessage: 'Kiểm kho' })}
                            </Button>
                        </AuthorizationWrapper>
                        <AuthorizationWrapper keys={['product_stock_export']}>
                            <Button variant="secondary" onClick={() => setOpenModalInventory(true)}>{formatMessage({ defaultMessage: 'Xuất file' })}</Button>
                            <Button variant="secondary" leftIcon={<HistoryRounded />} onClick={() => history.push('/products/inventory-export-history')} />
                        </AuthorizationWrapper>
                    </div>
                </div>
                {!params?.status && (
                    <div className="d-flex w-100 align-items-center py-2 justify-content-between">
                        <div style={{ flex: 1 }}>
                            <Tab
                                tabs={[
                                    { label: <>{formatMessage({ defaultMessage: 'Tất cả' })} ({!count ? "-" : formatNumberToCurrency(count?.all)})</>, value: 'all', isActive: () => !params.type, onClick: () => history.push(`/products/stocks?${queryString.stringify({ ...params, page: 1, type: undefined })}`) },
                                    { label: <>{formatMessage({ defaultMessage: 'Còn hàng' })} ({!count ? "-" : formatNumberToCurrency(count?.inStock)})</>, value: 'stocking', isActive: () => params.type == 'stocking', onClick: () => history.push(`/products/stocks?${queryString.stringify({ ...params, page: 1, type: 'stocking' })}`) },
                                    { label: <>{formatMessage({ defaultMessage: 'Sắp hết hàng' })} ({!count ? "-" : formatNumberToCurrency(count?.nearOutStock)})</>, value: 'near_out_stock', isActive: () => params.type == 'near_out_stock', onClick: () => history.push(`/products/stocks?${queryString.stringify({ ...params, page: 1, type: 'near_out_stock' })}`) },
                                    { label: <>{formatMessage({ defaultMessage: 'Hết hàng' })} ({!count ? "-" : formatNumberToCurrency(count?.outStock)})</>, value: 'out_stock', isActive: () => params.type == 'out_stock', onClick: () => history.push(`/products/stocks?${queryString.stringify({ ...params, page: 1, type: 'out_stock' })}`) },
                                    { label: <>{formatMessage({ defaultMessage: 'Tạm ứng' })} ({!count ? "-" : formatNumberToCurrency(count?.countStockPreallocate)})</>, value: 'stock_preallocate', isActive: () => params.type == 'stock_preallocate', onClick: () => history.push(`/products/stocks?${queryString.stringify({ ...params, page: 1, type: 'stock_preallocate' })}`) },
                                ]}
                                rightContent={(
                                    <div className="d-flex justify-content-end align-items-center">
                                        <span className="mr-3">{formatMessage({ defaultMessage: 'Sắp xếp theo' })}:</span>
                                        <div style={{ width: '230px' }} className="mr-3">
                                            <ReSelectStandalone
                                                className="w-100"
                                                value={optionOrderBy?.find(item => item?.value == (params?.order_by || 'stock_actual'))}
                                                options={optionOrderBy}
                                                onChange={(value) => {
                                                    history.push(`/products/stocks?${queryString.stringify({ ...params, page: 1, order_by: value?.value })}`);
                                                }}
                                            />
                                        </div>
                                        <div onClick={() => history.push(`/products/stocks?${queryString.stringify({ ...params, page: 1, sort: 'DESC' })}`)} style={{ height: '34px', width: '34px', cursor: 'pointer', border: (!params?.sort || params?.sort == 'DESC') ? '1px solid #FE5629' : '1px solid #D9D9D9', borderRadius: 4 }} className="justify-content-center d-flex align-items-center mr-3">
                                            <SortDownIcon />
                                        </div>
                                        <div onClick={() => history.push(`/products/stocks?${queryString.stringify({ ...params, page: 1, sort: 'ASC' })}`)} style={{ height: '34px', width: '34px', cursor: 'pointer', border: params?.sort == 'ASC' ? '1px solid #FE5629' : '1px solid #D9D9D9', borderRadius: 4 }} className="justify-content-center d-flex align-items-center">
                                            <SortUpIcon />
                                        </div>
                                    </div>
                                )}
                            />
                        </div>
                    </div>
                )}
            </Card>
            </div>

            <TableBasic                
                columns={columns.filter(Boolean)}
                data={dataTable || []}
                loading={loading}
                error={error}
                refetch={refetch}
                emptyMessage={formatMessage({ defaultMessage: 'Chưa có sản phẩm nào' })}
                enableHorizontalScroll
                pagination={{
                    page,
                    totalPage,
                    limit,
                    totalRecord,
                    count: itemInventory?.sme_catalog_inventory_items?.length ?? 0,
                    loading,
                    basePath: '/products/stocks',
                }}
                headerStickyTop={stickyHeaderTop}
            />

            <ModalCombo
                dataCombo={dataCombo}
                onHide={() => setDataCombo(null)}
            />
        </>
    );
}

export default memo(ProductsStockTable);