import React, { useRef, useState, memo, useMemo, useCallback } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import axios from "axios";
import Select from "react-select";
import query_sc_stores_basic from "../../../../../graphql/query_sc_stores_basic";
import { useQuery, useMutation } from "@apollo/client";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import mutate_cfImportShopeeIncome from "../../../../../graphql/mutate_cfImportShopeeIncome";

const ModalUploadFile = ({ onHide, show }) => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const inputRef = useRef(null);
    const [linkFile, setLinkFile] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [loading, setLoading] = useState(false);
    const [storeId, setStoreId] = useState(null);

    const { data: dataStores, loading: loadingStore } = useQuery(query_sc_stores_basic,
        {
            variables: {
                status: 1,
            },
            fetchPolicy: "cache-and-network",
        },
    );

    const [importShopeeIncome, { loading: loadingImportShopeeIncome }] = useMutation(mutate_cfImportShopeeIncome);

    const optionsStore = useMemo(() => {
        return dataStores?.sc_stores
            ?.filter(store => store?.connector_channel_code == 'shopee')
            ?.map(store => ({
                value: store?.id,
                label: store?.name,
                logo: dataStores?.op_connector_channels?.find(channel => channel?.code == store?.connector_channel_code)?.logo_asset_url,
                connector_channel_code: store?.connector_channel_code
            }));
    }, [dataStores]);

    const handleFileChange = useCallback(async (event) => {
        const fileObj = event?.target?.files && event?.target?.files[0];
        if (!fileObj) {
            return;
        }

        const fileInput = event?.target;
        if (event?.target?.files[0].size > (100 * 1024 * 1024)) {
            addToast(formatMessage({ defaultMessage: "Dung lượng file tối đa 100MB" }), { appearance: "error" });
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
            formData.append('type', 'income')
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

    const handleImport = async () => {
        if (!storeId) {
            addToast('Vui lòng chọn gian hàng', { appearance: 'error' });
            return;
        }

        try {
            setLoading(true);

            const { data } = await importShopeeIncome({
                variables: {
                    file_url: linkFile,
                    store_id: storeId,
                },
            });

            const result = data?.cfImportShopeeIncome;
            
            if (result?.success) {
                addToast(result?.message || 'Tải lên dữ liệu phí dịch vụ thành công', {
                    appearance: 'success',
                });

                resetData();
            } else {
                addToast(result?.message || 'Tải lên dữ liệu phí dịch vụ thất bại', {
                    appearance: 'error',
                });
            }
        } catch (error) {
            console.error(error);
            addToast('Có lỗi xảy ra khi import', { appearance: 'error' });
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
            <LoadingDialog show={loadingStore} />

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
                        <div className="col-3">
                            {formatMessage({ defaultMessage: "Chọn gian hàng" })}
                            <span className='text-danger'> *</span>
                        </div>
                        <div className="col-9 px-0 mb-6">
                            <div className="d-flex align-items-center">
                                <Select
                                    options={optionsStore}
                                    className="w-50 select-report-custom"
                                    placeholder="Chọn gian hàng"
                                    isClearable
                                    value={optionsStore?.find(o => o?.value == storeId) || null}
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
                                    <div className='text-secondary-custom fs-14'>{formatMessage({ defaultMessage: 'File dưới {min}MB, định dạng xls, xlsx' }, { min: 100 })}</div>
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
                            <div className='text-secondary-custom fs-14'>{formatMessage({defaultMessage:'Nhập lên file income tải từ sàn'})}</div>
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
                            disabled={!fileName || loadingImportShopeeIncome}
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
