import React, { useState } from "react";
import { Modal } from "react-bootstrap";
import { injectIntl, useIntl } from "react-intl";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import { useToasts } from "react-toast-notifications";

const EXPORT_FILTER = "filter";
const EXPORT_SELECTED = "selected";
const OPTIONS = [
  {
    label: "Xuất file theo bộ lọc",
    value: EXPORT_FILTER,
  },
  {
    label: "Xuất file theo tùy chọn",
    value: EXPORT_SELECTED,
  },
];

function ExportUnifiedCustomerDialog({
  show,
  onHide,
  mutate,
  list_id,
  search,
  language = "VN",
  loadingExport,
}) {
  const { formatMessage } = useIntl();
  const { addToast } = useToasts(); // <-- khởi tạo toast
  const [selected, setSelected] = useState(null);

  const variables = {
    list_id: list_id,
    search: search,
    language: language,
    type: selected,
  };

  return (
    <>
      <LoadingDialog show={loadingExport} />
      {!loadingExport && (
        <Modal
          size="md"
          show={show}
          dialogClassName="modal-export-income"
          aria-labelledby="example-modal-sizes-title-lg"
          centered
          onHide={onHide}
        >
          <Modal.Header style={{ padding: "8px 16px" }} closeButton>
            <Modal.Title>
              {formatMessage({
                defaultMessage: "Cấu hình file xuất khách hàng",
              })}
            </Modal.Title>
          </Modal.Header>

          <Modal.Body className="overlay overlay-block cursor-default">
            <p style={{ fontStyle: "italic", marginBottom: 15 }}>
              *{" "}
              {formatMessage({
                defaultMessage: "Thông tin được tải về dưới dạng file excel",
              })}
            </p>
            <div className="col-12">
              {OPTIONS?.map((item) => (
                <label key={`item--${item?.value}`} className="radio mb-4">
                  <input
                    type="radio"
                    checked={selected == item?.value}
                    onChange={() => setSelected(item.value)}
                  />
                  <span></span>
                  &ensp;{item?.label}
                </label>
              ))}
            </div>
          </Modal.Body>

          <Modal.Footer className="form" style={{ padding: "8px 16px" }}>
            <div className="form-group">
              <button
                type="button"
                onClick={onHide}
                className="btn btn-light btn-elevate mr-3"
                style={{ width: 100 }}
              >
                {formatMessage({ defaultMessage: "Đóng" })}
              </button>

              <button
                type="button"
                className="btn btn-primary btn-elevate"
                style={{ width: 100 }}
                disabled={
                  loadingExport ||
                  !OPTIONS.map((_) => _.value).includes(selected)
                }
                onClick={() => {
                  if (
                    selected === EXPORT_SELECTED &&
                    (!list_id || list_id.length === 0)
                  ) {
                    addToast(
                      formatMessage({
                        defaultMessage:
                          "Vui lòng chọn ít nhất một khách hàng để xuất file.",
                      }),
                      { appearance: "error", autoDismiss: true }
                    );
                    onHide();
                    return;
                  }

                  mutate({ variables: { ...variables } });
                  console.log(variables);
                }}
              >
                {formatMessage({ defaultMessage: "Xác nhận" })}
              </button>
            </div>
          </Modal.Footer>
        </Modal>
      )}
    </>
  );
}

export default injectIntl(ExportUnifiedCustomerDialog);
