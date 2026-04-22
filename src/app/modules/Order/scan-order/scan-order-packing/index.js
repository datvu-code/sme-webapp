import React, { memo, useMemo, useState, useEffect, useLayoutEffect, Fragment, useRef } from "react";
import queryString from 'querystring';
import { useHistory, useLocation } from 'react-router-dom';
import SVG from "react-inlinesvg";
import { Helmet } from 'react-helmet-async';
import { useSubheader } from "../../../../../_metronic/layout";
import { useToasts } from "react-toast-notifications";
import { useLazyQuery, useMutation } from "@apollo/client";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import ScanFilter, { KEY_CACHE_WAREHOUSE } from "./ScanFilter";
import ScanTable, { KEY_TYPE_PRODUCT } from "./ScanTable";
import query_coGetPackage from "../../../../../graphql/query_coGetPackage";
import mutate_coReadyToShipPackage from "../../../../../graphql/mutate_coReadyToShipPackage";
import { useIntl } from "react-intl";
import { PackStatusName } from "../../OrderStatusName";
import query_sme_catalog_stores from "../../../../../graphql/query_sme_catalog_stores";
import { RouterPrompt } from "../../../../../components/RouterPrompt";
import ExitPrompt from "../../../../../hooks/ExitPrompt";
import query_sme_catalog_inventoriesV2 from "../../../../../graphql/query_sme_catalog_inventories-v2";

export default memo(() => {
    const params = queryString.parse(useLocation().search.slice(1, 100000));
    const { setBreadcrumbs } = useSubheader()
    const { addToast } = useToasts();
    const [packageInfo, setPackageInfo] = useState();
    const { formatMessage } = useIntl()
    // const [searchPrdouct, setSearchProduct] = useState(0);
    const [typeProduct, setTypeProduct] = useState({
        value: 'gtin',
        label: 'GTIN'
    });
    const [warehouse, setWarehouse] = useState({})
    const [infoOrder, setInfoOrder] = useState([]);
    // const [checkReloadOrder, setCheckReloadOrder] = useState(false);
    const history = useHistory();
    const _refSoundSuccess = useRef(new Audio(toAbsoluteUrl("/audio/success.mp3")))
    const _refSoundError = useRef(new Audio(toAbsoluteUrl("/audio/error.mp3")))
    const [isValidPackage, setIsValidPackage] = useState(false);
    const [dataSmeWarehouse, setDataSmeWarehouse] = useState({})
    const [isValidProduct, setIsValidProduct] = useState(false);
    const inputRefProd = useRef(null);

    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'Quét đóng gói' }),
            },
        ])
    }, []);

    // -------------- luồng xử lý quét kiện ------------------
    const [getSmeWarehouse] = useLazyQuery(query_sme_catalog_stores, {
        fetchPolicy: 'cache-and-network'
    });

    /** Khi vừa load vào trang thì cần check xem có mã kiện nào trên url không thì load data về để hiện trên giao diện luôn */
    const handleAfterMount = async () => {
        try {
            const cacheWh = localStorage.getItem(KEY_CACHE_WAREHOUSE)
            let warehouseDefault = null;
            const { data } = await getSmeWarehouse(query_sme_catalog_stores, {
                fetchPolicy: 'cache-and-network'
            })
            if (!!cacheWh) {
                warehouseDefault = JSON.parse(cacheWh) // wh được cache
            }

            let _warehouseDefault = data?.smeWarehouse?.data?.map(wh => {
                return {
                    ...wh,
                    value: wh?.id
                }
            })?.find(wh => {
                if (!!warehouseDefault) return warehouseDefault?.id == wh?.id
                return wh?.is_default
            })

            setWarehouse(_warehouseDefault)
            setDataSmeWarehouse(data)

            const q = params?.q
            const search_type = params.search_type || 'tracking_number'
            const warehouseId = _warehouseDefault?.id

            onScanPackage({ q, search_type, warehouseId })
        }
        catch (e) {
            console.log("handleAfterMount error:", e);
        }
    }

    useEffect(() => {
        const type_product = localStorage.getItem(KEY_TYPE_PRODUCT);
        if (!!type_product) {
            setTypeProduct(JSON.parse(type_product))
        }
        handleAfterMount()
    }, [])

    const [scanPackage, { loading: loadingOrder, refetch: refetchLoadOrder }] = useLazyQuery(query_coGetPackage, { fetchPolicy: "no-cache" }) // được gọi khi quét kiện theo mã

    /** Bắt đầu luồng xử lý quét kiện */
    const onScanPackage = async (data) => {
        try {
            const { warehouseId, q, search_type } = data
            console.log(data);
            if (!!q) {
                const { data: dataPackage } = await scanPackage({
                    variables: {
                        q: q,
                        search_type: search_type,
                        sme_warehouse_id: warehouseId
                    },
                    fetchPolicy: "no-cache"
                })

                const logisticsPackage = dataPackage?.coGetPackage?.data;
                const { status, pack_status } = PackStatusName(
                    logisticsPackage?.pack_status,
                    logisticsPackage?.order?.status,
                )

                let _isValidPackage = false;
                if (dataPackage) {
                    let order = dataPackage?.coGetPackage?.data?.order;
                    const hasMissingLink = !dataPackage?.coGetPackage?.data?.orderItems?.every(element => element.sme_variant_id);
                    if (!order) {
                        _refSoundError.current.play();
                        addToast(formatMessage({ defaultMessage: 'Kiện không tồn tại' }), { appearance: 'error' });
                    }
                    else
                        if (hasMissingLink) {
                            _refSoundError.current.play();
                            addToast(formatMessage({ defaultMessage: 'Kiện hàng chưa liên kết sản phẩm kho' }), { appearance: 'error' });
                        }
                        else
                            if (pack_status == 'packing') {
                                _refSoundSuccess.current.play();
                                setPackageInfo(dataPackage?.coGetPackage?.data)
                                await handleGetProductInPackage(dataPackage?.coGetPackage?.data)
                                _isValidPackage = true
                            } else {
                                _refSoundError.current.play();
                                addToast(formatMessage({ defaultMessage: 'Kiện hàng đang ở trạng thái' }) + ' ' + formatMessage(status) + ' ' + formatMessage({ defaultMessage: 'nên không hợp lệ. Tính năng này chỉ hỗ trợ những đơn hàng đang ở trạng thái "Đang đóng gói"' }), { appearance: 'error' });
                            }
                }
                setIsValidPackage(_isValidPackage)
                if (!_isValidPackage) {
                    history.push(`/orders/scan-order-packing?${queryString.stringify({
                        ...params,
                        q: ''
                    })}`)
                }
            }
        }
        catch (e) {
            console.log('onScanPackage error:', e);
        }
    }

    const [getProducts, { loading: loadProduct }] = useLazyQuery(query_sme_catalog_inventoriesV2, {
        fetchPolicy: 'no-cache',
    });

    /** lấy và xử lý data product trong kiện để hiện lên giao diện (infoOrder)*/
    const handleGetProductInPackage = async (packageInfoData) => {
        try {
            let sme_variant_ids = [];
            let orderItems = packageInfoData?.orderItems;
            let query = {}
            orderItems.forEach((element) => {
                if (element.is_combo) {
                    element.comboItems.forEach((comboItem) => {
                        sme_variant_ids.push(comboItem.sme_variant_id)
                    })
                } else {
                    sme_variant_ids.push(element.sme_variant_id)
                }
            });
            query = {
                id: { _in: sme_variant_ids }
            }
            const { data } = await getProducts({
                variables: {
                    where: { variant: query }
                },
                fetchPolicy: "no-cache"
            })

            if (data) {
                let dataProducts = [];
                if (data?.sme_catalog_inventories && packageInfoData) {
                    let orderItems = packageInfoData?.orderItems;
                    orderItems.forEach(orderItem => {
                        if (orderItem.is_combo == 1) {
                            let dataProductCombo = []
                            orderItem.comboItems.forEach((comboItem) => {
                                data.sme_catalog_inventories.forEach(prod => {
                                    if (comboItem.sme_variant_id == prod.variant.id) {
                                        let _dataProduct = {
                                            product: prod,
                                            quantity_purchased: comboItem?.purchased_quantity,
                                            amount_product_add: 0,
                                            orderItem: orderItem
                                        }
                                        dataProductCombo.push(_dataProduct)
                                    }
                                })
                            })
                            dataProducts.push(dataProductCombo)
                        } else {
                            data.sme_catalog_inventories.forEach(prod => {
                                if (orderItem.sme_variant_id == prod.variant.id) {
                                    let _dataProduct = {
                                        product: prod,
                                        quantity_purchased: orderItem.quantity_purchased,
                                        amount_product_add: 0,
                                        unit: prod?.variant?.unit
                                    }
                                    dataProducts.push([_dataProduct])
                                }
                            })
                        }
                    })
                    setInfoOrder(dataProducts)
                }
            }
        }
        catch (e) {
            console.log("handleGetProductInPackage error:", e);
        }
    }

    // -------------- luồng xử lý quét nhặt hàng -----------------
    const onScanProduct = async (key) => {
        // setSearchProduct(key)
        console.log("---1----", key);
        const variablesProduct = (typeProduct.value == 'gtin')
            ? {
                gtin: { _ilike: key }
            }
            : {
                sku: { _ilike: key }
            }
        const { data: dataProduct } = await getProducts({
            variables: {
                where: { variant: variablesProduct }
            },
            fetchPolicy: "no-cache"
        })
        let _isValidProduct = false;
        if (dataProduct?.sme_catalog_inventories?.length == 0 && !loadProduct) {
            _refSoundError.current.play();
            addToast(formatMessage({ defaultMessage: 'Sản phẩm kho không tồn tại trên hệ thống' }), { appearance: 'error' });
        }
        else if (infoOrder && dataProduct?.sme_catalog_inventories?.length > 0 && !loadProduct) {
            let prod = false
            let check_amount_up = false
            infoOrder.some((item, indexInfo) => {
                item.some((element, index) => {
                    if (dataProduct?.sme_catalog_inventories?.some(iv => element?.product?.variant?.id == iv?.variant?.id)) {
                        // if (element?.product?.variant?.id == dataProduct?.sme_catalog_inventories?.[0]?.variant?.id) {
                        prod = infoOrder[indexInfo][index]
                        if (prod.amount_product_add == prod.quantity_purchased) {
                            check_amount_up = true;
                        } else {
                            check_amount_up = false;
                        }
                        if (!check_amount_up) {
                            infoOrder[indexInfo][index].amount_product_add += 1
                            return true
                        }
                    }
                });
                if (prod && !check_amount_up) {
                    return true
                }
            });
            if (check_amount_up) {
                _refSoundError.current.play();
                addToast(`${formatMessage({ defaultMessage: 'Quá số lượng đặt trong kiện, xin vui lòng không thêm sản phẩm này vào kiện' })}`, { appearance: 'error' });
            }
            else if (prod) {
                _refSoundSuccess.current.play();
                setInfoOrder([...infoOrder])
                addToast(`${formatMessage({ defaultMessage: 'Thêm sản phẩm thành công' })}`, { appearance: 'success' });
                _isValidProduct = true
            }
            else if (key) {
                _refSoundError.current.play();
                addToast(`${formatMessage({ defaultMessage: 'Sản phẩm với mã' })} ${typeProduct.value == 'sku' ? 'SKU' : 'GTIN'} ${key} ${formatMessage({ defaultMessage: 'này không thuộc đơn hàng này' })}`, { appearance: 'error' });
            }
        }
        setIsValidProduct(_isValidProduct)
    }

    const resetValue = () => {
        setInfoOrder([])
        setPackageInfo()
        // setSearchProduct('')
        // setTypeProduct({
        //     value: 'sku',
        //     label: 'SKU'
        // }) // hotfix ngày 24/1 => mong muốn giữ nguyên không clear đi
        // history.push('/orders/scan-order-packing')
        if (inputRefProd.current)
            inputRefProd.current.value = ''
        setIsValidPackage(false)
        history.push(`/orders/scan-order-packing?${queryString.stringify({
            search_type: params?.search_type || "tracking_number" // hotfix ngày 24/1 => mong muốn giữ nguyên không clear đi
        })}`)
    }

    const sumAmountOrder = useMemo(() => {
        let sumAmount = 0;
        infoOrder.forEach(items => {
            items.forEach((item) => {
                sumAmount += item?.quantity_purchased
            })
        });
        return sumAmount
    }, [infoOrder])

    const sumAmountAddProduct = useMemo(() => {
        let sumAmount = 0;
        infoOrder.forEach(items => {
            items.forEach((item) => {
                sumAmount += item?.amount_product_add
            })
        });
        return sumAmount
    }, [infoOrder])

    const isReadyDeliver = useMemo(() => {
        if (warehouse?.fulfillment_scan_pack_mode != 1) {
            return !packageInfo
        }

        if (sumAmountOrder && sumAmountAddProduct) {
            return sumAmountOrder != sumAmountAddProduct;
        }
        return true;
    }, [sumAmountOrder, sumAmountAddProduct, packageInfo, warehouse]);

    const [mutate, { loading }] = useMutation(mutate_coReadyToShipPackage, {
        awaitRefetchQueries: true,
    })

    const handleReadyToShipPackage = async (_t) => {
        let variables = {
            list_package: [{ package_id: packageInfo?.id }],
            need_check_shipping_carrier: 0,
            from_url: `/orders/scan-order-packing?${queryString.stringify({ ...params, _t })}`
        } // gọi vào hàm này thì đã có packageInfo rồi
        let { data } = await mutate({ variables })
        if (data?.coReadyToShipPackage?.success == 0) {
            addToast(data?.coReadyToShipPackage?.message || formatMessage({ defaultMessage: 'Sẵn sàng giao thất bại' }), { appearance: 'error' });
            return;
        }
        if (data?.coReadyToShipPackage?.data?.list_package_fail?.length == 0) {
            addToast(formatMessage({ defaultMessage: 'Sẵn sàng giao thành công' }), { appearance: 'success' });
            resetValue()
            return
        } else {
            addToast(data?.coReadyToShipPackage?.data?.list_package_fail[0]?.error_message || formatMessage({ defaultMessage: 'Sẵn sàng giao thất bại' }), { appearance: 'error' });
        }
    }

    return (
        <Fragment>
            <Helmet
                titleTemplate={formatMessage({ defaultMessage: "Quét đóng gói" }) + " - UpS"}
                defaultTitle={formatMessage({ defaultMessage: "Quét đóng gói" }) + " - UpS"}
            >
                <meta name="description" content={formatMessage({ defaultMessage: "Quét đóng gói" }) + " - UpS"} />
            </Helmet>
            <ExitPrompt />
            <RouterPrompt
                when={!!infoOrder?.length}
                title={formatMessage({ defaultMessage: "Bạn đang xử lý đơn hàng. Bạn có thực sự muốn thoát trình duyệt?" })}
                cancelText={formatMessage({ defaultMessage: "KHÔNG" })}
                okText={formatMessage({ defaultMessage: "CÓ, THOÁT" })}
                onOK={() => true}
                onCancel={() => false}
            />
            <LoadingDialog show={loading} />
            <ScanFilter
                isValidPackage={isValidPackage}
                handleReadyToShipPackage={handleReadyToShipPackage}
                resetValue={resetValue}
                infoOrder={infoOrder}
                warehouse={warehouse}
                isReadyDeliver={isReadyDeliver}
                refetchLoadOrder={refetchLoadOrder}
                setWarehouse={setWarehouse}
                optionWarehouses={dataSmeWarehouse?.smeWarehouse?.data?.map(wh => {
                    return {
                        ...wh,
                        value: wh?.id
                    }
                })}
                onScanPackage={(value) => {
                    let search_type = params.search_type
                    if (!search_type) search_type = 'tracking_number'
                    onScanPackage({
                        warehouseId: warehouse?.id,
                        q: value,
                        search_type
                    })
                }}
            />
            <ScanTable
                packageInfo={packageInfo}
                isValidProduct={isValidProduct}
                infoOrder={infoOrder}
                typeProduct={typeProduct}
                setTypeProduct={setTypeProduct}
                // setSearchProduct={setSearchProduct}
                warehouse={warehouse}
                loading={loading || loadingOrder || loadProduct}
                isValidPackage={isValidPackage}
                sumAmountOrder={sumAmountOrder}
                sumAmountAddProduct={sumAmountAddProduct}
                onScanProduct={(key) => { onScanProduct(key) }}
                inputRefProd={inputRefProd}
            />
            <div
                id="kt_scrolltop1"
                className="scrolltop"
                style={{ bottom: 80 }}
                onClick={() => {
                    window.scrollTo({
                        letf: 0,
                        top: document.body.scrollHeight,
                        behavior: 'smooth'
                    });
                }}
            >
                <span className="svg-icon">
                    <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title={' '}></SVG>
                </span>{" "}
            </div>
        </Fragment>
    )
});

export const actionKeys = {
    "order_scan_packing_view": {
        router: '/orders/scan-order-packing',
        actions: [
            "coGetPackage", "sme_catalog_inventories", "sme_catalog_product_variant_by_pk", "coReadyToShipPackage"
        ],
        name: 'Quét đóng gói',
        group_code: 'order_scan',
        group_name: 'Quét đơn hàng',
        cate_code: 'order_service',
        cate_name: 'Quản lý đơn hàng',
    },
};
