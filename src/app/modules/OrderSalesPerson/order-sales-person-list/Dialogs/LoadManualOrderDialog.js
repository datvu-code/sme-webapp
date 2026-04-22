import { useMutation, useQuery } from "@apollo/client";
import React, { useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import query_co_get_tracking_import_manual_order from "../../../../../graphql/query_co_get_tracking_import_manual_order";
import { Modal, ProgressBar } from "react-bootstrap";
import mutate_coExportImportManualOrderErrors from "../../../../../graphql/mutate_coExportImportManualOrderErrors";

export const LoadManualOrderDialog = ({ loadFileTrackingId, setLoadFileTrackingId }) => {
  const { formatMessage } = useIntl();
  const [poolTime, setPoolTime] = useState(5000);
  const [result, setResult] = useState({
    total_job_success: 0,
    total_job_load: 0,
    total_job_fail: 0,
    importManualOrderErrors: [],
  });

  const { data: trackingData } = useQuery(query_co_get_tracking_import_manual_order, {
    variables: { id: loadFileTrackingId },
    pollInterval: poolTime,
    onError: () => setPoolTime(0),
    skip: !loadFileTrackingId,
  });

  const [exportErrorsData, { data: dataExportErrors }] = useMutation(
    mutate_coExportImportManualOrderErrors,
    {
      fetchPolicy: "network-only",
    }
  );

  useEffect(() => {
    if (dataExportErrors?.coExportImportManualOrderErrors?.file_url) {
      const fileUrl = dataExportErrors.coExportImportManualOrderErrors.file_url;
      const filename = dataExportErrors.coExportImportManualOrderErrors.filename || "errors.xlsx";

      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [dataExportErrors]);

  const [title, titleTotal, titleSuccess, titleError] = useMemo(() => {
    return [
      formatMessage({ defaultMessage: 'Kết quả tạo đơn thủ công' }),
      formatMessage({ defaultMessage: 'Tổng số đơn hàng cần tạo' }),
      formatMessage({ defaultMessage: 'Tổng số đơn hàng tạo thành công' }),
      formatMessage({ defaultMessage: 'Tổng số đơn hàng tạo thất bại' }),
    ]
  }, []);

  useEffect(() => {
    if (trackingData?.co_get_tracking_import_manual_order) {
      const {
        total_job_success,
        total_job_load,
        total_job_fail,
        importManualOrderErrors,
      } = trackingData?.co_get_tracking_import_manual_order;

      if (total_job_success + total_job_fail >= total_job_load) setPoolTime(0);

      setResult((prev) => ({
        ...prev,
        total_job_success,
        total_job_load,
        total_job_fail,
        importManualOrderErrors: [
          ...prev.importManualOrderErrors,
          ...(importManualOrderErrors?.filter(
            (_) => !prev.importManualOrderErrors?.some((__) => __?.ref_order_id === _?.ref_order_id)
          ) || []),
        ],
      }));
    }
  }, [trackingData])

  const onHide = () => {
    setPoolTime(0)
    setResult({
      total_job_success: 0,
      total_job_load: 0,
      total_job_fail: 0,
      importManualOrderErrors: []
    })
    setLoadFileTrackingId(null);
  }

  const progress = result.total_job_load > 0 ? Math.floor((result.total_job_success + result.total_job_fail) / result.total_job_load * 100) : 0
  return (
    <Modal
      show={!!loadFileTrackingId}
      aria-labelledby="example-modal-sizes-title-sm"
      centered
      onHide={onHide}
      backdrop={true}
      dialogClassName={"body-dialog-connect"}
    >
      <Modal.Header>
        <Modal.Title>{title}</Modal.Title>
        <span>
          <i style={{ cursor: "pointer" }} onClick={onHide} className="drawer-filter-icon fas fa-times icon-md text-right"></i>
        </span>
      </Modal.Header>
      <Modal.Body className="overlay overlay-block cursor-default">
        <div className="row">
          <div className="fs-14 d-flex col-12">
            <ProgressBar style={{ height: '21px', fontSize: '14px', width: "100%" }}
              now={progress > 100 ? 100 : progress} label={`${progress > 100 ? 100 : progress}%`} />
          </div>
          <div className="col-12 mt-3">
            {titleTotal}:
            <span className="font-weight-bold"><strong>{result?.total_job_load || 0}</strong></span>
          </div>
          <div className="col-12 mt-3">
            {titleSuccess} : <span className="font-weight-bold text-success">
              {result?.total_job_success || 0}
            </span>
          </div>
          <div className="col-12 mt-3">
            {titleError}:{" "}
            <span className="font-weight-bold text-danger">
              {result?.total_job_fail || 0}
              {progress >= 100 && result?.total_job_fail > 0 && (
                <span
                  className="font-weight-bold cursor-pointer ml-2"
                  style={{ color: "black" }}
                  onClick={() =>
                    exportErrorsData({
                      variables: { tracking_id: loadFileTrackingId },
                    })
                  }
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="currentColor"
                    className="bi bi-file-earmark-arrow-down"
                    viewBox="0 0 16 16"
                  >
                    <path d="M8.5 6.5a.5.5 0 0 0-1 0v3.793L6.354 9.146a.5.5 0 1 0-.708.708l2 2a.5.5 0 0 0 .708 0l2-2a.5.5 0 0 0-.708-.708L8.5 10.293z" />
                    <path d="M14 14V4.5L9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2M9.5 3A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5z" />
                  </svg>
                </span>
              )}
            </span>
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer className="form" style={{ borderTop: "1px solid #dbdbdb", justifyContent: "end", paddingTop: 10, paddingBottom: 10, }}>
        <div className="form-group">
          <button type="button" onClick={onHide} className="btn btn-primary btn-elevate mr-3" style={{ width: 100 }}>
            {formatMessage({ defaultMessage: "Đóng" })}
          </button>
        </div>
      </Modal.Footer>
    </Modal>
  );
};