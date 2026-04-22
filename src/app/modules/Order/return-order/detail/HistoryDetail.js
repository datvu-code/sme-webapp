import React, { useState, useCallback, useMemo } from "react";
import { useIntl } from "react-intl";
import { Card } from "../../../../../_metronic/_partials/controls";
import clsx from "clsx";
import { Preview } from "../order/section-info-order-returned/ImageAndVideoUnit";

const HistoryDetail = ({ detail }) => {
  const { formatMessage } = useIntl();
  const [activeTab, setActiveTab] = useState("buyer"); // buyer | seller
  // preview: null or { source: string, type: "image" | "video" }
  const [preview, setPreview] = useState(null);

  const smeReasonText = detail?.sme_reason_text || "--";

  const buyerVideos = useMemo(() => {
    try {
      const parsed = detail?.buyer_videos
        ? JSON.parse(detail.buyer_videos)
        : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }, [detail?.buyer_videos]);

  const images = useMemo(() => {
    try {
      const parsed = detail?.images ? JSON.parse(detail.images) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }, [detail?.images]);

  const buyerMessage = detail?.message_to_seller || "--";
  const sellerMessage = detail?.sme_note || "--";

  const openPreviewImage = useCallback((src) => {
    setPreview({ source: src, type: "image" });
  }, []);

  const openPreviewVideo = useCallback((src) => {
    setPreview({ source: src, type: "video" });
  }, []);

  const closePreview = useCallback(() => {
    setPreview(null);
  }, []);

  return (
    <div>
      <Card className="p-4">
        {/* Lý do */}
        <div className="d-flex flex-column mb-3">
          <strong style={{ fontSize: 14, color: "#000", marginBottom: "4px" }}>
            {formatMessage({ defaultMessage: "Lý do hoàn trả" })}:
          </strong>
          <p>{smeReasonText}</p>
        </div>

        {/* Hình ảnh/Video */}
        <div className="d-flex flex-column mb-3">
          <strong style={{ fontSize: 14, color: "#000", marginBottom: "4px" }}>
            {formatMessage({ defaultMessage: "Hình ảnh/Video" })}:
          </strong>

          {/* Images/Video trống */}
          {buyerVideos.length === 0 && images.length === 0 && (
            <span className="my-0 py-0">--</span>
          )}
          {/* Video */}
          <div className="row mb-2">
            {buyerVideos.map((videoUrl, index) => (
              <div
                key={index}
                className="col-4 mb-3"
                style={{
                  position: "relative",
                  width: "70px",
                  height: "70px",
                }}
              >
                <video
                  src={videoUrl}
                  style={{
                    width: "70px",
                    height: "70px",
                    objectFit: "cover",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "70px",
                    height: "70px",
                    translate: "18%",
                    backgroundColor: "rgba(0, 0, 0, 0.1)",
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "flex-start",
                    color: "white",
                    transition: "all 0.3s ease",
                    cursor: "pointer",
                  }}
                  onClick={() => openPreviewVideo(videoUrl)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor =
                      "rgba(0, 0, 0, 0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor =
                      "rgba(0, 0, 0, 0.1)";
                  }}
                >
                  <div
                    style={{
                      height: '16px',
                      width: '70px',
                      backgroundColor: "rgba(0, 0, 0, 0.7)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-start",
                      paddingLeft: "4px",
                    }}>
                    <Camera />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Ảnh */}
          <div className="row">
            {images.map((imageUrl, index) => (
              <div
                key={index}
                className="col-4 mb-3"
                style={{
                  position: "relative",
                  width: "70px",
                  height: "70px",
                }}
              >
                <img
                  src={imageUrl}
                  alt=""
                  style={{
                    width: "70px",
                    height: "70px",
                    objectFit: "cover",
                  }}
                  onClick={() => openPreviewImage(imageUrl)}
                  className="cursor-pointer"
                />
              </div>
            ))}
          </div>


        </div>

        {/* Tabs Người mua / Người bán */}
        <div>
          <div className="pb-2" style={{ fontSize: 14, color: "#000" }}>
            <strong>{formatMessage({ defaultMessage: "Ghi chú" })}</strong>
          </div>

          <ul className="nav nav-tabs mb-4" role="tablist">
            {[
              {
                status: "buyer",
                title: formatMessage({ defaultMessage: "Người mua" }),
              },
              {
                status: "seller",
                title: formatMessage({ defaultMessage: "Người bán" }),
              },
            ].map((item, index) => (
              <li
                key={`note-tab-${index}`}
                className={clsx("nav-item", {
                  active: activeTab === item.status,
                })}
              >
                <button
                  type="button"
                  className={clsx("nav-link font-weight-normal", {
                    active: activeTab === item.status,
                  })}
                  style={{
                    fontSize: "1.1rem",
                    padding: 6,
                    backgroundColor: "#fff",
                    borderBottom:
                      activeTab === item.status ? "1px solid #d9d9d9" : "none",
                  }}
                  onClick={() => {
                    setActiveTab(item.status);
                  }}
                >
                  {item.title}
                </button>
              </li>
            ))}
          </ul>

          {/* Nội dung theo tab */}
          {activeTab === "buyer" && <span>{buyerMessage}</span>}
          {activeTab === "seller" && <span>{sellerMessage}</span>}
        </div>
      </Card>

      {/* Preview Modal */}
      <Preview
        source={preview?.source}
        close={closePreview}
        type={preview?.type}
      />
    </div>
  );
};

export default HistoryDetail;

const Camera = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 12 13"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clipPath="url(#clip0_29750_84529)">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M-0.00012207 4.57031C-0.00012207 4.17249 0.157913 3.79096 0.439218 3.50965C0.720522 3.22835 1.10205 3.07031 1.49988 3.07031H7.12488C7.4887 3.07027 7.84013 3.20246 8.11374 3.44226C8.38734 3.68206 8.56447 4.01313 8.61213 4.37381L10.9446 3.33731C11.0588 3.28644 11.1839 3.26491 11.3085 3.27468C11.4331 3.28444 11.5533 3.3252 11.6581 3.39323C11.763 3.46127 11.8492 3.55443 11.9089 3.66426C11.9685 3.77408 11.9998 3.89707 11.9999 4.02206V9.61856C11.9998 9.74346 11.9685 9.86634 11.9088 9.97608C11.8492 10.0858 11.7631 10.1789 11.6583 10.2469C11.5536 10.3149 11.4335 10.3557 11.309 10.3656C11.1845 10.3754 11.0595 10.354 10.9454 10.3033L8.61213 9.26681C8.56447 9.6275 8.38734 9.95857 8.11374 10.1984C7.84013 10.4382 7.4887 10.5704 7.12488 10.5703H1.49988C1.10205 10.5703 0.720522 10.4123 0.439218 10.131C0.157913 9.84967 -0.00012207 9.46814 -0.00012207 9.07031V4.57031Z"
        fill="white"
      />
    </g>
    <defs>
      <clipPath id="clip0_29750_84529">
        <rect
          width="12"
          height="12"
          fill="white"
          transform="translate(-0.00012207 0.820312)"
        />
      </clipPath>
    </defs>
  </svg>
);
