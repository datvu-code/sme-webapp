import axios from "axios"
import { useFormikContext } from 'formik'
import range from 'lodash/range'
import React, { useEffect, useRef, useState } from 'react'
import { Modal } from 'react-bootstrap'
import { useIntl } from 'react-intl'
import { useSelector } from 'react-redux'
import { useToasts } from 'react-toast-notifications'
import { loadSizeImage, randomString, validateImageFile } from '../../../../../../utils'
import { ORDER_RETURNED_SCRIPT } from '../order-returned-script'
import { useOrderReturnedScript } from "../OrderReturnedScript"
const CancelToken = axios.CancelToken;

const ALLOWED_EXTENSIONS_IMG = ['image/png', 'image/jpg', 'image/jpeg'];
const ALLOWED_EXTENSIONS_VIDEO = ['video/mp4'];
const SIZE_MEDIA = 70
const MAX_IMAGES = 3
const MAX_VIDEOS = 1;
const GAP = "10px"
const imgValidateConfig = {
    maxSize: 2,
    maxWidth: 5000,
    maxHeight: 5000,
    minWidth: 500,
    minHeight: 500,
}
const videoValidateConfig = {
    maxSize: 30,
}

const ImageAndVideoUnit = ({ imageFiles = [], videoFiles = [] }) => {
    const { formatMessage } = useIntl()
    const { setFieldValue } = useFormikContext()
    const refInputImg = useRef()
    const refInputVideo = useRef()
    const { addToast } = useToasts()
    const [rerender, setRerender] = useState(0)// state này chỉ có vai trò giúp rerender lại thôi
    const user = useSelector((state) => state.auth.user);
    const refCancel = useRef({})
    const refVideoFiles = useRef([]) // dùng ref để hỗ trợ upload nhiều item cùng lúc, và xong item nào có thể thao tác với item đó
    const refImageFiles = useRef([])
    const { scripts } = useOrderReturnedScript()
    useEffect(() => {
        refImageFiles.current = imageFiles
        refVideoFiles.current = videoFiles
        setRerender(Date.now())
    }, [imageFiles, videoFiles])

    useEffect(() => {
        return () => {
            Object.values(refCancel.current).forEach(c => !!c && c('unmount'))
        }
    }, [])

    const handleImageFile = async (images) => {
        // images
        let imgErrorDuplicate = [];
        let resFetchSize = await Promise.all(images.map(_file => loadSizeImage(_file)))

        const imageInvalid = images.map((__file, _index) => {
            let mess = []
            if (__file.size > imgValidateConfig.maxSize * 1024 * 1024) {
                mess.push(formatMessage({ defaultMessage: `Không thể được tải lên. Kích thước tập tin vượt quá {max} MB.` }, { max: imgValidateConfig.maxSize }))
            }
            if (!!validateImageFile({ ...resFetchSize[_index], size: 0, config: imgValidateConfig, channel: "mock" })) {
                mess.push(formatMessage({ defaultMessage: `Vui lòng chọn ảnh kích thước tối thiểu {min}, tối đa {max}` }, { min: `${imgValidateConfig.minWidth}x${imgValidateConfig.minHeight}`, max: `${imgValidateConfig.maxWidth}x${imgValidateConfig.maxWidth}` }))
            }
            if (mess.length > 0)
                return {
                    file: __file,
                    message: mess.join('. ')
                }
            return null
        }).filter(_error => !!_error)

        if (!!imageInvalid.length)
            addToast(formatMessage({ defaultMessage: "Vui lòng chọn ảnh kích thước tối thiểu {min}, tối đa {max}, không vượt quá {limit}MB" }, { min: `${imgValidateConfig.minWidth}x${imgValidateConfig.minHeight}`, max: `${imgValidateConfig.maxWidth}x${imgValidateConfig.maxWidth}`, limit: imgValidateConfig.maxSize }), { appearance: "error" })

        const validFiles = images.map((_file, _index) => {
            if (_file.size > imgValidateConfig.maxSize * 1024 * 1024) return null;
            let invalidReason = validateImageFile({ ...resFetchSize[_index], size: 0, channel: "mock" })
            if (refImageFiles.current.some(___file => !!___file.refFile && ___file.refFile.name == _file.name && ___file.refFile.size == _file.size)) {
                imgErrorDuplicate.push(_file.name)
                return false
            }
            const _id = randomString(12)
            return {
                id: _id,
                oid: _id,
                file: _file,
                refFile: _file,
                invalidReason,
                // base64: resFetchSize[_index].base64
            }
        }).filter(Boolean)

        if (imgErrorDuplicate.length > 0) {
            addToast(formatMessage({ defaultMessage: 'Vui lòng không chọn hình ảnh trùng nhau' }), { appearance: 'error' });
        }

        refImageFiles.current = [...refImageFiles.current, ...validFiles.map(f => ({ ...f, uploading: true }))].slice(0, MAX_IMAGES)
        setRerender(Date.now());
        for (let index = 0; index < validFiles.length; index++) {
            const f = validFiles[index]
            uploadFileImage(f).then(res => {
                refImageFiles.current = refImageFiles.current.map((item, idx) => {
                    if (item?.oid == f?.oid) {
                        if (!!res)
                            return {
                                ...item,
                                ...res,
                                uploading: false
                            }
                        return null;
                    }
                    return item
                }).filter(Boolean)
                onChangeImageFile(refImageFiles.current)
                // setRerender(Date.now())
            })
        }
    }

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

    const handleVideoFile = async (videos) => {
        // videos
        let videoErrorDuplicate = [];
        const videoInvalid = videos.filter((__file, _index) => {
            if (__file.size > videoValidateConfig.maxSize * 1024 * 1024) {
                return true
            }
            return false
        })

        if (!!videoInvalid.length)
            addToast(formatMessage({ defaultMessage: "Vui lòng chọn video kích thước không vượt quá {limit}MB" }, { limit: videoValidateConfig.maxSize }), { appearance: 'error' })

        const validFiles = videos.filter((_file, _index) => {
            if (_file.size > videoValidateConfig.maxSize * 1024 * 1024) {
                return false // lọc bỏ ảnh không thoả mãn luôn
            }
            if (refVideoFiles.current.some(___file => !!___file.refFile && ___file.refFile.name == _file.name && ___file.refFile.size == _file.size)) {
                videoErrorDuplicate.push(_file.name)
                return false
            }
            return true
        }).map(_file => {
            const _id = randomString(12)
            return {
                id: _id,
                oid: _id,
                file: _file,
                refFile: _file
            }
        })

        if (videoErrorDuplicate.length > 0) {
            addToast(formatMessage({ defaultMessage: 'Vui lòng không chọn video trùng nhau' }), { appearance: 'error' });
        }

        refVideoFiles.current = [...refVideoFiles.current, ...validFiles.map(f => ({ ...f, uploading: true }))].slice(0, MAX_VIDEOS);
        setRerender(Date.now())
        for (let index = 0; index < validFiles.length; index++) {
            const f = validFiles[index]
            uploadFileVideo(f).then(res => {
                refVideoFiles.current = refVideoFiles.current.map((item, idx) => {
                    if (item?.oid == f?.oid) {
                        if (!!res)
                            return {
                                ...res,
                                refFile: item?.refFile,
                                oid: item?.oid,
                                uploading: false
                            }
                        return null
                    }
                    return item
                }).filter(Boolean)
                onChangeVideoFile(refVideoFiles.current)
                // setRerender(Date.now())
            })
        }
    }

    const uploadFileVideo = async (f) => {
        try {
            let formData = new FormData();
            formData.append('type', 'file')
            formData.append('file', f.file)
            let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData, {
                isSubUser: user?.is_subuser,
                cancelToken: new CancelToken(function executor(c) {
                    refCancel.current[f.oid] = c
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

    const onChooseImgFiles = async (_files) => {
        // hàm này chỉ nhận nhiệm vụ đọc file, gán vào refImageFiles
        const __files = _files?.filter(f => ALLOWED_EXTENSIONS_IMG.includes(f?.type))
        if (__files?.length != _files?.length) addToast(formatMessage({ defaultMessage: "File tải lên không đúng định dạng" }), { appearance: "error" })
        const images = __files?.filter(f => f?.type?.startsWith("image/"))
        handleImageFile(images)
    }

    const onChooseVideoFiles = async (_files) => {
        // hàm này chỉ nhận nhiệm vụ đọc file, gán vào refImageFiles
        const __files = _files?.filter(f => ALLOWED_EXTENSIONS_VIDEO.includes(f?.type))
        if (__files?.length != _files?.length) addToast(formatMessage({ defaultMessage: "File tải lên không đúng định dạng" }), { appearance: "error" })
        const videos = __files?.filter(f => f?.type?.startsWith("video/"))
        handleVideoFile(videos)
    }

    const videoFileLength = refVideoFiles.current.length
    const imageFileLength = refImageFiles.current.length

    const onChangeImageFile = (files) => {
        setFieldValue(ORDER_RETURNED_SCRIPT.images, files)
    }

    const onChangeVideoFile = (files) => {
        setFieldValue(ORDER_RETURNED_SCRIPT.buyer_videos, files)
    }

    const disableChangeImage = scripts[ORDER_RETURNED_SCRIPT.images].disable
    const disableChangeVideo = scripts[ORDER_RETURNED_SCRIPT.buyer_videos].disable

    return <div className='mb-3'>
        <label className={`col-form-label`}>{formatMessage({ defaultMessage: "Hình ảnh/Video" })}</label>
        <div className='d-flex align-items-center' style={{ gap: GAP }}>
            {!!imageFileLength &&
                <ListImages
                    axis="x"
                    files={refImageFiles.current}
                    lockAxis="x"
                    onRemove={(oid) => {
                        const c = refCancel.current[oid];
                        if (!!c) c('unmount')
                        refImageFiles.current = refImageFiles.current.filter((_) => _?.oid != oid)
                        onChangeImageFile(refImageFiles.current)
                        // setRerender(Date.now());
                    }}
                    disabled={disableChangeImage}
                />}
            {imageFileLength < 3 && !disableChangeImage &&
                <div style={{ border: "1px #DDDDDD dashed", background: "#f5f5f5", flexDirection: "column", position: "relative", width: SIZE_MEDIA, height: SIZE_MEDIA, borderRadius: 4 }}
                    className='d-flex justify-content-center align-items-center cursor-pointer'>
                    <ImageIcon fill={"#858585"} />
                    <div className=''>
                        <span className=''
                            style={{ color: "#858585", fontSize: 11 }}
                            onClick={(() => {
                                !!refInputImg.current && refInputImg.current.click()
                            })}>
                            {imageFileLength > 0 ? `(${imageFileLength}/${MAX_IMAGES})` : formatMessage({ defaultMessage: "Thêm ảnh" })}
                        </span>
                    </div>
                    <input
                        ref={refInputImg}
                        className='cursor-pointer'
                        type='file'
                        accept={ALLOWED_EXTENSIONS_IMG.join(", ")}
                        multiple
                        onChange={(e) => {
                            onChooseImgFiles(range(0, e.target.files.length).map(_index => e.target.files.item(_index)))
                            e.target.value = ''
                        }}
                        style={{
                            width: "100%",
                            height: "100%",
                            position: "absolute",
                            opacity: 0
                        }}
                    />
                </div>}
            {!!videoFileLength &&
                <ListVideos
                    files={refVideoFiles.current}
                    onRemove={(oid) => {
                        const c = refCancel.current[oid];
                        if (!!c) c('unmount')
                        refVideoFiles.current = refVideoFiles.current.filter((_) => _?.oid != oid)
                        onChangeVideoFile(refVideoFiles.current)
                        // setRerender(Date.now());
                    }}
                    disabled={disableChangeVideo}
                />}
            {videoFileLength < 1 && !disableChangeVideo &&
                <div style={{ border: "1px #DDDDDD dashed", background: "#f5f5f5", flexDirection: "column", position: "relative", width: SIZE_MEDIA, height: SIZE_MEDIA, borderRadius: 4 }}
                    className='d-flex justify-content-center align-items-center cursor-pointer'>
                    <VideoIcon fill={"#858585"} />
                    <div className=''>
                        <span className=''
                            style={{ color: "#858585", fontSize: 11 }}
                            onClick={(() => {
                                !!refInputVideo.current && refInputVideo.current.click()
                            })}>
                            {videoFileLength > 0 ? `(${videoFileLength}/${MAX_VIDEOS})` : formatMessage({ defaultMessage: "Thêm video" })}</span>
                    </div>
                    <input
                        ref={refInputVideo}
                        className='cursor-pointer'
                        type='file'
                        accept={ALLOWED_EXTENSIONS_VIDEO.join(", ")}
                        multiple
                        onChange={(e) => {
                            onChooseVideoFiles(range(0, e.target.files.length).map(_index => e.target.files.item(_index)))
                            e.target.value = ''
                        }}
                        style={{
                            width: "100%",
                            height: "100%",
                            position: "absolute",
                            opacity: 0
                        }}
                    />
                </div>}
        </div>
        <div className="text-muted mt-2" style={{ fontSize: 11 }}>
            {formatMessage({ defaultMessage: "Hỗ trợ ảnh JPG, JPEG, PNG (tối thiểu 500x500, ≤ 2MB) và video MP4 (≤ 30MB)." })}
        </div>
    </div >
}

const ListImages = ({ files, onRemove, disabled }) => {
    const [previewImage, setPreviewImage] = useState(null)
    return (
        <div className='form-group d-flex flex-wrap' style={{ margin: 0, gap: GAP }} >
            {files.map((_file, index) => {
                const source = _file?.source || ''
                const uploading = !!_file?.uploading
                return <div className="image-input overlay" id="kt_image_4"
                    key={index}
                    style={{
                        width: SIZE_MEDIA,
                        height: SIZE_MEDIA,
                        cursor: 'pointer',
                        backgroundColor: '#F7F7FA',
                        borderRadius: 4
                    }}>
                    {!!source &&
                        <div className="image-input-wrapper" style={{
                            backgroundImage: `url("${source}")`,
                            width: SIZE_MEDIA,
                            height: SIZE_MEDIA,
                            borderRadius: 4
                        }}
                            onClick={() => setPreviewImage(source)}
                        />}

                    {(!source || uploading) && <div className='image-input' style={{
                        position: 'absolute',
                        top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }} >
                        <span className="mr-6 spinner spinner-white"></span>
                    </div>}
                    {!disabled && !!source && !uploading && <div className="" style={{ position: 'absolute', top: 0, right: 0, background: "#858585", borderRadius: 4 }}>
                        <div className="d-flex flex-grow-1 flex-center">
                            <a href="#" className="btn btn-xs btn-icon"
                                onClick={e => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    !!onRemove && onRemove(_file?.oid)
                                }}>
                                <i className="ki ki-bold-close icon-xs" style={{ color: "#fff" }}></i>
                            </a>
                        </div>
                    </div>}
                </div >
            })}
            {!!previewImage && <Preview source={previewImage} close={() => setPreviewImage(null)} type="image" />}
        </div>
    );
};

const ListVideos = ({ files, onRemove, disabled }) => {
    const [previewVideo, setPreviewVideo] = useState(null)
    return (
        <div className='form-group d-flex flex-wrap' style={{ margin: 0, gap: GAP }} >
            {files.map((data, index) => {
                const uploading = !!data?.uploading
                const source = data?.source || ''
                const error = !!data?.error

                return (
                    <div
                        key={index}
                        className="image-input image-input-video" id="kt_image_4" style={{
                            width: SIZE_MEDIA, height: SIZE_MEDIA,
                            cursor: 'pointer',
                            backgroundColor: '#F7F7FA',
                            borderRadius: 4
                        }}
                    >
                        {!!source && <video controls={false}
                            className="image-input" style={{ width: '100%', height: '100%', borderRadius: 4 }}
                            onClick={() => setPreviewVideo(source)}>
                            <source src={source} type="video/mp4" />
                        </video>}
                        {((!source && !error) || uploading) && <div className='image-input' style={{
                            position: 'absolute',
                            top: 0, left: 0, right: 0, bottom: 0,
                            backgroundColor: 'rgba(0, 0, 0, 0.6)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: 4
                        }} >
                            <span className="mr-6 spinner spinner-white"></span>
                        </div>}
                        {!disabled && <span className="btn btn-xs btn-icon"
                            data-action="change" data-toggle="tooltip" title="Remove video" style={{ position: 'absolute', top: 0, right: 0, background: "#858585", borderRadius: 4 }}
                            onClick={e => {
                                e.preventDefault();
                                e.stopPropagation();
                                !!onRemove && onRemove(data?.oid)
                            }}
                        >
                            <i className="ki ki-bold-close icon-xs" style={{ color: "#fff" }}></i>
                        </span>}
                    </div>
                )
            })}
            {!!previewVideo && <Preview source={previewVideo} close={() => setPreviewVideo(null)} type="video" />}
        </div>
    );
}

export const Preview = ({ source, close, type }) => {
    return (
        <Modal
            show={!!source}
            onHide={close}
            centered
            size="md"
            aria-labelledby="preview-video-modal"
            dialogClassName='min-w-600px w-600px'
        >
            <Modal.Body className="d-flex justify-content-center align-items-center p-0" style={{ minHeight: 600, position: "relative" }}>
                {type === 'video' && <video
                    controls
                    src={source}
                    alt="Preview"
                    style={{
                        width: 600,
                        height: 600,
                        objectFit: 'contain',
                        borderRadius: 8,
                        background: '#f7f7fa'
                    }}
                />}
                {type === 'image' && <img
                    src={source}
                    alt="Preview"
                    style={{
                        width: 600,
                        height: 600,
                        objectFit: 'contain',
                        borderRadius: 8,
                        background: '#f7f7fa'
                    }}
                />}
                <span className="btn btn-lg btn-icon"
                    style={{ position: 'absolute', top: 12, right: 12, background: "#858585", borderRadius: 100 }}
                    onClick={e => {
                        close()
                    }}
                >
                    <i className="ki ki-bold-close icon-lg" style={{ color: "#fff" }}></i>
                </span>
            </Modal.Body>
        </Modal>
    );
}

const ImageIcon = ({ width = 16, height = 16, fill = "#FFF" }) => <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} fill={fill} className="bi bi-image-alt" viewBox="0 0 16 16">
    <path d="M6.002 5.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0" />
    <path d="M2.002 1a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm12 1a1 1 0 0 1 1 1v6.5l-3.777-1.947a.5.5 0 0 0-.577.093l-3.71 3.71-2.66-1.772a.5.5 0 0 0-.63.062L1.002 12V3a1 1 0 0 1 1-1z" />
</svg>

const VideoIcon = ({ width = 16, height = 16, fill = "#FFF" }) => <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} fill={fill} className="bi bi-camera-video-fill" viewBox="0 0 16 16">
    <path fillRule="evenodd" d="M0 5a2 2 0 0 1 2-2h7.5a2 2 0 0 1 1.983 1.738l3.11-1.382A1 1 0 0 1 16 4.269v7.462a1 1 0 0 1-1.406.913l-3.111-1.382A2 2 0 0 1 9.5 13H2a2 2 0 0 1-2-2z" />
</svg>


export default ImageAndVideoUnit