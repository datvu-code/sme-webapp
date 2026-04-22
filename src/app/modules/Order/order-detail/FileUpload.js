/*
 * Created by duydatpham@gmail.com on 09/06/2021
 * Copyright (c) 2021 duydatpham@gmail.com
 */
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import axios from "axios";
import { useHistory } from 'react-router';
import _ from 'lodash'
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { saveAs } from 'file-saver';
import { useSelector } from 'react-redux';
import { useIntl } from "react-intl"
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import mutate_coSaveAttachmentOrder from '../../../../graphql/mutate_coSaveAttachmentOrder';
import { useMutation } from '@apollo/client';
import { useToasts } from 'react-toast-notifications';
const CancelToken = axios.CancelToken;

export default memo(({
    data, allowRemove, accept, allowDelete = true, allowEdit = true, allowView = true,
    validateFile,
    index,
    orderDetail,
    multiple = false,
    isValidate,
    isSingle = false,
    disabled,
    required = true
}) => {
    const { formatMessage } = useIntl()
    const history = useHistory()
    const [preview, setPreview] = useState()
    const [uploading, setUploading] = useState(false)
    const refInput = useRef()
    const refCancel = useRef()
    const refCancelMerged = useRef()
    const { file, source, id, rootFile, refFile, file_name } = data || {}
    const [error, setError] = useState()
    const _refRootFile = useRef(rootFile || source)
    const _refFile = useRef(refFile || file)
    const user = useSelector((state) => state.auth.user);
    const [chooseFile, setChooseFile] = useState()
    const { addToast } = useToasts();
    const [mutateCoSaveAttachmentOrder, { loading: loadingCoSaveAttachmentOrder }] = useMutation(mutate_coSaveAttachmentOrder, {
        awaitRefetchQueries: true,
        refetchQueries: ['findOrderDetail']
    });

    const _upload = useCallback(async (chooseFile) => {
        setUploading(true)
        try {
            let formData = new FormData();
            formData.append('type', 'file')
            formData.append('file', chooseFile, chooseFile.name || 'file.jpg')
            let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData, {
                isSubUser: user?.is_subuser,
                cancelToken: new CancelToken(function executor(c) {
                    refCancel.current = c;
                }),
            })

            if (res.data?.success) {
                let order_attachments = orderDetail?.attachments?.map(attach => { return { source: attach.source, name: attach.name } }) ?? []
                let attachments = [...order_attachments, { source: res.data?.data.source, name: chooseFile.name }];

                const { data: dataCoSaveAttachmentOrder } = await mutateCoSaveAttachmentOrder({
                    variables: {
                        order_id: orderDetail?.id,
                        attachments: attachments
                    }
                })

                setUploading(false)
                if (!!dataCoSaveAttachmentOrder?.coSaveAttachmentOrder?.success) {
                    addToast(formatMessage({ defaultMessage: 'Cập nhật file thành công' }), { appearance: 'success' });
                } else {
                    addToast(formatMessage({ defaultMessage: 'Cập nhật file thất bại' }), { appearance: 'error' });
                }
            } else {
                addToast(formatMessage({ defaultMessage: 'Tải file không thành công.' }), { appearance: 'error' });
            }
        } catch (error) {
            console.log('error', error)
            addToast(formatMessage({ defaultMessage: 'Cập nhật file thất bại' }), { appearance: 'error' });
        } finally {
            setUploading(false)
        }
    }, [user, orderDetail])

    const onRemove = useCallback(async () => {
        setUploading(true)
        let order_attachments = orderDetail?.attachments?.map(attach => { return { source: attach.source, name: attach.name } }) ?? []
        let attachments = [...order_attachments];
        attachments.splice(index, 1);
        const { data: dataCoSaveAttachmentOrder } = await mutateCoSaveAttachmentOrder({
            variables: {
                order_id: orderDetail?.id,
                attachments: attachments

            }
        })

        setUploading(false)
        if (!!dataCoSaveAttachmentOrder?.coSaveAttachmentOrder?.success) {
            addToast(formatMessage({ defaultMessage: 'Cập nhật file thành công' }), { appearance: 'success' });
        } else {
            addToast(formatMessage({ defaultMessage: 'Cập nhật file thất bại' }), { appearance: 'error' });
        }
    }, [user, orderDetail])


    useMemo(async () => {
        if (!!chooseFile) {
            let reader = new FileReader();
            const is_image = chooseFile.type.startsWith("image/");

            let err = null
            if (!!validateFile) {
                err = validateFile({ size: chooseFile.size });
            }
            if (!err) {
                _upload(chooseFile);
                setError(null)
            } else {
                setError(err)
            }
        }
        return () => {
            !!refCancel.current && refCancel.current('unmount')
            setPreview()
        }
    }, [chooseFile]);

    useMemo(() => {
        if (!data) {
            setPreview(null)
            setUploading(false)
            setError(null)
            _refRootFile.current = null
            _refFile.current = null
        }
        return () => {
            setPreview()
        }
    }, [data])

    const view = (
        <div className="image-input mr-4 overlay" id="kt_image_4" style={{
            width: 50, height: 50,
            // backgroundImage: !source && !preview && `url("/media/users/blank.png")`,
            cursor: 'pointer',
            backgroundColor: '#F7F7FA',
            border: (!!error || !!isValidate) ? '1px solid #f14336' : '1px dashed #D9D9D9'

        }}
            onClick={e => {
                !!refInput.current && refInput.current.click()
            }}
        >
            {
                !source && !preview && <div style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column'
                }}>
                    <i className='flaticon2-add-1' style={{ fontSize: 12 }} ></i>
                    <span style={{ marginTop: 4, fontSize: 8 }} >{formatMessage({ defaultMessage: 'Tải file lên' })}

                        {required > 0 &&
                            <span className='text-danger'>*</span>
                        }
                    </span>
                </div>
            }
            {
                !!source && <div className="image-input-wrapper" style={{
                    backgroundImage: `url("${/\.(jpe?g|png|gif|webp|svg)$/i.test(source)
                        ? source
                        : toAbsoluteUrl("/media/svg/icons/Files/file-icon.png")
                        }")`,
                    width: 50, height: 50
                }}>
                </div>
            }

            {!!source && <OverlayTrigger
                overlay={
                    <Tooltip>
                        {file_name}
                    </Tooltip>
                }
            >
                <div style={{ fontSize: 10, backgroundColor: '#f8f9fa', overflow: 'hidden' }} className='text-truncate'>{file_name}</div>
            </OverlayTrigger>
            }

            {
                !!preview && !source && <img className="image-input-wrapper" style={{ width: 50, height: 50 }} src={preview} />
            }

            {(uploading) && <div className='image-input' style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }} >
                <span className="mr-6 spinner spinner-white"  ></span>
            </div>}


            {
                !preview && !source && (!allowRemove || isSingle) && <input ref={refInput} type="file" style={{ display: 'none' }}
                    multiple={multiple}
                    accept={accept}
                    onChange={async e => {
                        e.preventDefault();
                        e.stopPropagation();
                        let _file = e.target.files[0];
                        if (_file.size > 3 * 1024 * 1024) {
                            addToast(formatMessage({ defaultMessage: 'Không thể được tải lên. Kích thước tập tin vượt quá 3.0 MB.' }), { appearance: 'error' });
                            return;
                        }
                        setError(null);
                        setChooseFile(_file);
                        e.target.value = ''
                    }}
                />
            }

            {
                !disabled && !!allowRemove && (!!preview || !!source) && !uploading && <div className="overlay-layer align-items-end justify-content-center">
                    <div className="d-flex flex-grow-1 flex-center bg-white-o-5 py-5">
                        {allowDelete && (
                            <a href="#" className="btn btn-xs btn-icon btn-circle btn-white btn-hover-text-primary btn-shadow"
                                onClick={e => {
                                    e.preventDefault();
                                    e.stopPropagation();

                                    !!onRemove && onRemove()
                                }}
                            >
                                <i className="ki ki-bold-close icon-xs text-muted"></i>
                            </a>
                        )}
                        {allowView && (
                            <div
                                className="btn btn-xs btn-icon btn-circle btn-white btn-hover-text-primary btn-shadow ml-2"
                                onClick={e => {
                                    e.preventDefault();
                                    e.stopPropagation();

                                    window.open(source, "_blank");
                                }}
                            >
                                <i className="fas fa-download icon-xs text-muted"></i>
                            </div>
                        )}
                    </div>
                </div>
            }
        </div >
    )

    if (!error || uploading) {
        return view
    }

    return (
        <OverlayTrigger
            placement='bottom'
            show={true}
            overlay={
                <Tooltip>
                    {error}
                </Tooltip>
            }
        >
            {view}
        </OverlayTrigger>
    )
})