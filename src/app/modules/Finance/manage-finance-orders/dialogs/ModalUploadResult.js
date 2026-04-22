import React, { memo, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import Table from "rc-table";
import PaginationModal from "../../../../../components/PaginationModal";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";

const PAGE_SIZE = 5;

const ModalUploadResult = ({ dataResults, onHide }) => {
    const { formatMessage } = useIntl();
    const [page, setPage] = useState(1);

    let totalRecord = dataResults.errors?.length || 0;
    let totalPage = Math.ceil(totalRecord / 5);

    const dataSource = useMemo(() => {
        return dataResults?.errors?.slice(
            PAGE_SIZE * (page - 1),
            PAGE_SIZE * page
        ) || [];
    }, [dataResults, page])

    const columns = [
        {
            title: formatMessage({ defaultMessage: 'Mã đơn hàng' }),
            dataIndex: 'order_ref_id',
            key: 'order_ref_id',
            width: '30%',
            align: 'center',
            render: (value) => (
                <span>{value}</span>
            ),
        },
        {
            title: formatMessage({ defaultMessage: 'Lỗi' }),
            dataIndex: 'message',
            key: 'message',
            align: 'center',
            render: (value) => (
                <span style={{ wordBreak: 'break-word' }}>{value}</span>
            ),
        },
    ]

    return (
        <>
            <Modal
                show={!!dataResults}
                centered
                onHide={onHide}
                backdrop={true}
                size="lg"
            >
                <Modal.Header>
                    <Modal.Title>
                        {formatMessage({ defaultMessage: "Kết quả xử lý" })}
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body className="overlay overlay-block cursor-default">
                    <div className='col-12 mt-3'>
                        {formatMessage(
                            { defaultMessage: 'Tổng {name} cần xử lý' },
                            { name: 'đơn' }
                        )}: <span className='font-weight-bold'>{dataResults?.total}</span>
                    </div>

                    <div className='col-12 mt-3'>
                        {formatMessage(
                            { defaultMessage: 'Tổng {name} xử lý thành công' },
                            { name: 'đơn' }
                        )}: <span className='font-weight-bold text-success'>{dataResults?.totalSuccess}</span>
                    </div>

                    <div className='col-12 mt-3'>
                        {formatMessage(
                            { defaultMessage: 'Tổng {name} xử lý thất bại' },
                            { name: 'đơn' }
                        )}: <span className='font-weight-bold text-danger'>
                            {dataResults?.total - dataResults?.totalSuccess}
                        </span>
                    </div>

                    <div className="col-12 mt-4">
                        <Table
                            columns={columns}
                            data={dataSource}
                            emptyText={
                                <div className="d-flex flex-column align-items-center justify-content-center my-10">
                                    <img
                                        src={toAbsoluteUrl('/media/empty.png')}
                                        alt="image"
                                        width={80}
                                    />
                                    <span className="mt-4">
                                        {formatMessage({
                                            defaultMessage: 'Chưa có bản ghi nào',
                                        })}
                                    </span>
                                </div>
                            }
                            // rowKey={(record) => `inventory-row-${record.index}`}
                            tableLayout="auto"
                            className="upbase-table"
                        />
                    </div>
                    
                    <PaginationModal
                        page={page}
                        totalPage={totalPage}
                        limit={PAGE_SIZE}
                        totalRecord={totalRecord}
                        count={dataSource.length}
                        onPanigate={(page) => setPage(page)}
                        emptyTitle={formatMessage({
                            defaultMessage: "Chưa có dữ liệu",
                        })}
                    />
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
            </Modal>
        </>
    );
};

export default memo(ModalUploadResult);
