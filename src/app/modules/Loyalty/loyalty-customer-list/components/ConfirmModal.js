import React, { memo } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";

const ConfirmModal = ({ show, onHide, onConfirm, action, title, message }) => {
  const { formatMessage } = useIntl();

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      aria-labelledby="confirm-modal"
      backdrop="static"
    >
      <Modal.Header closeButton>
        <Modal.Title className="font-weight-bold">
          {title ||
            (action === "activate"
              ? formatMessage({ defaultMessage: "Bạn chắc chắn muốn kích hoạt thành viên không?" })
              : formatMessage({ defaultMessage: "Bạn chắc chắn muốn hủy hoạt động thành viên không?" }))}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {message ||
          formatMessage(
            {
              defaultMessage:
                "Các thành viên sẽ {action} tích điểm, đổi thưởng và thăng hạng khi mua hàng",
            },
            {
              action:
                action === "activate"
                  ? formatMessage({ defaultMessage: "được" })
                  : formatMessage({ defaultMessage: "không được" }),
            }
          )}
      </Modal.Body>
      <Modal.Footer style={{ padding: '8px 16px!important' }}>
        <button type="button" className="btn btn-light btn-elevate mr-3" onClick={onHide}>
          {formatMessage({ defaultMessage: "Hủy" })}
        </button>
        <button type="button" className="btn btn-primary btn-elevate" onClick={onConfirm}>
          {formatMessage({ defaultMessage: "Đồng ý" })}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default memo(ConfirmModal);
