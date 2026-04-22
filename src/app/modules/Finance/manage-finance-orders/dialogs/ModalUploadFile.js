import React, { useRef, useState, memo, useCallback } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import { saveAs } from "file-saver";
import SVG from "react-inlinesvg"
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import axios from "axios"
import ModalUploadResult from "./ModalUploadResult";
import mutate_cfImportDataFinanceCustomer from "../../../../../graphql/mutate_cfImportDataFinanceCustomer";
import { useMutation } from "@apollo/client";

const ModalUploadFile = ({ onHide, show }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const inputRef = useRef(null);
    const [linkFile, setLinkFile] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [loading, setLoading] = useState(false);
    const [modalResult, setModalResult] = useState(false);
    const [dataResults, setDataResults] = useState([]);

    const [importDataFinanceCustomer, { loading: loadingImportDataFinanceCustomer }] = useMutation(mutate_cfImportDataFinanceCustomer, {
        awaitRefetchQueries: true,
        refetchQueries: ["getListFinanceOrder"],
    });

    const handleImport = async () => {
        if (!linkFile) return;

        try {
            setLoading(true);

            const { data } = await importDataFinanceCustomer({
                variables: {
                    file_url: linkFile,
                },
            });

            const res = data?.cfImportDataFinanceCustomer;

            if (!res?.success) {
                addToast(res?.message || 'Import file thất bại', {
                    appearance: 'error',
                });
                return;
            }

            // Map data cho ModalUploadResult
            setDataResults({
                total: res?.result?.total || 0,
                totalSuccess: res?.result?.total_success || 0,
                errors: res?.list_error?.map(item => ({
                    message: item?.error_message,
                    order_ref_id: item?.order_ref_id,
                })) || [],
            });

            setModalResult(true);
        } catch (error) {
            console.error(error);
            addToast('Có lỗi xảy ra khi import', { appearance: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = useCallback(async (event) => {
        const fileObj = event?.target?.files && event?.target?.files[0];
        if (!fileObj) {
            return;
        }

        const fileInput = event?.target;
        if (event?.target?.files[0].size > 2097152) {
            addToast(formatMessage({ defaultMessage: "Dung lượng file tối đa 2MB" }), { appearance: "error" });
            fileInput.value = "";
            return;
        }

        const fileType = event?.target?.files[0].type;
        if (fileType !== "application/vnd.ms-excel" && fileType !== "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
            addToast(formatMessage({ defaultMessage: "Chưa đúng định dạng file" }), { appearance: "error" });
            fileInput.value = "";
            return;
        }

        setLoading(true);
        try {
            let formData = new FormData();
            formData.append('type', 'file')
            formData.append('file', fileObj, fileObj?.name)

            let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData)

            if (res.data?.success) {
                setLinkFile(res.data?.data?.source)
                setFileName(fileObj?.name)
            } else {
                addToast(formatMessage({defaultMessage:'Tải file không thành công.'}), { appearance: 'error' });
            }
        } catch (error) {
            console.log('error', error)
        } finally {
            setLoading(false)
            fileInput.value = ""
        }
    }, [])

    const resetData = () => {
        setLinkFile(null);
        setFileName(null);
        onHide();
    };

    return (
        <>
            {modalResult && 
                <ModalUploadResult
                    onHide={() => {
                        setModalResult(false)
                        setDataResults(null)
                        onHide()
                    }}
                    dataResults={dataResults}
            />}
            <Modal
                size="lg"
                show={show}
                centered
                onHide={resetData}
                backdrop={true}
            >
                <Modal.Header closeButton={true}>
                    <Modal.Title>
                        {formatMessage({ defaultMessage: "Nhập file dữ liệu" })}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="overlay overlay-block cursor-default px-10 pb-15">
                    <div className='row'>
                        <div className='col-3'>{formatMessage({defaultMessage:'Tải excel mẫu'})}</div>
                        <div className='col-9 px-0 mb-6'>
                            <button
                                type="button"
                                onClick={() => {
                                    if (process.env.REACT_APP_MODE !== 'PROD') {
                                        saveAs('https://prod-statics.s3.ap-southeast-1.amazonaws.com/template/Stagging/import_thong_tin_nguoi_mua.xlsx', 'import_thong_tin_nguoi_mua')
                                    } else {
                                        saveAs('https://prod-statics.s3.ap-southeast-1.amazonaws.com/template/prod/import_thong_tin_nguoi_mua.xlsx', 'import_thong_tin_nguoi_mua')
                                    }
                                }}
                                className="btn btn-primary btn-elevate mr-3"
                                style={{ color: '#ff5629', borderColor: '#ff5629', background: '#ffffff' }}
                            >
                                {formatMessage({ defaultMessage: 'Tải file mẫu tại đây' })}
                            </button>
                        </div>
                        <div className='col-3'> {formatMessage({ defaultMessage: 'Tải tập tin lên' })} <span className='text-danger'>*</span></div>
                        <div
                            className='col-9 d-flex align-items-center justify-content-center'
                            style={{
                                height: 150,
                                padding: '16px, 0px, 16px, 0px',
                                border: '1px solid rgba(0, 0, 0, 0.2)',
                                borderRadius: 5
                            }}
                        >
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
                                    <div className='text-secondary-custom fs-14'>{formatMessage({ defaultMessage: 'File dưới {min}MB, định dạng xls, xlsx' }, { min: 2 })}</div>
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
                            <div className='text-secondary-custom fs-14'>{formatMessage({defaultMessage:'File nhập có dung lượng tối đa 2MB và 1000 bản ghi'})}</div>
                        </div>
                    </div>
                </Modal.Body>
                <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                    <div className="form-group">
                        <button
                            type="button"
                            onClick={resetData}
                            className="btn btn-secondary mr-5"
                            style={{ width: 100 }}
                        >
                            {formatMessage({defaultMessage:'Thoát'})}
                        </button>
                        <button
                            type="button"
                            onClick={handleImport}
                            className="btn btn-primary btn-elevate mr-3"
                            style={{ width: 100 }}
                            disabled={!fileName || loadingImportDataFinanceCustomer}
                        >
                            {formatMessage({defaultMessage:'Đồng ý'})}
                        </button>
                    </div>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default memo(ModalUploadFile);