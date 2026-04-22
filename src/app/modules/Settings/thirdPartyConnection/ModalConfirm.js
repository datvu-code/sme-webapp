import React from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";

const ModalConfirm = ({ onHide, onSubmit, isAmis }) => {
    const { formatMessage } = useIntl();

    const confirmText = isAmis 
        ? formatMessage({defaultMessage: 'Bạn không thể xuất dữ liệu lên phần mềm kế toán khi ngắt kết nối. Bạn có đồng ý tiếp tục?'})
        : formatMessage({defaultMessage: 'Bạn không thể xuất hóa đơn lên hệ thống xuất hóa đơn này khi ngắt kết nối. Bạn có đồng ý tiếp tục?'});

    return (
        <Modal show={true} aria-labelledby="example-modal-sizes-title-sm" centered
            size="sm"    
            onHide={onHide}
            backdrop={true}
            dialogClassName={"body-dialog-connect"}>
            <Modal.Body className="overlay overlay-block cursor-default">
                <p className="text-center">{confirmText}</p>
            </Modal.Body>
            <Modal.Footer className="form" style={{ borderTop: "1px solid #dbdbdb", justifyContent: "center", paddingTop: 10, paddingBottom: 10 }}>
                <div className="form-group">
                    <button type="button" className="btn btn-light btn-elevate mr-3" style={{ width: 100, background: 'gray', color: 'white' }}
                        onClick={() => onHide()}>
                        {formatMessage({ defaultMessage: "Hủy" })}
                    </button>
                    <button type="button" className="btn btn-primary mr-3" style={{ width: 100 }} onClick={onSubmit}>
                        {formatMessage({ defaultMessage: "Đồng ý" })}
                    </button>
                </div>
            </Modal.Footer>
        </Modal>
    )
}

export default ModalConfirm