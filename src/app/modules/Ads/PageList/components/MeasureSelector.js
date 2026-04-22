import React, { useMemo } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { Swiper, SwiperSlide } from "swiper/react";
import SwiperCore, { Navigation } from "swiper";
import "swiper/swiper.scss";
import "swiper/components/navigation/navigation.scss";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { formatNumberToCurrency } from "../../../../../utils";
import { Checkbox } from "../../../../../_metronic/_partials/controls/forms/Checkbox";

SwiperCore.use([Navigation]);

const CARD_MIN_WIDTH = 150;

// Default breakpoints
const DEFAULT_BREAKPOINTS = {
  0: { slidesPerView: 1, slidesPerGroup: 1, spaceBetween: 10 },
  480: { slidesPerView: 2, slidesPerGroup: 2, spaceBetween: 10 },
  768: { slidesPerView: 4, slidesPerGroup: 4, spaceBetween: 10 },
  1024: { slidesPerView: 4, slidesPerGroup: 4, spaceBetween: 15 },
  1280: { slidesPerView: 4, slidesPerGroup: 4, spaceBetween: 15 },
  1500: { slidesPerView: 7, slidesPerGroup: 5, spaceBetween: 10 },
};

const LoadingSkeleton = () => {
  return (
    <div style={{ marginBottom: 16, padding: "5px 0" }}>
      <div
        style={{
          display: "flex",
          gap: 10,
          overflowX: "auto",
          paddingBottom: 5,
        }}
      >
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={`skeleton-${index}`}
            style={{
              position: "relative",
              minWidth: CARD_MIN_WIDTH,
              padding: 12,
              flex: 1,
              height: "100%",
              borderRadius: 8,
              background: "#fff",
              border: "1px solid #e0e0e0",
            }}
          >
            <div style={{ marginTop: 4 }}>
              <Skeleton height={20} width="30%" style={{ marginBottom: 8 }} />
              <Skeleton height={20} width="80%" />
              <Skeleton height={16} width="100%" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MeasureSelector = ({
  measures = [],
  selectedMeasure1,
  selectedMeasure2,
  onToggleMeasure,
  slidesPerView,
  loading = false,
}) => {
  const isMeasureSelected = (measure) =>
    selectedMeasure1?.code === measure.code ||
    selectedMeasure2?.code === measure.code;

  const handleToggle = (measure) => {
    onToggleMeasure && onToggleMeasure(measure);
  };

  const displayValue = (measure) => {
    return `${formatNumberToCurrency(measure.current)} ${measure.suffix || ""}`;
  };

  const getTrendMeta = (measure) => {
    const { trend, delta_percent } = measure;
    const percentValue = delta_percent ? delta_percent : 0;
    const direction =
      trend || (percentValue > 0 ? "up" : percentValue < 0 ? "down" : "stable");

    return { direction, percent: Math.abs(percentValue).toFixed(2) };
  };

  const renderTrend = (measure) => {
    const { direction, percent } = getTrendMeta(measure);

    const isUp = direction === "up";
    const isDown = direction === "down";

    const icon = isUp ? "fa-sort-up" : isDown ? "fa-sort-down" : null;
    const color = isUp ? "#6cee0e" : isDown ? "red" : null;
    const offset = isUp ? 5 : 0;

    return (
      <span className="d-flex align-items-center">
        <i
          className={`fas ${icon} mr-1`}
          style={{
            color,
            position: "relative",
            top: offset,
          }}
        />
        {percent}%
      </span>
    );
  };

  const renderTooltip = (tooltip) => {
    if (!tooltip) return null;

    return (
      <OverlayTrigger
        overlay={
          <Tooltip
            style={{
              maxWidth: "200px",
              wordWrap: "break-word",
              whiteSpace: "normal",
            }}
          >
            <span>{tooltip}</span>
          </Tooltip>
        }
      >
        <span style={{ cursor: "pointer" }}>
          <span className="ml-1 mr-1">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              fill="currentColor"
              className="bi bi-info-circle"
              viewBox="0 0 16 16"
            >
              <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />{" "}
              <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />{" "}
            </svg>
          </span>
        </span>
      </OverlayTrigger>
    );
  };

  // Generate breakpoints based on slidesPerView prop or use default
  const breakpoints = useMemo(() => {
    if (slidesPerView != null) {
      // If slidesPerView is provided, create breakpoints with the same value for all sizes
      return {
        0: { slidesPerView, slidesPerGroup: slidesPerView, spaceBetween: 10 },
        480: { slidesPerView, slidesPerGroup: slidesPerView, spaceBetween: 10 },
        768: { slidesPerView, slidesPerGroup: slidesPerView, spaceBetween: 10 },
        1024: {
          slidesPerView,
          slidesPerGroup: slidesPerView,
          spaceBetween: 15,
        },
        1280: {
          slidesPerView,
          slidesPerGroup: slidesPerView,
          spaceBetween: 15,
        },
        1500: {
          slidesPerView,
          slidesPerGroup: slidesPerView,
          spaceBetween: 10,
        },
      };
    }
    return DEFAULT_BREAKPOINTS;
  }, [slidesPerView]);

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div style={{ marginBottom: 16 }}>
      <Swiper
        observer
        observeParents
        freeMode
        watchSlidesVisibility
        watchSlidesProgress
        navigation={{ clickable: true }}
        style={{ padding: "5px 0" }}
        breakpoints={breakpoints}
      >
        {measures.map((measure) => {
          const isSelected = isMeasureSelected(measure);

          return (
            <SwiperSlide key={measure.code} style={{ height: "auto" }}>
              <div
                onClick={() => handleToggle(measure)}
                style={{
                  position: "relative",
                  minWidth: CARD_MIN_WIDTH,
                  padding: 12,
                  height: "100%",
                  cursor: "pointer",
                  borderRadius: 8,
                  background: isSelected ? "#fff5f3" : "#fff",
                  border: isSelected
                    ? "2px solid #ff5629"
                    : "1px solid #e0e0e0",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 4,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      fontSize: 14,
                      fontWeight: isSelected ? 600 : 500,
                      color: isSelected ? "#ff5629" : "#333",
                      minWidth: 0,
                      flex: 1,
                    }}
                  >
                    <span
                      style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        minWidth: 0,
                      }}
                    >
                      {measure.label}
                    </span>
                    {renderTooltip(measure.tooltip)}
                  </div>
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{ marginLeft: "auto", flexShrink: 0 }}
                  >
                    <Checkbox
                      isSelected={isSelected}
                      onChange={() => handleToggle(measure)}
                      size="checkbox-sm"
                    />
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 4,
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#111",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {displayValue(measure)}
                </div>

                <div
                  className="d-flex justify-content-between align-items-start"
                  style={{ gap: 5, marginTop: 8 }}
                >
                  <span>vs {measure.diff_day ?? 0} ngày trước</span>
                  {renderTrend(measure)}
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
};

export { MeasureSelector };
