import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { useCubeQueryCustom } from "../../../../../utils/useCubeQueryCustom";
import { generateColorRange } from "../helpers";

const D3PieChart = ({ cubeQuery, dimension, measures, title, widget, primaryColor }) => {
	const ref = useRef(null);
	const [size, setSize] = useState({ width: 0, height: 0 });

	const measureUnitMap = React.useMemo(() => {
		const map = {};
		widget?.measure_config?.forEach((m) => {
			map[m.key] = m.unit;
		});
		return map;
	}, [widget]);

	const { data: dataCube, loading } = useCubeQueryCustom(cubeQuery);

	const colorScale = React.useMemo(() => {
		if (!dataCube?.data?.length) return () => primaryColor;
		const colorRange = generateColorRange(primaryColor, dataCube.data.length);
		return d3.scaleLinear()
			.domain([0, dataCube.data.length - 1])
			.range(colorRange)
			.interpolate(d3.interpolateRgb);
	}, [dataCube, primaryColor]);


	const data = React.useMemo(() => {
		if (!dataCube?.data?.length) return [];
		return dataCube.data.map((d, index) => ({
			label: d[dimension],
			value: Number(d[measures]),
			color: colorScale(index),
			unit: measureUnitMap[measures] ?? "",
			alias: widget?.measureConfigs?.find((x) => x.key === measures)?.name ?? measures,
		}));
	}, [dataCube, colorScale, measureUnitMap, measures]);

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

	// Draw chart
	useEffect(() => {
		if (!ref.current || size.width === 0) return;

		const container = d3.select(ref.current);
		container.selectAll("*").remove();

		const { width, height } = size;
		const legendWidth = 140;
		const radius = Math.min(width - legendWidth, height) / 2 - 30;

		const svg = container
			.append("svg")
			.attr("width", width)
			.attr("height", height)
			.append("g")
			.attr("transform", `translate(${width / 2}, ${height / 2})`);

		// Title
		svg.append("text")
			.attr("x", 0)
			.attr("y", -radius)
			.attr("text-anchor", "middle")
			.attr("font-size", 14)
			.attr("font-weight", 600)
			.text(title);

		if (loading) return;

		if (!data?.length) {
			svg.append("text")
				.attr("text-anchor", "middle")
				.attr("font-size", 12)
				.text("Không có dữ liệu");
			return;
		}

		// ===== Legend =====
		const legend = svg
			.append("g")
			.attr("class", "legend")
			.attr("transform", `translate(${radius + 30}, ${-radius})`);

		const legendItemHeight = 18;

		const legendItem = legend
			.selectAll(".legend-item")
			.data(data)
			.enter()
			.append("g")
			.attr("class", "legend-item")
			.attr("transform", (_, i) => `translate(0, ${i * legendItemHeight})`);
		legendItem
			.append("rect")
			.attr("width", 10)
			.attr("height", 10)
			.attr("rx", 2)
			.attr("fill", (d) => d.color);
		legendItem
			.append("text")
			.attr("x", 14)
			.attr("y", 9)
			.attr("font-size", 11)
			.attr("fill", "#333")
			.text((d) =>
			  `${d.label}: ${
				d.unit === "%"
				  ? (d.value * 100).toLocaleString()
				  : d.value.toLocaleString()
			  }${d.unit}`
			);
		  
		legendItem
			.on("mouseover", (_, d) => {
			  svg.selectAll("path")
				.attr("opacity", (p) => (p.data.label === d.label ? 1 : 0.3));
			})
			.on("mouseout", () => {
			  svg.selectAll("path").attr("opacity", 1);
			});
		  

		// Pie generator
		const pie = d3
			.pie()
			.sort(null)
			.value((d) => d.value);

		// Arc
		const arc = d3
			.arc()
			.innerRadius(radius * 0.5)
			.outerRadius(radius * 0.9);

		// Tooltip
		const tooltip = d3
			.select(ref.current)
			.append("div")
			.style("position", "absolute")
			.style("background", "rgba(255,255,255,0.95)")
			.style("border", "1px solid #ddd")
			.style("border-radius", "6px")
			.style("padding", "6px 10px")
			.style("font-size", "11px")
			.style("pointer-events", "none")
			.style("opacity", 0);

		const arcs = svg
			.selectAll("arc")
			.data(pie(data))
			.enter()
			.append("g");

		// Slices
		arcs.append("path")
			.attr("d", arc)
			.attr("fill", (d) => d.data.color)
			.attr("stroke", "#fff")
			.attr("stroke-width", 2)
			.on("mouseover", function(event, d) {
				tooltip.style("opacity", 1).html(
					`<b>${d.data.alias}</b><br/>
                    ${d.data.label}: ${d.data.unit == '%' ? (d.data.value*100).toLocaleString() : d.data.value.toLocaleString()}${d.data.unit}`
				);
				d3.select(this)
					.transition()
					.duration(150)
					.attr("transform", "scale(1.07)");
			})
			.on("mousemove", function(event) {
				tooltip.style("left", event.offsetX + 12 + "px").style("top", event.offsetY - 30 + "px");
			})
			.on("mouseout", function() {
				tooltip.style("opacity", 0);
				d3.select(this)
					.transition()
					.duration(150)
					.attr("transform", "scale(1)");
			});

		// Percentage Label
		const total = d3.sum(data, (d) => d.value);
		const labelArc = d3
			.arc()
			.innerRadius(radius * 0.7)
			.outerRadius(radius * 0.7);

		svg.selectAll(".slice-label")
			.data(pie(data))
			.enter()
			.append("text")
			.attr("class", "slice-label")
			.attr("transform", (d) => `translate(${labelArc.centroid(d)})`)
			.attr("text-anchor", "middle")
			.attr("font-size", "10px")
			.attr("font-weight", 600)
			.attr("fill", '#fff') 
			.text((d) => `${Math.round((d.data.value / total) * 100)}%`);
	}, [data, size, loading]);

	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				position: "relative",
				borderRadius: 12,
				padding: 12,
			}}
		>
			<div
				ref={ref}
				style={{
					width: "100%",
					height: "100%",
					position: "relative",
				}}
			/>
			{loading && (
				<div
					style={{
						position: "absolute",
						inset: 12,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						pointerEvents: "none",
						background: "rgba(255,255,255,0.5)",
						borderRadius: 12,
					}}
				>
					<span className="spinner spinner-primary" />
				</div>
			)}
		</div>
	);
};

export default D3PieChart;
