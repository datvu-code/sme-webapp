import React, { useMemo, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import dayjs from "dayjs";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { formatNumberToCurrency } from "../../../../../utils";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AdsDualAxisLineChart = ({
  selectedMeasure1,
  selectedMeasure2,
  primaryColor = "#1890ff",
  dataChart = [],
  loading = false,
}) => {
  const [hiddenKeys, setHiddenKeys] = useState([]);

  const chartData = useMemo(() => {
    if (!Array.isArray(dataChart)) return [];
    return dataChart;
  }, [dataChart]);

  const measureLines = useMemo(() => {
    const lines = [];
    if (selectedMeasure1) {
      lines.push(selectedMeasure1);
    }
    if (selectedMeasure2) {
      lines.push(selectedMeasure2);
    }
    return lines;
  }, [selectedMeasure1, selectedMeasure2]);

  const lineColorMap = useMemo(() => {
    const map = {};
    if (measureLines.length >= 1) {
      map[measureLines[0].code] = primaryColor;
    }
    if (measureLines.length >= 2) {
      map[measureLines[1].code] = "#ffc240";
    }
    return map;
  }, [measureLines, primaryColor]);

  const formatDate = (dateStr) => {
    if (typeof dateStr === "string" && /^\d{1,2}:\d{2}$/.test(dateStr)) {
      return dateStr;
    }

    const numValue = Number(dateStr);
    if (
      !isNaN(numValue) &&
      numValue >= 0 &&
      numValue <= 23 &&
      numValue % 1 === 0 &&
      String(dateStr).trim() === String(numValue)
    ) {
      return `${String(numValue).padStart(2, "0")}:00`;
    }

    const date = dayjs(dateStr);
    if (!date.isValid()) return dateStr;
    const month = date.month() + 1;
    const day = date.date();
    return `Thg ${month} ${day}`;
  };

  const formatTick = (num) => {
    const abs = Math.abs(num);

    if (abs >= 1_000_000_000)
      return (num / 1_000_000_000).toFixed(1).replace(/\.0$/, "") + "B";

    if (abs >= 1_000_000)
      return (num / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";

    if (abs >= 1_000) return (num / 1_000).toFixed(1).replace(/\.0$/, "") + "K";

    if (abs < 1) return num.toFixed(2).replace(/\.?0+$/, "");

    return num.toString();
  };

  const chartJsData = useMemo(() => {
    const visibleMeasures = measureLines.filter(
      (m) => !hiddenKeys.includes(m.code)
    );

    const datasets = visibleMeasures.map((measure, index) => {
      const data = chartData.map((d) => +d[measure.code] || 0);
      const yAxisID = index === 0 ? "y" : "y1";

      return {
        label: measure.label,
        data: data,
        borderColor: lineColorMap[measure.code],
        backgroundColor: lineColorMap[measure.code] + "1A", // Add opacity
        yAxisID: yAxisID,
        tension: 0,
        pointRadius: 3,
        pointHoverRadius: 6,
        pointBackgroundColor: "#fff",
        pointBorderColor: lineColorMap[measure.code],
        pointBorderWidth: 1.5,
        pointHoverBackgroundColor: lineColorMap[measure.code],
        pointHoverBorderColor: lineColorMap[measure.code],
        borderWidth: 2.5,
        measureCode: measure.code,
        measureSuffix: measure.suffix || "",
        measureUnit: measure.unit || "",
        datalabels: {
          display: false,
        }
      };
    });

    return {
      labels: chartData.map((d) => formatDate(d.label)),
      datasets: datasets,
    };
  }, [chartData, measureLines, hiddenKeys, lineColorMap]);

  const options = useMemo(() => {
    const visibleMeasures = measureLines.filter(
      (m) => !hiddenKeys.includes(m.code)
    );

    const leftMeasure = visibleMeasures[0];
    const rightMeasure = visibleMeasures[1];

    // Shared variable to store tick count
    let sharedTickCount = null;

    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false,
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          displayLabels: false,
          enabled: true,
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          titleColor: "#000",
          bodyColor: "#000",
          borderColor: "#ccc",
          borderWidth: 1,
          padding: 10,
          displayColors: true,
          callbacks: {
            title: function(context) {
              const labelIndex = context[0].dataIndex;
              const originalLabel = chartData[labelIndex]?.label;
              return formatDate(originalLabel);
            },
            label: function(context) {
              let label = context.dataset.label || "";
              if (label) {
                label += ": ";
              }
              const suffix = context.dataset.measureSuffix || "";
              const unit = context.dataset.measureUnit || "";
              
              // Multiply by 100 if unit is "%"
              let value = context.parsed.y;
              if (unit === "%") {
                value = value * 100;
              }
              
              label += formatNumberToCurrency(value);
              
              // Add suffix only if exists
              if (suffix) {
                label += " " + suffix;
              }
              
              return label;
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            font: {
              size: 11,
            },
            color: "#666",
          },
        },
        y: {
          type: "linear",
          display: !!leftMeasure,
          position: "left",
          beginAtZero: true,
          grace: "10%",
          title: {
            display: !!leftMeasure,
            text: leftMeasure?.label || "",
            font: {
              size: 12,
              weight: 700,
            },
            color: "#666",
          },
          grid: {
            color: "rgba(0, 0, 0, 0.05)",
          },
          ticks: {
            maxTicksLimit: 6,
            callback: function(value) {
              return formatTick(value);
            },
            color: "#666",
          },
          afterBuildTicks: function(axis) {
            if (!sharedTickCount) {
              sharedTickCount = axis.ticks.length;
            } else if (axis.ticks.length !== sharedTickCount) {
              // Adjust ticks to match the shared count
              const min = axis.min;
              const max = axis.max;
              const step = (max - min) / (sharedTickCount - 1);
              axis.ticks = Array.from({ length: sharedTickCount }, (_, i) => ({
                value: min + step * i,
              }));
            }
          },
        },
        y1: {
          type: "linear",
          display: !!rightMeasure,
          position: "right",
          beginAtZero: true,
          grace: "10%",
          title: {
            display: !!rightMeasure,
            text: rightMeasure?.label || "",
            font: {
              size: 12,
              weight: 700,
            },
            color: "#666",
          },
          grid: {
            drawOnChartArea: true,
          },
          ticks: {
            maxTicksLimit: 6,
            callback: function(value) {
              return formatTick(value);
            },
            color: "#666",
          },
          afterBuildTicks: function(axis) {
            if (!sharedTickCount) {
              sharedTickCount = axis.ticks.length;
            } else if (axis.ticks.length !== sharedTickCount) {
              const min = axis.min;
              const max = axis.max;
              const step = (max - min) / (sharedTickCount - 1);
              axis.ticks = Array.from({ length: sharedTickCount }, (_, i) => ({
                value: min + step * i,
              }));
            }
          },
        },
      },
    };
  }, [measureLines, hiddenKeys, chartData]);

  if (loading) {
    return (
      <div
        style={{
          width: "100%",
          height: 340,
          position: "relative",
          borderRadius: 8,
          padding: "16px",
        }}
      >
        <div style={{ marginBottom: 12 }}>
          <Skeleton height={20} width={120} style={{ marginBottom: 8 }} />
          <Skeleton height={20} width={100} />
        </div>
        <Skeleton height={300} />
      </div>
    );
  }

  if (!chartData?.length || measureLines.length === 0) {
    return (
      <div
        style={{
          width: "100%",
          height: 340,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#888",
          fontSize: 14,
        }}
      >
        Không có dữ liệu
      </div>
    );
  }

  return (
    <>
      {measureLines.length > 0 && (
        <div
          style={{
            display: "flex",
            gap: 16,
            marginBottom: 12,
            padding: "8px 12px",
            flexWrap: "wrap",
          }}
        >
          {measureLines.map((measure) => {
            const isHidden = hiddenKeys.includes(measure.code);
            return (
              <div
                key={measure.code}
                onClick={() => {
                  if (isHidden) {
                    setHiddenKeys(hiddenKeys.filter((k) => k !== measure.code));
                  } else {
                    setHiddenKeys([...hiddenKeys, measure.code]);
                  }
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                  opacity: isHidden ? 0.35 : 1,
                  userSelect: "none",
                  padding: "4px 8px",
                  borderRadius: 4,
                }}
              >
                <span
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    background: lineColorMap[measure.code],
                    marginRight: 8,
                    border: "2px solid #fff",
                    boxShadow: "0 0 0 1px rgba(0,0,0,0.1)",
                  }}
                />
                <span style={{ fontSize: 13, fontWeight: 500 }}>
                  {measure.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <div
        style={{
          width: "100%",
          height: 340,
          position: "relative",
          borderRadius: 8,
        }}
      >
        <Line data={chartJsData} options={options} />
      </div>
    </>
  );
};

export { AdsDualAxisLineChart };
