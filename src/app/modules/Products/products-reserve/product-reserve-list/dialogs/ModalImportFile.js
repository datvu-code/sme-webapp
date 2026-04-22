import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useToasts } from 'react-toast-notifications';
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from '../../../../../../_metronic/_helpers';
import axios from "axios";
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
import LoadingDialog from '../../../../Finance/manager-cost-price/dialog/LoadingDialog';
import { saveAs } from 'file-saver';
import { useSelector } from 'react-redux';
import { useIntl } from "react-intl";
import dayjs from 'dayjs';
import makeAnimated from 'react-select/animated';
import {useHistory} from 'react-router-dom'
import query_userGetTemplateImportWarehouseReserve from '../../../../../../graphql/query_userGetTemplateImportWarehouseReserve';
import mutate_userImportWarehouseReserve from '../../../../../../graphql/mutate_userImportWarehouseReserve';

const animatedComponents = makeAnimated();

const ModalImportFile = ({
    uploadFile,
    onHide,
    setDataResult
}) => {
    const {formatMessage} = useIntl()
    const user = useSelector((state) => state.auth.user);
    const history = useHistory();
    const { addToast } = useToasts();
    const inputRef = useRef(null);
    const [linkFile, setLinkFile] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [loading, setLoading] = useState(false)
    const [loadingSubmit, setLoadingSubmit] = useState(false)


    const resetData = () => {
        setLinkFile(null)
        setFileName(null)
        onHide();
    }

    const { data: dataTemplate, loading: loadingDataTemplate } = useQuery(query_userGetTemplateImportWarehouseReserve, {
        fetchPolicy: 'cache-and-network',
    });

    const [userImportWarehouseReserve] = useMutation(mutate_userImportWarehouseReserve, {
        awaitRefetchQueries: true,
        refetchQueries: ['warehouse_reserve_tickets', 'warehouse_reserve_tickets_aggregate']
    })

    const importFile = useCallback(async () => {
        setLoadingSubmit(true)
        let { data } = await userImportWarehouseReserve({
            variables: {
                path: linkFile,
            },
            refetchQueries: ['warehouse_reserve_tickets', 'warehouse_reserve_tickets_aggregate']
        })
        setLoadingSubmit(false)

        if (data?.userImportWarehouseReserve?.success == 1) {
            setDataResult({
                total: data?.userImportWarehouseReserve?.total,
                total_error: data?.userImportWarehouseReserve?.total - data?.userImportWarehouseReserve?.totalSuccess,
                total_success: data?.userImportWarehouseReserve?.totalSuccess,
                errors: data?.userImportWarehouseReserve?.errors
            })
            resetData();
        } else {
            addToast(data?.userImportWarehouseReserve?.message || formatMessage({defaultMessage:"Nhập file dự trữ không thành công"}), { appearance: 'error' });
        }
    }, [linkFile])


    const handleFileChange = useCallback(async (event) => {
        const fileObj = event.target.files && event.target.files[0];
        if (!fileObj) {
            return;
        }

        if (event.target.files[0].size > 2 * 1024 * 1024) {
            addToast(formatMessage({ defaultMessage: 'Dung lượng tập tin tối đa 2MB' }), { appearance: 'error' });
            return;
        }

        setLoading(true)
        try {
            let formData = new FormData();
            formData.append('type', 'file')
            formData.append('file', fileObj, fileObj.name)
            let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData, {
                isSubUser: user?.is_subuser,
            })
            if (res.data?.success) {
                setLinkFile(res.data?.data.source)
                setFileName(fileObj.name)
            } else {
                addToast(formatMessage({defaultMessage:'Tải file không thành công.'}), { appearance: 'error' });
            }
        } catch (error) {
            console.log('error', error)
        } finally {
            setLoading(false)
        }
    }, [])

    return (
        <Modal
            size="lg"
            show={!!uploadFile}
            aria-labelledby="example-modal-sizes-title-sm"
            dialogClassName="modal-show-connect-product"
            centered
            onHide={resetData}
            backdrop={true}
        >
            <Modal.Header closeButton={true}>
                <Modal.Title>
                    {formatMessage({defaultMessage:'Thêm dự trữ hàng loạt theo file'})}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default px-10 pb-15">
                <i
                    className="fas fa-times"
                    onClick={resetData}
                    style={{ position: 'absolute', top: -45, right: 20, fontSize: 24, cursor: 'pointer' }}
                />
                <div className='row d-flex align-items-center'>
                    <div className='col-3 mb-5'>{formatMessage({defaultMessage:'Tải excel mẫu'})}</div>
                    <div className='col-9 px-0 mb-5'>
                        <button
                            type="button"
                            onClick={async () => {
                                let name = dataTemplate?.userGetTemplateImportWarehouseReserve?.data?.split("/file/") || []
                                saveAs(dataTemplate?.userGetTemplateImportWarehouseReserve?.data, `Filemaunhapdutru`);
                            }}
                            className="btn btn-primary btn-elevate mr-3"
                            disabled={!dataTemplate?.userGetTemplateImportWarehouseReserve?.success}
                        >
                            {`File mẫu nhập dự trữ hàng loạt`}
                        </button>
                    </div>
                </div>
                <div className='row'>
                    <div className='col-3'> {formatMessage({defaultMessage:'Tải lên tập tin'})}  <span className='text-danger'>*</span></div>
                    <div className='col-9 d-flex align-items-center justify-content-center' style={{
                        height: 150,
                        padding: '16px, 0px, 16px, 0px',
                        border: '1px solid rgba(0, 0, 0, 0.2)',
                        borderRadius: 5
                    }}>
                        <input
                            accept=".xlsx, .xls"
                            style={{ display: 'none' }}
                            ref={inputRef}
                            type="file"
                            onChange={handleFileChange}
                        />
                        <div className='text-center'>
                            {loading && <span className="spinner "></span>}

                            {(!linkFile && !loading) && <>
                                <div
                                    role="button"
                                    onClick={async () => {
                                        inputRef.current.click();
                                    }}
                                >
                                    <SVG
                                        src={toAbsoluteUrl("/media/svg/icon.svg")}
                                        className="h-75 align-self-end mb-5"
                                    ></SVG>
                                </div>
                                <b className='fs-16 mb-2'>Click or drag file to this area to upload</b>
                                <div className='text-secondary-custom fs-14'>{formatMessage({defaultMessage:'File dưới 2MB, định dạng xls'})}</div>
                            </>}

                            {
                                linkFile && <>
                                    <i class="fas fa-file-excel mb-4" style={
                                        {
                                            color: 'green',
                                            fontSize: 70
                                        }
                                    }></i>
                                    <p className='text-secondary-custom fs-14'>{fileName}</p>
                                </>
                            }
                        </div>
                    </div>
                    <div className='col-3'></div>
                    <div className='col-9 px-0 mt-3'>
                        <div className='text-secondary-custom fs-14'>{formatMessage({defaultMessage:'File nhập có dung lượng tối đa 2MB và 200 bản ghi'})}</div>
                    </div>


                </div>
                {
                    <LoadingDialog show={loadingSubmit} />
                }
            </Modal.Body>
            <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                <div className="form-group">
                    <button
                        type="button"
                        onClick={importFile}
                        className="btn btn-primary btn-elevate mr-3"
                        style={{ width: 100 }}
                        disabled={!linkFile}
                    >
                        {formatMessage({defaultMessage:'Đồng ý'})}
                    </button>
                </div>
            </Modal.Footer>
        </Modal >
    )
};

export default memo(ModalImportFile);