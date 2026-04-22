import React, { memo } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { Button } from "../../../../../ui/common";

const ErrorModal = memo(
  ({ show, onHide, title, message, actionLabel, onAction, size }) => {
    const { formatMessage } = useIntl();

    return (
      <Modal
        show={show}
        size={size || "sm"}
        aria-labelledby="error-modal-title"
        centered
        onHide={onHide}
        backdrop={true}
        dialogClassName="body-dialog-connect"
      >
        <Modal.Header>
          <Modal.Title>
            <div className="font-weight-bold">
              {title || formatMessage({ defaultMessage: "Có lỗi xảy ra" })}
            </div>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="overlay overlay-block cursor-default">
          <div className="text-start">
            <div className="">
              <p
                className="text-muted"
                style={{ fontSize: "14px", lineHeight: "1.5" }}
              >
                {message ||
                  formatMessage({
                    defaultMessage:
                      "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại sau.",
                  })}
              </p>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <div className="d-flex justify-content-end">
            <Button variant="secondary" className="mr-3" onClick={onHide}>
              {formatMessage({ defaultMessage: "Đóng" })}
            </Button>
            {onAction && actionLabel && (
              <Button variant="primary" onClick={onAction}>
                {actionLabel}
              </Button>
            )}
          </div>
        </Modal.Footer>
      </Modal>
    );
  }
);

export default ErrorModal;
