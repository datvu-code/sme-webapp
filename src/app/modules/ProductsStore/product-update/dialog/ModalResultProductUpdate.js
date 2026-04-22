import React, { memo } from 'react';
import { Modal } from 'react-bootstrap';
import { useIntl } from "react-intl";
import Table from 'rc-table';
import InfoProduct from '../../../../../components/InfoProduct';
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';

const ModalResultProductUpdate = ({
    resultUpdate,
    onHide,
}) => {
    const { formatMessage } = useIntl();

    const columns = [
        {
            title: formatMessage({ defaultMessage: 'Tên sản phẩm sàn' }),
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: '50%',
            render: (_item, record) => {
                return (
                    <div className="d-flex">
                        <div className='ml-1 d-flex flex-column'>
                            <InfoProduct
                                name={record?.name}
                                isSingle
                                productOrder={true}
                                url={() => window.open(`/product-stores/edit/${record?.id}`, "_blank")}
                            />
                        </div>
                    </div>
                )
            }
        },
        {
            title: formatMessage({ defaultMessage: 'Mã lỗi' }),
            dataIndex: 'name',
            key: 'name',
            align: 'left',
            width: '50%',
            render: (_item, record) => {
                return <span>{record?.error_message}</span>
            }
        }
    ];

    return (
        <Modal
            show={!!resultUpdate}
            aria-labelledby="example-modal-sizes-title-sm"
            centered
            onHide={onHide}
            backdrop={true}
            dialogClassName={'body-dialog-product-update'}
        >
            <Modal.Header>
                <Modal.Title>
                    {formatMessage({ defaultMessage: 'Kết quả cập nhật thông tin sản phẩm' })}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <div className='d-flex flex-column'>
                    <div>
                        <span>{formatMessage({ defaultMessage: 'Số sản phẩm cần cập nhật' })}: <span className='font-weight-bold'>{resultUpdate?.total}</span></span>
                    </div>
                    <div className='mt-3'>
                        <span>{formatMessage({ defaultMessage: 'Số sản phẩm cập nhật thành công' })}: <span className='font-weight-bold text-success'>{resultUpdate?.total_success}</span></span>
                    </div>
                    <div className='mt-3 mb-4'>
                        <span>{formatMessage({ defaultMessage: 'Số sản phẩm cập nhật thất bại' })}: <span className='font-weight-bold text-danger'>{resultUpdate?.total_error}</span></span>
                    </div>
                    <Table
                        className="upbase-table"
                        columns={columns}
                        data={resultUpdate?.product_errors || []}
                        emptyText={<div className='d-flex flex-column align-items-center justify-content-center my-10'>
                            <img src={toAbsoluteUrl("/media/empty.png")} alt="image" width={80} />
                            <span className='mt-4'>{formatMessage({ defaultMessage: 'Chưa có sản phẩm nào' })}</span>
                        </div>}
                        tableLayout="auto"
                        scroll={{ y: 350 }}
                        sticky={{ offsetHeader: 0 }}
                    />
                </div>
            </Modal.Body>
            <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                <div className="form-group">
                    <button
                        type="button"
                        onClick={() => onHide()}
                        className="btn btn-primary btn-elevate mr-3"
                        style={{ width: 100 }}
                    >
                        {formatMessage({ defaultMessage: 'Đóng' })}
                    </button>
                </div>
            </Modal.Footer>
        </Modal >
    )
};

export default memo(ModalResultProductUpdate);