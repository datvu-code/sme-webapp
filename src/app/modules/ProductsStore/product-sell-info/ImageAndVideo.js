import { arrayMoveImmutable } from 'array-move';
import axios from "axios";
import { range } from 'lodash';
import { default as React, useEffect, useMemo, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { SortableContainer, SortableElement } from 'react-sortable-hoc';
import { useToasts } from 'react-toast-notifications';
import { getImageOriginSanValidate } from '../../../../constants';
import { loadSizeImage, randomString, validateImageFile } from '../../../../utils';
import ProductImageEditDialog from '../product-image-edit-dialog';
import ImageView from './ImageView';
import VideoView from './VideoView';
const CancelToken = axios.CancelToken;

const ImageAndVideo = ({ currentChannel, variantCode, variantFiles, setVariantFiles }) => {
    const { formatMessage } = useIntl()
    const [open, setOpen] = useState(false);
    // variantCode unique
    const [images, videos] = useMemo(() => {
        const _files = variantFiles?.[variantCode]
        return [_files?.images || [], _files?.videos || []]
    }, [variantCode, variantFiles])

    return (
        <>
            {open && <ModalAddImageAndVideo
                open={open}
                onHide={(v) => { setOpen(false) }}
                currentChannel={currentChannel}
                _setVariantFiles={setVariantFiles}
                imageFiles={images}
                videoFiles={videos}
                variantCode={variantCode}
            />}
            <div className='cursor-pointer w-100 row mx-0' onClick={() => { setOpen(true) }}>
                {(!videos?.length && !images?.length) ? <span className='text-primary w-100' style={{ textAlign: "center" }}>
                    {formatMessage({ defaultMessage: "Thêm ảnh/video" })}
                </span> :
                    <>
                        <div className='col-6 p-1'>
                            {!!images?.[0] ? <div className='h-100 d-flex align-items-center' style={{ background: "#f7f7fa", position: "relative" }}>
                                <div className="image-input-wrapper"
                                    style={{
                                        backgroundImage: `url("${images?.[0]?.source}")`,
                                        width: "100%",
                                        aspectRatio: "1/1",
                                        backgroundPosition: "center",
                                        backgroundSize: "cover"
                                    }}>
                                </div>
                                <div style={{ position: "absolute", height: 24, background: "#212121DD", bottom: 0 }} className='d-flex justify-content-between w-100 p-1 align-items-center'>
                                    <ImageIcon /> <span style={{ color: "#fff", lineHeight: "24px" }}>{images?.length || 0}/{MAX_IMAGES}</span>
                                </div>
                            </div> :
                                <div className='border-primary d-flex align-items-center justify-content-center'
                                    style={{ border: "1px dashed", aspectRatio: "1/1", background: "#f7f7fa" }}>
                                    <AddIcon />
                                </div>}
                        </div>
                        <div className='col-6 p-1'>
                            {!!videos?.[0] ? <div className='h-100 d-flex align-items-center' style={{ background: "#f7f7fa", position: "relative" }}>
                                <video className="image-input"
                                    style={{ width: '100%', height: '100%', aspectRatio: "1/1" }} >
                                    <source src={videos?.[0]?.source} type="video/mp4" />
                                </video>
                                <div style={{ position: "absolute", height: 24, background: "#212121DD", bottom: 0 }} className='d-flex justify-content-between w-100 p-1 align-items-center'>
                                    <VideoIcon /> <span style={{ color: "#fff", lineHeight: "24px" }}>{videos?.length || 0}/{MAX_VIDEOS}</span>
                                </div>
                            </div> :
                                <div className='border-secondary d-flex align-items-center justify-content-center'
                                    style={{ border: "1px dashed", aspectRatio: "1/1", background: "#f7f7fa" }}>
                                    <AddIcon />
                                </div>}
                        </div>
                    </>}
            </div>
        </>
    )
}
const MAX_IMAGES = 20
const MAX_VIDEOS = 5;
const ALLOWED_EXTENSIONS = ['video/mp4', 'image/png', 'image/jpg', 'image/jpeg'];
const videoValidateConfig = {
    maxSize: 100, // _facebook
}

const ModalAddImageAndVideo = ({ open, onHide, currentChannel, variantCode, _setVariantFiles, imageFiles, videoFiles }) => {
    const { formatMessage } = useIntl()
    const { addToast } = useToasts()
    const channelCode = currentChannel
    const [imgFiles, setImgFiles] = useState(imageFiles) // state này chỉ có vai trò giúp rerender lại thôi
    const [vdFiles, setVdFiles] = useState(0) // state này chỉ có vai trò giúp rerender lại thôi
    const [dataCrop, setDataCrop] = useState();
    const refInput = useRef()
    const imgValidateConfig = getImageOriginSanValidate(channelCode);
    const user = useSelector((state) => state.auth.user);
    const refCancel = useRef({})
    const refVideoFiles = useRef(videoFiles)
    const refImageFiles = useRef(imageFiles)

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
            if (!!validateImageFile({ ...resFetchSize[_index], size: 0, config: imgValidateConfig, channel: channelCode })) {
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
            let invalidReason = validateImageFile({ ...resFetchSize[_index], size: 0, channel: channelCode })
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
                base64: resFetchSize[_index].base64
            }
        })

        if (imgErrorDuplicate.length > 0) {
            addToast(formatMessage({ defaultMessage: 'Vui lòng không chọn hình ảnh trùng nhau' }), { appearance: 'error' });
        }

        refImageFiles.current = [...refImageFiles.current, ...validFiles.map(f => ({ ...f, uploading: true }))].slice(0, MAX_IMAGES)
        setImgFiles(Date.now());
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
                setImgFiles(Date.now())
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
            addToast(formatMessage({ defaultMessage: "Vui lòng chọn video kích thước không vượt quá {limit}MB" }, { limit: videoValidateConfig.maxSize }))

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
        setVdFiles(Date.now())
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
                setVdFiles(Date.now())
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

    const onChooseFiles = async (_files) => {
        // hàm này chỉ nhận nhiệm vụ đọc file, gán vào refImageFiles
        const __files = _files?.filter(f => ALLOWED_EXTENSIONS.includes(f?.type))
        if (__files?.length != _files?.length) addToast(formatMessage({ defaultMessage: "File tải lên không đúng định dạng" }), { appearance: "error" })
        const images = __files?.filter(f => f?.type?.startsWith("image/"))
        handleImageFile(images)
        const videos = __files?.filter(f => f?.type?.startsWith("video/"))
        handleVideoFile(videos)
    }

    const _onSortImageEnd = ({ oldIndex, newIndex, code }) => {
        refImageFiles.current = arrayMoveImmutable(refImageFiles.current, oldIndex, newIndex)
        setImgFiles(Date.now())
    }
    const _onSortVideoEnd = ({ oldIndex, newIndex, code }) => {
        refVideoFiles.current = arrayMoveImmutable(refVideoFiles.current, oldIndex, newIndex)
        setVdFiles(Date.now())
    }

    const onApply = () => {
        _setVariantFiles(variantCode, {
            images: refImageFiles.current.filter(_ => !_?.uploading), // đóng popup giữa chừng
            videos: refVideoFiles.current.filter(_ => !_?.uploading)
        })
        onHide()
    }

    const loading = [...refImageFiles.current, ...refVideoFiles.current].reduce((r, v) => r || v?.uploading, false)
    return <>
        <Modal centered size="lg" show={!!open} onHide={onHide}>
            <Modal.Header>
                <Modal.Title className='d-flex align-items-center justify-content-between w-100'>
                    <h5>{formatMessage({ defaultMessage: "Thêm hình ảnh và video" })}</h5>
                    <div className="cursor-pointer" onClick={() => { onHide() }}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" class="bi bi-x" viewBox="0 0 16 16">
                            <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                        </svg>
                    </div>
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <div>
                    <p>{formatMessage({ defaultMessage: "Hình ảnh và video phải có kích thước tối thiểu {minSize} pixel, đồng thời không vượt quá {imageCapacity}MB đối với hình ảnh và {videoCapacity}MB đối với video" }, { minSize: "500 x 500", imageCapacity: 8, videoCapacity: 100 })}</p>
                    <div style={{ border: "1px #DDDDDD dashed", background: "#f5f5f5", borderRadius: 4, flexDirection: "column", position: "relative" }}
                        className='d-flex justify-content-center align-items-center py-8 cursor-pointer mt-4'>
                        <ImageIcon width={40} height={40} fill={"#858585"} />
                        <div className='mt-4'>
                            <span className='text-primary' style={{ textDecoration: "underline" }} onClick={(() => {
                                !!refInput.current && refInput.current.click()
                            })}> {formatMessage({ defaultMessage: "Thêm" })}</span> &nbsp;
                            <span> {formatMessage({ defaultMessage: "hoặc kéo thả ảnh, video" })}</span>
                        </div>
                        <input
                            ref={refInput}
                            className='cursor-pointer'
                            type='file'
                            accept={ALLOWED_EXTENSIONS.join(", ")}
                            multiple
                            onChange={(e) => {
                                onChooseFiles(range(0, e.target.files.length).map(_index => e.target.files.item(_index)))
                                e.target.value = ''
                            }}
                            style={{
                                width: "100%",
                                height: "100%",
                                position: "absolute",
                                opacity: 0
                            }}
                        />
                    </div>
                    {!!refImageFiles.current.length && <>
                        <div className='d-flex align-items-center'>
                            <div style={{ flex: "none", paddingRight: "8px", fontWeight: 600 }}>{formatMessage({ defaultMessage: "Ảnh" })}</div>
                            <hr className='w-100' color='#DDDDDD' />
                        </div>
                        <SortableListImages
                            // helperClass="itemsort"
                            axis="x"
                            currentChannel={currentChannel}
                            files={refImageFiles.current}
                            lockAxis="x"
                            onRemove={(oid) => {
                                const c = refCancel.current[oid];
                                if (!!c) c('unmount')
                                refImageFiles.current = refImageFiles.current.filter((_) => _?.oid != oid)
                                setImgFiles(Date.now());
                            }}
                            onOpenCrop={async (source, oid) => {
                                let url = '';
                                if (!isBase64(source)) {
                                    url = await getBase64FromUrl(source)
                                }
                                else {
                                    url = source
                                }
                                setDataCrop({
                                    url,
                                    onCrop: async (blob) => {
                                        refImageFiles.current = refImageFiles.current.map(f => {
                                            if (f?.oid == oid) f.uploading = true;
                                            return f
                                        })
                                        const base64 = await getBase64(blob)
                                        setImgFiles(Date.now());
                                        uploadFileImage({ file: blob, oid }).then(res => {
                                            refImageFiles.current = refImageFiles.current.map((item) => {
                                                if (oid == item?.oid) {
                                                    if (!!res) return {
                                                        ...item,
                                                        ...res,
                                                        invalidReason: '', // chỉ được xác nhận khi size hợp lệ
                                                        uploading: false,
                                                        base64
                                                    }
                                                    return {
                                                        ...item,
                                                        uploading: false
                                                    }
                                                }
                                                return item
                                            })
                                            setImgFiles(Date.now())
                                        })
                                    },
                                    maxWidth: imgValidateConfig.maxWidth,
                                    maxHeight: imgValidateConfig.maxHeight,
                                    minHeight: imgValidateConfig.minHeight,
                                    minWidth: imgValidateConfig.minWidth
                                })
                            }}
                            onSortEnd={vvv => _onSortImageEnd(vvv)}
                        />
                    </>}
                    {!!refVideoFiles.current.length && <>
                        <div className='d-flex align-items-center'>
                            <div style={{ flex: "none", paddingRight: "8px", fontWeight: 600 }}>{formatMessage({ defaultMessage: "Video" })}</div>
                            <hr className='w-100' color='#DDDDDD' />
                        </div>
                        <SortableListVideos
                            // helperClass="itemsort"
                            axis="x"
                            currentChannel={currentChannel}
                            files={refVideoFiles.current}
                            lockAxis="x"
                            onSortEnd={vvv => _onSortVideoEnd(vvv)}
                            onRemove={(oid) => {
                                const c = refCancel.current[oid];
                                if (!!c) c('unmount')
                                refVideoFiles.current = refVideoFiles.current.filter((_) => _?.oid != oid)
                                setVdFiles(Date.now())
                            }}
                        />
                    </>}
                </div>
            </Modal.Body>
            <Modal.Footer className="form px-4 py-2" style={{ justifyContent: 'end' }} >
                <div className="form-group">
                    <button
                        type="button"
                        onClick={() => {
                            onHide()
                        }}
                        className="btn border-primary text-primary"
                        style={{ width: 100 }}
                    >
                        <span className="font-weight-boldest">{formatMessage({ defaultMessage: "Đóng" })}</span>
                    </button>
                    <button
                        type="button"
                        disabled={loading}
                        onClick={onApply}
                        className="btn btn-primary ml-4"
                        style={{ width: 100 }}
                    >
                        <span className="font-weight-boldest">{formatMessage({ defaultMessage: "Lưu" })}</span>
                    </button>
                </div>
            </Modal.Footer>
        </Modal>
        {!!dataCrop && <ProductImageEditDialog
            show={!!dataCrop}
            dataCrop={dataCrop}
            onHide={() => {
                setDataCrop(null)
            }}
        />}
    </>
}

const ImageIcon = ({ width = 16, height = 16, fill = "#FFF" }) => <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} fill={fill} className="bi bi-image-alt" viewBox="0 0 16 16">
    <path d="M7 2.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0m4.225 4.053a.5.5 0 0 0-.577.093l-3.71 4.71-2.66-2.772a.5.5 0 0 0-.63.062L.002 13v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4.5z" />
</svg>

const AddIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-plus-lg" viewBox="0 0 16 16">
    <path fillRule="evenodd" d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2" />
</svg>

const VideoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#FFF" className="bi bi-camera-video-fill" viewBox="0 0 16 16">
    <path fillRule="evenodd" d="M0 5a2 2 0 0 1 2-2h7.5a2 2 0 0 1 1.983 1.738l3.11-1.382A1 1 0 0 1 16 4.269v7.462a1 1 0 0 1-1.406.913l-3.111-1.382A2 2 0 0 1 9.5 13H2a2 2 0 0 1-2-2z" />
</svg>
const SortableListImages = SortableContainer(({ currentChannel, files, onOpenCrop, onRemove }) => {
    return (
        <div className='form-group w-100 d-flex flex-wrap' style={{ margin: 0 }} >
            {files.map((_file, index) => {
                return <SortableItemImage
                    channel={currentChannel}
                    file={_file} // chỗ này truyền vào để up lên firebase
                    index={index} // phải có index
                    key={`item-${index}`}
                    onOpenCrop={onOpenCrop}
                    onRemove={onRemove}
                />
            })}
        </div>
    );
});

const SortableItemImage = SortableElement(({ file, onOpenCrop, onRemove }) => {
    return (
        <div className="itemsort" >
            <ImageView
                required={false}
                allowRemove
                isMedium
                data={file} // truyền vào trong này, trong này sẽ có logic upload lên cloud và trả về url
                onRemove={() => { onRemove(file?.oid) }}
                onOpenCrop={() => {
                    onOpenCrop(file?.base64 || file?.source, file?.oid)
                }}
            />
        </div>
    )
});

const SortableListVideos = //SortableContainer(
    ({ currentChannel, files, onRemove }) => {
        return (
            <div className='form-group w-100 d-flex flex-wrap' style={{ margin: 0 }} >
                {files.map((_file, index) => {
                    return <SortableItemVideo
                        channel={currentChannel}
                        file={_file} // chỗ này truyền vào để up lên firebase
                        index={index} // phải có index
                        key={`item-${index}`}
                        onRemove={onRemove}
                    />
                })}
            </div>
        );
    }//);

const SortableItemVideo = //SortableElement(
    ({ file, onRemove }) => {
        return (
            <div className="itemsort" >
                <VideoView
                    data={file}
                    key={`file-pro-${file?.oid}`}
                    allowRemove
                    onRemove={() => { onRemove(file?.oid) }}
                />
            </div>
        )
    }//);

async function getBase64FromUrl(url) {
    const response = await fetch(url);
    const blob = await response.blob();

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result)); // returns base64 string
        reader.onerror = reject;
        reader.readAsDataURL(blob); // convert blob to base64
    });
}

async function getBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result)); // returns base64 string
        reader.onerror = reject;
        reader.readAsDataURL(blob); // convert blob to base64
    });
}

function isBase64(str) {
    if (!str || typeof str !== 'string') return false;

    const notBase64 = /[^A-Z0-9+\/=]/i;
    const len = str.length;

    if (!len || len % 4 !== 0 || notBase64.test(str)) {
        return false;
    }

    return true;
}


export default ImageAndVideo