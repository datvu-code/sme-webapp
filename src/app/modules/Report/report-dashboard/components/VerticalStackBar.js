import React, { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3";
import { useCubeQueryCustom } from "../../../../../utils/useCubeQueryCustom";
import { blueRange, generateColorRange, lightenColor } from "../helpers";

const formatBMK = (value) => {
	if (Math.abs(value) >= 1_000_000_000) return (value / 1e9).toFixed(1) + "B";
	if (Math.abs(value) >= 1_000_000) return (value / 1e6).toFixed(1) + "M";
	if (Math.abs(value) >= 1_000) return (value / 1e3).toFixed(1) + "K";
	return value;
};

const D3StackedBarChart = ({ title, cubeQuery, dimension, widget, primaryColor }) => {
	const ref = useRef(null);
	const [size, setSize] = useState({ width: 0, height: 0 });

	const { data: dataCube, loading } = useCubeQueryCustom(cubeQuery);

	const measureKeys = widget?.config?.measures?.length ? widget.config.measures : cubeQuery?.measures;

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

	const measureLabelMap = useMemo(() => {
		const map = {};
		widget?.measure_config?.forEach(m => {
			map[m.code] = m.label;
		});
		return map;
	}, [widget]);

	const measureUnitMap = useMemo(() => {
		const map = {};
		widget?.measure_config?.forEach(m => {
			map[m.code] = m?.unit || '';
		});
		return map;
	}, [widget]);

	const data = useMemo(() => {
		if (!dataCube?.data?.length) return [];

		return dataCube.data.map((row) => {
			const obj = { label: row[dimension] };
			measureKeys.forEach((m) => (obj[m] = Number(row[m] || 0)));
			return obj;
		});
	}, [dataCube, dimension, measureKeys]);

	useEffect(() => {
		if (!ref.current) return;
		const obs = new ResizeObserver(([entry]) => {
			setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
		});
		obs.observe(ref.current);
		return () => obs.disconnect();
	}, []);

	useEffect(() => {
		if (!size.width) return;

		const svgRoot = d3.select(ref.current);
		svgRoot.selectAll("*").remove();

		const { width, height } = size;

		const margin = { top: 55, right: 30, bottom: 60, left: 70 };

		const svg = svgRoot
			.append("svg")
			.attr("width", width)
			.attr("height", height);

		// === TITLE ===
		svg.append("text")
			.attr("x", width / 2)
			.attr("y", 25)
			.attr("text-anchor", "middle")
			.attr("font-size", 14)
			.attr("font-weight", "600")
			.text(title || "");

		if (loading) {
			return;
		}

		if (!data.length) {
			svg.append("text")
				.attr("x", width / 2)
				.attr("y", height / 2)
				.attr("text-anchor", "middle")
				.attr("fill", "#888")
				.text("Không có dữ liệu");
			return;
		}

		// === STACK ===
		const stack = d3.stack().keys(measureKeys);
		const stackedData = stack(data);

		// === SCALE ===
		const x = d3
			.scaleBand()
			.domain(data.map((d) => d.label))
			.range([margin.left, width - margin.right])
			.padding(0.22);

		const y = d3
			.scaleLinear()
			.domain([0, d3.max(data, (d) => d3.sum(measureKeys, (k) => d[k]))])
			.nice()
			.range([height - margin.bottom, margin.top]);

		// === COLORS ===
		const color = d3
			.scaleOrdinal()
			.domain(Object.keys(measureColorMap))
			.range(Object.values(measureColorMap));

		// === AXIS ===
		svg.append("g")
			.attr("transform", `translate(0,${height - margin.bottom})`)
			.call(d3.axisBottom(x).tickFormat((d) => (d?.length > 12 ? d.slice(0, 12) + "…" : d)))
			.selectAll("text")
			.attr("font-size", 9)
			.attr("dy", "1em");

		svg.append("g")
			.attr("transform", `translate(${margin.left},0)`)
			.call(
				d3
					.axisLeft(y)
					.ticks(6)
					.tickFormat(formatBMK)
			)
			.selectAll("text")
			.attr("font-size", 9);

		// === TOOLTIP ===
		const tooltip = svgRoot
			.append("div")
			.style("position", "absolute")
			.style("padding", "6px 10px")
			.style("background", "white")
			.style("border", "1px solid #ddd")
			.style("border-radius", "5px")
			.style("font-size", "11px")
			.style("opacity", 0)
			.style("pointer-events", "none");

		// === STACKED BARS ===
		const layer = svg
			.selectAll("g.layer")
			.data(stackedData)
			.enter()
			.append("g")
			.attr("fill", (d) => color(d.key));

		layer
			.selectAll("rect")
			.data((d) => d.map((v) => ({ ...v, key: d.key })))
			.enter()
			.append("rect")
			.attr("x", (d) => x(d.data.label))
			.attr("y", (d) => y(d[0]))
			.attr("height", 0)
			.attr("width", x.bandwidth())
			.transition()
			.duration(600)
			.attr("y", (d) => y(d[1]))
			.attr("height", (d) => y(d[0]) - y(d[1]));

		// === HOVER EVENTS ===
		svg.selectAll("rect")
			.on("mouseover", function(event, d) {
				d3.select(this).attr("opacity", 0.8);
				const label = measureLabelMap[d.key] || d.key;
				tooltip
					.style("opacity", 1)
					.html(`<b>${label}</b><br/>${measureUnitMap[d.key] == '%' ? formatBMK(d.data[d.key]*100) : formatBMK(d.data[d.key])}${measureUnitMap[d.key]}`)
					.style("left", event.offsetX + 12 + "px")
					.style("top", event.offsetY - 28 + "px");
			})
			.on("mousemove", (event) => {
				tooltip.style("left", event.offsetX + 12 + "px").style("top", event.offsetY - 28 + "px");
			})
			.on("mouseout", function() {
				d3.select(this).attr("opacity", 1);
				tooltip.style("opacity", 0);
			});


		const legendY = height - margin.bottom + 25; // vị trí legend dưới

		const legend = svg
			.append("g")
			.attr("transform", `translate(${margin.left}, ${legendY})`);

		let xPos = 0;
		let yPos = 0;
		const itemPadding = 12;
		const maxLegendWidth = width - margin.left - margin.right;

		measureKeys.forEach((key) => {
			const label = measureLabelMap[key] || key;

			const temp = legend.append("g");
			temp.append("rect").attr("width", 12).attr("height", 12);
			temp.append("text").attr("x", 18).attr("y", 10).text(label).attr("font-size", 10);

			const box = temp.node().getBBox();
			const itemWidth = box.width + itemPadding;

			if (xPos + itemWidth > maxLegendWidth) {
				xPos = 0;
				yPos += 20; 
			}

			const item = legend.append("g").attr("transform", `translate(${xPos}, ${yPos})`);

			item.append("rect")
				.attr("width", 12)
				.attr("height", 12)
				.attr("fill", measureColorMap[key]);

			item.append("text")
				.attr("x", 18)
				.attr("y", 10)
				.attr("font-size", 10)
				.attr("fill", "#333")
				.text(label);

			xPos += itemWidth;
			temp.remove();
		});
	}, [size, data, measureKeys, title, measureLabelMap, measureUnitMap, loading]);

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
					}}
				>
					<span className="spinner spinner-primary" />
				</div>
			)}
		</div>
	);
};

export default D3StackedBarChart;
