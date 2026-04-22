import { useLazyQuery, useMutation } from '@apollo/client';
import axios from "axios";
import { saveAs } from 'file-saver';
import React, { Fragment, memo, useCallback, useMemo, useRef, useState } from 'react';
import { Modal } from 'react-bootstrap';
import SVG from "react-inlinesvg";
import { useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { useToasts } from 'react-toast-notifications';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog';
import mutate_coImportProductGiftCampaign from '../../../../../graphql/mutate_coImportProductGiftCampaign';
import query_sme_catalog_product_v4 from '../../../../../graphql/query_sme_catalog_product_v4';
import PaginationModal from '../../../../../components/PaginationModal';

const ImportFileSmeProductModal = ({
    show, onHide, item_type, store_id
}) => {
    const { formatMessage } = useIntl();
    const user = useSelector((state) => state.auth.user);
    const { addToast } = useToasts();
    const inputRef = useRef(null);
    const [linkFile, setLinkFile] = useState(null);
    const [fileName, setFileName] = useState(null);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [dataResultImport, setDataResultImport] = useState(null);
    const [coImportProductGiftCampaign, { loading: loadingImport }] = useMutation(mutate_coImportProductGiftCampaign);


    const totalRecord = dataResultImport?.list_error?.length || 0;
    const totalPage = Math.ceil(totalRecord / 5);

    const handleFileChange = async (event) => {
        const fileObj = event.target.files && event.target.files[0];
        if (!fileObj) return;

        if (fileObj.size > 5 * 1024 * 1024) {
            addToast(formatMessage({ defaultMessage: 'Dung lượng file tối đa 5MB' }), { appearance: 'error' });
            return;
        }

        const fileType = fileObj.type;
        if (
            fileType !== 'application/vnd.ms-excel' &&
            fileType !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        ) {
            addToast(formatMessage({ defaultMessage: 'Chưa đúng định dạng file' }), { appearance: 'error' });
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('type', 'file');
            formData.append('file', fileObj, fileObj.name);

            const res = await axios.post(process.env.REACT_APP_URL_FILE_UPLOAD, formData, {
                isSubUser: user?.is_subuser,
            });

            if (res.data?.success) {
                setLinkFile(res.data?.data.source);
                setFileName(fileObj.name);
            } else {
                addToast(formatMessage({ defaultMessage: 'Upload file không thành công.' }), { appearance: 'error' });
            }
        } catch (error) {
            console.log('error', error);
            addToast(formatMessage({ defaultMessage: 'Đã có lỗi xảy ra khi upload file' }), { appearance: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const resetData = useCallback((res) => {
        setLinkFile(null);
        setFileName(null);
        onHide(res);
    }, [onHide]);

    const [get_sme_products, { loading: loadingGetSmeProducts }] = useLazyQuery(query_sme_catalog_product_v4);

    const onImportProduct = useCallback(async () => {
        try {
            const { data } = await coImportProductGiftCampaign({
                variables: {
                    file_url: linkFile,
                    item_type: item_type,
                    store_id: store_id,
                },
            });

            const response = data?.coImportProductGiftCampaign;

            if (response?.success) {
                addToast(formatMessage({ defaultMessage: 'Nhập file sản phẩm thành công' }), { appearance: 'success' });
                setDataResultImport(response);
            } else {
                addToast(
                    response?.message ||
                    formatMessage({ defaultMessage: 'Nhập file sản phẩm không thành công' }),
                    { appearance: 'error' }
                );
            }
        } catch (error) {
            console.log('error import:', error);
            addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra khi nhập file sản phẩm' }), { appearance: 'error' });
        }
    }, [linkFile, item_type, store_id]);

    const onhandleResultImport = async (response) => {
        const list_pass = response?.list_pass || [];
        const sme_product_ids = Array.from(list_pass?.map((item) => item?.sme_product_id))
        const { data: dataSmeProducts } = await get_sme_products({
            variables: {
                limit: sme_product_ids?.length,
                offset: 0,
                where: {
                    id: {
                        _in: sme_product_ids,
                    },
                },
            }
        })

        const sme_products = (dataSmeProducts?.sme_catalog_product || []).map(p => {
            const sme_variant_ids = list_pass?.filter(item => item?.sme_product_id == p?.id)?.map(item => item?.sme_variant_id);
            const _variants = p?.sme_catalog_product_variants?.filter(v => !v?.product_status_id)?.filter(v => sme_variant_ids?.includes(v?.id));
            return {
                ...p,
                sme_catalog_product_variants: _variants?.map(v => ({ ...v, minBuy: list_pass?.find(item => item?.sme_variant_id == v?.id)?.min_quantity })),
            }
        });
        resetData(sme_products);
    }

    const targetHandled = 'hàng hóa'

    return (
        <Fragment>
            <LoadingDialog show={loadingImport || loadingGetSmeProducts} />
            <Modal
                size="lg"
                show={show}
                aria-labelledby="example-modal-sizes-title-sm"
                dialogClassName="modal-show-connect-product"
                centered
                backdrop={true}
            >{dataResultImport ?
                <>
                    <Modal.Header>
                        <Modal.Title>
                            {formatMessage({ defaultMessage: 'Kết quả nhập file sản phẩm' })}
                        </Modal.Title>
                        <span>
                            <i
                                style={{ cursor: "pointer" }}
                                onClick={() => { resetData() }}
                                className="drawer-filter-icon fas fa-times icon-md text-right"
                            ></i>
                        </span>
                    </Modal.Header>
                    <Modal.Body className="overlay overlay-block cursor-default">
                        <div className="row">
                            <div className="col-12 mt-3">
                                <span>{formatMessage({ defaultMessage: "Số lượng {target} cần xử lý" }, { target: targetHandled })}:</span>
                                <span className="font-weight-bold ml-2">
                                    <strong>
                                        {dataResultImport?.total}
                                    </strong>
                                </span>
                            </div>
                            <div className="col-12 mt-3">
                                <span>{formatMessage({ defaultMessage: "Số lượng {target} xử lý thành công" }, { target: targetHandled })}:</span>
                                <span className="font-weight-bold text-success ml-2">
                                    {dataResultImport?.total_success}
                                </span>
                            </div>
                            <div className="col-12 mt-3">
                                <span>{formatMessage({ defaultMessage: "Số lượng {target} xử lý thất bại" }, { target: targetHandled })}:</span>
                                <span className="font-weight-bold text-danger ml-2">
                                    {dataResultImport?.total_error}
                                </span>
                            </div>
                            {dataResultImport?.total_error !== 0 && (
                                <>
                                    <div className="col-12 mt-3">
                                        <table className="table product-list table-border table-borderless table-vertical-center fixed">
                                            <thead
                                                style={{
                                                    borderRight: "1px solid #d9d9d9",
                                                    borderLeft: "1px solid #d9d9d9",
                                                }}
                                            >
                                                <tr className="font-size-lg">
                                                    <th style={{ fontSize: "14px" }} >
                                                        {formatMessage({ defaultMessage: "SKU" })}
                                                    </th>
                                                    <th style={{ fontSize: "14px" }}>
                                                        {formatMessage({ defaultMessage: "Lỗi" })}
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {dataResultImport?.list_error && dataResultImport?.list_error.slice(5 * (page - 1), 5 + 5 * (page - 1))
                                                    .map((err, i) => (
                                                        <tr key={i}>
                                                            <td>{err?.sku}</td>
                                                            <td style={{ wordBreak: "break-word" }}>
                                                                {err?.message}
                                                            </td>
                                                        </tr>
                                                    ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div
                                        className="col-12"
                                        style={{
                                            padding: "1rem",
                                            boxShadow: "rgb(0 0 0 / 20%) 0px -2px 2px -2px",
                                        }}
                                    >
                                        <PaginationModal
                                            page={page}
                                            totalPage={totalPage}
                                            limit={5}
                                            totalRecord={totalRecord}
                                            count={
                                                dataResultImport?.list_error?.slice(
                                                    5 * (page - 1),
                                                    5 + 5 * (page - 1)
                                                )?.length
                                            }
                                            onPanigate={(page) => setPage(page)}
                                            emptyTitle={formatMessage({
                                                defaultMessage: "Chưa có dữ liệu",
                                            })}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    </Modal.Body>
                    <Modal.Footer
                        className="form"
                        style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }}
                    >
                        <div className="form-group">
                            <button
                                type="submit"
                                disabled={!fileName}
                                className="btn btn-primary"
                                style={{ minWidth: 100 }}
                                onClick={() => {
                                    onhandleResultImport(dataResultImport);
                                }
                                }
                            >
                                {formatMessage({ defaultMessage: 'Xác nhận' })}
                            </button>
                        </div>
                    </Modal.Footer>
                </> :
                <>
                    <Modal.Header>
                        <Modal.Title>
                            {formatMessage({ defaultMessage: 'Thêm file sản phẩm' })}
                        </Modal.Title>
                        <span>
                            <i
                                style={{ cursor: "pointer" }}
                                onClick={() => { resetData() }}
                                className="drawer-filter-icon fas fa-times icon-md text-right"
                            ></i>
                        </span>
                    </Modal.Header>

                    <Modal.Body
                        className="overlay overlay-block cursor-default px-10 pb-15"
                        style={{ position: 'relative' }}
                    >
                        <div className='row'>
                            <div className='col-3'>{formatMessage({ defaultMessage: 'File mẫu' })}</div>
                            <div className='col-9 px-0 mb-6'>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (process.env.REACT_APP_MODE === 'PROD') {
                                            saveAs('https://prod-statics.s3.ap-southeast-1.amazonaws.com/template/prod/file_mau_quy_tac_qua_tang.xlsx');
                                        } else {
                                            saveAs('https://prod-statics.s3.ap-southeast-1.amazonaws.com/template/Stagging/file_mau_quy_tac_qua_tang.xlsx');
                                        }
                                    }}
                                    className="btn"
                                    style={{ color: '#ff5629', borderColor: '#ff5629', background: '#ffffff' }}
                                >
                                    {formatMessage({ defaultMessage: 'Danh sách thông tin sản phẩm' })}
                                </button>
                            </div>

                            <div className='col-3'>
                                {formatMessage({ defaultMessage: 'Tải lên kết quả' })} <span className='text-danger'>*</span>
                            </div>
                            <div
                                className='col-9 d-flex align-items-center justify-content-center'
                                style={{
                                    height: 150,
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

                                    {(!linkFile && !loading) && (
                                        <>
                                            <div
                                                role="button"
                                                onClick={() => inputRef.current.click()}
                                            >
                                                <SVG
                                                    src={toAbsoluteUrl("/media/svg/icon.svg")}
                                                    className="h-75 align-self-end mb-5"
                                                ></SVG>
                                            </div>
                                            <b className='fs-16 mb-2'>Click hoặc kéo thả file vào đây để tải lên</b>
                                            <div className='text-secondary-custom fs-14'>
                                                {formatMessage({ defaultMessage: 'File dưới {min}MB, định dạng xls/xlsx' }, { min: 5 })}
                                            </div>
                                        </>
                                    )}

                                    {linkFile && (
                                        <>
                                            <i className="fas fa-file-excel mb-4" style={{ color: 'green', fontSize: 70 }}></i>
                                            <p className='text-secondary-custom fs-14'>{fileName}</p>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className='col-3'></div>
                            <div className='col-9 px-0 mt-3'>
                                <div className='text-secondary-custom fs-14'>
                                    {formatMessage({ defaultMessage: 'File nhập có dung lượng tối đa {max}MB và {maxRecord} bản ghi' }, { max: 5, maxRecord: 500 })}
                                </div>
                            </div>
                        </div>
                    </Modal.Body>

                    <Modal.Footer
                        className="form"
                        style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }}
                    >
                        <div className="form-group">
                            <button
                                type="submit"
                                disabled={!fileName}
                                className="btn btn-primary"
                                style={{ minWidth: 100 }}
                                onClick={onImportProduct}
                            >
                                {formatMessage({ defaultMessage: 'Đồng ý' })}
                            </button>
                        </div>
                    </Modal.Footer>
                </>
                }
            </Modal>
        </Fragment>
    );
};

export default memo(ImportFileSmeProductModal);
