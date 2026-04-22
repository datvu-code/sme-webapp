import React from "react";
import { Modal, ModalBody, ModalFooter, ModalTitle } from "react-bootstrap";
import { useIntl } from "react-intl";

const ConfirmDisableAutoBudgetModal = ({ onHide, onConfirm, show }) => {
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
            defaultMessage: "Tắt tính năng tăng ngân sách tự động?",
          })}
        </span>
      </ModalTitle>
      <ModalBody>
        <p style={{ fontSize: "16px", fontWeight: "normal", color: "#000" }}>
          {formatMessage({
            defaultMessage:
              "Ngân sách hằng ngày của bạn sẽ không còn được tự động tăng lên để đạt doanh số cao hơn mỗi ngày nữa. Tuy nhiên, nếu bạn bật ngày khuyến mãi, ngân sách vẫn có thể tự động tăng vào những ngày đó.",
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
          {formatMessage({ defaultMessage: "Xác nhận" })}
        </button>
      </ModalFooter>
    </Modal>
  );
};

export { ConfirmDisableAutoBudgetModal };
