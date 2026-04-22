// import { ContentState, EditorState } from 'draft-js';
import { Formik } from 'formik';
// import htmlToDraft from 'html-to-draftjs';
import minBy from 'lodash/minBy';
import React, { useEffect, useMemo } from 'react';
import { useIntl } from 'react-intl';
import { useHistory } from "react-router-dom";
import * as Yup from "yup";
import { Card, CardBody } from '../../../../_metronic/_partials/controls';
import { useSubheader } from '../../../../_metronic/layout';
import { DESCRIPTION, DESCRIPTION_EXTEND, DESCRIPTION_HTML, DESCRIPTION_SHORT } from '../constant';
import { useLazyQuery, useMutation } from '@apollo/client';
import query_scSaleChannelCategoriesByIds from '../../../../graphql/query_scSaleChannelCategoriesByIds';
import { useState } from 'react';
import TableInfo from './TableInfo';
import mutate_scUpdateMultiProductInfo from '../../../../graphql/mutate_scUpdateMultiProductInfo';
import { useToasts } from 'react-toast-notifications';
import { ContentState, EditorState } from 'draft-js';
import htmlToDraft from 'html-to-draftjs';
import { flatten } from 'lodash';
import LoadingDialog from '../product-edit/LoadingDialog';

const ProductEditByAI = () => {
    const { setBreadcrumbs } = useSubheader()
    const { formatMessage } = useIntl()
    const history = useHistory()
    const [formVariable, setFormVariable] = useState({ initValues: null, schema: null, products: [] })
    const { addToast } = useToasts();
    useEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'AI tối ưu nội dung' }),
                pathname: '/product-stores/edit-by-ai'
            }
        ])
    }, [])

    const [getCategories] = useLazyQuery(query_scSaleChannelCategoriesByIds)
    const [updateMultiProductInfo, { loading: loadingUpdate }] = useMutation(mutate_scUpdateMultiProductInfo);

    const getAssetUrl = (product) => {
        if (!product.productAssets) {
            return null;
        }
        try {
            let imgOrigin = (product.productAssets || []).find(_asset => _asset.type == 4)

            if (!!imgOrigin && !!imgOrigin.template_image_url) {
                return imgOrigin.sme_url || imgOrigin.ref_url
            }

            let _asset = minBy(product.productAssets?.filter(_asset => _asset.type == 1), 'position')
            if (!!_asset) {
                return _asset.sme_url || _asset.ref_url
            }
            return null
        } catch (error) {
            return null
        }
    }

    const handleProductsData = async (__products, dataStore, __channel) => {
        let _products = [];
        const _initValues = {};
        const _schema = {};

        const category_ids = (__products || []).map(p => p?.sc_category_id).filter(Boolean)
        const { data: __categories } = await getCategories({
            variables: {
                category_ids
            }
        });

        const map_category = {};
        (__categories?.scSaleChannelCategoriesByIds || []).forEach(c => { map_category[c?.id] = [c] });

        (__products || []).forEach((product, index) => {
            const store = dataStore?.sc_stores?.find(s => s?.id == product?.store_id);
            let assetUrl = getAssetUrl(product);
            const _channel = dataStore?.op_connector_channels?.find(c => c?.code == store?.connector_channel_code);

            const special_type = product?.special_type || store?.special_type || 0; // productCreated?.sc_product?.special_type || ___store?.special_type || 0
            const isShopee = _channel?.code == 'shopee';
            const isTiktok = _channel?.code == 'tiktok';
            const isLazada = _channel?.code == 'lazada';
            const isTiki = _channel?.code == 'tiki';
            const isUpbase = _channel?.code == 'upbase';
            const isHaravan = _channel?.code == 'haravan';

            _products.push({
                raw: product,
                assetUrl,
                productFiles: [{ source: assetUrl }],
                category: map_category[product?.sc_category_id] || [],
                index,
                channel: {
                    label: store?.name,
                    logo: _channel?.logo_asset_url,
                    apply_ai: store?.apply_ai
                },
                _special_type: special_type
            })

            _initValues[`name_${index}`] = product?.name;
            _schema[`name_${index}`] = Yup.string()
                .min(isTiktok ? 25 : 10, formatMessage({ defaultMessage: "{name} phải có tối thiểu {length} ký tự" }, { length: isTiktok ? 25 : 10, name: formatMessage({ defaultMessage: "Tên sản phẩm" }) }))
                .max(isShopee ? 120 : 255, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: isShopee ? 120 : 255, name: formatMessage({ defaultMessage: "Tên sản phẩm" }) }))
                .required(formatMessage({ defaultMessage: "Vui lòng nhập {name}" }, { name: formatMessage({ defaultMessage: "Tên sản phẩm" }).toLowerCase() }))
                .test(
                    'chua-ky-tu-space-o-dau-cuoi',
                    formatMessage({ defaultMessage: 'Tên sản phẩm sàn không được chứa dấu cách ở đầu và cuối' }),
                    (value, context) => {
                        if (!!value) {
                            return value.length == value.trim().length;
                        }
                        return false;
                    },
                )
                .test(
                    'chua-ky-tu-2space',
                    formatMessage({ defaultMessage: 'Tên sản phẩm sàn không được chứa 2 dấu cách liên tiếp' }),
                    (value, context) => {
                        if (!!value) {
                            return !(/\s\s+/g.test(value))
                        }
                        return false;
                    },
                );

            if (isShopee) {
                if (special_type != 1) {
                    _initValues[`${DESCRIPTION}_${index}`] = product?.description || ''
                    _schema[`${DESCRIPTION}_${index}`] = Yup.string()
                        .required(formatMessage({ defaultMessage: "Vui lòng nhập {name}" }, { name: formatMessage({ defaultMessage: 'mô tả sản phẩm' }) }))
                        .min(100, formatMessage({ defaultMessage: "{name} phải có tối thiểu {length} ký tự" }, { length: 100, name: formatMessage({ defaultMessage: 'Mô tả sản phẩm' }) }))
                        .max(5000, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: 5000, name: formatMessage({ defaultMessage: 'Mô tả sản phẩm' }) }))

                } else {
                    let description_extend = EditorState.createEmpty()
                    if (product?.description_extend) {
                        try {
                            let hasItem = false;
                            const blocksFromHtml = htmlToDraft(flatten(product?.description_extend.map(__ => {
                                if (__.field_type == 'text') {
                                    hasItem = true;
                                    return (__.text || '').split('\n').map(__ => `<p>${__}</p>`)
                                }
                                if (!!__.image_info) {
                                    return [`${!!hasItem ? '' : '<p></p>'}<img src="${__.image_info.sme_url || __.image_info.image_url}" alt="${__.image_info.sme_url || __.image_info.image_url}" style="height: auto;width: 100%"/><p></p>`]
                                }
                                return null
                            })).filter(__ => !!__).join(''));

                            const contentState = ContentState.createFromBlockArray(blocksFromHtml.contentBlocks, blocksFromHtml.entityMap);
                            description_extend = EditorState.createWithContent(contentState)
                        } catch (error) {
                            console.log('error', error)
                        }
                    } else {
                        try {
                            const blocksFromHtml = htmlToDraft(`<p>${productCreated?.sc_product.description || ""}</p>`);
                            const contentState = ContentState.createFromBlockArray(blocksFromHtml.contentBlocks, blocksFromHtml.entityMap);
                            description_extend = EditorState.createWithContent(contentState)
                        } catch (error) {

                        }
                    }

                    _initValues[`${DESCRIPTION_EXTEND}_${index}`] = description_extend
                }
            }
            if (isTiki || isTiktok || isLazada || isUpbase || isHaravan) {
                _initValues[`${DESCRIPTION_HTML}_${index}`] = product?.description_html?.replaceAll(`"`, `'`) || ""
                // _initValues[`${DESCRIPTION_HTML}_${index}_init`] = product?.description_html?.replaceAll(`"`, `'`) || ""
            }
            if (isTiktok || isUpbase) {
                let minCharDescriptionHTML = 56;
                let maxCharDescriptionHTML = 10000;
                if (isUpbase) {
                    minCharDescriptionHTML = 9;
                    maxCharDescriptionHTML = 5000
                }
                _schema[`${DESCRIPTION_HTML}_${index}`] = Yup.string()
                    .required(formatMessage({ defaultMessage: "Vui lòng nhập {name}" }, { name: formatMessage({ defaultMessage: 'mô tả sản phẩm' }) }))
                    .min(minCharDescriptionHTML, formatMessage({ defaultMessage: 'Mô tả sản phẩm phải có tối thiểu {length} ký tự hoặc có tối thiểu 1 ảnh' }, { length: minCharDescriptionHTML }))
                    .max(maxCharDescriptionHTML, formatMessage({ defaultMessage: "{name} tối đa {length} ký tự" }, { length: maxCharDescriptionHTML, name: formatMessage({ defaultMessage: 'Mô tả sản phẩm' }) }));
            }
            if (isLazada) {
                _initValues[`${DESCRIPTION_SHORT}_${index}`] = product?.short_description || ''
            }
        });

        setFormVariable({ initValues: _initValues, schema: _schema, products: _products })
    }

    const [channel] = useMemo(() => {
        const { products, // ScGetSmeProducts.products
            dataStore, // query_sc_stores_basic
            currentChannel
        } = history?.location?.state || {};

        handleProductsData(products, dataStore, currentChannel)

        return [currentChannel]
    }, [history?.location?.state])

    const onSubmit = async (values, is_sync = 0) => {
        const isShopee = channel == 'shopee';
        const isTiktok = channel == 'tiktok';
        const isLazada = channel == 'lazada';
        const isTiki = channel == 'tiki';
        const isUpbase = channel == 'upbase';
        const isHaravan = channel == 'haravan';
        const variables = {
            is_sync,
            products: formVariable.products.map((p, index) => {
                const product_id = p.raw.id;
                const product_name = values[`name_${index}`];
                const item = {
                    product_id,
                    product_name
                }
                const special_type = p?._special_type
                if (isShopee) {
                    if (special_type != 1) {
                        item[DESCRIPTION] = values[`${DESCRIPTION}_${index}`]
                    } else {
                        item[DESCRIPTION_EXTEND] = values[`${DESCRIPTION_EXTEND}_${index}`]
                    }
                }
                if (isTiki || isTiktok || isLazada || isUpbase || isHaravan) {
                    item[DESCRIPTION_HTML] = values[`${DESCRIPTION_HTML}_${index}`]
                }
                if (isLazada) {
                    item['short_description'] = values[`${DESCRIPTION_SHORT}_${index}`]
                }
                return item
            })
        }
        updateMultiProductInfo({
            variables
        }).then(({ data }) => {
            if (!!data?.scUpdateMultiProductInfo?.success) {
                addToast(data?.scUpdateMultiProductInfo?.message || formatMessage({ defaultMessage: "Cập nhật thông tin thành công" }), { appearance: 'success' })
                history.push('/product-stores/list')
            }
            else {
                addToast(data?.scUpdateMultiProductInfo?.message || formatMessage({ defaultMessage: "Cập nhật thông tin không thành công thành công" }), { appearance: 'error' })
            }
        }).catch((e) => {
            addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra" }), { appearance: 'error' })
            console.log(e);
        })
    }

    return (<Formik
        initialValues={formVariable.initValues}
        validationSchema={Yup.object().shape(formVariable.schema)}
        enableReinitialize>
        {({ values, validateForm, handleSubmit }) => {
            return (
                <>
                    <LoadingDialog show={loadingUpdate} />
                    <Card>
                        <CardBody>
                            <TableInfo
                                products={formVariable.products}
                                channel={channel}
                            />
                        </CardBody>
                    </Card>
                    {!!formVariable.products.length && <div className='d-flex justify-content-end mt-4'>
                        <button
                            type="button"
                            className="btn border-primary text-primary  mr-3"
                            style={{ width: 160 }}
                            onClick={(e) => {
                                history.push('/product-stores/list')
                            }}
                        >
                            {formatMessage({ defaultMessage: "HUỶ BỎ" })}
                        </button>
                        <button
                            className="btn border-primary text-primary mr-3"
                            style={{ width: 160 }}
                            onClick={async (e) => {
                                let error = await validateForm();
                                console.log(error);
                                if (Object.keys(error).length > 0) {
                                    handleSubmit()
                                    addToast(formatMessage({ defaultMessage: "Vui lòng nhập đủ thông tin" }), { appearance: 'error' })
                                    return;
                                }
                                onSubmit(values)
                            }}
                        >
                            {formatMessage({ defaultMessage: "CẬP NHẬT" })}
                        </button>
                        <button
                            className="btn btn-primary"
                            style={{ width: 160 }}
                            onClick={async (e) => {
                                let error = await validateForm();
                                console.log(error);
                                if (Object.keys(error).length > 0) {
                                    handleSubmit()
                                    addToast(formatMessage({ defaultMessage: "Vui lòng nhập đủ thông tin" }), { appearance: 'error' })
                                    return;
                                }
                                onSubmit(values, 1)
                            }}
                        >
                            {formatMessage({ defaultMessage: "LƯU & ĐĂNG BÁN" })}
                        </button>
                    </div>}
                </>
            )
        }}
    </Formik>)
}

export default ProductEditByAI