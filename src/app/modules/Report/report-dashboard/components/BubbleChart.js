import React, { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { useCubeQueryCustom } from "../../../../../utils/useCubeQueryCustom";
import { blueRange, formatBMK, generateColorRange } from "../helpers";

const D3BubbleChart = ({ cubeQuery, dimension, measures, title, widget, primaryColor }) => {
	const ref = useRef(null);
	const [size, setSize] = useState({ width: 0, height: 0 });

	const { data: dataCube, loading } = useCubeQueryCustom(cubeQuery);

	// === Auto resize observer ===
	useEffect(() => {
		if (!ref.current) return;
		const observer = new ResizeObserver(([entry]) => {
			setSize({
				width: entry.contentRect.width,
				height: entry.contentRect.height,
			});
		});
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, []);
	const measureList =
		widget?.measure_config?.map((m) => ({
			code: m?.code,
			label: m?.label || m.code,
			unit: m?.unit || '',
		})) || [];

	const getLabel = (code) => {
		return measureList.find((m) => m?.code === code)?.label || code;
	};
	const getUnit = (code) => {
		return measureList.find((m) => m?.code === code)?.unit || '';
	};
	// === Chuẩn hoá data theo dimension & measures ===
	const data = useMemo(() => {
		if (!dataCube?.data || !dimension || measures.length < 3) return [];

		return dataCube.data.map((d) => {
			const name = d[dimension];
			const [m1, m2, m3] = measures;

			const val1 = +d[m1]; // ví dụ: total_sales
			const val2 = +d[m2]; // ví dụ: total_cost
			const val3 = +d[m3]; // ví dụ: profit

			return {
				name,
				xValue: val1, // X trục — ví dụ: doanh thu
				yValue: val2, // Y trục — ví dụ: chi phí
				rValue: val3, // kích thước bong bóng — ví dụ: lợi nhuận
				formattedX: formatBMK(val1),
				formattedY: formatBMK(val2),
				formattedR: formatBMK(val3),
			};
		});
	}, [dataCube, dimension, measures]);

	useEffect(() => {
		if (!size.width || !size.height) return;

		d3.select(ref.current).selectAll("svg").remove();

		const margin = { top: 50, right: 50, bottom: 60, left: 80 };
		const width = size.width - margin.left - margin.right;
		const height = size.height - margin.top - margin.bottom;

		const svg = d3
			.select(ref.current)
			.append("svg")
			.attr("width", size.width)
			.attr("height", size.height)
			.append("g")
			.attr("transform", `translate(${margin.left},${margin.top})`);
		svg.append("text")
			.attr("x", width / 2)
			.attr("y", -20)
			.attr("text-anchor", "middle")
			.style("font-size", "14px")
			.style("font-weight", "bold")
			.text(title);

		if (loading) {
			return;
		}

		if (!data?.length) {
			svg.append("text")
				.attr("x", width / 2)
				.attr("y", height / 2)
				.attr("text-anchor", "middle")
				.attr("font-size", 12)
				.attr("fill", "#888")
				.text("Không có dữ liệu");
			return;
		}

		// === Scales ===
		const x = d3
			.scaleLinear()
			.domain([0, d3.max(data, (d) => d.xValue) * 1.1])
			.range([0, width]);

		const y = d3
			.scaleLinear()
			.domain([0, d3.max(data, (d) => d.yValue) * 1.1])
			.range([height, 0]);

		const r = d3
			.scaleSqrt()
			.domain([0, d3.max(data, (d) => d.rValue)])
			.range([10, 60]);

		const colorRange = generateColorRange(primaryColor, data?.length);
		const color = d3.scaleOrdinal().range(colorRange);

		// === Axes ===
		const xAxis = d3.axisBottom(x).tickFormat((d) => formatBMK(d));
		const yAxis = d3.axisLeft(y).tickFormat((d) => formatBMK(d));

		svg.append("g")
			.attr("transform", `translate(0,${height})`)
			.call(xAxis);
		//Vẽ title cho trục Ox
		svg.append("text")
			.attr("x", width / 2)
			.attr("y", height + 45)
			.attr("text-anchor", "middle")
			.style("font-size", "11px")
			.style("font-weight", "600")
			.text(`${getLabel(measures[0])} ${getUnit(measures[0])}`);

		svg.append("g").call(yAxis);

		//Vẽ title cho trục Oy
		svg.append("text")
			.attr("transform", "rotate(-90)")
			.attr("x", -height / 2)
			.attr("y", -60)
			.attr("text-anchor", "middle")
			.style("font-size", "11px")
			.style("font-weight", "600")
			.text(`${getLabel(measures[1])} ${getUnit(measures[1])}`);

		// === Mốc 0 cho trục Oy ===
		svg.append("line")
			.attr("x1", x(0))
			.attr("x2", x(0))
			.attr("y1", 0)
			.attr("y2", height)
			.attr("stroke", "#999")
			.attr("stroke-width", 1);

		// === Tooltip ===
		const tooltip = d3
			.select(ref.current)
			.append("div")
			.style("position", "absolute")
			.style("background", "white")
			.style("border", "1px solid #ccc")
			.style("border-radius", "8px")
			.style("padding", "8px 12px")
			.style("font-size", "11px")
			.style("box-shadow", "0 2px 8px rgba(0,0,0,0.15)")
			.style("pointer-events", "none")
			.style("opacity", 0);

		// === Bubbles ===
		svg.selectAll("circle")
			.data(data)
			.enter()
			.append("circle")
			.attr("cx", (d) => x(d.xValue))
			.attr("cy", (d) => y(d.yValue))
			.attr("r", (d) => r(d.rValue))
			.attr("fill", (d) => color(d.name))
			.attr("opacity", 0.8)
			.on("mouseover", (event, d) => {
				tooltip.transition().duration(150).style("opacity", 1);
				tooltip.html(`
					<b>${d.name}</b><br/>
					${getLabel(measures[0])}: ${d.formattedX}${getUnit(measures[0])}<br/>
					${getLabel(measures[1])}: ${d.formattedY}${getUnit(measures[1])}<br/>
					${getLabel(measures[2])}: ${d.formattedR}${getUnit(measures[2])}
				`);
			})
			.on("mousemove", (event) => {
				tooltip
					.style("left", `${event.offsetX + 10}px`)
					.style("top", `${event.offsetY - 40}px`);
			})
			.on("mouseout", () => tooltip.transition().duration(150).style("opacity", 0));

		// === Labels ===
		svg.selectAll(".label")
			.data(data)
			.enter()
			.append("text")
			.attr("x", (d) => x(d.xValue))
			.attr("y", (d) => y(d.yValue))
			.attr("text-anchor", "middle")
			.attr("dy", ".35em")
			.style("font-size", "10px")
			.text((d) => d.name);

		// === Title ===
		
	}, [data, size, loading]);

	return (
		<div style={{ width: "100%", height: "100%", position: "relative" }}>
			<div ref={ref} style={{ width: "100%", height: "100%", position: "relative" }} />
			{loading && (
				<div
					style={{
						position: "absolute",
						inset: 0,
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
	);
};

export default D3BubbleChart;
