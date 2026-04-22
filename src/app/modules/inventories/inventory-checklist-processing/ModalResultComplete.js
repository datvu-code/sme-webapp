import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, OverlayTrigger, Tooltip } from 'react-bootstrap';
import axios from "axios";
import PaginationModal from '../../../../components/PaginationModal';
import { set } from 'lodash';
import { useIntl } from "react-intl";
const ModalResultCompleted = ({
    dataResultsCompleted,
    onHide
}) => {
    const {formatMessage} = useIntl()
    const [page, setPage] = useState(1)
    let totalRecord = dataResultsCompleted?.length || 0;

    let totalPage = Math.ceil(dataResultsCompleted?.length / 5);


    return (
        <Modal
            show={!!dataResultsCompleted}
            aria-labelledby="example-modal-sizes-title-sm"
            centered
            onHide={onHide}
            backdrop={true}
            dialogClassName={'body-dialog-connect'}
        >
            <Modal.Header>
                <Modal.Title>
                    {formatMessage({defaultMessage: 'Kết quả xử lý'})}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <div className='row'>
                    <div className='col-12'>
                        <table className="table product-list table-border table-borderless table-vertical-center fixed">
                            <thead>
                                <tr className="font-size-lg">
                                    <th style={{fontSize: '14px'}} width="50%">SKU</th>
                                    <th style={{fontSize: '14px'}}>{formatMessage({defaultMessage:'Lỗi'})}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dataResultsCompleted?.slice(5 * (page - 1), 5 + 5 * (page - 1))?.map((data) => {
                                    return (<tr key={`inventory-row-${data.index}`}>
                                        <td>{data?.sku}</td>
                                        <td style={{ wordBreak: 'break-word' }}>{data?.message}</td>
                                    </tr>)
                                }

                                )}
                            </tbody>
                        </table>
                    </div>


                </div>
                <div style={{ padding: '1rem', boxShadow: 'rgb(0 0 0 / 20%) 0px -2px 2px -2px' }}>
                    <PaginationModal
                        page={page}
                        totalPage={totalPage}
                        limit={5}
                        totalRecord={totalRecord}
                        count={dataResultsCompleted.slice(5 * (page - 1), 5 + 5 * (page - 1))?.length}
                        onPanigate={(page) => setPage(page)}
                        // basePath={`/products/edit/${smeId}/affiliate`}
                        emptyTitle={formatMessage({defaultMessage:'Chưa có sản phẩm nào'})}
                    />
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
                        {formatMessage({defaultMessage:'Đóng'})}
                    </button>
                </div>
            </Modal.Footer>
        </Modal >
    )
};

export default memo(ModalResultCompleted);