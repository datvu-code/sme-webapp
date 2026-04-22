import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useToasts } from "react-toast-notifications";
import SVG from "react-inlinesvg";
import axios from "axios";
import { useMutation, useQuery } from "@apollo/client";
import { useSelector } from "react-redux";
import { useIntl } from "react-intl";
import { toAbsoluteUrl } from "../../../../../../_metronic/_helpers";
import LoadingDialog from "../../../product-edit/LoadingDialog";
import query_locationManagerList from "../../../../../../graphql/query_locationManagerList";
import Select from "react-select";
import mutate_locationManagerCreateBulkByFile from "../../../../../../graphql/mutate_locationManagerCreateBulkByFile";

const ModalUploadFileAisle = ({ currentWh, onHide, onShowModalFileUploadResults }) => {
    const user = useSelector((state) => state.auth.user);
    const { addToast } = useToasts();
    const inputRef = useRef(null);
    const [linkFile, setLinkFile] = useState(null);
    const [currentArea, setCurrentArea] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [loading, setLoading] = useState(false);
    const { formatMessage } = useIntl();

    const { data: dataArea, loading: loadingDataArea } = useQuery(query_locationManagerList, {
        variables: {
            warehouseId: currentWh?.id,
            isActive: true,
            type: "area",
        },
        fetchPolicy: "cache-and-network",
    });

    const [locationManagerCreateBulkByFile, {loading: loadingLocationManagerCreateBulkByFile}] = useMutation(mutate_locationManagerCreateBulkByFile, {
        awaitRefetchQueries: true,
        refetchQueries: ['locationManagerList']
    })

    const resetData = () => {
        setLinkFile(null);
        setFileName(null);
        onHide();
    };
    console.log(currentArea)
    const addLocationByFile = async () => {
        let { data } = await locationManagerCreateBulkByFile({
            variables: {
                created: {
                    areaId: currentArea?.value,
                    warehouseId: currentWh?.id,
                    file: linkFile,
                    type: 'aisle'
                }
            }
        })
        if (data?.locationManagerCreateBulkByFile?.success == 1) {
            resetData();
            onShowModalFileUploadResults(data?.locationManagerCreateBulkByFile)
        } else {
            addToast(data?.locationManagerCreateBulkByFile?.message || formatMessage({defaultMessage:"Nhập file thêm luống đi không thành công"}), { appearance: 'error' });
        }
    };

    const optionArea = useMemo(() => {
        if (!dataArea?.locationManagerList?.data?.length) return [];
        return dataArea?.locationManagerList?.data?.map((item) => ({
            label: item?.code,
            value: item?.id,
        }));
    }, [dataArea]);

    const handleFileChange = async (event) => {
        const fileObj = event.target.files && event.target.files[0];
        if (!fileObj) {
            return;
        }

        if (event.target.files[0].size > 2 * 1024 * 1024) {
            addToast(formatMessage({ defaultMessage: "Dung lượng file tối đa 2MB" }), { appearance: "error" });
            return;
        }
        const fileType = event.target.files[0].type;
        if (fileType !== "application/vnd.ms-excel" && fileType !== "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
            addToast(formatMessage({ defaultMessage: "Chưa đúng định dạng file" }), { appearance: "error" });
            return;
        }

        setLoading(true);
        try {
            let formData = new FormData();
            formData.append("type", "file");
            formData.append("file", fileObj, fileObj.name);
            let res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData, {
                isSubUser: user?.is_subuser,
            });
            if (res.data?.success) {
                setLinkFile(res.data?.data.source);
                setFileName(fileObj.name);
            } else {
                addToast(formatMessage({ defaultMessage: "Upload file không thành công." }), { appearance: "error" });
            }
        } catch (error) {
            console.log("error", error);
        } finally {
            setLoading(false);
        }
    };
    console.log(currentWh);
    return (
        <Modal size="xl" show={!!true} aria-labelledby="example-modal-sizes-title-sm" dialogClassName="modal-show-connect-product" centered onHide={resetData} backdrop={true}>
            <Modal.Header closeButton={true}>
                <Modal.Title>{formatMessage({ defaultMessage: "Thêm luống đi qua file" })}</Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default px-10 pb-15">
                <div className="row">
                    <div className="col-3">{formatMessage({ defaultMessage: "Mã kho" })}</div>
                    <div className="col-9 px-0 mb-6">{currentWh?.name}</div>
                    <div className="col-3">
                        {formatMessage({ defaultMessage: "Mã khu vực" })}
                        <span className="text-danger">*</span>
                    </div>
                    <div className="col-9 px-0 mb-6">
                        <Select
                            placeholder={formatMessage({ defaultMessage: "Chọn khu vực" })}
                            className="w-100 custom-select-area-sme"
                            value={currentArea}
                            options={optionArea}
                            loading={loadingDataArea}
                            onChange={(value) => {
                                setCurrentArea(value);
                            }}
                        />
                    </div>
                    <div className="col-3">{formatMessage({ defaultMessage: "Tải file mẫu" })}</div>
                    <div className="col-9 px-0 mb-6">
                        <button
                            type="button"
                            onClick={() => {
                                if (process.env.REACT_APP_MODE !== "PROD") {
                                    saveAs("https://prod-statics.s3.ap-southeast-1.amazonaws.com/template/Stagging/Filemauthemluong.xlsx", "Filemauthemluong");
                                } else {
                                    saveAs("https://prod-statics.s3.ap-southeast-1.amazonaws.com/template/prod/Filemauthemluong.xlsx", "Filemauthemluong");
                                }
                            }}
                            className="btn btn-primary btn-elevate mr-3"
                        >
                            {formatMessage({ defaultMessage: "Tải file mẫu tại đây" })}
                        </button>
                    </div>

                    <div className="col-3">
                        {formatMessage({ defaultMessage: "Tải tập tin lên" })} <span className="text-danger">*</span>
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
                        <input accept=".xlsx, .xls" style={{ display: "none" }} ref={inputRef} type="file" onChange={handleFileChange} />
                        <div className="text-center">
                            {loading && <span className="spinner "></span>}

                            {!linkFile && !loading && (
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
                                    <div className="text-secondary-custom fs-14">{formatMessage({ defaultMessage: "File dưới 2MB, định dạng xls" })}</div>
                                </>
                            )}

                            {linkFile && (
                                <>
                                    <i
                                        class="fas fa-file-excel mb-4"
                                        style={{
                                            color: "green",
                                            fontSize: 70,
                                        }}
                                    ></i>
                                    <p className="text-secondary-custom fs-14">{fileName}</p>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="col-3"></div>
                    <div className="col-9 px-0 mt-3">
                        <div className="text-secondary-custom fs-14">{formatMessage({ defaultMessage: "File nhập có dung lượng tối đa 2MB và 5,000 bản ghi" })}</div>
                    </div>
                </div>
                {<LoadingDialog show={loadingLocationManagerCreateBulkByFile} />}
            </Modal.Body>
            <Modal.Footer className="form" style={{ borderTop: "1px solid #dbdbdb", justifyContent: "end", paddingTop: 10, paddingBottom: 10 }}>
                <div className="form-group">
                    <button type="button" onClick={resetData} className="btn btn-secondary mr-5" style={{ width: 100 }}>
                        {formatMessage({ defaultMessage: "Thoát" })}
                    </button>
                    <button type="button" disabled={!fileName || !currentArea} onClick={addLocationByFile} className="btn btn-primary btn-elevate mr-3" style={{ width: 100 }}>
                        {formatMessage({ defaultMessage: "Đồng ý" })}
                    </button>
                </div>
            </Modal.Footer>
        </Modal>
    );
};

export default memo(ModalUploadFileAisle);
