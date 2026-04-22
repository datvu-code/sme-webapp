import React, { useEffect, useMemo, useRef, useState } from "react";
import { useIntl } from "react-intl";
import { Checkbox } from "../../../../../_metronic/_partials/controls";
import FrameAlignOverlayFirstTime from "../../product-image-edit-dialog/FrameAlignOverlayFirstTime";
import { AlignFrameContent, OverlayContent, QuestionIcon } from "../../product-image-edit-dialog/RemoveBackgroundAction";
import { ErrorIcon, ProductImageLinePending, ProductImageLineProcess } from "./ProductImageLine";
import { useLazyQuery, useMutation } from "@apollo/client";
import mutate_scRemoveImageBackground from "../../../../../graphql/mutate_scRemoveImageBackground";
import query_scGetResultRemoveBackground from "../../../../../graphql/query_scGetResultRemoveBackground";
import { Checkbox3Status } from "../../../../../_metronic/_partials/controls/forms/Checkbox";
import { ConfirmCancel } from "../../product-image-edit-dialog";

const CHUNK_LIMIT = 10;

/**
 * @param {*} pendingImages parseItemSelected output
 * @returns 
 */
const StepRemoveBackground = ({ currentQuota, pendingImages, products, setStep, onSubmitRemoveBgr, setCurrentQuota }) => {
    const { formatMessage } = useIntl();
    const [alignByFrame, setAlignByFrame] = useState(false)
    const [processed, setProcessed] = useState(false)
    const [removeBackground] = useMutation(mutate_scRemoveImageBackground);
    const jobRef = useRef([]);
    const mapJobAndProductIdRef = useRef({})
    // const [selectedId, setSelectedId] = useState([])
    const [reRender, setRerender] = useState(0)//state này chỉ dùng để rerender lại
    const resultRef = useRef({}); // cứ thay đổi cái này thì phải rerender lại
    const [confirmCancel, setConfirmCancel] = useState(false)
    const [listImages, setListImages] = useState(pendingImages)
    const selectedRef = useRef({});
    const [getResultRemoveBackground] = useLazyQuery(query_scGetResultRemoveBackground);

    const onRemoveBgr = async (list_images, align_frame_position) => {
        for (let img of list_images) {
            resultRef.current[img?.productId] = {
                image_url: img.source,
                product_id: img?.productId,
                message: '',
                loading: true
            }
        }
        setRerender(Date.now()); // chỗ này để update loading
        let f = false;
        for (let i = 0; i < list_images?.length; i += CHUNK_LIMIT) {
            const _list_images = list_images?.slice(i, i + CHUNK_LIMIT);
            const { data } = await removeBackground({
                variables: {
                    list_product: _list_images?.map(img => ({
                        image_url: img?.source,
                        product_id: img?.productId,
                    })),
                    align_frame_position: align_frame_position ? 1 : 0
                }
            })
            const __ = data?.scRemoveImageBackground
            if (!__?.success || !!__?.error_code) {
                // có lỗi thì lỗi cả cụm
                f = true
                _list_images?.forEach(img => {
                    resultRef.current[img?.productId] = {
                        image_url: img.source,
                        product_id: img?.productId,
                        message: __?.message || formatMessage({ defaultMessage: "Có lỗi xảy ra" }),
                        loading: false,
                    }
                })
            }
            else {
                jobRef.current.push(__?.ai_job_id);
                mapJobAndProductIdRef.current[__?.ai_job_id] = _list_images?.map(img => img?.productId)
                setCurrentQuota(__?.current_quota || 0)
            }
        }
        if (f) setRerender(Date.now())
    }

    useEffect(() => {
        const itv = setInterval(() => {
            for (const jobId of jobRef.current) {
                getResultRemoveBackground({
                    variables: {
                        ai_job_id: jobId
                    },
                    fetchPolicy: "no-cache"
                }).then(({ data }) => {
                    const res = data?.scGetResultRemoveBackground;
                    const list_product = [...(res?.list_success || []), ...(res?.list_fail || [])];
                    let isDone = false;
                    if (!res?.success) {
                        // lỗi thì cancel block này luôn
                        isDone = true
                    }
                    else {
                        if (res?.total <= res?.total_fail + res?.total_success) {
                            // job chạy xong
                            isDone = true
                        }
                    }

                    let f = false;
                    list_product.forEach(p => {
                        const key = p?.product_id
                        const __ = resultRef.current[key];
                        if (!!__?.loading) f = true
                        resultRef.current[key] = { ...p, asset_id: p?.image_id, loading: false }
                        if (!p?.message) selectedRef.current[key] = true
                    })

                    // bỏ jobId này ra khỏi 
                    if (isDone) jobRef.current = jobRef.current.filter(_ => _ != jobId);
                    if (f) {
                        setRerender(Date.now())
                    }
                }).catch((e) => {
                    jobRef.current = jobRef.current.filter(_ => _ != jobId);
                    const productIds = mapJobAndProductIdRef.current[jobId] || [];
                    for (let id of productIds) {
                        const __ = resultRef.current[id];
                        resultRef.current[id] = {
                            ...__, message: formatMessage({ defaultMessage: "Có lỗi xảy ra!" }),
                            loading: false,
                        }
                    }
                    setRerender(Date.now())
                })
            }
        }, 2000)
        return () => clearInterval(itv)
    }, [])

    const images = useMemo(() => {
        let error_image = []
        const _images = listImages?.map((p, idx) => {
            if (!!resultRef.current[p?.productId]?.message) { error_image.push(p?.productId) }
            return {
                ...p,
                source: resultRef.current[p?.productId]?.image_url || p?.source,
            }
        })
        return _images;
    }, [listImages, reRender])

    const errorNum = Object.values(resultRef.current || {}).filter(_ => !!_?.message)?.length
    const processing = Object.values(resultRef.current || {}).reduce((p, c) => { return p || !!c?.loading }, false)

    let checkSelect = 0;
    const selectedId = Object.keys(selectedRef.current).filter(k => !!selectedRef.current[k])
    if (!!selectedId?.length) {
        if (selectedId?.length == images?.length) checkSelect = 2;
        else checkSelect = 1
    }

    const onBackToFirstScreen = (isSubmit) => {
        // back lại màn Sửa ảnh gốc và tag
        onSubmitRemoveBgr(isSubmit, images)
    }

    const onEdited = (_image, productId) => {
        resultRef.current[productId] = { ...resultRef.current[productId], asset_id: _image?.id, image_url: _image?.source }
        setListImages(prev => {
            return prev?.map(p => {
                if (p?.productId == productId)
                    return {
                        ...p,
                        asset_id: _image?.id,
                        source: _image?.source
                    }
                return p
            })
        })
    }

    return <div>
        <div className="row justify-content-between mx-0 py-4">
            <div className="btn-group align-items-center">
                <Checkbox
                    isSelected={alignByFrame}
                    disabled={processed}
                    onChange={(e) => {
                        setAlignByFrame(!alignByFrame)
                    }}
                    size="checkbox-sm"
                />
                {formatMessage({ defaultMessage: "Căn theo khung" })}
                <FrameAlignOverlayFirstTime />
                <AlignFrameContent />
            </div>
            <div className="row mb-4 mx-0">
                {formatMessage({ defaultMessage: "Còn {quota} lượt xoá nền" }, { quota: currentQuota })}
                <OverlayContent text={"1 lượt xoá nền = 1 ảnh được xử lý"} placement="bottom" toggle={<QuestionIcon />} />
            </div>
        </div>
        {!!errorNum && !processing && <div style={{ border: "1px solid #FF0000", borderRadius: 4, background: "#FF000019" }} className="p-3 d-flex">
            <ErrorIcon />
            <span className="ml-3">
                <span style={{ fontWeight: 600 }}>{formatMessage({ defaultMessage: "{errorNum}/{total} hình ảnh" }, { errorNum: errorNum, total: images?.length })}</span> &nbsp;
                {formatMessage({ defaultMessage: "không được thực hiện xóa nền." })} &nbsp;
                <span style={{ fontWeight: 600, textDecoration: "underline", cursor: "pointer" }}
                    onClick={() => {
                        // mở retry
                        const _images = images?.filter(img => !!resultRef.current[img?.productId]?.message)
                        onRemoveBgr(_images, alignByFrame)
                    }}
                >{formatMessage({ defaultMessage: "Thử lại" })}</span> &nbsp;
            </span>
        </div>}
        <div className="mt-4">
            {!!processed && images?.map((productImage, index) => {
                const product = products?.find(p => p?.id == productImage?.productId);
                // const img = [...product?.coverImages, product?.imageOrigin].find(_ => _?.id == productImage?.asset_id && productImage?.type == _?.type) || {}
                const result = resultRef.current[productImage?.productId]
                return <ProductImageLineProcess
                    key={index}
                    avatar={product?.imgOriginAvatar?.source}
                    productName={product?.name}
                    selected={images?.filter(img => selectedId?.some(_ => _ == img?.productId))}
                    setSelected={(_images) => {
                        let __ = {}
                        for (let _ of _images) {
                            __[_?.productId] = true
                        }
                        selectedRef.current = __
                        setRerender(Date.now())
                    }}
                    productId={productImage?.productId}
                    image={{ ...productImage, id: productImage?.asset_id }}
                    loading={result?.loading}
                    errorMessage={result?.message}
                    sku={product?.sku}
                    onEdit={(_image) => { onEdited(_image, product?.id) }}
                    isRemovedBackground={true}
                />
            })}

            {!processed && images?.map((productImage, index) => {
                const product = products?.find(p => p?.id == productImage?.productId);
                return <ProductImageLinePending
                    key={index}
                    avatar={product?.imgOriginAvatar?.source}
                    productName={product?.name}
                    sku={product?.sku}
                    image={{ ...productImage, id: productImage?.asset_id }}
                    onEdit={(_image) => { onEdited(_image, product?.id) }}
                />
            })}
        </div>
        <div className='d-flex justify-content-end px-4 pt-4' style={{ margin: "0 -1rem", borderTop: "1px solid rgb(201, 201, 201)", }}>
            <button
                className="btn btn-secondary mr-2"
                style={{ width: 150 }}
                disabled={processed}
                onClick={e => {
                    if (!processed) {
                        e.preventDefault()
                        setStep(1)
                    }
                }}
            >
                {formatMessage({ defaultMessage: 'Quay lại' })}
            </button>
            <button
                className="btn btn-primary"
                style={{ minWidth: 150 }}
                disabled={processed}
                onClick={() => {
                    if (!processed) {
                        setProcessed(true);
                        onRemoveBgr(images, alignByFrame ? 1 : 0)
                    }
                }}
            >
                {formatMessage({ defaultMessage: 'Xoá nền' })}
            </button>
        </div>
        {processed && <div
            style={{ background: "#fff", position: "absolute", width: "calc(100% + 2rem)", padding: "16px 32px", bottom: "-80px", marginLeft: "-2rem" }}
            className="d-flex align-items-center justify-content-between"
        >
            <div className="d-flex align-items-center">
                <Checkbox3Status
                    isSelected={checkSelect}
                    disabled={processing}
                    onChange={(e) => {
                        if (checkSelect < 2) {
                            for (let img of images) {
                                if (!resultRef.current[img?.productId]?.message)
                                    selectedRef.current[img?.productId] = true
                            }
                        }
                        else {
                            selectedRef.current = {}
                        }
                        setRerender(Date.now())
                    }}
                    radio
                    size="checkbox-sm"
                />
                {formatMessage({ defaultMessage: "Chọn tất cả hình ảnh" })}
            </div>
            <div className="d-flex align-items-center">
                <span>
                    {formatMessage({ defaultMessage: "Đã chọn:" })} &nbsp;
                    <span style={{ fontWeight: 600 }}>{formatMessage({ defaultMessage: "{num} hình ảnh" }, { num: selectedId?.length || 0 })}</span>
                </span>
                <button
                    onClick={() => {
                        setConfirmCancel(true)
                    }}
                    className="btn btn-secondary ml-4"
                    style={{ width: 100 }}>
                    {formatMessage({ defaultMessage: "Huỷ" })}
                </button>
                <button
                    onClick={() => {
                        onBackToFirstScreen(true)
                    }}
                    disabled={!selectedId?.length}
                    className="btn btn-primary ml-4"
                    style={{ width: 160 }}>
                    {formatMessage({ defaultMessage: "Lưu & Tạo ảnh gốc" })}
                </button>
            </div>
        </div>}
        {confirmCancel && <ConfirmCancel show={confirmCancel}
            onHide={(_) => {
                setConfirmCancel(false);
                if (!!_) {
                    onBackToFirstScreen()
                }
            }} />}
    </div>
}

export default StepRemoveBackground