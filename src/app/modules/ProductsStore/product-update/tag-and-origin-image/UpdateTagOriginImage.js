import React, { useState } from 'react'
import { useIntl } from 'react-intl';
import Select from "react-select";
import { useProductsUIContext } from '../../ProductsUIContext';
import CreatableSelect from 'react-select/creatable';
import ImageUpload from "../../../../../components/ImageUpload";
import { loadSizeImage, randomString, validateImageOrigin } from "../../../../../utils";
import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import InfoProduct from "../../../../../components/InfoProduct";
import { useToasts } from 'react-toast-notifications';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';

export const ALL = 0
export const HAVE_ORIGINAL_IMAGE = 1
export const HAVE_NOT_ORIGINAL_IMAGE = 2

const UpdateTagOriginImage = ({
    currentFilter,
    errorMessage,
    imgOriginValidateConfig,
    products,
    setCurrentFilter,
    setDataCrop,
    setImageInvalid,
    setProducts,
    setRemoveBgrByAI,
}) => {
    const { addToast, removeAllToasts } = useToasts();
    const { formatMessage } = useIntl();
    const { optionsProductTag } = useProductsUIContext();
    const [dataTagsSetAll, setDataTagsSetAll] = useState([]);

    const OPTIONS_ORIGINAL_IMAGE = [
        {
            label: formatMessage({ defaultMessage: "Tất cả" }),
            value: ALL,
        },
        {
            label: formatMessage({ defaultMessage: "Sản phẩm đã có ảnh gốc" }),
            value: HAVE_ORIGINAL_IMAGE,
        },
        {
            label: formatMessage({ defaultMessage: "Sản phẩm chưa có ảnh gốc" }),
            value: HAVE_NOT_ORIGINAL_IMAGE,
        }
    ]

    return (
        <>
            <div className="row d-flex justify-content-end align-items-end mb-8">
                <div className="col-4" style={{ zIndex: 96 }}>
                    <div style={{ fontWeight: 600 }}>
                        {formatMessage({ defaultMessage: "Ảnh gốc" })}
                    </div>
                    <Select
                        options={OPTIONS_ORIGINAL_IMAGE}
                        className=''
                        placeholder={''}
                        value={OPTIONS_ORIGINAL_IMAGE.find(p => p.value == currentFilter)}
                        onChange={value => {
                            setCurrentFilter(value.value)
                        }}
                    />
                </div>
                <div className="col-2"></div>
                <div className="col-2">
                    <AuthorizationWrapper keys={['product_store_remove_background_by_ai']}>
                        <button
                            className="btn btn-primary"
                            disabled={!products?.length}
                            style={{ width: '100%', height: 36 }}
                            onClick={async (e) => {
                                if (!!products?.length) {
                                    setRemoveBgrByAI(true)
                                }
                            }}>
                            {formatMessage({ defaultMessage: 'Xoá nền bằng AI' })}
                        </button>
                    </AuthorizationWrapper>
                </div>
                <div className="col-2">
                    <button
                        className="btn btn-primary"
                        style={{ width: '100%', height: 36 }}
                        onClick={async (e) => {
                            setProducts(prev => {
                                return prev?.map(_pro => {
                                    const selectTags = dataTagsSetAll?.flatMap(tag => {
                                        if (!_pro.tags?.map(tg => tg?.value)?.includes(tag?.value)) {
                                            return tag
                                        }
                                        return []
                                    })
                                    return {
                                        ..._pro,
                                        tags: dataTagsSetAll?.length ? [...(_pro.tags || []), ...selectTags] : []
                                    }
                                })
                            })
                        }}>
                        {formatMessage({ defaultMessage: 'Áp dụng cho tất cả' })}
                    </button>
                </div>
                <div className="col-2 d-flex flex-column" style={{ zIndex: 96 }}>
                    <span className="mb-1">{formatMessage({ defaultMessage: 'Tag' })}</span>
                    <CreatableSelect
                        placeholder={formatMessage({ defaultMessage: "Nhập tag tương ứng" })}
                        isMulti
                        isClearable
                        value={dataTagsSetAll}
                        onChange={value => {
                            if (value?.length > 0 && value?.some(_value => _value?.label?.trim()?.length > 255)) {
                                removeAllToasts();
                                addToast(formatMessage({ defaultMessage: 'Tag sản phẩm tối đa chỉ được 255 ký tự' }), { appearance: 'error' });
                                return;
                            }
                            setDataTagsSetAll(value)
                        }}
                        options={optionsProductTag}
                        formatCreateLabel={(inputValue) => formatMessage({ defaultMessage: "Tạo mới: {value}" }, { value: inputValue })}
                    />
                </div>
            </div>
            <div
                style={{
                    boxShadow: "inset -1px 0px 0px #D9D9D9, inset 1px 0px 0px #D9D9D9, inset 0px 1px 0px #D9D9D9, inset 0px -1px 0px #D9D9D9",
                    borderRadius: 6,
                    marginTop: 20,
                    width: '100%',
                }}>
                <table className="table table-borderless product-list table-vertical-center fixed " style={{ tableLayout: 'fixed', borderCollapse: 'collapse', position: 'relative' }}>
                    <thead style={{ background: '#f3f8fa' }}>
                        <tr>
                            <th style={{
                                fontSize: '14px',
                                border: '1px solid #D9D9D9', borderRight: 'none',
                                width: "50%", padding: 16
                            }}>
                                {formatMessage({ defaultMessage: 'Tên sản phẩm' })}
                            </th>
                            <th style={{
                                fontSize: '14px',
                                border: '1px solid #D9D9D9', borderLeft: 'none', borderRight: 'none',
                                padding: 16, width: '25%'
                            }}>
                                {formatMessage({ defaultMessage: 'Tag' })}
                            </th>
                            <th style={{
                                fontSize: '14px',
                                border: '1px solid #D9D9D9', borderLeft: 'none',
                                padding: 16, width: '25%'
                            }}>
                                {formatMessage({ defaultMessage: 'Ảnh gốc' })}
                                <OverlayTrigger
                                    overlay={
                                        <Tooltip>
                                            {formatMessage({ defaultMessage: 'Ảnh sản phẩm gốc là ảnh sản phẩm trên nền trắng. Tỉ lệ ảnh 1:1. Ảnh sản phẩm gốc được dùng để ghép với các khung ảnh mẫu làm ảnh cover chạy chiến dịch.' })}
                                        </Tooltip>
                                    }>
                                    <i className="far fa-question-circle ml-2"></i>
                                </OverlayTrigger>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((_product, index) => (
                            <>
                                {errorMessage?.some(__error => __error?.key == index) && (
                                    <tr>
                                        <td colSpan={3}>
                                            <div className='bg-danger text-white py-4 px-4  rounded-sm' >
                                                <span>
                                                    {`[${_product?.name}]: ${_.capitalize(errorMessage?.find(_err => _err?.key == index)?.title)}`}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>)}
                                <tr style={{ borderBottom: index === products.length - 1 ? 'none' : '1px solid #F0F0F0' }}>
                                    <td className='pt-6 pb-1' style={{ verticalAlign: 'top' }}>
                                        <div className="d-flex flex-row">
                                            <div
                                                style={{
                                                    backgroundColor: '#F7F7FA',
                                                    width: 80, height: 80,
                                                    borderRadius: 8,
                                                    overflow: 'hidden',
                                                    minWidth: 80,
                                                    cursor: 'pointer'
                                                }}
                                                onClick={e => {
                                                    e.preventDefault();
                                                    window.open(`/product-stores/edit/${_product?.id}`, '_blank')
                                                }}
                                                className='mr-6'
                                            >
                                                <img
                                                    src={_product?.imgOriginAvatar?.merged_image_url}
                                                    style={{ width: 80, height: 80, objectFit: 'contain' }}
                                                />
                                            </div>
                                            <div className="w-100">
                                                <InfoProduct
                                                    name={_product?.name}
                                                    sku={_product?.sku}
                                                    url={`/product-stores/edit/${_product.id}`}
                                                />
                                                <div style={{ display: 'flex', alignItems: 'center' }} >
                                                    <p className="d-flex align-items-center" >
                                                        <img
                                                            style={{ width: 20, height: 20 }}
                                                            src={_product?.store?.logo}
                                                        />
                                                        <span >{_product?.store?.label}</span>
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className='pt-6 pb-1'>
                                        <CreatableSelect
                                            placeholder={formatMessage({ defaultMessage: "Nhập tag sản phẩm" })}
                                            isMulti
                                            isClearable
                                            value={_product?.tags || []}
                                            onChange={value => {
                                                if (value?.length > 0 && value?.some(_value => _value?.label?.trim()?.length > 255)) {
                                                    removeAllToasts();
                                                    addToast(formatMessage({ defaultMessage: 'Tag sản phẩm tối đa chỉ được 255 ký tự' }), { appearance: 'error' });
                                                    return;
                                                }
                                                setProducts(prev => {
                                                    return prev.map(_pro => {
                                                        if (_product.id === _pro.id) {
                                                            return {
                                                                ..._pro,
                                                                tags: value
                                                            }
                                                        } else {
                                                            return _pro
                                                        }
                                                    })
                                                })
                                            }}
                                            options={optionsProductTag}
                                            formatCreateLabel={(inputValue) => formatMessage({ defaultMessage: "Tạo mới: {value}" }, { value: inputValue })}
                                        />
                                    </td>
                                    <td className='pt-6 pb-1'>
                                        <ImageUpload
                                            accept={".png, .jpg, .jpeg"}
                                            data={_product.imageOrigin}
                                            multiple={false}
                                            ignoreErrorToUpload
                                            allowDowload
                                            allowRemove
                                            isSingle
                                            onRemove={() => {
                                                setProducts(prev => {
                                                    return prev.map(_pro => {
                                                        if (_product.id === _pro.id) {
                                                            return {
                                                                ..._pro,
                                                                imageOrigin: null,
                                                            }
                                                        } else {
                                                            return _pro
                                                        }
                                                    })
                                                })
                                            }}
                                            onUploadSuccess={(dataAsset, id) => {
                                                setProducts(prev => {
                                                    return prev.map(_pro => {
                                                        if (_product.id === _pro.id) {
                                                            return {
                                                                ..._pro,
                                                                imageOrigin: { ...dataAsset, type: 4 }
                                                            }
                                                        } else {
                                                            return _pro
                                                        }
                                                    })
                                                })
                                            }}
                                            onUploading={(isUploading) => {
                                                setProducts(prev => {
                                                    return prev.map(_pro => {
                                                        if (_product.id === _pro.id) {
                                                            return {
                                                                ..._pro,
                                                                imageOrigin: {
                                                                    ..._pro.imageOrigin,
                                                                    isUploading
                                                                }
                                                            }
                                                        } else {
                                                            return _pro
                                                        }
                                                    })
                                                })
                                            }}
                                            validateFile={({ width, height, size }) => {
                                                let hasError = validateImageOrigin({ width, height, size, config: imgOriginValidateConfig.maxSize })
                                                setProducts(prev => {
                                                    return prev.map(_pro => {
                                                        if (_product.id === _pro.id) {
                                                            return {
                                                                ..._pro,
                                                                imageOrigin: {
                                                                    ..._pro.imageOrigin,
                                                                    hasError: !!hasError
                                                                }
                                                            }
                                                        } else {
                                                            return _pro
                                                        }
                                                    })
                                                })
                                                return hasError;
                                            }}
                                            onChooseFile={async files => {
                                                let __error = false;
                                                let resFetchSize = await Promise.all(files.map(_file => loadSizeImage(_file)))
                                                setImageInvalid(files.map((_file, _index) => {
                                                    let mess = []
                                                    if (_file.size > imgOriginValidateConfig.maxSize * 1024 * 1024) {
                                                        mess.push(formatMessage({ defaultMessage: `Dung lượng ảnh chưa đạt yêu cầu. Dung lượng ảnh tối đa {max}MB.` }, { max: imgOriginValidateConfig.maxSize }))
                                                        __error = true;
                                                    }
                                                    let hasError = validateImageOrigin({ ...resFetchSize[_index], size: 0, config: imgOriginValidateConfig.maxSize })
                                                    if (!!hasError) {
                                                        mess.push(hasError)
                                                        __error = true;
                                                    }
                                                    if (mess.length > 0)
                                                        return {
                                                            file: _file,
                                                            message: mess.join('. ')
                                                        }
                                                    return null
                                                }).filter(_error => !!_error))
                                                setProducts(prev => {
                                                    return prev.map(_pro => {
                                                        if (_product.id === _pro.id) {
                                                            return {
                                                                ..._pro,
                                                                imageOrigin: {
                                                                    id: randomString(12),
                                                                    file: files[0],
                                                                    refFile: files[0],
                                                                }
                                                            }
                                                        } else {
                                                            return _pro
                                                        }
                                                    })
                                                })
                                            }}
                                            onOpenCrop={(url, onCrop) => {
                                                setDataCrop({ url, onCrop, maxSize: 1024, hasRemoveBgrFeat: true, isOriginImage: true, product_id: _product?.id })
                                            }}
                                        />
                                    </td>
                                </tr>
                            </>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    )
}

export default UpdateTagOriginImage