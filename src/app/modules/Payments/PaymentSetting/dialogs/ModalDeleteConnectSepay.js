import React, { memo } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";

const ModalDeleteConnectSepay = memo(({ show, onHide, onConfirm }) => {
  const { formatMessage } = useIntl();

  return (
    <Modal show={show} aria-labelledby="modal-disconnect-sepay" centered onHide={onHide} backdrop={true} >
      <Modal.Body className="overlay overlay-block cursor-default">
        <div className="text-center">
          <div className="mb-8">
            {formatMessage({
              defaultMessage:
                "Bạn có chắc chắn muốn ngắt kết nối với cổng thanh toán Sepay không?",
            })}
          </div>

          <div className="form-group mb-0">
            <button
              type="button"
              className="btn btn-light btn-elevate mr-3"
              style={{ width: 120 }}
              onClick={(e) => {
                e.preventDefault();
                onHide();
              }}
            >
              <span>
                {formatMessage({ defaultMessage: "Hủy" })}
              </span>
            </button>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: 120 }}
              onClick={onConfirm}
            >
              <span>
                {formatMessage({ defaultMessage: "Ngắt kết nối" })}
              </span>
            </button>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
});

export default ModalDeleteConnectSepay;