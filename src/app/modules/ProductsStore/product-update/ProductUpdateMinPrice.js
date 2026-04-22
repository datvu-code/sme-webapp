import { useMutation, useQuery } from "@apollo/client";
import { Formik } from "formik";
import React, { Fragment, memo, useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from 'react-helmet-async';
import SVG from "react-inlinesvg";
import { useIntl } from 'react-intl';
import { useHistory } from "react-router-dom";
import { useToasts } from 'react-toast-notifications';
import * as Yup from "yup";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { Card, CardBody, Checkbox } from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout";
import { RouterPrompt } from '../../../../components/RouterPrompt';
import mutation_scUpdateMultiVariantMinPrice from "../../../../graphql/mutation_scUpdateMultiVariantMinPrice";
// import query_scGetSmeProductByListId from "../../../../graphql/query_scGetSmeProductByListId";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import EditVertical from "./EditVertical";
import ProductUpdateMinPriceRow from "./ProductUpdateMinPriceRow";
import LoadingDialog from "../product-new/LoadingDialog";
import PaginationModal from "../../../../components/PaginationModal";
import ImportFileMinPrice from "./dialog/ImportFileMinPrice";
import ModalResultImportFile from "./dialog/ModalResultImportFile";
import query_ScGetSmeProductStoreList from "../../../../graphql/query_ScGetSmeProductStoreList";

const ProductUpdateMinPrice = () => {
    const { setBreadcrumbs } = useSubheader();
    const history = useHistory();
    const { addToast } = useToasts();
    const { formatMessage } = useIntl();
    const [minPriceIds, setMinPriceIds] = useState([])
    const ref = useRef(null)
    const refPop1 = useRef(null)
    const refPop2 = useRef(null)
    const closeBtnRef1 = useRef(null)
    const closeBtnRef2 = useRef(null)
    const [products, setProducts] = useState([]);
    const [variantIds, setVariantIds] = useState([]);
    const [productSchema, setProductSchema] = useState({});
    const [dataResultImport, setDataResultImport] = useState(null);

    const { data: dataStore } = useQuery(query_sc_stores_basic, {
        fetchPolicy: 'cache-and-network'
    });
    const [showImportMinPrice, setShowImportMinPrice] = useState(false);

    const [page, setPage] = useState(1)
    const [limit, setLimit] = useState(25)
    const totalRecord = products.length;
    const totalPage = Math.ceil(totalRecord / limit)
    const _products = products?.slice(limit * (page - 1), limit + limit * (page - 1))
    const loading = false;

    useEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'Sửa giá tối thiểu' }),
                pathname: '/product-stores/update-min-price'
            }
        ])
    }, []);

    const [updateMultiVariantMinPrice, { loading: loadingUpdateMultiVariantMinPrice }] = useMutation(mutation_scUpdateMultiVariantMinPrice)

    const [optionsStore] = useMemo(
        () => {
            let _options = dataStore?.sc_stores?.map(_store => {
                let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
                return {
                    label: _store.name,
                    value: _store.id,
                    logo: _channel?.logo_asset_url,
                    merge_stock: _store?.merge_stock,
                    enable_multi_warehouse: _store?.enable_multi_warehouse
                }
            }) || [];
            return [_options];
        }, [dataStore]
    );

    useEffect(() => {
        const clickEvent = (e) => {
            if (e.target) {
                if (!ref.current?.contains(e.target)
                    && !refPop1.current?.contains(e.target)
                    && !refPop2.current?.contains(e.target)) {
                    if (!!ref.current) {
                        if (ref.current.style.display != "none") {
                            if (!!closeBtnRef1?.current)
                                closeBtnRef1.current.click();
                            if (!!closeBtnRef2?.current)
                                closeBtnRef2.current.click();
                            setTimeout(() => {
                                ref.current.style.display = "none";
                            }, 100)
                        }
                    }
                }
            }
        };
        window.addEventListener("mousedown", clickEvent);
        return () => {
            window.removeEventListener("mousedown", clickEvent);
        };
    }, []);

    const { data: dataProducts, loading: loadingSmeProducts, refetch: refetchGetSmeProducts } = useQuery(query_ScGetSmeProductStoreList, {
        variables: {
            product_ids: history?.location?.state?.list_product?.map(item => item.id),
            per_page: history?.location?.state?.list_product?.map(item => item.id)?.length
        },
    });
    const initialValues = useMemo(
        () => {
            let initial = {};
            const __products = dataProducts?.ScGetSmeProducts?.products
            if (!!__products?.length) {
                __products?.forEach(
                    product => {
                        (product?.productVariants || []).forEach(_variant => {
                            initial[`variant-${product?.id}-${_variant?.id}-priceMinimum`] = _variant?.price_minimum;
                            initial[`variant-${product?.id}-${_variant?.id}-discount-type`] = 0 // 0: %, 1: đ
                            initial[`variant-${product?.id}-${_variant?.id}-discount-percent`] = (_variant?.price > 0 && _variant?.price_minimum != null) ? Math.ceil((_variant?.price - _variant?.price_minimum) / _variant?.price * 100) : null
                            initial[`variant-${product?.id}-${_variant?.id}-discount-value`] = (_variant?.price > 0 && _variant?.price_minimum != null) ? (_variant?.price - _variant?.price_minimum) : null
                        })
                    }
                )
                setProducts(__products);
            }
            initial[`variant-discount-type`] = 0;
            return initial;
        }, [dataProducts]
    );

    useEffect(() => {
        let schema = {};
        let variant_ids = [];
        products.forEach(product => {
            (product?.productVariants || []).forEach(_variant => {
                schema[`variant-${product?.id}-${_variant?.id}-discount-percent`] = Yup.number()
                    .nullable()
                    .min(0, 'Giảm giá tối thiểu 0%')
                    .max(100, 'Giảm giá phải nhỏ hơn 100%')
                schema[`variant-${product?.id}-${_variant?.id}-discount-value`] = Yup.number()
                    .nullable()
                    .min(0, 'Giảm giá tối thiểu 0đ')
                    .max(+_variant.price, 'Giảm giá phải nhỏ hơn hoặc bằng giá niêm yết')
                schema[`variant-${product?.id}-${_variant?.id}-priceMinimum`] = Yup.number()
                    .min(0, formatMessage({ defaultMessage: "Giá tối thiểu 0đ" }))
                    .max(+_variant.price, 'Giá tối thiểu phải nhỏ hơn hoặc bằng giá niêm yết')
                    .nullable()
                    .required(formatMessage({ defaultMessage: "Vui lòng nhập giá tối thiểu cho hàng hoá" }));
                variant_ids.push(_variant.id)
            })
        })
        setVariantIds(variant_ids)
        setProductSchema(Yup.object().shape(schema));
    }, [products])

    const updateMultiple = async (values) => {
        const productBodyUpdate = products?.flatMap(product => {
            return product?.productVariants?.map(variant => ({
                variant_id: variant?.id,
                price_minimum: values[`variant-${product?.id}-${variant?.id}-priceMinimum`],
            }))
        });

        // console.log({ productBodyUpdate });
        // return;
        let res = await updateMultiVariantMinPrice({
            variables: {
                variants: productBodyUpdate
            }
        });

        if (!!res?.data?.scUpdateMultiVariantMinPrice?.success) {
            addToast(res?.data?.scUpdateMultiVariantMinPrice?.message || formatMessage({ defaultMessage: "Sửa giá tối thiểu thành công" }), { appearance: "success" })
        } else {
            if (res?.data?.scUpdateMultiVariantMinPrice?.success == 0)
                addToast(res?.data?.scUpdateMultiVariantMinPrice?.message || formatMessage({ defaultMessage: "Sửa giá tối thiểu thất bại" }), { appearance: "error" })
            else addToast(formatMessage({ defaultMessage: "Sửa giá tối thiểu thất bại." }), { appearance: "error" })
        }
        history.push(history?.location?.state?.from == 'draf' ? `/product-stores/draf?channel=${products?.[0]?.connector_channel_code}` : `/product-stores/list?channel=${products?.[0]?.connector_channel_code}`);
    }

    const isSelectAll = minPriceIds.length > 0 && minPriceIds.filter(x => {
        return products?.some(pro => pro.id === x.id);
    })?.length == products?.length;


    return (
        <>
            <Helmet
                titleTemplate={`${formatMessage({ defaultMessage: 'Sửa giá tối thiểu hàng loạt' })} - UpS`}
                defaultTitle={`${formatMessage({ defaultMessage: 'Sửa giá tối thiểu hàng loạt' })} - UpS`}
            >
                <meta name="description" content={`${formatMessage({ defaultMessage: 'Sửa giá tối thiểu hàng loạt' })} - UpS`} />
            </Helmet>
            <LoadingDialog show={loadingUpdateMultiVariantMinPrice} />
            {loading ? <div className='text-center col-12 mt-4' style={{ position: 'absolute' }} ><span className="spinner spinner-primary"></span></div> : (
                <Formik
                    initialValues={initialValues}
                    validationSchema={productSchema}
                    enableReinitialize
                >
                    {({
                        handleSubmit,
                        values,
                        validateForm,
                        setValues,
                        setFieldValue,
                        errors,
                    }) => {
                        const changed = values['__changed__'];

                        return (
                            <Fragment>
                                <RouterPrompt
                                    when={changed}
                                    title={formatMessage({ defaultMessage: "Bạn đang cập nhật giá tối thiểu sản phẩm sàn. Mọi thông tin bạn nhập trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?" })}
                                    cancelText={formatMessage({ defaultMessage: "KHÔNG" })}
                                    okText={formatMessage({ defaultMessage: "CÓ, THOÁT" })}
                                    onOK={() => true}
                                    onCancel={() => false}
                                />
                                <Card>
                                    <CardBody>
                                        <div className="row d-flex align-items-center p-4">
                                            <span className="text-primary mr-4" style={{ width: "140px" }}>{formatMessage({ defaultMessage: "Đã chọn" })}&nbsp;{minPriceIds.length}&nbsp;{formatMessage({ defaultMessage: "sản phẩm" })}</span>
                                            <div style={{ position: "relative" }}>
                                                <button
                                                    disabled={!minPriceIds.length}
                                                    className={`${minPriceIds?.length ? 'btn-primary' : 'btn-darkk'} btn`}
                                                    style={{ color: "#fff" }}
                                                    onClick={() => {
                                                        if (!!ref.current) {
                                                            if (ref.current.style.display == "none") {
                                                                ref.current.style.display = "block"
                                                            }
                                                        }
                                                    }}>
                                                    {formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                                                    <i className="fas fa-chevron-down menu-icon menu-icon-arrow ml-2" style={{ fontSize: "0.6rem", color: "#fff" }}></i>
                                                </button>
                                                <div ref={ref} style={{ position: "absolute", zIndex: 2, boxShadow: "rgba(82, 63, 105, 0.15) 0px 0px 50px 0px", borderRadius: 8, padding: "4px 0", marginTop: "6px", background: "#fff", display: "none" }}>
                                                    <div className='d-flex align-items-center'>
                                                        <EditVertical
                                                            type='discount'
                                                            _ref={refPop1}
                                                            closeBtnRef={closeBtnRef2}
                                                            title={formatMessage({ defaultMessage: "Giảm giá" })}
                                                            field='apply_percent_multi'
                                                            onConfirm={(value = 0) => {
                                                                const dt = +values['variant-discount-type'];
                                                                const _values = { ...values };
                                                                minPriceIds.forEach(p => {
                                                                    p?.productVariants?.forEach(v => {
                                                                        _values[`variant-${p?.id}-${v?.id}-discount-type`] = dt;
                                                                        if (dt == 0) {
                                                                            // %
                                                                            _values[`variant-${p?.id}-${v?.id}-discount-percent`] = value
                                                                            _values[`variant-${p?.id}-${v?.id}-discount-value`] = v.price * value / 100;
                                                                            _values[`variant-${p?.id}-${v?.id}-priceMinimum`] = Math.ceil(v.price * (1 - value / 100))
                                                                        }
                                                                        else if (dt == 1) {
                                                                            // đ
                                                                            if (value > v.price) {
                                                                                _values[`variant-${p?.id}-${v?.id}-discount-percent`] = ''
                                                                                _values[`variant-${p?.id}-${v?.id}-discount-value`] = ''
                                                                                _values[`variant-${p?.id}-${v?.id}-priceMinimum`] = ''
                                                                            }
                                                                            else {
                                                                                _values[`variant-${p?.id}-${v?.id}-discount-percent`] = Math.ceil((value / v?.price) * 100)
                                                                                _values[`variant-${p?.id}-${v?.id}-discount-value`] = value;
                                                                                _values[`variant-${p?.id}-${v?.id}-priceMinimum`] = v.price - value
                                                                            }
                                                                        }
                                                                    })
                                                                })
                                                                setValues(_values)
                                                            }}>
                                                            <div className='dropdown-item cursor-pointer' style={{ width: 149 }}>
                                                                {formatMessage({ defaultMessage: "Sửa giảm giá" })}
                                                            </div>
                                                        </EditVertical>
                                                    </div>
                                                    <div className='d-flex align-items-center'>
                                                        <EditVertical
                                                            type='min_price'
                                                            _ref={refPop2}
                                                            closeBtnRef={closeBtnRef1}
                                                            title={formatMessage({ defaultMessage: "Giá tối thiểu" })}
                                                            field='apply_discount_multi'
                                                            onConfirm={(value) => {
                                                                const _values = { ...values };
                                                                minPriceIds.forEach(p => {
                                                                    p?.productVariants?.forEach(v => {
                                                                        if (value > v.price) {
                                                                            _values[`variant-${p?.id}-${v?.id}-discount-percent`] = ''
                                                                            _values[`variant-${p?.id}-${v?.id}-discount-value`] = ''
                                                                            _values[`variant-${p?.id}-${v?.id}-priceMinimum`] = ''
                                                                        }
                                                                        else {
                                                                            _values[`variant-${p?.id}-${v?.id}-discount-percent`] = Math.ceil((v?.price - value) / v?.price * 100)
                                                                            _values[`variant-${p?.id}-${v?.id}-discount-value`] = v.price - value;
                                                                            _values[`variant-${p?.id}-${v?.id}-priceMinimum`] = value
                                                                        }
                                                                    })
                                                                })
                                                                setValues(_values)
                                                            }}>
                                                            <div className='mb-1 d-flex dropdown-item cursor-pointer' style={{ width: 149 }}>{formatMessage({ defaultMessage: "Sửa giá tối thiểu" })}</div>
                                                        </EditVertical>
                                                    </div>
                                                    <div className='d-flex align-items-center'>
                                                        <div className='mb-1 d-flex dropdown-item cursor-pointer'
                                                            style={{ width: 149 }}
                                                            onClick={() => {
                                                                setProducts(prev => prev.filter(p => !minPriceIds.some(_ => _.id == p.id)));
                                                                setMinPriceIds([])
                                                            }}
                                                        >
                                                            {formatMessage({ defaultMessage: "Xoá" })}
                                                        </div>
                                                    </div>
                                                </div>

                                                <ImportFileMinPrice
                                                    storeId={+values?.store}
                                                    show={showImportMinPrice}
                                                    onHide={() => setShowImportMinPrice(false)}
                                                    variantIds={variantIds}
                                                    setDataResultImport={async (result) => {
                                                        setDataResultImport(result)
                                                    }}
                                                    refetchGetSmeProducts={refetchGetSmeProducts}
                                                />
                                                <ModalResultImportFile
                                                    result={dataResultImport}
                                                    onHide={() => {
                                                        setDataResultImport(null)
                                                    }}
                                                />
                                            </div>
                                            <div className="ml-auto">
                                                <button
                                                    className='btn-primary btn'
                                                    style={{ color: "#fff" }}
                                                    onClick={() => {
                                                        if (!!ref.current) {
                                                            setShowImportMinPrice(true)
                                                        }
                                                    }}>
                                                    {formatMessage({ defaultMessage: "Tải file giá tối thiểu" })}
                                                </button>
                                            </div>
                                        </div>

                                        <div style={{ borderRadius: 6, minHeight: 220, }}>
                                            <table className="table table-borderless product-list table-vertical-center fixed">
                                                <thead style={{ position: 'sticky', top: 42, background: '#F3F6F9', fontWeight: 'bold', fontSize: '14px', zIndex: 1 }}>
                                                    <tr className="font-size-lg" style={{ zIndex: 1, borderRadius: 6 }}>
                                                        <th style={{ fontSize: '14px' }}>
                                                            <Checkbox
                                                                inputProps={{ 'aria-label': 'checkbox', }}
                                                                isSelected={isSelectAll}
                                                                onChange={(e) => {
                                                                    if (isSelectAll) {
                                                                        setMinPriceIds(minPriceIds.filter(x => {
                                                                            return !products.some(p => p.id === x.id);
                                                                        }))
                                                                    } else {
                                                                        const tempArray = [...minPriceIds].filter(_pro => !!_pro && _pro?.status != 3);
                                                                        (products || []).forEach(_pro => {
                                                                            if (_pro && !minPriceIds.some(item => item.id === _pro.id)) {
                                                                                tempArray.push(_pro);
                                                                            }
                                                                        })
                                                                        setMinPriceIds(tempArray)
                                                                    }
                                                                }}
                                                            />
                                                        </th>
                                                        <th style={{ fontSize: '14px' }} width="25%">{formatMessage({ defaultMessage: 'Sản phẩm' })}</th>
                                                        <th style={{ fontSize: '14px' }} width="22%">{formatMessage({ defaultMessage: 'SKU Hàng hóa' })}</th>
                                                        <th style={{ fontSize: '14px' }} width="15%">{formatMessage({ defaultMessage: 'Giá niêm yết' })}</th>
                                                        <th style={{ fontSize: '14px' }} width="15%">{formatMessage({ defaultMessage: 'Giảm giá' })}</th>
                                                        <th style={{ fontSize: '14px' }} width="15%">{formatMessage({ defaultMessage: 'Giá tối thiểu' })}<span className='text-danger' > *</span></th>
                                                        <th className='text-center' style={{ fontSize: '14px' }} width="8%">{formatMessage({ defaultMessage: 'Thao tác' })}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {_products?.map((_product) => (
                                                        <ProductUpdateMinPriceRow
                                                            key={`product-update-sell-info-${_product?.id}`}
                                                            _key={`product-update-sell-info-${_product?.id}`}
                                                            product={_product}
                                                            minPriceIds={minPriceIds}
                                                            setMinPriceIds={setMinPriceIds}
                                                            // disabledAction={_products?.length == 1}
                                                            store={optionsStore?.find(store => store.value == _product?.store_id) || {}}
                                                            onRemoveProduct={id => {
                                                                setProducts(prev => prev?.filter(item => item.id != id))
                                                                setMinPriceIds(prev => prev?.filter(item => item.id != id))
                                                            }}
                                                        />
                                                    ))}
                                                </tbody>
                                            </table>
                                            <PaginationModal
                                                page={page}
                                                totalPage={totalPage}
                                                limit={limit}
                                                onSizePage={(limit) => {
                                                    setLimit(+limit); setPage(1)
                                                }}
                                                totalRecord={totalRecord}
                                                count={_products?.length}
                                                onPanigate={(page) => {
                                                    setPage(+page)
                                                }}
                                                emptyTitle={formatMessage({ defaultMessage: 'Chưa có sản phẩm' })}
                                            />
                                        </div>
                                        <div className='form-group d-flex justify-content-end mt-8 group-button-fixed-bottom pr-10'>
                                            <button
                                                className="btn btn-secondary mr-2"
                                                style={{ width: 150 }}
                                                onClick={e => {
                                                    e.preventDefault()
                                                    history.push(history?.location?.state?.from == 'draf' ? `/product-stores/draf?channel=${products?.[0]?.connector_channel_code}` : `/product-stores/list?channel=${products?.[0]?.connector_channel_code}`);
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: 'Huỷ bỏ' })}
                                            </button>
                                            <button
                                                className="btn btn-primary"
                                                type="submit"
                                                style={{ minWidth: 150 }}
                                                disabled={products.length == 0}
                                                onClick={async (e) => {
                                                    setFieldValue('__changed__', false)
                                                    let error = await validateForm();
                                                    if (Object.keys(error).length > 0) {
                                                        handleSubmit();
                                                        addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' });
                                                        return;
                                                    } else {
                                                        updateMultiple(values)
                                                    }
                                                }}
                                            >
                                                {formatMessage({ defaultMessage: 'Cập nhật' })}
                                            </button>
                                        </div>
                                    </CardBody>
                                </Card>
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
                                    </span>
                                </div>
                            </Fragment>
                        )
                    }}
                </Formik>
            )}
        </>
    )
};

export default memo(ProductUpdateMinPrice);