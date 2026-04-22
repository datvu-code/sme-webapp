import React, { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { useCubeQueryCustom } from "../../../../../utils/useCubeQueryCustom";
import { formatNumberToCurrency } from "../../../../../utils";
import { blueRange, formatTimeLabel, generateColorRange, lightenColor } from "../helpers";
const formatBMK = (num) => {
	if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1).replace(/\.0$/, "") + "B";
	if (num >= 1_000_000) return (num / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
	if (num >= 1_000) return (num / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
	return num;
};

const D3LineChart = ({ title = "Biểu đồ", cubeQuery, dimension, widget, primaryColor }) => {
	const ref = useRef(null);
	const [size, setSize] = useState({ width: 0, height: 0 });

	const { data: dataCube, loading, error } = useCubeQueryCustom(cubeQuery);

	const measureList = useMemo(() => {
		return widget?.measure_config?.length
			? widget.measure_config // [{ code, label }]
			: (cubeQuery?.measures || []).map((m) => ({ code: m, label: m, unit: "" }));
	}, [widget, cubeQuery]);

	const timeDimensionConfig = cubeQuery?.timeDimensions?.[0];
	const timeKey = timeDimensionConfig?.dimension;
	const granularity = timeDimensionConfig?.granularity;

	const dataTable = useMemo(() => {
		if (!dataCube?.data?.length) return [];

		return dataCube.data.map((item) => {
			const rawLabel = item[dimension];

			const label = !!timeKey
				? formatTimeLabel(rawLabel, granularity)
				: rawLabel;
			const row = { label };

			measureList.forEach((m) => {
				row[m.code] = Number(item[m.code]);
			});

			return row;
		});
	}, [dataCube, dimension, measureList, timeKey, granularity]);

	const measureColorMap = useMemo(() => {
		const map = {};
		if (!widget?.measure_config) return map;

		const measures = widget.measure_config;
		const pastMeasures = measures.filter((m) => m.code.includes("_last"));
		const planMeasures = measures.filter((m) => m.code.includes("_plan"));
		const normalMeasures = measures.filter((m) => !m.code.includes("_plan") && !m.code.includes("_last"));

		const colorRange = generateColorRange(primaryColor, normalMeasures.length);

		normalMeasures.forEach((m, idx) => {
			map[m.code] = colorRange[idx];
		});

		pastMeasures.forEach((m) => {
			map[m.code] = "#DEE0E3";
		});

		planMeasures.forEach((m) => {
			const baseCode = m.code.replace(/_plan$/, "");
			const baseColor = map[baseCode] || primaryColor;
			map[m.code] = lightenColor(baseColor);
		});

		return map;
	}, [widget, primaryColor]);

	const getLabel = (code) => {
		return measureList.find((m) => m.code === code)?.label || code;
	};

	const getUnit = (code) => {
		return measureList.find((m) => m.code === code)?.unit || "";
	};
	
	useEffect(() => {
		if (!ref.current) return;
		const observer = new ResizeObserver(([entry]) => {
			const { width, height } = entry.contentRect;
			setSize({ width, height });
		});
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		if (!ref.current || size.width === 0) return;

		const svgContainer = d3.select(ref.current);
		svgContainer.selectAll("*").remove();

		const { width, height } = size;
		const margin = { top: 60, right: 40, bottom: 30, left: 40 };

		const svg = svgContainer
			.append("svg")
			.attr("width", width)
			.attr("height", height);

		// Title
		svg.append("text")
			.attr("x", width / 2)
			.attr("y", 25)
			.attr("text-anchor", "middle")
			.attr("font-size", 14)
			.attr("font-weight", "600")
			.attr("fill", "#333")
			.text(title);

		if (loading) return;

		if (!dataTable?.length) {
			svg.append("text")
				.attr("x", width / 2)
				.attr("y", height / 2)
				.attr("text-anchor", "middle")
				.attr("font-size", 12)
				.attr("fill", "#888")
				.text("Không có dữ liệu");
			return;
		}
		const keys = measureList.map((m) => m.code);
		// Scales
		const x = d3
			.scalePoint()
			.domain(dataTable.map((d) => d.label))
			.range([margin.left, width - margin.right]);

		const y = d3
			.scaleLinear()
			.domain([0, d3.max(dataTable, (d) => Math.max(...keys.map((key) => +d[key] || 0)))])
			.nice()
			.range([height - margin.bottom, margin.top]);

		const line = d3
			.line()
			.x((d) => x(d.label))
			.y((d) => y(d.value))
			.curve(d3.curveCatmullRom.alpha(0.5));

		// Axes
		const totalTicks = dataTable.length;
		const approxMaxTicks = Math.floor(width / 80); // 1 nhãn mỗi 80px
		const skip = Math.ceil(totalTicks / approxMaxTicks);
		const xAxis = d3
			.axisBottom(x)
			.tickValues(dataTable.map((d, i) => (i % skip === 0 ? d.label : null)).filter(Boolean))
			.tickFormat((d) => {
				const str = d?.toString?.() || "";
				return str.length > 10 ? str.slice(0, 10) + "…" : str;
			})
			.tickSizeOuter(0);

		svg.append("g")
			.attr("transform", `translate(0,${height - margin.bottom})`)
			.call(xAxis)
			.selectAll("text")
			.attr("font-size", 9)
			.attr("text-anchor", "middle");

		svg.append("g")
			.attr("transform", `translate(${margin.left},0)`)
			.call(
				d3
					.axisLeft(y)
					.ticks(height / 40)
					.tickFormat(formatBMK)
			)
			.call((g) => g.select(".domain").remove())
			.call((g) =>
				g
					.selectAll(".tick line")
					.clone()
					.attr("x2", width - margin.left - margin.right)
					.attr("stroke-opacity", 0.05)
			);

		// Tooltip
		const tooltip = d3
			.select(ref.current)
			.append("div")
			.style("position", "absolute")
			.style("background", "rgba(255,255,255,0.95)")
			.style("border", "1px solid #ccc")
			.style("border-radius", "6px")
			.style("padding", "6px 10px")
			.style("font-size", "11px")
			.style("pointer-events", "none")
			.style("box-shadow", "0 2px 6px rgba(0,0,0,0.1)")
			.style("opacity", 0);

		// Draw lines
		keys.forEach((key) => {
			const lineData = dataTable.map((d) => ({ label: d.label, value: d[key] }));

			// Vùng mờ nhẹ bên dưới line
			const area = d3
				.area()
				.x((d) => x(d.label))
				.y0(y(0))
				.y1((d) => y(d.value))
				.curve(d3.curveCatmullRom.alpha(0.5));

			svg.append("path")
				.datum(lineData)
				.attr("fill", measureColorMap[key])
				.attr("fill-opacity", 0.1)
				.attr("d", area)
				.style("pointer-events", "none");

			// Line chính
			svg.append("path")
				.datum(lineData)
				.attr("fill", "none")
				.attr("stroke", measureColorMap[key])
				.attr("stroke-width", 2.5)
				.attr("d", line);

			// Dots
			svg.selectAll(`.dot-${key}`)
				.data(lineData)
				.enter()
				.append("circle")
				.attr("class", `dot-${key}`)
				.attr("cx", (d) => x(d.label))
				.attr("cy", (d) => y(d.value))
				.attr("r", 3)
				.attr("fill", "#fff")
				.attr("stroke", measureColorMap[key])
				.attr("stroke-width", 1.5)
				.style("cursor", "pointer")
				.on("mouseover", function(event, d) {
					d3.select(this)
						.transition()
						.duration(100)
						.attr("r", 6)
						.attr("fill", measureColorMap[key]);

					tooltip
						.style("opacity", 1)
						.html(
							`
							<b>${getLabel(key)}</b><br/>
							${d.label}: ${getUnit(key) == '%' ? formatNumberToCurrency(d.value*100) : formatNumberToCurrency(d.value)}${getUnit(key)}<br/>
						`
						)
						.style("left", event.offsetX + 12 + "px")
						.style("top", event.offsetY - 28 + "px");
				})
				.on("mousemove", function(event) {
					tooltip.style("left", event.offsetX + 12 + "px").style("top", event.offsetY - 28 + "px");
				})
				.on("mouseout", function() {
					d3.select(this)
						.transition()
						.duration(150)
						.attr("r", 3)
						.attr("fill", "#fff");
					tooltip.style("opacity", 0);
				});
		});
	}, [dataTable, size, title, loading]);

	return (
		<>
			<div
				style={{
					width: "100%",
					height: "90%",
					position: "relative",
					// background: "linear-gradient(180deg,#f8fbff 0%,#eef3ff 100%)",
					borderRadius: 8,
					padding: 8,
				}}
			>
				<div ref={ref} style={{ width: "100%", height: "100%", position: "relative" }} />
				{loading && (
					<div
						style={{
							position: "absolute",
							inset: 8,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							pointerEvents: "none",
							background: "rgba(255,255,255,0.5)",
							borderRadius: 8,
						}}
					>
						<span className="spinner spinner-primary" />
					</div>
				)}
			</div>
			<div style={{ display: "flex", gap: 12, marginBottom: 6, flexWrap: "wrap" }}>
				{measureList.map((m, idx) => {
					return (
						<div
							key={m.code}
							style={{
								display: "flex",
								alignItems: "center",
								cursor: "pointer",
								opacity: 1,
								userSelect: "none",
							}}
						>
							<span
								style={{
									width: 12,
									height: 12,
									borderRadius: 3,
									background: measureColorMap[m.code],
									marginRight: 6,
								}}
							/>
							<span style={{ fontSize: 11 }}>{m?.label || m?.code}</span>
						</div>
					);
				})}
			</div>
		</>
	);
};

export default D3LineChart;
