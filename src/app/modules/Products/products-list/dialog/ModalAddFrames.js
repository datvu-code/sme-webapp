import React, { Fragment, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from "react-intl";
import Table from 'rc-table';
import { Link } from "react-router-dom";
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import { useMutation, useQuery } from '@apollo/client';
import { formatNumberToCurrency, loadSizeImage } from '../../../../../utils';
import dayjs from 'dayjs';
import axios from "axios";
import { useToasts } from "react-toast-notifications";
import { useSelector } from 'react-redux';
import { saveAs } from 'file-saver';
import mutate_insertMultipleFrame from '../../../../../graphql/mutate_insertMultipleFrame';
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog';
import query_sme_catalog_photo_frames_aggregate from '../../../../../graphql/query_sme_catalog_photo_frames_aggregate';
import client from '../../../../../apollo';
import { groupBy } from 'lodash';
import mutate_userUpdateProductImageOrigin from '../../../../../graphql/mutate_userUpdateProductImageOrigin';

const CancelToken = axios.CancelToken;

export const queryCheckExistFrameName = async (value) => {
    let { data } = await client.query({
        query: query_sme_catalog_photo_frames_aggregate,
        fetchPolicy: 'network-only',
        variables: {
            "where": {
                "name": { "_ilike": value }
            }
        }
    })
    return data?.sme_catalog_photo_frames_aggregate?.aggregate?.count > 0;
}

const ImageUploadFrame = ({ asset, onSetAssetFrame, onSetAssetFrameError, loading, onSetAssetFrameLoading, onRemoveAssetFrame, errorMessage }) => {
    const { formatMessage } = useIntl();
    const user = useSelector((state) => state.auth.user);
    const { addToast } = useToasts();
    const refCancel = useRef();
    const [preview, setPreview] = useState();
    const [avatar_url, setAvatar_url] = useState();
    const [file, setFile] = useState();
    const [error, setError] = useState();

    const _upload = useCallback(async (file) => {
        onSetAssetFrameLoading(true)
        try {
            let formData = new FormData();
            formData.append('type', 'file')
            formData.append('file', file, file.name || 'file.jpg')
            let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData, {
                isSubUser: user?.is_subuser,
                cancelToken: new CancelToken(function executor(c) {
                    refCancel.current = c;
                }),
            })

            if (res.data?.success) {
                onSetAssetFrame({
                    asset_id: res?.data?.data?.id,
                    asset_url: res.data?.data.source,
                });
            } else {
                addToast(formatMessage({ defaultMessage: 'Tải ảnh không thành công.' }), { appearance: 'error' });
            }
        } catch (error) {
            onSetAssetFrameError(formatMessage({ defaultMessage: 'Đã có lỗi xảy ra' }))
        } finally {
            onSetAssetFrameLoading(false)
        }
    }, [user]);

    useEffect(() => {
        if (!!file) {
            let reader = new FileReader();
            let url = reader.readAsDataURL(file);

            reader.onloadend = function (e) {
                let img = new Image()

                img.onload = function (imageEvent) {
                    _upload(file);
                    setPreview(e.target.result)

                }
                img.src = e.target.result;
            }
        }
        return () => {
            !!refCancel.current && refCancel.current('unmount')
        }
    }, [file]);

    return (
        <Fragment>
            <div className='d-flex' style={{ flexDirection: 'column' }}>
                <div
                    className="image-input overlay"
                    id="kt_image_4"
                    style={{
                        width: 82, height: 82,
                        cursor: 'pointer',
                        backgroundColor: '#F7F7FA',
                        border: !!errorMessage ? '1px solid #f14336' : '1px dashed #D9D9D9'
                    }}
                >
                    {!!asset?.asset_url && (
                        <div className="image-input-wrapper" style={{
                            width: 80, height: 80,
                            backgroundImage: `url("${asset?.asset_url}")`,
                        }}></div>
                    )}
                    {!!loading && (
                        <div style={{
                            position: 'absolute',
                            top: 0, left: 0, right: 0, bottom: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'column'
                        }}>
                            <span className="mr-6 spinner spinner-primary"></span>
                        </div>
                    )}
                </div>
                {!!errorMessage && <span className="mt-2" style={{ color: 'red' }}>{errorMessage}</span>}
            </div>
        </Fragment>
    )
}

const ModalAddFrames = ({
    dataFiles,
    show,
    onHide,
    sme_brand_id,
    setDataResults,
    setShowAddFrames
}) => {
    const user = useSelector((state) => state.auth.user);
    const { addToast } = useToasts();
    const [assetFrames, setAssetFrames] = useState(null);
    const { formatMessage } = useIntl();

    const [updateImageMultiple, { loading: loadingUpdateImageMultiple }] = useMutation(mutate_userUpdateProductImageOrigin, {
        awaitRefetchQueries: true,
        refetchQueries: ['sme_catalog_product']
    });

    const validateImageFile = ({ width, height, size }) => {
        const config = {
            maxSize: 2,
            maxWidth: 1240,
            maxHeight: 1240,
            minWidth: 500,
            minHeight: 500,
        }
        if (width < config.minWidth || width > config.maxWidth || height < config.minHeight || height > config.maxHeight) {
            return `Kích thước ảnh chưa đạt yêu cầu. Vui lòng chọn ảnh kích thước tối thiểu ${config.minWidth}x${config.minHeight}, tối đa ${config.maxWidth}x${config.maxHeight}`;
        }
    
        if (size > config.maxSize * 1024 * 1024) {
            return `Dung lượng ảnh lớn hơn 2Mb`;
        }
        return null;
    }

    useMemo(async () => {
        const newAssetFrames = await Promise.all(Array.from({ length: dataFiles?.length })?.map(async (item, index) => {
            let error = "";
            let _file = dataFiles[index];
            let resFetchSize = await Promise.resolve(loadSizeImage(_file));
            if (_file.size > 2 * 1024 * 1024) {
                error = formatMessage({ defaultMessage: 'Không thể được tải lên. Kích thước tập tin vượt quá 2.0 MB.' });
            }
            if (resFetchSize.width != resFetchSize.height || !!validateImageFile({ ...resFetchSize })) {
                error = formatMessage({ defaultMessage: 'Ảnh gốc phải có tỉ lệ 1 : 1, kích thước tối thiểu 500x500, tối đa 1240x1240.' });
            }
            return {
                id: index + 1,
                asset: null,
                assetError: error || null,
                isLoading: true,
                name: _file?.name.split('.').slice(0, -1).join('.'),
            }
        }));
        setAssetFrames(newAssetFrames);
    }, [dataFiles]);

    useMemo(async () => {
        try {
            const totalFrames = await Promise.all(dataFiles?.map(file => {
                let formData = new FormData();
                formData.append('type', 'file');
                formData.append('file', file);

                return axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData, {
                    isSubUser: user?.is_subuser,
                });
            }));
            setAssetFrames(prev => prev?.map((frame, index) => {
                // if (!!frame?.assetError) return frame;
                console.log({ totalFrames });

                if (!totalFrames[index]?.data?.success) {
                    return {
                        ...frame,
                        isLoading: false,
                        asset: null,
                        assetError: formatMessage({ defaultMessage: 'Đã có lỗi xảy ra' })
                    }
                }
                return {
                    ...frame,
                    isLoading: false,
                    asset: {
                        asset_id: totalFrames[index]?.data?.data?.id,
                        asset_url: totalFrames[index]?.data?.data?.source,
                    }
                }
            }));
        } catch (error) {

        }
    }, [dataFiles])

    return (
        <Fragment>
            <LoadingDialog show={loadingUpdateImageMultiple} />
            {!loadingUpdateImageMultiple && <Modal
                size="xl"
                show={show}
                aria-labelledby="example-modal-sizes-title-sm"
                dialogClassName="modal-show-connect-product"
                centered
                onHide={onHide}
                backdrop={true}
            >
                <Modal.Header>
                    <Modal.Title>{formatMessage({ defaultMessage: 'Tải ảnh gốc hàng loạt' })}</Modal.Title>
                </Modal.Header>
                <Modal.Body className="overlay overlay-block cursor-default">
                    <div className='d-flex align-items-center mb-4'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="text-info bi bi-lightbulb mr-2" viewBox="0 0 16 16">
                            <path d="M2 6a6 6 0 1 1 10.174 4.31c-.203.196-.359.4-.453.619l-.762 1.769A.5.5 0 0 1 10.5 13a.5.5 0 0 1 0 1 .5.5 0 0 1 0 1l-.224.447a1 1 0 0 1-.894.553H6.618a1 1 0 0 1-.894-.553L5.5 15a.5.5 0 0 1 0-1 .5.5 0 0 1 0-1 .5.5 0 0 1-.46-.302l-.761-1.77a1.964 1.964 0 0 0-.453-.618A5.984 5.984 0 0 1 2 6zm6-5a5 5 0 0 0-3.479 8.592c.263.254.514.564.676.941L5.83 12h4.342l.632-1.467c.162-.377.413-.687.676-.941A5 5 0 0 0 8 1z" />
                        </svg>
                        <span className='text-info'>
                            {formatMessage({ defaultMessage: 'Hệ thống giới hạn 100 ảnh gốc/ 1 lần tải lên' })}
                        </span>
                    </div>
                    <span className='mt-2 text-primary'>
                        {formatMessage({ defaultMessage: 'Số lượng ảnh gốc: {count} / {max}' }, { count: assetFrames?.length, max: 100 })}
                    </span>
                    <Table
                        className="upbase-table mt-2"
                        columns={[
                            {
                                title: formatMessage({ defaultMessage: 'SKU' }),
                                dataIndex: 'name',
                                key: 'name',
                                align: 'left',
                                width: '60%',
                                render: (_item, record) => {
                                    return <>{record?.name}</>
                                }
                            },
                            {
                                title: formatMessage({ defaultMessage: 'Ảnh' }),
                                dataIndex: 'id',
                                key: 'id',
                                align: 'left',
                                width: '25%',
                                render: (_item, record) => {
                                    return <ImageUploadFrame
                                        asset={record?.asset}
                                        errorMessage={record?.assetError}
                                        loading={record?.isLoading}
                                        onSetAssetFrame={assetFrame => {
                                            setAssetFrames(prev => prev.map(frame => {
                                                if (frame?.id == record?.id) {
                                                    return {
                                                        ...frame,
                                                        asset: assetFrame,
                                                        assetError: null,
                                                        isLoading: false
                                                    }
                                                }
                                                return frame
                                            }))
                                        }}
                                        onRemoveAssetFrame={() => {
                                            setAssetFrames(prev => prev.map(frame => {
                                                if (frame?.id == record?.id) {
                                                    return {
                                                        ...frame,
                                                        asset: null,
                                                        assetError: formatMessage({ defaultMessage: ' Vui lòng nhập ảnh gốc' }),
                                                        isLoading: false
                                                    }
                                                }
                                                return frame
                                            }))
                                        }}
                                        onSetAssetFrameLoading={loading => {
                                            setAssetFrames(prev => prev.map(frame => {
                                                if (frame?.id == record?.id) {
                                                    return {
                                                        ...frame,
                                                        isLoading: loading
                                                    }
                                                }
                                                return frame
                                            }))
                                        }}
                                        onSetAssetFrameError={error => {
                                            setAssetFrames(prev => prev.map(frame => {
                                                if (frame?.id == record?.id) {
                                                    return {
                                                        ...frame,
                                                        asset: null,
                                                        assetError: error,
                                                        isLoading: false
                                                    }
                                                }
                                                return frame
                                            }))
                                        }}
                                    />
                                }
                            },
                            {
                                title: formatMessage({ defaultMessage: 'Thao tác' }),
                                dataIndex: 'id',
                                key: 'id',
                                align: 'center',
                                width: '15%',
                                render: (item, record) => {
                                    return <i
                                        className="fas fa-trash-alt"
                                        style={{ color: 'red', cursor: record?.isLoading ? 'not-allowed' : 'pointer' }}
                                        onClick={() => {
                                            if (record?.isLoading) return;
                                            setAssetFrames(prev => prev.filter(frame => frame?.id != record?.id))
                                        }}
                                    />
                                }
                            },
                        ]}
                        data={assetFrames || []}
                        emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                            <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                            <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có ảnh gốc nào' })}</span>
                        </div>}
                        tableLayout="auto"
                        scroll={{ y: 450 }}
                    />
                </Modal.Body>
                <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                    <div className="form-group">
                        <button
                            type="button"
                            onClick={onHide}
                            className="btn btn-secondary mr-4"
                            style={{ width: 120 }}
                        >
                            {formatMessage({ defaultMessage: 'Hủy' })}
                        </button>
                        <button
                            className="btn btn-primary"
                            type="submit"
                            disabled={assetFrames?.length == 0 || assetFrames?.some(image => image?.isLoading)}
                            style={{ width: 120 }}
                            onClick={async () => {
                                const isErrorFrame = assetFrames?.some(frame => !!frame?.assetError);
                                if (isErrorFrame) {
                                    addToast(formatMessage({ defaultMessage: 'Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ' }), { appearance: 'error' })
                                    return;
                                }

                                const body = assetFrames?.map(frame => ({
                                    path: frame?.asset?.asset_url,
                                    sku: frame?.name,
                                    smeBrandId: +sme_brand_id,
                                }));

                                console.log({ body });
                                let { data } = await updateImageMultiple({
                                    variables: { userUpdateProductImageOriginInput: body }
                                });

                                if (!!data?.userUpdateProductImageOrigin?.success) {
                                    setDataResults(data?.userUpdateProductImageOrigin);
                                } else {
                                    addToast(formatMessage({ defaultMessage: 'Cập nhật ảnh gốc thất bại' }), { appearance: 'error' });
                                }
                                setShowAddFrames(false)
                            }}
                        >
                            {formatMessage({ defaultMessage: 'Lưu lại' })}
                        </button>
                    </div>
                </Modal.Footer>
            </Modal >}
        </Fragment>
    )
};

export default memo(ModalAddFrames);