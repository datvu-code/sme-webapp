import React, { useRef, useState, memo, useCallback } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import Select from "react-select";
import LoadingDialog from "../../../Products/product-edit/LoadingDialog";
import { useMutation } from "@apollo/client";
import { saveAs } from "file-saver";
import axios from "axios"
import mutate_cfImportShopeeCoin from "../../../../../graphql/mutate_cfImportShopeeCoin";

const ModalUploadFile = ({ onHide, show, optionStores }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();

    const inputRef = useRef(null);
    const [linkFile, setLinkFile] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [loading, setLoading] = useState(false);
    const [storeId, setStoreId] = useState(null);

    const [importShopeeCoin, { loading: loadingImportShopeeCoin }] = useMutation(mutate_cfImportShopeeCoin);

    const handleFileChange = useCallback(async (event) => {
        const fileObj = event?.target?.files && event?.target?.files[0];
        if (!fileObj) return;

        const fileInput = event?.target;

        if (fileObj.size > 5 * 1024 * 1024) {
            addToast(
                formatMessage({ defaultMessage: "Dung lượng file tối đa 5MB và 1000 bản ghi" }),
                { appearance: "error" }
            );
            fileInput.value = "";
            return;
        }

        // Check CSV (type + extension)
        const fileType = fileObj.type;
        const fileName = fileObj.name?.toLowerCase();

        const isCsv =
            fileType == "text/csv" ||
            fileType == "application/vnd.ms-excel" || // nhiều browser gán csv kiểu này
            fileName.endsWith(".csv");

        if (!isCsv) {
            addToast(
                formatMessage({ defaultMessage: "Chỉ cho phép upload file CSV" }),
                { appearance: "error" }
            );
            fileInput.value = "";
            return;
        }

        setLoading(true);
        try {
            let formData = new FormData();
            formData.append("type", "coins");
            formData.append("file", fileObj, fileObj?.name);

            let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData);

            if (res.data?.success) {
                setLinkFile(res.data?.data?.source);
                setFileName(fileObj?.name);
            } else {
                addToast(
                    formatMessage({ defaultMessage: "Tải file không thành công." }),
                    { appearance: "error" }
                );
            }
        } catch (error) {
            console.log("error", error);
        } finally {
            setLoading(false);
            fileInput.value = "";
        }
    }, []);

    const handleImport = async () => {
        if (!storeId) {
            addToast(formatMessage({ defaultMessage: "Vui lòng chọn gian hàng" }), { appearance: "error" });
            return;
        }

        try {
            setLoading(true);

            const { data } = await importShopeeCoin({
                variables: {
                    file_url: linkFile,
                    store_id: storeId,
                },
            });

            const result = data?.cfImportShopeeCoin;
            
            if (result?.success) {
                addToast(
                    result?.message || formatMessage({ defaultMessage: "Tải lên dữ liệu thành công" }),
                    { appearance: "success" }
                );

                resetData();
            } else {
                addToast(
                    result?.message || formatMessage({ defaultMessage: "Tải lên dữ liệu thất bại" }),
                    { appearance: "error" }
                );
            }
        } catch (error) {
            console.error(error);
            addToast(
                formatMessage({ defaultMessage: "Có lỗi xảy ra khi nhập" }),
                { appearance: "error" }
            );

        } finally {
            setLoading(false);
        }
    }

    const resetData = () => {
        setLinkFile(null);
        setFileName(null);
        setStoreId(null);
        onHide();
    };

    return (
        <>
            <LoadingDialog show={loadingImportShopeeCoin}/>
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
                    <div className="row">
                        <div className='col-3'>{formatMessage({defaultMessage:'Tải file mẫu'})}</div>
                        <div className='col-9 px-0 mb-6'>
                            <button
                                type="button"
                                onClick={() => {
                                    if (process.env.REACT_APP_MODE !== 'PROD') {
                                        saveAs('https://prod-statics.s3.ap-southeast-1.amazonaws.com/template/Stagging/template_nhap_du_lieu_xu.csv', 'template_nhap_du_lieu_xu')
                                    } else {
                                        saveAs('https://prod-statics.s3.ap-southeast-1.amazonaws.com/template/prod/template_nhap_du_lieu_xu.csv', 'template_nhap_du_lieu_xu')
                                    }
                                }}
                                className="btn btn-primary btn-elevate mr-3"
                                style={{ color: '#ff5629', borderColor: '#ff5629', background: '#ffffff' }}
                            >
                                {formatMessage({ defaultMessage: 'Tải file mẫu tại đây' })}
                            </button>
                        </div>

                        <div className="col-3">
                            {formatMessage({ defaultMessage: "Chọn gian hàng" })}
                            <span className='text-danger'> *</span>
                        </div>
                        <div className="col-9 px-0 mb-6">
                            <div className="d-flex align-items-center">
                                <Select
                                    options={optionStores}
                                    className="w-50 select-report-custom"
                                    placeholder={formatMessage({ defaultMessage: "Chọn gian hàng" })}
                                    isClearable
                                    value={optionStores?.find(o => o?.value == storeId) || null}
                                    onChange={(option) => setStoreId(option?.value || null)}
                                    formatOptionLabel={(option) => (
                                        <div className="d-flex align-items-center">
                                            {option?.logo && (
                                                <img
                                                    src={option?.logo}
                                                    className="mr-2"
                                                    style={{ width: 16, height: 16 }}
                                                    alt=""
                                                />
                                            )}
                                            <span>{option?.label}</span>
                                        </div>
                                    )}
                                />
                            </div>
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
                                accept=".csv"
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
                                    <div className='text-secondary-custom fs-14'>{formatMessage({ defaultMessage: 'File dưới {min}MB, định dạng .csv' }, { min: 5 })}</div>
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
                            <div className='text-secondary-custom fs-14'>{formatMessage({defaultMessage:'File nhập có dung lượng tối đa 5MB và 1000 bản ghi'})}</div>
                        </div>
                    </div>
                </Modal.Body>

                <Modal.Footer
                    className="form"
                    style={{
                        borderTop: "1px solid #dbdbdb",
                        justifyContent: "end",
                        paddingTop: 10,
                        paddingBottom: 10,
                    }}
                >
                    <div className="form-group">
                        <button
                            type="button"
                            onClick={resetData}
                            className="btn btn-secondary mr-5"
                            style={{ width: 100 }}
                        >
                            {formatMessage({ defaultMessage: "Thoát" })}
                        </button>
                        <button
                            type="button"
                            onClick={handleImport}
                            className="btn btn-primary btn-elevate mr-3"
                            style={{ width: 100 }}
                            disabled={!fileName || loadingImportShopeeCoin}
                        >
                            {formatMessage({ defaultMessage: "Đồng ý" })}
                        </button>
                    </div>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default memo(ModalUploadFile);
