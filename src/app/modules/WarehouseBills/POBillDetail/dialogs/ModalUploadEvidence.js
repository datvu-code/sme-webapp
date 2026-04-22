import React, { useRef, useState, memo, useCallback } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import LoadingDialog from "../../../Products/product-edit/LoadingDialog";
import { useMutation } from "@apollo/client";
import { saveAs } from "file-saver";
import axios from "axios";
import mutate_uploadPurchaseOrderInvoice from "../../../../../graphql/mutate_uploadPurchaseOrderInvoice";

const ModalUploadEvidence = ({ onHide, show, dataPOBill }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();

    const inputRef = useRef(null);
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploadPurchaseOrderInvoice, {loading: loadingUploadPurchaseOrderInvoice}] = useMutation(mutate_uploadPurchaseOrderInvoice, {
		awaitRefetchQueries: true,
		refetchQueries: ['sme_purchase_orders_by_pk']
	})
    const handleFileChange = useCallback(async (event) => {
        const fileList = event?.target?.files;
        if (!fileList?.length) return;
        const fileInput = event?.target;
        setLoading(true);

        try {
            const uploadedFiles = await Promise.all(
                [...fileList].map(async (fileObj) => {
                    if (fileObj.size > 5 * 1024 * 1024) {
                        addToast(formatMessage({defaultMessage:'Dung lượng file tối đa 5MB'}), { appearance: 'error' });
                        return null;
                    }

                    let formData = new FormData();
                    formData.append("type", "file");
                    formData.append("file", fileObj, fileObj?.name);

                    let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData);

                    if (res.data?.success) {
                        return {
                            name: fileObj.name,
                            link: res.data?.data?.source,
                        };
                    }
                    return null;
                })
            );

            setFiles((prev) => [...prev, ...uploadedFiles.filter(Boolean)]);
        } catch (error) {
            console.log("error", error);
        } finally {
            fileInput.value = ''
            setLoading(false);
        }
    }, []);
    const handleImport = async () => {
        try {
            setLoading(true);
            let {data} = await uploadPurchaseOrderInvoice({
                variables: {
                    purchaseOrderId: dataPOBill?.id,
                    files: files?.map(item => ({
                        fileName: item?.name,
                        fileUrl: item?.link
                    }))
                }
            })
            if (data?.uploadPurchaseOrderInvoice?.success) {
                addToast(formatMessage({defaultMessage: 'Cập nhật hoá đơn thành công'}), {appearance: 'success'})
            } else {
                addToast(data?.uploadPurchaseOrderInvoice?.message || formatMessage({defaultMessage: 'Cập nhật hoá đơn thất bại'}), {appearance: 'error'})
            }
        } catch (error) {
            console.error(error);
            addToast(formatMessage({ defaultMessage: "Có lỗi xảy ra khi nhập" }), { appearance: "error" });
        } finally {
            resetData()
            setLoading(false);
        }
    };

    const resetData = () => {
        setFiles([])
        onHide();
    };

    return (
        <>
            <LoadingDialog show={loadingUploadPurchaseOrderInvoice} />
            <Modal size="lg" show={show} centered onHide={resetData} backdrop={true}>
                <Modal.Header closeButton={true}>
                    <Modal.Title>{formatMessage({ defaultMessage: "Cập nhật hoá đơn" })}</Modal.Title>
                </Modal.Header>

                <Modal.Body className="overlay overlay-block cursor-default px-10 pb-15">
                    <div className="row mb-4">
                        <div className="col-3">Mã yêu cầu nhập hàng:</div>
                        <div className="col-9">
                            <strong>{dataPOBill?.code}</strong>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-3">
                            {" "}
                            {formatMessage({ defaultMessage: "Tải lên hoá đơn" })} <span className="text-danger">*</span>
                        </div>
                        <div
                            className="col-9 d-flex align-items-center justify-content-center"
                            style={{
                                height: 150,
                                padding: "16px, 0px, 16px, 0px",
                                border: "1px solid rgba(0, 0, 0, 0.2)",
                                borderRadius: 5,
                            }}
                        >
                            <input accept=".png, .jpg, .jpe, .pdf" style={{ display: "none" }} ref={inputRef} multiple type="file" onChange={handleFileChange} />
                            <div className="text-center">
                                {loading && <span className="spinner "></span>}

                                {!files?.length && !loading && (
                                    <>
                                        <div
                                            role="button"
                                            onClick={async (e) => {
                                                inputRef.current.click();
                                            }}
                                        >
                                            <SVG src={toAbsoluteUrl("/media/svg/icon.svg")} className="h-75 align-self-end mb-5"></SVG>
                                        </div>
                                        <b className="fs-16 mb-2">Click or drag file to this area to upload</b>
                                        <div className="text-secondary-custom fs-14">{formatMessage({ defaultMessage: "File dưới {min}MB, định dạng PDF, JPG, PNG, JPEG" }, { min: 5 })}</div>
                                    </>
                                )}

                                {files.length > 0 && (
                                    <div>
                                        {files.map((file, index) => (
                                            <div key={index} className="mb-2">
                                                <i className="fas fa-file" style={{ color: "green", marginRight: 8 }}></i>
                                                {file.name}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="col-3"></div>
                        <div className="col-9 px-0 mt-3">
                            <div className="text-secondary-custom fs-14">{formatMessage({ defaultMessage: "File nhập có dung lượng tối đa 5MB và 1000 bản ghi" })}</div>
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
                        <button type="button" onClick={resetData} className="btn btn-secondary mr-5" style={{ width: 100 }}>
                            {formatMessage({ defaultMessage: "Huỷ" })}
                        </button>
                        <button type="button" onClick={handleImport} className="btn btn-primary btn-elevate mr-3" style={{ width: 100 }} disabled={!files?.length || loadingUploadPurchaseOrderInvoice}>
                            {formatMessage({ defaultMessage: "Đồng ý" })}
                        </button>
                    </div>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default memo(ModalUploadEvidence);
