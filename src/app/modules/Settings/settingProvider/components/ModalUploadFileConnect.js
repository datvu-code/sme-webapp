import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useToasts } from 'react-toast-notifications';
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import axios from "axios";
import { useMutation } from '@apollo/client';
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog';
import { useSelector } from 'react-redux';
import { useIntl } from "react-intl";
import { saveAs } from 'file-saver';
import mutate_linkProductFromProviderByFile from '../../../../../graphql/mutate_linkProductFromProviderByFile';
import { useHistory } from 'react-router-dom';


const ModalUploadFileConnect = ({
    provider_connected_id,
    onHide,
    brandDefault
}) => {
    const user = useSelector((state) => state.auth.user);
    const { addToast } = useToasts();
    const history = useHistory();
    const inputRef = useRef(null);
    const [linkFile, setLinkFile] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [loading, setLoading] = useState(false)
    const [loadingSubmit, setLoadingSubmit] = useState(false)
    const {formatMessage} = useIntl()

    const resetData = () => {
        setLinkFile(null)
        setFileName(null)
        onHide();
    }

    const [linkProductFromProviderByFile, {loading: loadingLinkProductFromProviderByFile}] = useMutation(mutate_linkProductFromProviderByFile)


    const handleUploadSku = async () => {
        setLoadingSubmit(true)
        let { data } = await linkProductFromProviderByFile({
            variables: {
                url: linkFile,
                provider_connected_id: provider_connected_id,
                sme_brand_id: +brandDefault?.id,
            }
        })
        setLoadingSubmit(false)

        if (data?.linkProductFromProviderByFile?.success == 1) {
            resetData();
            addToast(formatMessage({defaultMessage:"Thêm liên kết qua file thành công"}), { appearance: 'success' });
            history.push("/setting/history-connect-provider");
        } else {
            addToast(data?.linkProductFromProviderByFile?.message || formatMessage({defaultMessage:"Thêm liên kết qua file không thành công"}), { appearance: 'error' });
        }
    }


    const handleFileChange = async (event) => {
        const fileObj = event.target.files && event.target.files[0];
        if (!fileObj) {
            return;
        }

        if (event.target.files[0].size > 2 * 1024 * 1024) {
            addToast(formatMessage({defaultMessage:'Dung lượng file tối đa 2MB'}), { appearance: 'error' });
            return;
        }
        const fileType = event.target.files[0].type;
        if (fileType !== 'application/vnd.ms-excel' && fileType !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
            addToast(formatMessage({defaultMessage:'Chưa đúng định dạng file'}), { appearance: 'error' });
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
                addToast(formatMessage({defaultMessage:'Upload file không thành công.'}), { appearance: 'error' });
            }
        } catch (error) {
            console.log('error', error)
        } finally {
            setLoading(false)
        }
    }


    return (
        <Modal
            size="lg"
            show={true}
            aria-labelledby="example-modal-sizes-title-sm"
            dialogClassName="modal-show-connect-product"
            centered
            onHide={resetData}
            backdrop={true}
        >
            <Modal.Header closeButton={false}>
                <Modal.Title>
                    {formatMessage({defaultMessage:'Thêm liên kết theo file'})}
                </Modal.Title>
                <span>
                    <i
                        style={{ cursor: "pointer" }}
                        onClick={resetData}
                        className="drawer-filter-icon fas fa-times icon-md text-right"
                    ></i>
                </span>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default px-10 pb-15">
                <div className='row'>
                    <div className='col-3'>{formatMessage({defaultMessage:'Tải excel mẫu'})}</div>
                    <div className='col-9 px-0 mb-5'>
                        <button
                            type="button"
                            className="btn btn-primary btn-elevate mr-3"
                            onClick={() => {
                                saveAs('https://prod-statics.s3.ap-southeast-1.amazonaws.com/template/Stagging/LienketSKUKiotViettheofile.xlsx', 'LienketSKUKiotViettheofile')
                            }}
                        >
                            {formatMessage({defaultMessage:'Tải file mẫu tại đây'})}
                        </button>
                    </div>
                    <div className='col-3'> {formatMessage({defaultMessage:'Tải lên tập tin'})} <span className='text-danger'>*</span></div>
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
                                    onClick={async e => {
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
                        <div className='text-secondary-custom fs-14'>{formatMessage({defaultMessage:'File nhập có dung lượng tối đa 2Mb và 500 bản ghi'})}</div>
                    </div>


                </div>
                {
                    <LoadingDialog show={loadingSubmit || loadingLinkProductFromProviderByFile} />
                }
            </Modal.Body>
            <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                <div className="form-group">
                    <button
                        type="button"
                        disabled={fileName ? false : true}
                        onClick={handleUploadSku}
                        className="btn btn-primary btn-elevate mr-3"
                        style={{ width: 100 }}
                    >
                        {formatMessage({defaultMessage:'Đồng ý'})}
                    </button>
                </div>
            </Modal.Footer>
        </Modal >
    )
};

export default memo(ModalUploadFileConnect);