import React from 'react'
import { useIntl } from 'react-intl';
import { useState } from 'react';
import { useMemo } from 'react';
import Modal from 'react-bootstrap/Modal';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import PaginationModal from '../../../../../components/PaginationModal';

const ModalResultActionOrder = ({
    dataResults,
    onHide,
}) => {
    const [isCopied, setIsCopied] = useState(false);
    const { formatMessage } = useIntl()
    const [page, setPage] = useState(1);
    const type = dataResults?.type;
    const list_fail = dataResults?.list_fail;
    const totalRecord = list_fail?.length || 0;
    const limit = 5;
    const totalPage = Math.ceil(totalRecord / limit);

    const title = useMemo(() => {
        if (type == 'confirm') {
            return formatMessage({ defaultMessage: 'Xác nhận đơn hoàn' })
        }
        if (type == 'approve') {
            return formatMessage({ defaultMessage: 'Duyệt đơn hoàn' })
        }
        if (type == 'cancel') {
            return formatMessage({ defaultMessage: 'Huỷ đơn hoàn' })
        }
    }, [type]);

    const onCopyToClipBoard = async (text) => {
        await navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => {
            setIsCopied(false);
        }, 1500)
    };

    return (
        <Modal
            show={!!dataResults}
            aria-labelledby="example-modal-sizes-title-sm"
            centered
            onHide={onHide}
            backdrop={true}
            dialogClassName={'body-dialog-connect'}
        >
            <Modal.Header>
                <Modal.Title>{title}</Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <i className="fas fa-times"
                    onClick={onHide}
                    style={{ position: 'absolute', top: -35, right: 20, fontSize: 20, cursor: 'pointer' }}
                />
                <div className='row'>
                    <div className='col-12'>{formatMessage({ defaultMessage: 'Đơn hoàn đã chọn' })}: <span className='font-weight-bold'>{(dataResults?.total_success + dataResults?.total_fail) ?? 0}</span></div>
                    <div className='col-12 mt-3'>{formatMessage({ defaultMessage: 'Đơn hoàn xử lý thành công' })}: <span className='font-weight-bold text-success'>{dataResults?.total_success ?? 0}</span></div>
                    <div className='col-12 mt-3'>{formatMessage({ defaultMessage: 'Đơn hoàn xử lý thất bại' })}: <span className='font-weight-bold text-danger'>{dataResults?.total_fail ?? 0}</span></div>
                    {list_fail?.length > 0 && <div className='col-12 mt-4'>
                        <table className="table table-borderless product-list table-vertical-center fixed">
                            <thead>
                                <tr className="font-size-lg">
                                    <th style-={{ fontSize: '14px' }} width="40%">{formatMessage({ defaultMessage: 'Mã đơn hoàn' })}</th>
                                    <th style-={{ fontSize: '14px' }}>{formatMessage({ defaultMessage: 'Lỗi' })}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {list_fail?.slice(limit * (page - 1), limit + limit * (page - 1))?.map((data) => {
                                    return (<tr key={`order-row-error-${data.index}`}>
                                        <td>
                                            <span>{data?.return_order_ref_id}</span>
                                            <OverlayTrigger
                                                overlay={
                                                    <Tooltip title='#1234443241434' style={{ color: 'red' }}>
                                                        <span>
                                                            {isCopied ? `Copy ${formatMessage({ defaultMessage: 'thành công' })}` : `Copy to clipboard`}
                                                        </span>
                                                    </Tooltip>
                                                }
                                            >
                                                <span className='ml-2'>
                                                    <i style={{ cursor: 'pointer' }} onClick={() => onCopyToClipBoard(data?.return_order_ref_id)} className="far fa-copy"></i>
                                                </span>
                                            </OverlayTrigger>
                                        </td>
                                        <td>{data?.message}</td>
                                    </tr>)
                                })}
                            </tbody>
                        </table>
                        <div
                            className="col-12" style={{ padding: "1rem", boxShadow: "rgb(0 0 0 / 20%) 0px -2px 2px -2px" }}>
                            <PaginationModal
                                page={page}
                                totalPage={totalPage}
                                limit={limit}
                                totalRecord={totalRecord}
                                count={list_fail?.slice(limit * (page - 1), limit + limit * (page - 1))?.length}
                                onPanigate={(page) => setPage(page)}
                                emptyTitle={formatMessage({
                                    defaultMessage: "Chưa có sản phẩm nào",
                                })}
                            />
                        </div>
                    </div>}
                </div>
            </Modal.Body>
            <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                <div className="form-group">
                    <button
                        type="button"
                        onClick={onHide}
                        className="btn btn-primary btn-elevate mr-3"
                        style={{ width: 100 }}
                    >
                        {formatMessage({ defaultMessage: 'Đóng' })}
                    </button>
                </div>
            </Modal.Footer>
        </Modal >
    )
}

export default ModalResultActionOrder