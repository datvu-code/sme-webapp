import React, { memo } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { PROGRAM_TYPES } from "../../const";
import { Button } from "../../../../../ui/common";

const ConfirmModal = ({ show, onHide, onConfirm, action, title, message, programType }) => {
  const { formatMessage } = useIntl();

  const getTitle = () => {
    if (title) return title;
    if (action === "activate" || action === "complete") {
      return formatMessage({ defaultMessage: "Xác nhận kết thúc hoạt động" });
    }

    return formatMessage({ defaultMessage: "Xác nhận" });
  };

  const getDefaultMessage = () => {
    if (message) return message;
    if (action === "activate" || action === "complete") {
      if (programType === PROGRAM_TYPES.redeem) {
        return formatMessage({
          defaultMessage: "Bạn có chắc chắn muốn kết thúc hoạt động chương trình đổi điểm này?",
        });
      }
      return formatMessage({
        defaultMessage: "Bạn có chắc chắn muốn kết thúc hoạt động chương trình tích điểm này?",
      });
    }

    return formatMessage({
      defaultMessage: "Bạn có chắc chắn muốn thực hiện hành động này?",
    });
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      aria-labelledby="confirm-modal"
      backdrop="static"
    >
      <Modal.Header closeButton>
        <Modal.Title>
          {getTitle()}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {getDefaultMessage()}
      </Modal.Body>
      <Modal.Footer>
        <button type="button" className="btn btn-light btn-elevate mr-3" onClick={onHide}>
          {formatMessage({ defaultMessage: "Hủy" })}
        </button>
        <button type="button" className="btn btn-primary btn-elevate" onClick={onConfirm}>
          {formatMessage({ defaultMessage: "Xác nhận" })}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default memo(ConfirmModal); 