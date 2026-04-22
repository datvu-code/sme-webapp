import React, { useEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { Checkbox } from "../../../../../_metronic/_partials/controls";
import InfoProduct from "../../../../../components/InfoProduct";
import { useToasts } from "react-toast-notifications";
import axios from "axios";
import { useSelector } from "react-redux";
import ProductImageEditDialog from "../../product-image-edit-dialog";
const CancelToken = axios.CancelToken;

const ProductImageLine = ({ avatar, productName, imgOrigin, selected, setSelected, images, productId, sku, onEdit }) => {
    const { formatMessage } = useIntl();

    return <div style={{ border: "1px solid rgb(201, 201, 201)", borderRadius: 4, overflow: "hidden", marginBottom: 16 }}>
        <InfoProductLine avatar={avatar} productName={productName} sku={sku} />
        <div className="d-flex align-items-center">
            <div style={{ borderRight: "1px solid rgb(201, 201, 201)", height: "-webkit-fill-available" }}>
                <div className="text-center" style={{ background: "#e5e5e5", lineHeight: "20px" }}>{formatMessage({ defaultMessage: "Ảnh gốc" })}</div>
                <div className="px-3 py-2">
                    {!!imgOrigin ?
                        <ImageItem
                            onEdit={onEdit}
                            image={imgOrigin}
                            isSelected={selected?.some(s => s?.productId == productId && s?.asset_id == imgOrigin?.id && s?.type == 4)}
                            allowSelect
                            onChange={(check) => {
                                const _selected = selected?.filter(p => p?.productId != productId)
                                if (check) {
                                    setSelected(_selected.concat([parseItemSelected(imgOrigin, productId)]))
                                }
                                else {
                                    setSelected(_selected)
                                }
                            }} />
                        : <div className="text-muted" style={{ fontSize: "12px", fontStyle: "italic", width: D }}>
                            {formatMessage({ defaultMessage: "Sản phẩm không có ảnh gốc" })}
                        </div>}
                </div>
            </div>
            {images?.map((image, idx) => {
                return <div className="px-3 py-2" key={idx}>
                    <ImageItem
                        onEdit={onEdit}
                        image={image}
                        isSelected={selected?.some(s => s?.productId == productId && s?.asset_id == image?.id && s?.type == 1)}
                        allowSelect
                        onChange={(check) => {
                            const _selected = selected?.filter(p => p?.productId != productId)
                            if (check) {
                                setSelected(_selected.concat([parseItemSelected(image, productId)]))
                            }
                            else {
                                setSelected(_selected)
                            }
                        }} />
                </div>
            })}
        </div>
    </div>
}

export const ProductImageLineProcess = ({ avatar, productName, selected, setSelected, image, productId, loading, errorMessage, sku, onEdit, isRemovedBackground }) => {
    return <div style={{ border: "1px solid rgb(201, 201, 201)", borderRadius: 4, overflow: "hidden", marginBottom: 16 }}>
        <InfoProductLine avatar={avatar} productName={productName} errorMessage={errorMessage} sku={sku} />
        <div className="d-flex align-items-center">
            <div className="px-3 py-2">
                <ImageItem
                    onEdit={onEdit}
                    isSelected={selected?.some(s => s?.productId == productId && s?.asset_id == image?.id)}
                    allowSelect
                    loading={loading}
                    image={image}
                    onChange={(check) => {
                        if (!!errorMessage) return
                        const _selected = selected?.filter(p => p?.productId != productId)
                        if (check) {
                            setSelected(_selected.concat([parseItemSelected(image, productId)]))
                        }
                        else {
                            setSelected(_selected)
                        }
                    }}
                    isRemovedBackground={isRemovedBackground}
                />
            </div>
        </div>
    </div>
}

export const ProductImageLinePending = ({ avatar, productName, image, sku, onEdit }) => {
    return <div style={{ border: "1px solid rgb(201, 201, 201)", borderRadius: 4, overflow: "hidden", marginBottom: 16 }}>
        <InfoProductLine avatar={avatar} productName={productName} sku={sku} />
        <div className="d-flex align-items-center">
            <div className="px-3 py-2">
                <ImageItem onEdit={onEdit} image={image} />
            </div>
        </div>
    </div>
}

const InfoProductLine = ({ avatar, productName, errorMessage, sku }) => {
    return <div className="p-4 d-flex align-items-center" style={{ background: "#f2f2f2" }}>
        <img src={avatar} width={40} height={40} style={{ borderRadius: 6 }} className="mr-2" />
        <div className="mr-4">
            <InfoProduct name={productName} sku={sku} isSingle />
        </div>
        {/* <span className="mx-4 line-clamp-single" style={{ maxWidth: "400px" }}>{productName}</span> */}
        {!!errorMessage && <ErrorIcon />}
    </div>
}

const D = 120
const ImageItem = ({ isSelected, onChange, allowSelect, loading, onEdit, image, isRemovedBackground }) => {
    const { addToast } = useToasts()
    const { formatMessage } = useIntl()
    const [dataCrop, setDataCrop] = useState();
    const refCancel = useRef({})
    const user = useSelector((state) => state.auth.user);
    const [loadingCrop, setLoadingCrop] = useState(false);
    const source = image?.source
    const _loading = loading || loadingCrop
    useEffect(() => {
        return () => {
            Object.values(refCancel.current).forEach(c => !!c && c('unmount'))
        }
    }, [])

    const uploadFileImage = async (f) => {
        try {
            let formData = new FormData();
            formData.append('type', 'file')
            formData.append('file', f.file, f.file.name || 'file.jpg')
            let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData, {
                isSubUser: user?.is_subuser,
                cancelToken: new CancelToken(function executor(c) {
                    refCancel.current[f.oid] = c;
                }),
            })
            if (res.data.success) {
                return res.data.data
            } else {
                addToast(formatMessage({ defaultMessage: 'Gặp lỗi trong quá trình tải lên' }), { appearance: "error" })
            }
        } catch (error) {
            console.log('error', error)
            addToast(formatMessage({ defaultMessage: 'Gặp lỗi trong quá trình tải lên.' }), { appearance: "error" })
        }
        return null
    }

    const onOpenCrop = async () => {
        let url = source
        setDataCrop({
            url,
            onCrop: async (blob) => {
                setLoadingCrop(true)
                uploadFileImage({ file: blob }).then(res => {
                    const asset_id = image?.id;
                    const type = image?.type;

                    const _image = {
                        id: res?.id,
                        source: res?.source,
                        asset_id,
                        type
                    }

                    setLoadingCrop(false)
                    onEdit(_image)
                })
            },
            maxSize: 1024,
        })
    }

    return <div style={{ position: "relative" }} className="image-input overlay">
        <img src={source}
            style={{ borderRadius: 8, width: D, height: D, backgroundImage: `url(${toAbsoluteUrl('/media/transparent-background.png')})`, overflow: "hidden", border: "1px solid #ddd" }}
        />
        {allowSelect && <div style={{ position: "absolute", top: 8, left: 8, zIndex: 2 }}>
            <Checkbox
                size='checkbox-sm' radio
                isSelected={isSelected}
                onChange={(e) => {
                    onChange(e.target.checked)
                }}
            />
        </div>}
        {_loading && <div style={{ position: "absolute", top: 0, left: 0, width: D, height: D, zIndex: 10, background: "#00000050", borderRadius: 8 }} className="d-flex align-items-center justify-content-center">
            <span className="mr-6 spinner spinner-white"></span>
        </div>}
        {!!source && !_loading && <div className="overlay-layer align-items-end justify-content-center">
            <div className="d-flex flex-grow-1 flex-center bg-white-o-5 py-5">
                <a href="#" className="btn btn-xs btn-icon btn-circle btn-white btn-hover-text-primary btn-shadow mr-2"
                    onClick={e => {
                        e.preventDefault();
                        e.stopPropagation();
                        !!onOpenCrop && onOpenCrop()
                    }}
                >
                    <i className="fa fa-pen icon-sm text-muted"></i>
                </a>
            </div>
        </div>}
        {!!dataCrop && <ProductImageEditDialog
            isRemovedBackground={isRemovedBackground}
            show={!!dataCrop}
            dataCrop={dataCrop}
            onHide={() => {
                setDataCrop(null)
            }}
        />}
    </div>
}

export const parseItemSelected = (image, productId) => {
    return {
        productId,
        asset_id: image?.id,
        source: image?.source,
        type: image?.type
    }
}

export const ErrorIcon = ({ fill = "#FF0000" }) => {
    return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill={fill} className="bi bi-exclamation-circle" viewBox="0 0 16 16">
        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
        <path d="M7.002 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0M7.1 4.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0z" />
    </svg>
}
export default ProductImageLine