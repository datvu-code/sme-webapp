import React, { useState, useEffect } from "react";
import { useIntl } from "react-intl";
import { Modal, ProgressBar } from "react-bootstrap";
import PaginationModal from "../../../../../components/PaginationModal";

export const BULK_ACTION = {
  LOAD: "load",
  UPDATE: "update",
  PAUSE: "pause",
  RESUME: "resume",
  DELETE: "delete",
  SYNC: "sync",
};

const BULK_ACTION_TEXT = {
  load: {
    total: "cần tải",
    success: "tải thành công",
    error: "tải thất bại",
  },
  update: {
    total: "cần cập nhật",
    success: "cập nhật thành công",
    error: "cập nhật thất bại",
  },
  sync: {
    total: "cần đồng bộ",
    success: "đồng bộ thành công",
    error: "đồng bộ thất bại",
  },
  pause: {
    total: "cần tạm dừng",
    success: "tạm dừng thành công",
    error: "tạm dừng thất bại",
  },
  resume: {
    total: "cần bật lại",
    success: "bật lại thành công",
    error: "bật lại thất bại",
  },
  delete: {
    total: "cần xoá",
    success: "xoá thành công",
    error: "xoá thất bại",
  },
};

export const BulkEditResultDialog = ({
  show,
  onHide,
  resultData,
  onClose,
  isProcessing = false,
  currentProgress = 0,
  totalProgress = 0,
  title,
  action = BULK_ACTION.UPDATE,
}) => {
  const { formatMessage } = useIntl();
  const [page, setPage] = useState(1);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (show) {
      setPage(1);
      setIsClosing(false);
    }
  }, [show]);

  const handleClose = () => {
    setIsClosing(true);
    setPage(1);
    onHide();
    if (onClose) { onClose(); }
  };

  const progressPercentage = totalProgress > 0 ? Math.round((currentProgress / totalProgress) * 100) : 0;

  // Không cho phép đóng khi đang xử lý và có totalProgress > 0
  // Cho phép đóng khi không xử lý hoặc totalProgress === 0
  // Nhưng nếu đang trong quá trình đóng (isClosing), vẫn cho phép đóng
  const canClose = !isProcessing || totalProgress === 0 || isClosing;

  return (
    <Modal
      show={show}
      aria-labelledby="bulk-edit-result-dialog-title"
      centered
      onHide={canClose ? handleClose : undefined}
      backdrop={canClose ? true : 'static'}
      keyboard={canClose}
      dialogClassName={"body-dialog-connect"}
    >
      <Modal.Header>
        <Modal.Title>
          {title || formatMessage({ defaultMessage: "Kết quả cập nhật hàng loạt" })}
        </Modal.Title>
        {!isProcessing && (
          <span>
            <i
              style={{ cursor: "pointer" }}
              onClick={handleClose}
              className="drawer-filter-icon fas fa-times icon-md text-right"
            ></i>
          </span>
        )}
      </Modal.Header>
      <Modal.Body className="overlay overlay-block cursor-default">
        <div className="row mb-4">
          <div className="col-12">
            <div className="d-flex justify-content-end align-items-center mb-2">
              {/* <span className="text-primary font-weight-bold">
                {currentProgress}/{totalProgress} ({progressPercentage}%)
              </span> */}
            </div>
            <ProgressBar
              now={progressPercentage}
              label={`${progressPercentage}%`}
              animated={progressPercentage == 100 ? false : true}
              striped={progressPercentage == 100 ? false : true}
              variant="primary"
              style={{ height: "20px" }}
            />
          </div>
        </div>
        {resultData && (
          <div className="row">
            <div className="col-12 mt-3">
              {formatMessage({ defaultMessage: "Tổng chiến dịch {action}" }, { action: BULK_ACTION_TEXT[action]?.total })}:
              <span className="font-weight-bold ml-2">
                <strong>{resultData?.total || 0}</strong>
              </span>
            </div>
            <div className="col-12 mt-3">
              {formatMessage({ defaultMessage: "Tổng chiến dịch {action}" }, { action: BULK_ACTION_TEXT[action]?.success })}:
              <span className="font-weight-bold text-success ml-2">
                {resultData?.total_success || 0}
              </span>
            </div>
            <div className="col-12 mt-3">
              {formatMessage({ defaultMessage: "Tổng chiến dịch {action}" }, { action: BULK_ACTION_TEXT[action]?.error })}:
              <span className="font-weight-bold text-danger ml-2">
                {resultData?.total_error || 0}
              </span>
            </div>
            {!!resultData?.list_error?.length && (
              <>
                <div className="col-12 mt-4">
                  <table className="table product-list table-border table-borderless table-vertical-center fixed">
                    <thead
                      style={{
                        borderRight: "1px solid #d9d9d9",
                        borderLeft: "1px solid #d9d9d9",
                      }}
                    >
                      <tr className="font-size-lg">
                        <th style={{ fontSize: "14px" }} width="30%">
                          {formatMessage({ defaultMessage: "ID chiến dịch" })}
                        </th>
                        <th style={{ fontSize: "14px" }} width="40%">
                          {formatMessage({ defaultMessage: "Tên chiến dịch" })}
                        </th>
                        <th style={{ fontSize: "14px" }}>
                          {formatMessage({ defaultMessage: "Lỗi" })}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {resultData.list_error
                        .slice(
                          5 * (page - 1),
                          5 + 5 * (page - 1)
                        )
                        .map((error, index) => (
                          <tr key={`${error.id}-${index}`}>
                            <td>{error.id}</td>
                            <td>{error.name || "--"}</td>
                            <td style={{ wordBreak: "break-word" }}>{error.message}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
                <div
                  className="col-12"
                  style={{
                    padding: "1rem",
                    boxShadow: "rgb(0 0 0 / 20%) 0px -2px 2px -2px",
                  }}
                >
                  <PaginationModal
                    page={page}
                    totalPage={Math.ceil((resultData.list_error?.length || 0) / 5)}
                    limit={5}
                    totalRecord={resultData.list_error?.length || 0}
                    count={Math.min(5, (resultData.list_error?.length || 0) - 5 * (page - 1))}
                    onPanigate={(page) => setPage(page)}
                    emptyTitle={formatMessage({
                      defaultMessage: "Không có dữ liệu",
                    })}
                  />
                </div>
              </>
            )}
          </div>
        )}

        {!isProcessing && !resultData && (
          <div className="text-center py-4">
            <div className="mb-3">
              <i className="fas fa-info-circle fa-3x text-muted"></i>
            </div>
            <p className="text-muted">
              {formatMessage({ defaultMessage: "Chưa có kết quả xử lý" })}
            </p>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer
        className="form"
        style={{
          borderTop: "1px solid #dbdbdb",
          justifyContent: "end",
          paddingTop: 10,
          paddingBottom: 10,
        }}
      >
        <div className="form-group">
          <button
            type="button"
            className="btn btn-primary btn-elevate mr-3"
            style={{ width: 150 }}
            onClick={handleClose}
            disabled={isProcessing && totalProgress > 0}
          >
            {isProcessing && totalProgress === 0
              ? formatMessage({ defaultMessage: "Đóng" })
              : isProcessing
                ? formatMessage({ defaultMessage: "Đang xử lý..." })
                : formatMessage({ defaultMessage: "Đóng" })
            }
          </button>

        </div>
      </Modal.Footer>
    </Modal>
  );
};