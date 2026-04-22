import React, { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import dayjs from "dayjs";
import DatePicker from "rsuite/DatePicker";
import LoadingDialog from "../../../Products/product-edit/LoadingDialog";

const ModalUpdateComplaintDeadline = ({
  show,
  onHide,
  order,
  onConfirm,
  loading,
}) => {
  const { formatMessage } = useIntl();

  const disabledPastDate = (date) => {
    if (!date) return false;

    const reverseRequestUnix = order?.reverse_request_time
      ? dayjs(order.reverse_request_time * 1000).startOf("day").unix()
      : null;

    const unixDate = dayjs(date).startOf("day").unix();

    if (reverseRequestUnix) {
      return unixDate < reverseRequestUnix;
    }

    const todayStart = dayjs().startOf("day").unix();
    return unixDate < todayStart;
  };

  const disputeDeadline = order?.dispute_deadline;

  const initialValue = useMemo(() => {
    if (disputeDeadline) {
      return new Date(disputeDeadline * 1000);
    }
    return null;
  }, [disputeDeadline]);

  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue, show]);

  return (
    <>
      <LoadingDialog show={loading} />

      <Modal
        show={show}
        onHide={onHide}
        backdrop={true}
        dialogClassName="body-dialog-connect"
        centered
      >
        <Modal.Header>
          <Modal.Title className="title__modal">
            {formatMessage({ defaultMessage: "Cập nhật hạn khiếu nại" })}
          </Modal.Title>
          <i
            className="fas fa-times"
            onClick={onHide}
            style={{ fontSize: 20, cursor: "pointer" }}
          />
        </Modal.Header>

        <Modal.Body>
          <div className="mb-3">
            <label className="form-label">
              {formatMessage({ defaultMessage: "Hạn khiếu nại" })}
            </label>
            <DatePicker
              placeholder={formatMessage({
                defaultMessage: "dd/mm/yyyy hh:mm",
              })}
              value={value}
              className="custome__style__input__date w-100"
              format="dd/MM/yyyy HH:mm"
              disabledDate={disabledPastDate}
              disabled={loading}
              onChange={(nextValue) => setValue(nextValue)}
              onOk={(date) => {
                if (!date || !order?.id) return;
                const unixDeadline = dayjs(date).unix();
                onConfirm(unixDeadline);
                onHide();
              }}
            />
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default ModalUpdateComplaintDeadline;
