import { useMutation, useQuery } from "@apollo/client";
import React, { Fragment, memo, useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { useHistory } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout";
import ImageView from "../../../../components/ImageView";
import { RouterPrompt } from '../../../../components/RouterPrompt';
import { getImageOriginSanValidate } from "../../../../constants";
import mutate_scUpdateMultiProductOriginImageTag from "../../../../graphql/mutate_scUpdateMultiProductOriginImageTag";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import LoadingDialog from "../product-edit/LoadingDialog";
import ProductImageEditDialog from "../product-image-edit-dialog";
import { ALL, HAVE_NOT_ORIGINAL_IMAGE, HAVE_ORIGINAL_IMAGE } from "../product-update/tag-and-origin-image/UpdateTagOriginImage";
import UpdateTagAndOriginImageDraft from "./UpdateTagAndOriginImageDraft";
import RemoveBackgroundByAI from "../product-update/tag-and-origin-image/RemoveBackgroundByAI";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";

const ProductUpdateTagImageDraf = () => {
    const { setTitle, setBreadcrumbs } = useSubheader();
    const { formatMessage } = useIntl();
    setTitle(formatMessage({ defaultMessage: 'Danh sách sản phẩm lưu nháp' }));
    const history = useHistory();
    const { addToast } = useToasts();
    const [imageInvalid, setImageInvalid] = useState([]);
    const [imgOriginValidateConfig, setImgOriginValidateConfig] = useState({});
    const [removeBgrByAI, setRemoveBgrByAI] = useState(false)
    const [products, setProducts] = useState([]);
    const [dataCrop, setDataCrop] = useState();
    const [errorMessage, setErrorMessage] = useState([]);
    const [change, setChange] = useState(true);
    const [currentFilter, setCurrentFilter] = useState(ALL)

    const { data: dataStore } = useQuery(query_sc_stores_basic, {
        fetchPolicy: 'cache-and-network'
    });

    const [updateOriginImageTags, { loading: loadingUpdate }] = useMutation(mutate_scUpdateMultiProductOriginImageTag);

    useEffect(() => {
        if (removeBgrByAI) {
            setBreadcrumbs([{ title: formatMessage({ defaultMessage: 'Xoá nền bằng AI' }) }]);
        }
        else setBreadcrumbs([{ title: formatMessage({ defaultMessage: 'Sửa ảnh gốc & tag' }) }]);
    }, [removeBgrByAI])

    const [optionsStore] = useMemo(
        () => {
            let _options = dataStore?.sc_stores?.map(_store => {
                let _channel = dataStore?.op_connector_channels?.find(_ccc => _ccc.code == _store.connector_channel_code)
                return { label: _store.name, value: _store.id, logo: _channel?.logo_asset_url }
            }) || [];

            return [_options];
        }, [dataStore]
    );

    useEffect(() => {
        const _products = getProductFromState(history?.location?.state?.list_product, optionsStore)
        setImgOriginValidateConfig(
            getImageOriginSanValidate(history?.location?.state?.list_product?.[0]?.connector_channel_code)
        );
        setProducts(_products);
    }, [history?.location?.state, optionsStore]);

    const onUpdate = async (e) => {
        e.preventDefault();
        const [productBodyUpdate, errors] = getPayload(products, formatMessage)
        console.log({ errors });
        if (errors.length > 0) {
            setErrorMessage(errors);
            return;
        }
        setChange(false);

        // console.log(productBodyUpdate);
        // return
        let res = await updateOriginImageTags({
            variables: {
                products: productBodyUpdate
            }
        })
        if (res?.data?.scUpdateMultiProductOriginImageTag?.success) {
            history.push(`/product-stores/draf?channel=${products?.[0]?.connector_channel_code}`);
            addToast(formatMessage({ defaultMessage: 'Cập nhật ảnh gốc và tag sản phẩm thành công' }), { appearance: 'success' })
        } else {
            setChange(true);
            addToast(res?.data?.scUpdateMultiProductOriginImageTag?.message || formatMessage({ defaultMessage: 'Cập nhật ảnh gốc và tag sản phẩm không thành công' }), { appearance: 'error' })
        }
    }

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            if (currentFilter == ALL) return true;
            if (currentFilter == HAVE_ORIGINAL_IMAGE) return !!p?.imageOrigin;
            if (currentFilter == HAVE_NOT_ORIGINAL_IMAGE) return !p?.imageOrigin;
        }).sort((a, b) => a?.id - b?.id)
    }, [products, currentFilter])

    const onSubmitRemoveBgr = (isSubmit, images) => {
        if (isSubmit) {
            setProducts(prev => {
                return prev.map(_pro => {
                    const _img = images?.find(img => img?.productId == _pro?.id);
                    if (!_img) return _pro
                    return {
                        ..._pro,
                        imageOrigin: {
                            ...(_pro?.imageOrigin || {}),
                            merged_image_url: _img?.source,
                            source: _img?.source,
                            scId: null,
                            id: _img?.asset_id
                        }
                    }
                })
            })
        }
        setRemoveBgrByAI(false);
    }

    return (
        <Fragment>
            <RouterPrompt
                when={change}
                title={formatMessage({ defaultMessage: "Mọi thông tin bạn nhập trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?" })}
                cancelText={formatMessage({ defaultMessage: "KHÔNG" })}
                okText={formatMessage({ defaultMessage: "CÓ, THOÁT" })}
                onOK={() => true}
                onCancel={() => false}
            />
            <LoadingDialog show={loadingUpdate} />
            <ProductImageEditDialog
                show={!!dataCrop}
                dataCrop={dataCrop}
                onHide={() => {
                    setDataCrop(null)
                }}
                isOriginImage={!!dataCrop?.isOriginImage}
                isRemovedBackground={removeBgrByAI}
            />
            {imageInvalid.length > 0 && <ModalImageInvalid imageInvalid={imageInvalid} setImageInvalid={setImageInvalid} />}
            {!!removeBgrByAI ?
                <AuthorizationWrapper keys={['product_store_remove_background_by_ai']}>
                    <RemoveBackgroundByAI
                        products={filteredProducts}
                        setRemoveBgrByAI={setRemoveBgrByAI}
                        onSubmitRemoveBgr={onSubmitRemoveBgr}
                    />
                </AuthorizationWrapper> :
                <Card>
                    <CardBody>
                        <UpdateTagAndOriginImageDraft
                            currentFilter={currentFilter}
                            errorMessage={errorMessage}
                            imgOriginValidateConfig={imgOriginValidateConfig}
                            products={filteredProducts}
                            setCurrentFilter={setCurrentFilter}
                            setDataCrop={setDataCrop}
                            setImageInvalid={setImageInvalid}
                            setProducts={setProducts}
                            setRemoveBgrByAI={setRemoveBgrByAI}
                        />
                        <div className='d-flex justify-content-end mt-8' >
                            <button
                                className="btn btn-secondary mr-2"
                                style={{ width: 150 }}
                                onClick={e => {
                                    e.preventDefault()
                                    history.push(`/product-stores/draf?channel=${products?.[0]?.connector_channel_code}`);
                                }}
                            >
                                {formatMessage({ defaultMessage: 'Huỷ bỏ' })}
                            </button>
                            <button
                                className="btn btn-primary"
                                style={{ minWidth: 150 }}
                                onClick={onUpdate}
                            >
                                {formatMessage({ defaultMessage: 'Cập nhật' })}
                            </button>
                        </div>
                    </CardBody>
                </Card>}
        </Fragment>
    )
};

const getProductFromState = (list_product, optionsStore) => {
    const _products = list_product?.map(
        _product => {
            const { id, name, sku, store_id, scProductTag, productAssets } = _product || {};
            const _store = optionsStore?.find(store => store.value == store_id) || {};
            const images = (productAssets || [])?.map(_asset => {
                return {
                    id: _asset.sme_asset_id,
                    merged_image_url: _asset.sme_url,
                    scId: _asset.id,
                    source: _asset.origin_image_url || _asset.sme_url,
                    template_image_url: _asset.template_image_url,
                    // source_draft: _asset.origin_image_url || _asset.sme_url,
                    type: _asset?.type
                }
            })
            const imgOrigin = images.find(_asset => _asset.type == 4);
            const coverImages = images.filter(_asset => _asset.type == 1)

            return {
                id,
                name,
                sku,
                connector_channel_code: _product?.connector_channel_code,
                store: _store,
                current_product_tags: scProductTag?.map(_tag => _tag?.id) || [],
                tags: scProductTag?.map(_tag => ({
                    value: _tag?.id,
                    label: _tag?.tag_name
                })) || [],
                imgOriginAvatar: !!imgOrigin && !!imgOrigin.template_image_url ? imgOrigin : coverImages[0],
                imageOrigin: imgOrigin,
                currentImageOrigin: imgOrigin || {},
                coverImages
            }
        }
    )
    return _products
}

const getPayload = (products, formatMessage) => {
    let errors = [];
    let productBodyUpdate = products?.map(
        (_product, index) => {
            if (_product?.imageOrigin?.isUploading) {
                if (!errors?.some(_error => _error.key === index)) {
                    errors = errors.concat([{
                        key: index,
                        title: formatMessage({ defaultMessage: 'Ảnh gốc đang tải lên. Xin vui lòng thử lại sau.' })
                    }])
                }
            };

            if (_product?.imageOrigin?.hasError) {
                if (!errors?.some(_error => _error.key === index)) {
                    errors = errors.concat([{
                        key: index,
                        title: formatMessage({ defaultMessage: 'Ảnh gốc tải lên không hợp lệ. Xin vui lòng thử lại sau.' })
                    }])
                }
            };

            let tags = _product?.tags?.map(
                _tag => {
                    let { value, label } = _tag;
                    if (_tag?.__isNew__) {
                        return {
                            tag_name: label
                        }
                    }
                    return {
                        id: value,
                        tag_name: label
                    }
                }
            ) || [];
            let imageOrigin = !!_product.imageOrigin && !!_product.imageOrigin.id && !_product.imageOrigin.scId
                ? {
                    asset_id: _product.imageOrigin.id,
                    url: _product.imageOrigin.merged_image_url || _product.imageOrigin.source,
                    template_image_url: _product.imageOrigin.template_image_url,
                    type: 4,
                    position: 0
                }
                : null;

            return {
                product_id: _product.id,
                ...(imageOrigin ? { origin_image: imageOrigin } : {}),
                ...(!_product?.imageOrigin?.scId && !!_product?.currentImageOrigin ? { // (nếu có ảnh mới hoặc xoá ảnh cũ (scId = null)) và tồn tại ảnh cũ
                    origin_image_delete: _product?.currentImageOrigin?.scId
                } : {}),
                tags_add: tags,
                tags_delete: _product.current_product_tags
            }
        }
    );
    return [productBodyUpdate, errors]
}

const ModalImageInvalid = ({ imageInvalid, setImageInvalid }) => {
    const { formatMessage } = useIntl();
    return <Modal
        show={imageInvalid.length > 0}
        aria-labelledby="example-modal-sizes-title-lg"
        centered
        size='lg'
        onHide={() => setImageInvalid([])}
    >
        <Modal.Body className="overlay overlay-block cursor-default text-center">
            <div className="mb-4 row" >
                {imageInvalid.map((_img, _index) => {
                    return (
                        <div className='col-12' key={`_index-img-${_index}`} >
                            <div style={{
                                alignItems: 'center', display: 'flex',
                                flexDirection: 'row', marginBottom: 16
                            }}>
                                <div style={{
                                    backgroundColor: '#F7F7FA',
                                    width: 50, height: 50,
                                    borderRadius: 8,
                                    overflow: 'hidden',
                                    minWidth: 50
                                }} className='mr-6' >
                                    <ImageView file={_img.file} style={{ width: 50, height: 50, objectFit: 'contain' }} />
                                </div>
                                <p className='font-weight-normal mb-1' style={{ textAlign: 'left' }} >{_img.message}</p>
                            </div>
                        </div>
                    )
                })}
            </div>
            <div className="form-group mb-0">
                <button
                    type="button"
                    className={`btn btn-primary font-weight-bold`}
                    style={{ width: 180 }}
                    onClick={async () => {
                        setImageInvalid([])
                    }}
                >
                    <span className="font-weight-boldest">{formatMessage({ defaultMessage: 'Xác nhận' })}</span>
                </button>
            </div>
        </Modal.Body>
    </Modal >
}
export default memo(ProductUpdateTagImageDraf);