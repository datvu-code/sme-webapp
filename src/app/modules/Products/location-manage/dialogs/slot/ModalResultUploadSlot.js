import React, { memo, useMemo, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from "react-intl";
import PaginationModal from '../../../../../../components/PaginationModal';

const ModalResultsUploadSlot = ({
    dataResults,
    onHide,
}) => {
    console.log(dataResults)
    const { formatMessage } = useIntl();
    const [page, setPage] = useState(1);
    let totalRecord = dataResults?.meta?.failed || 0;
    let totalPage = Math.ceil(totalRecord / 5);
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
                <Modal.Title>
                    {formatMessage({ defaultMessage: 'Kết quả tải file' })}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default" style={{ position: 'relative' }}>
                <i
                    className="fas fa-times"
                    onClick={onHide}
                    style={{ position: 'absolute', top: -45, right: 20, fontSize: 24, cursor: 'pointer' }}
                />
                <div className='col-12 mt-3'>{formatMessage({ defaultMessage: 'Tổng số vị trí cần thêm vào khu vực' })}: <span className='font-weight-bold'>{dataResults?.meta?.total}</span></div>
                    <div className='col-12 mt-3'>{formatMessage({ defaultMessage: 'Tổng số vị trí thêm thành công' })}: <span className='font-weight-bold text-success'>{dataResults?.meta?.success}</span></div>
                    <div className='col-12 mt-3'>{formatMessage({ defaultMessage: 'Tổng số vị trí thêm thất bại' })}: <span className='font-weight-bold text-danger'>{dataResults?.meta?.failed}</span></div>
                <div className='row'>
                    <div className='col-12 mt-4'>
                        <table className="table table-borderless product-list table-vertical-center fixed">
                            <thead>
                                <tr className="font-size-lg">
                                    <th style={{ fontSize: '14px', textAlign:'center' }} width="50%">
                                        {formatMessage({defaultMessage: 'Mã vị trí'})}
                                    </th>
                                    <th style={{ fontSize: '14px', textAlign: 'center' }}>
                                        {formatMessage({ defaultMessage: 'Lỗi' })}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {dataResults.data?.slice(5 * (page - 1), 5 + 5 * (page - 1))?.map((data) => {
                                    return (<tr key={`inventory-row-${data?.index}`}>
                                        <td style={{textAlign: 'center'}}>{data?.code}</td>
                                        <td style={{ wordBreak: 'break-word', textAlign:'center' }}>{data?.error}</td>
                                    </tr>)
                                }

                                )}
                               
                            </tbody>
                        </table>
                    </div>
                </div>
                    <PaginationModal
                        page={page}
                        totalPage={totalPage}
                        limit={5}
                        totalRecord={totalRecord}
                        count={
                            dataResults?.data?.slice(
                                5 * (page - 1),
                                5 + 5 * (page - 1)
                            )?.length
                        }
                        onPanigate={(page) => setPage(page)}
                        emptyTitle={formatMessage({
                            defaultMessage: "Chưa có dữ liệu",
                        })}
                    />
            </Modal.Body>
        </Modal >
    )
};

export default memo(ModalResultsUploadSlot);