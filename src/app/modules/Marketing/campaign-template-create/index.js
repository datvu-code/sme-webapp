/* eslint-disable no-unused-expressions */
import { useMutation, useQuery } from '@apollo/client';
import { Form, Formik } from "formik";
import queryString from 'querystring';
import React, { Fragment, memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { Helmet } from 'react-helmet-async';
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from 'react-router-dom';
import { useToasts } from 'react-toast-notifications';
import { useSubheader } from '../../../../_metronic/layout/_core/MetronicSubheader';
import { RouterPrompt } from '../../../../components/RouterPrompt';
import mutate_scRemoveProductFrameImages from '../../../../graphql/mutate_scRemoveProductFrameImages';
import LoadingDialog from '../../ProductsStore/products-list-draf/dialog/LoadingDialog';
import ModalLoadFrameImage from '../../ProductsStore/products-list/dialog/ModalLoadFrameImage';
import { OPTIONS_TYPE_LIMIT, queryGetScProducts } from '../Constants';
import { MarketingProvider, useMarketingContext } from '../contexts/MarketingContext';
import ModalAddProducts from '../dialog/ModalAddProducts';
import ModalConfirmAddFrame from '../dialog/ModalConfirmAddFrame';
import ModalImportCampaignItems from '../dialog/ModalImportCampaignItems';
import ModalProductCreateFrameImg from '../dialog/ModalProductCreateFrameImg';
import ModalResultImportFile from '../dialog/ModalResultImportFile';
import mutate_mktSaveCampaignTemplate from '../../../../graphql/mutate_mktSaveCampaignTemplate';
import InfoCampaignTemplate from './InfoCampaignTemplate';
import DetailCampaignTemplate from './DetailCampaignTemplate';
import { randomString } from '../../../../utils';
import dayjs from 'dayjs';
import query_mktFindCampaignTemplate from '../../../../graphql/query_mktFindCampaignTemplate';
import { minBy } from 'lodash';
import ModalImportCampaignDiscount from '../dialog/ModalImportCampaignDiscount';
import { CAMPAIGN_SOURCE, OPTIONS_TYPE_MARKETING2, SOURCE_SHOP } from '../contexts/marketing-constants';
import useTrackingGA4 from '../../../../hooks/useTrackingGA4';
import { create_campaign_template_button_create, get_on_boarding_key } from '../../../../utils/onboardingKey';
import { getStoreTrackingParams } from '../getStoreTrackingParams';

const CampaignTemplateCreate = memo(({ }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const paramsQuery = queryString.parse(location.search.slice(1, 100000));
    const { addToast } = useToasts();
    const [showAddProduct, setShowAddProduct] = useState(false);
    const [productSelect, setProductSelect] = useState([]);
    const [syncImg, setSyncImg] = useState(null);
    const [idsFrameImg, setIdsFrameImg] = useState([]);
    const [isShowCreateFrameImg, setIsShowCreateFrameImg] = useState(false);
    const [productNotImgOrigin, setProductNotImgOrigin] = useState([]);
    const [showImportCampaignItems, setShowImportCampaignItems] = useState(false);
    const [showWarningPrompt, setShowWarningPrompt] = useState(false);
    const [showImportCampaignDiscount, setShowImportCampaignDiscount] = useState(false);
    const [showWarningItemType, setShowWarningItemType] = useState(false);
    const [dataResultImport, setDataResultImport] = useState(null);
    const { setBreadcrumbs } = useSubheader();
    const { initialValues, validateSchema, queryVariables, storeOptions, buildStateFromCampaignItems, campaignItems, setCampaignItems, addCampaignItemsManual, isCreateFlashsaleShopee, channelCampaign, isFlashSale } = useMarketingContext();
    const { trackSelectStore, trackViewCreate, trackComplete } = useTrackingGA4('sale_list');
    const { typeCampaign, page, limit } = queryVariables;
    const [preHandle, setPreHandle] = useState(-1); // -1: đang xử lý, 0: không tồn tại campaign; 1: tồn tại campaign


    const [listRangeTime, setListRangeTime] = useState([{
        id: randomString(),
        range: [new Date(dayjs().set('hour', 0).set('minute', 0).set('second', 0).toISOString()), new Date(dayjs().set('hour', 23).set('minute', 59).set('second', 59).toISOString())],//[new Date(dayjs().add(15, 'minute').toISOString()), new Date(dayjs().add(15, 'minute').add(1, "hour").toISOString())],
        error: null
    }]);
    const [mktSaveCampaignTemplate, { loading: loadingMktSaveCampaignTemplate }] = useMutation(mutate_mktSaveCampaignTemplate, {});
    const [scRemoveProductFrameImg, { loading: loadingRemoveFrameImage }] = useMutation(mutate_scRemoveProductFrameImages, {
        awaitRefetchQueries: true,
        onCompleted: (data) => {
            setProductSelect([])
        }
    });

    const title = useMemo(() => {
        // xử lý trường hợp tự sửa url
        const { channel, source, typeCampaign } = paramsQuery;
        const campaign = (OPTIONS_TYPE_MARKETING2[channel] ?? []).find(cp => {
            return cp?.source == source && cp?.type == typeCampaign
        })
        if (!!campaign) {
            setPreHandle(1);
            return campaign.label
        }
        else {
            setPreHandle(0);
            return "Chương trình khuyến mại"
        }
    }, [])

    useEffect(() => {
        const { channel, source, typeCampaign } = paramsQuery;
        const campaign = (OPTIONS_TYPE_MARKETING2[channel] ?? []).find(cp => {
            return cp?.source == source && cp?.type == typeCampaign
        })
        if (!!campaign) {
            setBreadcrumbs([
                { title: (source == 1 ? 'Chương trình của shop trên ' : "Chương trình của sàn trên ") + (channel == 'shopee' ? "Shopee" : "Tiktok") },
                { title: formatMessage({ defaultMessage: 'Tạo chương trình khuyến mãi sàn hàng loạt' }) },
                { title: campaign.title },
            ]);
        }
    }, []);

    useEffect(() => {
        trackViewCreate({
            campaign_type: 'template',
            channel: paramsQuery?.channel || null,
        });
    }, []);

    const { data: dataFindCampaignTemplate } = useQuery(query_mktFindCampaignTemplate, {
        variables: {
            id: +paramsQuery?.id
        },
        skip: !paramsQuery?.id,
        fetchPolicy: 'cache-and-network'
    })

    useMemo(() => {
        if (paramsQuery?.action != 'copy') return;
        if (!!dataFindCampaignTemplate?.mktFindCampaignTemplate?.list_range_time) {
            const listDate = dataFindCampaignTemplate?.mktFindCampaignTemplate?.list_range_time || {};
            setListRangeTime(listDate?.map(item => ({
                id: randomString(),
                range: [new Date(item?.start_time * 1000), new Date(item?.end_time * 1000)],
                error: ''
            })))
        }

        buildStateFromCampaignItems({
            type: dataFindCampaignTemplate?.mktFindCampaignTemplate?.item_type == 1 ? 'product' : 'variant',
            from: 'template',
            infoCampaign: {
                ...dataFindCampaignTemplate?.mktFindCampaignTemplate,
                campaignItem: dataFindCampaignTemplate?.mktFindCampaignTemplate?.campaignItems
            },
            isCopy: true
        })
    }, [dataFindCampaignTemplate?.mktFindCampaignTemplate])

    const isSelectedAll = useMemo(() => {
        if (campaignItems?.slice((page - 1) * limit, page * limit)?.length == 0) return false;
        return campaignItems?.slice((page - 1) * limit, page * limit)?.every(product => productSelect?.some(item => item?.id == product?.id));
    }, [productSelect, campaignItems]);

    const handleSelectAll = useCallback(
        (e) => {
            if (isSelectedAll) {
                setProductSelect(prev => prev.filter(item => !campaignItems?.slice((page - 1) * limit, page * limit).some(variant => variant?.id == item?.id)))
            } else {
                const data_filtered = campaignItems?.slice((page - 1) * limit, page * limit)?.filter(
                    _product => !productSelect?.some(__ => __?.id == _product?.id)
                )
                setProductSelect(prev => [...prev, ...data_filtered]);
            }
        }, [productSelect, campaignItems, isSelectedAll]
    );


    const removeFrameImgBatch = async () => {
        let res = await scRemoveProductFrameImg({ variables: { products: productSelect?.map(item => item?.id) } });
        if (!!res?.data?.scRemoveProductFrameImages?.success) {
            addToast(res?.data?.scRemoveProductFrameImages?.message || formatMessage({ defaultMessage: 'Xoá khung ảnh hàng loạt thành công' }), { appearance: 'success' });
        } else {
            addToast(res?.data?.scRemoveProductFrameImages?.message || formatMessage({ defaultMessage: 'Xoá khung ảnh hàng loạt thất bại' }), { appearance: 'error' });
        }
    }

    const createFrameImgBatch = () => {
        let productNotImgOrigin = productSelect.filter(item => !item?.productAssets.some(_asset => _asset.type === 4));
        setIdsFrameImg(productSelect?.map(item => item?.id));
        if (productNotImgOrigin?.length > 0) {
            setProductNotImgOrigin(productNotImgOrigin?.map(item => item?.name));
            return;
        }

        setIsShowCreateFrameImg(true);
    }

    return (
        <Fragment>
            <Helmet
                titleTemplate={'UpS - ' + title}
                defaultTitle={'UpS - ' + title}
            >
                <meta
                    name="description"
                    content={'UpS - ' + title}
                />
            </Helmet>
            <ModalProductCreateFrameImg
                setProductSelect={setProductSelect}
                show={isShowCreateFrameImg}
                ids={idsFrameImg}
                onHide={() => setIsShowCreateFrameImg(false)}
                setSyncImg={setSyncImg}
            />
            {!!syncImg && <ModalLoadFrameImage
                syncImg={syncImg}
                onHide={() => setSyncImg(null)}
            />}
            <LoadingDialog show={loadingRemoveFrameImage || loadingMktSaveCampaignTemplate} />
            <ModalConfirmAddFrame
                setIsShowCreateFrameImg={setIsShowCreateFrameImg}
                productNotImgOrigin={productNotImgOrigin}
                setProductNotImgOrigin={setProductNotImgOrigin}
            />
            <Formik
                initialValues={initialValues}
                enableReinitialize
                validationSchema={validateSchema}
            >
                {({ values, setFieldValue, validateForm, handleSubmit, setValues }) => {
                    const changed = values['__changed__'];

                    if (preHandle == 1)
                        return (
                            <Form>
                                <RouterPrompt
                                    when={changed}
                                    title={formatMessage({ defaultMessage: 'Bạn đang tạo CTKM. Mọi thông tin bạn tạo trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?' })}
                                    cancelText={formatMessage({ defaultMessage: 'Không' })}
                                    okText={formatMessage({ defaultMessage: 'Có, Thoát' })}
                                    onOK={() => true}
                                    onCancel={() => false}
                                />
                                <ModalImportCampaignItems
                                    storeId={+values?.store}
                                    type={values?.typeItem == 2 ? 'variant' : 'product'}
                                    show={showImportCampaignItems}
                                    onHide={() => setShowImportCampaignItems(false)}
                                    setDataResultImport={async (result) => {
                                        let formValues = { ...values };

                                        const productIds = [...new Set(result?.list_pass?.map(item => item?.sc_product_id))];
                                        const scProducts = await queryGetScProducts(productIds);

                                        (result?.list_pass || []).forEach(item => {
                                            const scProduct = scProducts?.find(prod => prod?.id == item?.sc_product_id);
                                            const scProductPrice = minBy(scProduct?.productVariants, 'price')?.price;

                                            if (values?.typeItem == 1) {
                                                formValues[`campaign-${item?.sc_product_id}-discount-value`] = item?.promotional_price ? (scProductPrice - item?.promotional_price) : ''
                                                formValues[`campaign-${item?.sc_product_id}-discount-percent`] = item?.promotional_price ? Math.ceil(((scProductPrice - item?.promotional_price) / scProductPrice) * 100) : ''
                                                formValues[`campaign-${item?.sc_product_id}-promotion_price`] = item?.promotional_price || ''
                                                formValues[`campaign-${item?.sc_product_id}-quantity_per_user`] = item?.purchase_limit ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                                                formValues[`campaign-${item?.sc_product_id}-quantity_per_user_number`] = item?.purchase_limit || 1
                                                formValues[`campaign-${item?.sc_product_id}-purchase_limit`] = item?.promotion_stock ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                                                formValues[`campaign-${item?.sc_product_id}-purchase_limit_number`] = item?.promotion_stock || 1
                                            } else {
                                                const scProductVariant = scProduct?.productVariants?.find(variant => variant?.id == item?.sc_variant_id);
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-active`] = true
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-discount-value`] = item?.promotional_price ? (scProductVariant?.price - item?.promotional_price) : ''
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-discount-percent`] = item?.promotional_price ? Math.ceil(((scProductVariant?.price - item?.promotional_price) / scProductVariant?.price) * 100) : ''
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-promotion_price`] = item?.promotional_price || ''
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-quantity_per_user`] = item?.purchase_limit ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-quantity_per_user_number`] = item?.purchase_limit || 1
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-purchase_limit`] = item?.promotion_stock ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-purchase_limit_number`] = item?.promotion_stock || 1
                                            }
                                        })
                                        setValues(formValues)
                                        setDataResultImport(result)
                                    }}
                                />
                                {showImportCampaignDiscount && <ModalImportCampaignDiscount
                                    storeId={+values?.store}
                                    type={values?.typeItem == 2 ? 'variant' : 'product'}
                                    show={showImportCampaignDiscount}
                                    onHide={() => setShowImportCampaignDiscount(false)}
                                    setDataResultImport={async (result) => {
                                        let formValues = { ...values };

                                        const productIds = [...new Set(result?.list_pass?.map(item => item?.sc_product_id))];
                                        const scProducts = await queryGetScProducts(productIds);
                                        scProducts?.forEach(scProduct => {
                                            scProduct?.productVariants.forEach(productVariant => {
                                                formValues[`campaign-${productVariant?.sc_product_id}-${productVariant?.id}-active`] = false
                                            });
                                        });

                                        (result?.list_pass || []).forEach(item => {
                                            const scProduct = scProducts?.find(prod => prod?.id == item?.sc_product_id);
                                            const scProductPrice = minBy(scProduct?.productVariants, 'price')?.price;

                                            if (values?.typeItem == 1) {
                                                formValues[`campaign-${item?.sc_product_id}-discount-value`] = item?.promotional_price ? (scProductPrice - item?.promotional_price) : ''
                                                formValues[`campaign-${item?.sc_product_id}-discount-percent`] = item?.promotional_price ? Math.ceil(((scProductPrice - item?.promotional_price) / scProductPrice) * 100) : ''
                                                formValues[`campaign-${item?.sc_product_id}-promotion_price`] = item?.promotional_price || ''
                                                formValues[`campaign-${item?.sc_product_id}-quantity_per_user`] = item?.purchase_limit ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                                                formValues[`campaign-${item?.sc_product_id}-quantity_per_user_number`] = item?.purchase_limit || 1
                                                formValues[`campaign-${item?.sc_product_id}-purchase_limit`] = item?.promotion_stock ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                                                formValues[`campaign-${item?.sc_product_id}-purchase_limit_number`] = item?.promotion_stock || 1
                                            } else {
                                                const scProductVariant = scProduct?.productVariants?.find(variant => variant?.id == item?.sc_variant_id);
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-active`] = true
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-discount-value`] = item?.promotional_price ? (scProductVariant?.price - item?.promotional_price) : ''
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-discount-percent`] = item?.promotional_price ? Math.ceil(((scProductVariant?.price - item?.promotional_price) / scProductVariant?.price) * 100) : ''
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-promotion_price`] = item?.promotional_price || ''
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-quantity_per_user`] = item?.purchase_limit ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-quantity_per_user_number`] = item?.purchase_limit || 1
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-purchase_limit`] = item?.promotion_stock ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                                                formValues[`campaign-${item?.sc_product_id}-${item?.sc_variant_id}-purchase_limit_number`] = item?.promotion_stock || 1
                                            }
                                        })
                                        setValues(formValues)
                                        result.import_discount = 1;
                                        setDataResultImport(result)
                                    }}
                                />}
                                <ModalResultImportFile
                                    result={dataResultImport}
                                    onHide={() => {
                                        const infoCampaignItems = dataResultImport?.list_pass?.map(item => {
                                            return {
                                                sc_product_id: item?.sc_product_id,
                                                sc_variant_id: item?.sc_variant_id,
                                                list_sc_variant_id: item?.list_sc_variant_id?.filter(_item => _item != item?.sc_variant_id)
                                            }
                                        })?.filter(item => {
                                            if (values?.typeItem == 1) {
                                                return !campaignItems?.some(ci => ci?.id == item?.sc_product_id)
                                            } else {
                                                return !campaignItems?.some(ci => ci?.productVariants?.some(variant => variant?.id == item?.sc_variant_id))
                                            }
                                        });

                                        addCampaignItemsManual({
                                            type: values?.typeItem == 1 ? 'product' : 'variant',
                                            from: 'template',
                                            infoCampaignItems,
                                        })
                                        setDataResultImport(null);
                                    }}
                                />
                                {showAddProduct && <ModalAddProducts
                                    show={showAddProduct}
                                    onHide={() => setShowAddProduct(false)}
                                    productsCampaign={campaignItems}
                                    onAddProductsCampaign={products => {
                                        const infoCampaignItems = values?.typeItem == 2
                                            ? products?.flatMap(product => product?.productVariants?.map(variant => ({ sc_variant_id: variant?.id })))
                                            : products?.map(product => ({ sc_product_id: product?.id }))

                                        // Add value formilk
                                        const formValues = { ...values };
                                        products.forEach(product => {
                                            if (values?.typeItem == 1) {
                                                formValues[`campaign-${product?.id}-discount-value`] = ''
                                                formValues[`campaign-${product?.id}-discount-percent`] = ''
                                                formValues[`campaign-${product?.id}-promotion_price`] = ''
                                                formValues[`campaign-${product?.id}-purchase_limit`] = isCreateFlashsaleShopee ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                                                formValues[`campaign-${product?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                                                formValues[`campaign-${product?.id}-purchase_limit_number`] = 1
                                                formValues[`campaign-${product?.id}-quantity_per_user_number`] = 1
                                            }

                                            if (values?.typeItem == 2) {
                                                (product?.productVariants || []).forEach(variant => {
                                                    formValues[`campaign-${product?.id}-${variant?.id}-active`] = variant?.sellable_stock > 0 ? true : false;
                                                    formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = ''
                                                    formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = ''
                                                    formValues[`campaign-${product?.id}-${variant?.id}-promotion_price`] = isCreateFlashsaleShopee ? (variant?.sellable_stock > 0 ? '' : variant?.price) : ''
                                                    formValues[`campaign-${product?.id}-${variant?.id}-purchase_limit`] = isCreateFlashsaleShopee ? OPTIONS_TYPE_LIMIT[1] : OPTIONS_TYPE_LIMIT[0]
                                                    formValues[`campaign-${product?.id}-${variant?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                                                    formValues[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`] = 1
                                                    formValues[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`] = 1
                                                    if (paramsQuery?.channel == "shopee") formValues[`campaign-${product?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                                                })
                                            }
                                        });
                                        setValues(formValues);

                                        // Build campaign items
                                        addCampaignItemsManual({
                                            type: values?.typeItem == 2 ? 'variant' : 'product',
                                            from: 'modal',
                                            infoCampaignItems: infoCampaignItems,
                                            channel_code: channelCampaign?.code
                                        });
                                    }}
                                    currentStore={+values?.store}
                                    optionsStore={storeOptions?.map((store) => {
                                        return {
                                            value: store.value,
                                            label: store.label,
                                            logo: store.logo,
                                            channel: store.channel
                                        }
                                    })}
                                    limit={isCreateFlashsaleShopee ? 10 : -1}
                                />}
                                <Modal
                                    show={showWarningPrompt}
                                    aria-labelledby="example-modal-sizes-title-lg"
                                    centered
                                    backdrop={'static'}
                                >
                                    <Modal.Body className="overlay overlay-block cursor-default text-center">
                                        <div className="mb-4" >Việc thay đổi loại giảm giá sẽ làm xoá thông tin về giá của các hàng hoá đã chọn bên dưới. Bạn vẫn muốn tiếp tục?</div>

                                        <div className="form-group mb-0">
                                            <button
                                                type="button"
                                                className="btn btn-light btn-elevate mr-3"
                                                style={{ minWidth: 100 }}
                                                onClick={() => {
                                                    setShowWarningPrompt(false)
                                                }}
                                            >
                                                <span className="font-weight-boldest">Đóng</span>
                                            </button>
                                            <button
                                                type="button"
                                                className={`btn btn-primary font-weight-bold`}
                                                style={{ minWidth: 100 }}
                                                onClick={() => {
                                                    const formValues = { ...values };
                                                    if (values[`typeDiscount`] == 1) {
                                                        formValues['typeDiscount'] = 2
                                                    } else {
                                                        formValues['typeDiscount'] = 1
                                                    }
                                                    campaignItems?.forEach(product => {
                                                        if (values?.typeItem == 1) {
                                                            formValues[`campaign-${product?.id}-quantity_per_user_number`] = ''
                                                            formValues[`campaign-${product?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                                                            formValues[`campaign-${product?.id}-purchase_limit_number`] = ''
                                                            formValues[`campaign-${product?.id}-purchase_limit`] = OPTIONS_TYPE_LIMIT[0]
                                                            formValues[`campaign-${product?.id}-discount-percent`] = ''
                                                            formValues[`campaign-${product.id}-promotion_price`] = ''
                                                            formValues[`campaign-${product?.id}-discount-value`] = ''
                                                        }

                                                        if (values?.typeItem == 2) {
                                                            (product?.productVariants || []).forEach(variant => {
                                                                // formValues[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`] = ''
                                                                // formValues[`campaign-${product?.id}-${variant?.id}-quantity_per_user`] = OPTIONS_TYPE_LIMIT[0]
                                                                // formValues[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`] = ''
                                                                // formValues[`campaign-${product?.id}-${variant?.id}-purchase_limit`] = OPTIONS_TYPE_LIMIT[0]
                                                                formValues[`campaign-${product?.id}-${variant?.id}-discount-percent`] = ''
                                                                if (!(isCreateFlashsaleShopee && !formValues[`campaign-${product?.id}-${variant?.id}-active`])) // check rieng shopee
                                                                    formValues[`campaign-${product.id}-${variant?.id}-promotion_price`] = ''
                                                                formValues[`campaign-${product?.id}-${variant?.id}-discount-value`] = ''
                                                            })
                                                        }
                                                    })
                                                    setValues(formValues);
                                                    setShowWarningPrompt(false)
                                                }}
                                            >
                                                <span className="font-weight-boldest">Xác nhận</span>
                                            </button>
                                        </div>
                                    </Modal.Body>
                                </Modal >

                                <Modal
                                    show={showWarningItemType}
                                    aria-labelledby="example-modal-sizes-title-lg"
                                    centered
                                    backdrop={'static'}
                                >
                                    <Modal.Body className="overlay overlay-block cursor-default text-center">
                                        <div className="mb-4" >Việc thay đổi loại sản phẩm hoặc hàng hóa sẽ làm xoá thông tin đã chọn bên dưới. Bạn vẫn muốn tiếp tục?</div>

                                        <div className="form-group mb-0">
                                            <button
                                                type="button"
                                                className="btn btn-light btn-elevate mr-3"
                                                style={{ minWidth: 100 }}
                                                onClick={() => setShowWarningItemType(false)}
                                            >
                                                <span className="font-weight-boldest">Đóng</span>
                                            </button>
                                            <button
                                                type="button"
                                                className={`btn btn-primary font-weight-bold`}
                                                style={{ minWidth: 100 }}
                                                onClick={() => {
                                                    if (values[`typeItem`] == 1) {
                                                        setFieldValue('typeItem', 2)
                                                    } else {
                                                        setFieldValue('typeItem', 1)
                                                    }

                                                    setCampaignItems([]);
                                                    setShowWarningItemType(false);
                                                }}
                                            >
                                                <span className="font-weight-boldest">Xác nhận</span>
                                            </button>
                                        </div>
                                    </Modal.Body>
                                </Modal >

                                <InfoCampaignTemplate
                                    listRangeTime={listRangeTime}
                                    setListRangeTime={setListRangeTime}
                                    setShowWarningPrompt={setShowWarningPrompt}
                                />

                                <DetailCampaignTemplate
                                    productSelect={productSelect}
                                    setProductSelect={setProductSelect}
                                    isSelectedAll={isSelectedAll}
                                    handleSelectAll={handleSelectAll}
                                    setShowWarningItemType={setShowWarningItemType}
                                    setShowImportCampaignItems={setShowImportCampaignItems}
                                    setShowImportCampaignDiscount={setShowImportCampaignDiscount}
                                    setShowAddProduct={setShowAddProduct}
                                    createFrameImgBatch={createFrameImgBatch}
                                    removeFrameImgBatch={removeFrameImgBatch}
                                    handleCaseShopee={isCreateFlashsaleShopee}
                                />

                                <div className='form-group d-flex justify-content-end mt-8 group-button-fixed-bottom pr-10' style={{ zIndex: 10 }}>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault()
                                            history.push(
                                                `/marketing/sale-list`
                                            );
                                        }}
                                        className="btn btn mr-3"
                                        style={{ border: "1px solid #ff5629", color: "#ff5629" }}
                                    >
                                        {formatMessage({ defaultMessage: 'HỦY BỎ' })}
                                    </button>
                                    <button
                                        className="btn btn-primary btn-elevate"
                                        onClick={async (e) => {
                                            e.preventDefault();
                                            setFieldValue('__changed__', false)
                                            const totalError = await validateForm()
                                            if (listRangeTime?.some(time => !!time?.error)) {
                                                addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' })
                                                return;
                                            }

                                            (campaignItems || []).forEach(product => {
                                                if (values?.typeDiscount == 1) {
                                                    delete totalError[`campaign-${product?.id}-discount-percent`];
                                                } else {
                                                    delete totalError[`campaign-${product?.id}-discount-value`];
                                                }
                                                if (values[`campaign-${product?.id}-quantity_per_user`]?.value == 1) {
                                                    delete totalError[`campaign-${product?.id}-quantity_per_user_number`];
                                                }
                                                if (values[`campaign-${product?.id}-purchase_limit`]?.value == 1) {
                                                    delete totalError[`campaign-${product?.id}-purchase_limit_number`];
                                                }
                                                (product?.productVariants || []).forEach(variant => {
                                                    if (values?.typeDiscount == 1) {
                                                        delete totalError[`campaign-${product?.id}-${variant?.id}-discount-percent`];
                                                    } else {
                                                        delete totalError[`campaign-${product?.id}-${variant?.id}-discount-value`];
                                                    }
                                                    if (values[`campaign-${product?.id}-${variant?.id}-purchase_limit`]?.value == 1) {
                                                        delete totalError[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`]
                                                    }
                                                    if (values[`campaign-${product?.id}-${variant?.id}-quantity_per_user`]?.value == 1) {
                                                        delete totalError[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`]
                                                    }
                                                })
                                            })

                                            if (Object.keys(totalError)?.filter((item) => {
                                                return !['quantity_per_user_number', 'quantity_number', 'discount_percent', 'discount_value'].includes(item)
                                            })?.length > 0) {
                                                handleSubmit()
                                                addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' })
                                                return;
                                            } else {
                                                const campaignForTracking = (OPTIONS_TYPE_MARKETING2[paramsQuery.channel] ?? []).find((cp) => {
                                                    return cp?.source == paramsQuery.source && cp?.type == paramsQuery.typeCampaign;
                                                });
                                                const sourceLabelForTracking = CAMPAIGN_SOURCE?.find((s) => s.value == +paramsQuery?.source)?.label || null;
                                                const storeTracking = getStoreTrackingParams(values?.store, storeOptions);
                                                trackSelectStore({
                                                    channel: paramsQuery?.channel || null,
                                                    source: sourceLabelForTracking,
                                                    template_name: campaignForTracking?.label || null,
                                                    ...storeTracking,
                                                });
                                                const featSync = (paramsQuery.channel == "shopee" || paramsQuery.channel == "tiktok") && isFlashSale
                                                const isShopee = paramsQuery.channel == "shopee";
                                                console.log("campain-template-create", listRangeTime);
                                                const { data } = await mktSaveCampaignTemplate({
                                                    variables: {
                                                        campaign_template_info: {
                                                            connector_channel_code: paramsQuery.channel,
                                                            discount_type: +values?.typeDiscount,
                                                            name: values?.name,
                                                            item_type: values?.typeItem,
                                                            list_range_time: isCreateFlashsaleShopee ?
                                                                values.timeValue?.map(_ => ({ start_time: _?.start_time, end_time: _?.end_time })) :
                                                                listRangeTime?.map(item => ({
                                                                    start_time: dayjs(item?.range?.[0]).unix(),
                                                                    end_time: dayjs(item?.range?.[1]).unix(),
                                                                })),
                                                            source: +paramsQuery.source || SOURCE_SHOP,
                                                            store_id: +values?.store,
                                                            ...(featSync ? { time_before_sync: values?.sync == 1 ? 0 : +values?.time_before_sync } : {}),
                                                            campaign_type: +paramsQuery?.typeCampaign,
                                                            ...(isCreateFlashsaleShopee ? { timeslot_ids: values.timeValue?.map(_ => _?.timeslot_id)?.join(",") } : {})
                                                        },
                                                        campaign_items: campaignItems.flatMap((product) => {
                                                            if (values?.typeItem == 1) {
                                                                return {
                                                                    discount_percent: Math.ceil(+values[`campaign-${product?.id}-discount-percent`]),
                                                                    promotion_price: Math.ceil(+values[`campaign-${product?.id}-promotion_price`]),
                                                                    promotion_stock: values[`campaign-${product?.id}-purchase_limit`].value == 2 ? +values[`campaign-${product?.id}-purchase_limit_number`] : null,
                                                                    purchase_limit: values[`campaign-${product?.id}-quantity_per_user`].value == 2 ? +values[`campaign-${product?.id}-quantity_per_user_number`] : null,
                                                                    sc_product_id: product?.id,
                                                                    ref_product_id: product?.ref_id,
                                                                    sc_variant_id: null,
                                                                    sc_variant_sku: null,
                                                                    ref_variant_id: null,
                                                                    sme_variant_id: '',
                                                                    sme_variant_sku: ''
                                                                }
                                                            }

                                                            if (values?.typeItem == 2) {
                                                                return product?.productVariants
                                                                    // ?.filter(variant => isCreateFlashsaleShopee ? true : values[`campaign-${product?.id}-${variant?.id}-active`])
                                                                    ?.map(variant => ({
                                                                        discount_percent: Math.ceil(+values[`campaign-${product?.id}-${variant?.id}-discount-percent`]),
                                                                        promotion_price: Math.ceil(+values[`campaign-${product?.id}-${variant?.id}-promotion_price`]),
                                                                        promotion_stock: values[`campaign-${product?.id}-${variant?.id}-purchase_limit`].value == 2 ? +values[`campaign-${product?.id}-${variant?.id}-purchase_limit_number`] : null,
                                                                        purchase_limit: isShopee
                                                                            ? (values[`campaign-${product?.id}-quantity_per_user`].value == 2 ? +values[`campaign-${product?.id}-quantity_per_user_number`] : null)
                                                                            : values[`campaign-${product?.id}-${variant?.id}-quantity_per_user`].value == 2 ? +values[`campaign-${product?.id}-${variant?.id}-quantity_per_user_number`] : null,
                                                                        sc_product_id: product?.id,
                                                                        sc_variant_id: variant?.id,
                                                                        sc_variant_sku: variant?.sku,
                                                                        ref_product_id: product?.ref_id,
                                                                        ref_variant_id: variant?.ref_id,
                                                                        sme_variant_id: '',
                                                                        sme_variant_sku: '',
                                                                        // ...(isCreateFlashsaleShopee ? { is_enable: values[`campaign-${product?.id}-${variant?.id}-active`] ? 1 : 2 } : {})
                                                                        is_enable: values[`campaign-${product?.id}-${variant?.id}-active`] ? 1 : 2
                                                                    }))
                                                            }
                                                        }),
                                                        support_data: {
                                                            on_create_reserve_ticket: 0,
                                                            on_create_schedule_frame: 0,
                                                        }
                                                    }

                                                })
                                                if (data?.mktSaveCampaignTemplate?.success) {
                                                    trackComplete({
                                                        status: 'success',
                                                        error_message: null,
                                                        channel: paramsQuery?.channel || null,
                                                        source: sourceLabelForTracking,
                                                        template_name: campaignForTracking?.label || null,
                                                        ...storeTracking,
                                                    });
                                                    addToast(formatMessage({ defaultMessage: 'Tạo chương trình khuyến mại hàng loạt thành công' }), { appearance: 'success' })
                                                    history.push(
                                                        `/marketing/sale-list?typeCampaign=template`
                                                    )
                                                } else {
                                                    trackComplete({
                                                        status: 'error',
                                                        error_message: data?.mktSaveCampaignTemplate?.message || null,
                                                        channel: paramsQuery?.channel || null,
                                                        source: sourceLabelForTracking,
                                                        template_name: campaignForTracking?.label || null,
                                                        ...storeTracking,
                                                    });
                                                    addToast(data?.mktSaveCampaignTemplate?.message || formatMessage({ defaultMessage: 'Tạo chương trình khuyến mại hàng loạt thất bại' }), { appearance: "error" })
                                                }
                                            }
                                        }}
                                        id={get_on_boarding_key(location.pathname, create_campaign_template_button_create)}
                                    >
                                        {formatMessage({ defaultMessage: 'TẠO CHƯƠNG TRÌNH' })}
                                    </button>
                                </div>
                            </Form>)
                    if (preHandle == -1) return <></>
                    if (preHandle == 0) return <>{formatMessage({ defaultMessage: "Không tìm thấy chương trình" })}</>
                }}
            </Formik>
        </Fragment>
    );
});

const CamPaignCreateTemplateWrapper = () => {
    return (
        <MarketingProvider>
            <CampaignTemplateCreate />
        </MarketingProvider>
    )
}

export default CamPaignCreateTemplateWrapper;
