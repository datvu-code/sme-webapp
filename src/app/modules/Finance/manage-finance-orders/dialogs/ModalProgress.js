import React, {  memo, useMemo } from 'react';
import { useIntl } from "react-intl";
import { Modal, ProgressBar } from 'react-bootstrap';

const ModalProgress = ({ ids, onHide, typeUpdate, systemName }) => {
    const { formatMessage } = useIntl();
    const [title, text] = useMemo(() => {
        switch (typeUpdate) {
            case 'create': 
                return ["Phát hành hóa đơn", 'hoá đơn cần phát hành'];
            case 'send': 
                const dynamicTitle = systemName 
                    ? formatMessage({ defaultMessage: "Đẩy dữ liệu lên {systemName}" }, { systemName: systemName })
                    : formatMessage({ defaultMessage: "Đẩy dữ liệu lên ERP" });
                
                return [dynamicTitle, 'đơn hàng cần đẩy'];
            case 'replace': 
                return ["Thay thế hoá đơn ", 'hoá đơn cần thay thế'];
            case 'adjust': 
                return ["Điều chỉnh hoá đơn ", 'hoá đơn cần điều chỉnh'];
            default: 
                return ["Phát hành hóa đơn", 'hoá đơn cần phát hành']
        }
    }, [typeUpdate, systemName, formatMessage])
    return (
        <Modal
            show={true}
            aria-labelledby="example-modal-sizes-title-sm"
            dialogClassName={'body-dialog-connect modal-pack-order'}
            centered
            backdrop={true}
        >
            <Modal.Header>
                <Modal.Title>
                    {title}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <ProgressBar
                    style={{ height: 15 }}
                    className='fs-14 mb-2'
                    now={((ids?.filter(item => item?.isDone)?.length / ids?.length) * 100).toFixed()}
                    label={`${((ids?.filter(item => item?.isDone)?.length / ids?.length) * 100).toFixed()}%`}
                />
                <div className='mb-2'>{formatMessage({ defaultMessage: 'Tổng số {action}: {count}' }, { count: ids?.length ?? 0, action: text })}</div>
                <div className='mb-2'>{formatMessage({ defaultMessage: 'Tổng số {action} thành công:' }, { action: text })}<span className='ml-2 text-success'>{ids?.filter(item => !!item?.isSuccess)?.length}</span></div>
                <div className='mb-2'>{formatMessage({ defaultMessage: 'Tổng số {action} thất bại:' }, { action: text })}<span className='ml-2 text-warning'>{ids?.filter(item => item?.isSuccess == false)?.length}</span></div>
            </Modal.Body>
            <Modal.Footer className="form" style={{ borderTop: '1px solid #dbdbdb', justifyContent: 'end', paddingTop: 10, paddingBottom: 10 }} >
                <div className="form-group">
                    <button
                        type="button"
                        onClick={onHide}
                        disabled={ids?.filter(item => item?.isDone)?.length != ids?.length}
                        className="btn btn-primary btn-elevate mr-3"
                        style={{ width: 100 }}
                    >
                        {formatMessage({ defaultMessage: 'Đóng' })}
                    </button>
                </div>
            </Modal.Footer>
        </Modal>
    )
}

export default memo(ModalProgress);