import React from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";

const ModalConfirmBack = ({ show, onHide, onConfirm }) => {
  const { formatMessage } = useIntl();

  return (
    <Modal show={show} onHide={onHide} centered backdrop={true}>
      <Modal.Body className="overlay overlay-block cursor-default text-center">
        <div className="mb-6">
          {formatMessage({
            defaultMessage: "Bạn có chắc chắn muốn rời khỏi trang này? Các thay đổi chưa được lưu sẽ bị mất.",
          })}
        </div>
        <div>
          <button
            className="btn btn-secondary mr-4"
            style={{ width: 150 }}
            onClick={onHide}
          >
            {formatMessage({ defaultMessage: "Hủy" })}
          </button>
          <button
            className="btn btn-primary"
            style={{ width: 150 }}
            onClick={() => {
              if (onConfirm) {
                onConfirm();
              }
              onHide();
            }}
          >
            {formatMessage({ defaultMessage: "Đồng ý" })}
          </button>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default ModalConfirmBack;
