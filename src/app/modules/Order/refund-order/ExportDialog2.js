import React, { useState } from "react";
import { Modal } from "react-bootstrap";
import { injectIntl, useIntl } from "react-intl";

const OPTIONS = [
  {
    label: 'Gộp tất cả gian hàng',
    value: 0
  },
  {
    label: 'Tách từng gian hàng',
    value: 1
  }
]
function ExportDialog2({ show, onHide, mutate, loading }) {
  const { formatMessage } = useIntl()
  const [selected, setSelected] = useState(null)

  return (
    <Modal
      show={show}
      aria-labelledby="example-modal-sizes-title-lg"
      centered
      onHide={() => {
        !!onHide && !loading && onHide()
      }}
    >
      <Modal.Header style={{ padding: "8px 16px" }} closeButton>
        <Modal.Title>
          {formatMessage({ defaultMessage: 'Cấu hình file xuất đơn hàng' })}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="overlay overlay-block cursor-default" >
        {OPTIONS?.map(item => (
          <label key={`item--${item?.value}`} className="radio mb-4">
            <input
              type="radio"
              checked={selected == item?.value}
              onChange={(e) => {
                setSelected(item.value)
              }}
            />
            <span></span>
            &ensp;{item?.label}
          </label>
        ))}
      </Modal.Body>
      <Modal.Footer className="form" style={{ padding: "8px 16px" }} >
        <div className="form-group">
          <button
            type="button"
            onClick={onHide}
            className="btn btn-light btn-elevate mr-3"
            style={{ width: 100 }}
            disabled={loading}
          >
            {formatMessage({ defaultMessage: 'Đóng' })}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-elevate"
            style={{ width: 100 }}
            disabled={loading || !OPTIONS.map(_ => _.value).includes(selected)}
            onClick={async e => {
              mutate({ variables: { ...show, is_multiple_sheets: selected } })
            }}
          >
            {formatMessage({ defaultMessage: 'Xuất file' })}
          </button>
        </div>
      </Modal.Footer>
    </Modal >
  );
}

export default injectIntl(ExportDialog2);