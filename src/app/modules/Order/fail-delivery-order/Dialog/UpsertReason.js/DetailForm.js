import React, { useMemo } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";
import { RETURN_TYPES } from "./constant";

const DetailForm = ({ data, onHide }) => {
  const { formatMessage } = useIntl();

  const checkReturnType = (type) => {
    return RETURN_TYPES.find((v) => v.value == type)?.label;
  };

  const productVideFiles = useMemo(() => {
    return data?.sme_cancel_order_additional_videos
      ? JSON.parse(data?.sme_cancel_order_additional_videos)
      : [];
  }, [data]);

  return (
    <>
      <div className="flex align-items-center">
        <p
          style={{
            fontWeight: 400,
            fontSize: "16px",
            lineHeight: "150%",
            color: "#212529",
          }}
          className="mb-4"
        >
          {formatMessage({ defaultMessage: "Lỗi do" })}:{" "}
          {checkReturnType(data?.sme_cancel_reason_type)}
        </p>
        <p
          style={{
            fontWeight: 400,
            fontSize: "16px",
            lineHeight: "150%",
            color: "#212529",
            wordWrap: "break-word",
          }}
          className="mb-2"
        >
          {formatMessage({ defaultMessage: "Ghi chú" })}:{" "}
          {data?.sme_cancel_reason_note}
        </p>
        <p
          style={{
            fontWeight: 400,
            fontSize: "16px",
            lineHeight: "150%",
            color: "#212529",
            wordWrap: "break-word",
          }}
          className="mb-2"
        >
          {formatMessage({ defaultMessage: "Đường dẫn" })}:{" "}
          <a
            href={data?.sme_cancel_order_video_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {" "}
            {data?.sme_cancel_order_video_url}
          </a>
        </p>
        {productVideFiles.length > 0 && (
          <div className="mb-2">
            <span
              style={{
                fontWeight: 400,
                fontSize: "16px",
                lineHeight: "150%",
                color: "#212529",
              }}
            >
              {formatMessage({ defaultMessage: "Videos" })}:
            </span>
            <div className="d-flex flex-wrap mt-2" style={{ gap: 8 }}>
              {productVideFiles.map((url, index) => (
                <video
                  key={index}
                  controls
                  src={url}
                  style={{
                    width: 200,
                    maxWidth: "100%",
                    borderRadius: 4,
                    backgroundColor: "#000",
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
      <Modal.Footer
        className="form"
        style={{
          borderTop: "1px solid #dbdbdb",
          justifyContent: "end",
          paddingTop: 10,
          paddingBottom: 10,
        }}
      >
        <div>
          <button
            type="button"
            className="btn btn-primary btn-elevate"
            style={{ width: 100 }}
            onClick={() => onHide()}
          >
            {formatMessage({ defaultMessage: "Đóng" })}
          </button>{" "}
        </div>
      </Modal.Footer>
    </>
  );
};

export default DetailForm;
