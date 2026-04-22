import React, { memo, useState } from "react";
import { Modal, OverlayTrigger, ProgressBar, Tooltip } from "react-bootstrap";
import { useIntl } from "react-intl";
import PaginationModal from "../../../../../components/PaginationModal";

const ModalTriggerRetrySyncStatusInvoice = ({ ids, onHide }) => {
    const { formatMessage } = useIntl();
    const [page, setPage] = useState(1);
    let totalRecord = ids?.length || 0;
    let totalPage = Math.ceil(totalRecord / 5);
    console.log(ids)
    
    return (
        <Modal show={!!ids?.length} aria-labelledby="example-modal-sizes-title-sm" centered
            onHide={onHide}
            backdrop={true}
            dialogClassName={"body-dialog-connect"}>
            <Modal.Header>
                <Modal.Title>
                    {formatMessage({ defaultMessage: "Quá trình tải lại trạng thái hóa đơn" })}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <>
                    <div className="row">
                        <div className="col-12 mt-3">
                            {formatMessage({ defaultMessage: "Tổng hóa đơn cần tải lại" })}:
                            <span className="font-weight-bold mx-2"><strong>{ids?.length || 0}</strong></span>
                        </div>
                        <div className="col-12 mt-3">
                            {formatMessage({ defaultMessage: "Hóa đơn cập nhật thành công" })}:<span className="font-weight-bold text-success mx-2">{ids?.filter(item => item?.isSuccess)?.length || 0}</span>
                        </div>
                        <div className="col-12 mt-3">
                            {formatMessage({ defaultMessage: "Hóa đơn cập nhật thất bại" })}:<span className="font-weight-bold text-danger mx-2">{ids?.filter(item => item?.isSuccess === false)?.length || 0}</span>
                        </div>
                        <div className="col-12 mt-3">
                            <ProgressBar
                                style={{ height: 15 }}
                                className='fs-14 mb-2'
                                now={((ids?.filter(item => !item?.isLoading)?.length / ids?.length) * 100).toFixed()}
                                label={`${((ids?.filter(item => !item?.isLoading)?.length / ids?.length) * 100).toFixed()}%`}
                            />
                        </div>
                    </div>
                    {/* <div className="col-12 mt-2">
                        <table className="table product-list table-border table-borderless table-vertical-center fixed">
                            <thead
                                style={{
                                    borderRight: "1px solid #d9d9d9",
                                    borderLeft: "1px solid #d9d9d9",
                                }}
                            >
                                <tr className="font-size-lg">
                                    <th style={{ fontSize: "14px" }} width="25%">
                                        {formatMessage({ defaultMessage: "Mã đơn hàng" })}
                                    </th>
                                    <th style={{ fontSize: "14px" }} width="25%">
                                        {formatMessage({ defaultMessage: "Số hóa đơn" })}
                                    </th>
                                    <th style={{ fontSize: "14px" }} width="25%">
                                        {formatMessage({ defaultMessage: "Tình trạng tải lại" })}
                                    </th>
                                    <th style={{ fontSize: "14px" }} width='25%'>
                                        {formatMessage({ defaultMessage: "Lỗi" })}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {ids?.length > 0 &&
                                    ids.slice(5 * (page - 1), 5 + 5 * (page - 1)).map((id, i) => (
                                        <tr key={i}>
                                            <td>
                                                <span className="d-flex align-items-center">
                                                    <span className="mr-2">{id?.ref_id}</span>
                                                </span>
                                            </td>
                                            <td>
                                                <span className="d-flex align-items-center">
                                                    <span className="mr-2">{(!id?.invoice?.inv_no || id?.invoice?.inv_no == "MANUAL") ? '--' : id?.invoice?.inv_no}</span>
                                                </span>
                                            </td>
                                            <td style={{position: 'relative'}}>
                                                {id?.isLoading ? <span
                                                >Đang tải lại</span> : <span className={id?.isSuccess ? 'text-success' : 'text-warning'}>
                                                    {id?.isSuccess ? formatMessage({defaultMessage: 'Tải lại thành công'}) : formatMessage({defaultMessage: 'Tải lại thất bại'})}
                                                </span>}
                                            </td>
                                            <td style={{ wordBreak: "break-word" }}>
                                                {id?.message}
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div> */}
                    {/* <div className="col-12" style={{ padding: "1rem", boxShadow: "rgb(0 0 0 / 20%) 0px -2px 2px -2px" }}>
                        <PaginationModal
                            page={page}
                            totalPage={totalPage}
                            limit={5}
                            totalRecord={totalRecord}
                            count={ids?.slice(5 * (page - 1), 5 + 5 * (page - 1))?.length}
                            onPanigate={(page) => setPage(page)}
                            emptyTitle=''
                        />
                    </div> */}
                </>
                <Modal.Footer className="form" style={{ borderTop: "1px solid #dbdbdb", justifyContent: "end", paddingTop: 10, paddingBottom: 10 }}>
                    <div className="form-group">
                        <button type="button" onClick={onHide} className="btn btn-primary btn-elevate mr-3" style={{ width: 100 }} disabled={ids?.some(item => item?.isLoading)}>
                            {formatMessage({ defaultMessage: "Đóng" })}
                        </button>
                    </div>
                </Modal.Footer>
            </Modal.Body>
        </Modal>
    )
}

export default ModalTriggerRetrySyncStatusInvoice