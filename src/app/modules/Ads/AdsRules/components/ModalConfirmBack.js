import React from "react";
import { Modal, ModalBody, ModalFooter, ModalTitle } from "react-bootstrap";
import { useIntl } from "react-intl";

const ModalConfirmBack = ({ onHide, onConfirm, show }) => {
  const { formatMessage } = useIntl();
  return (
    <Modal show={show} onHide={onHide} centered>
      <ModalTitle
        style={{
          padding: "16px 21px 0 21px",
          fontSize: "12px",
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          justifyContent: "start",
        }}
      >
        <span>
          {formatMessage({
            defaultMessage: "Rời khỏi trang web?",
          })}
        </span>
      </ModalTitle>
      <ModalBody>
        <p style={{ fontSize: "16px", fontWeight: "normal", color: "#000" }}>
          {formatMessage({
            defaultMessage:
              "Các thay đổi bạn đã thực hiện có thể sẽ không được lưu.",
          })}
        </p>
      </ModalBody>
      <ModalFooter
        style={{
          padding: "0 21px 16px 21px",
          borderTop: "none",
        }}
      >
        <button className="btn btn-secondary" onClick={onHide}>
          {formatMessage({ defaultMessage: "Hủy" })}
        </button>
        <button className="btn btn-primary" onClick={onConfirm}>
          {formatMessage({ defaultMessage: "Rời đi" })}
        </button>
      </ModalFooter>
    </Modal>
  );
};

export { ModalConfirmBack };
