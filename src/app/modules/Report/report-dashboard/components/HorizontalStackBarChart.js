import React, { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3";
import { useCubeQueryCustom } from "../../../../../utils/useCubeQueryCustom";
import { blueRange, formatBMK } from "../helpers";

const D3DoubleHorizontalStackBar = ({ title = "Double Horizontal Stack Bar", cubeQuery, dimension }) => {
	const ref = useRef(null);
	const [size, setSize] = useState({ width: 0, height: 0 });
	const { data: dataCube, loading } = useCubeQueryCustom(cubeQuery);

	// === Chuẩn hoá data ===
	const data = useMemo(() => {
		if (!dataCube?.data?.length) return [];
		const measureKeys = cubeQuery?.measures?.length > 0 ? cubeQuery.measures : Object.keys(dataCube.data[0]).filter((k) => k !== dimension);
		// Giả sử measureKeys = [g1_m1, g1_m2, g2_m1, g2_m2]
		return dataCube.data.map(item => {
			return {
				label: item[dimension],
				group1: [Number(item[measureKeys[0]]), Number(item[measureKeys[1]])],
				group2: [Number(item[measureKeys[2]]), Number(item[measureKeys[3]])]
			};
		});
	}, [dataCube, dimension, cubeQuery]);

	// === Resize observer ===
	useEffect(() => {
		if (!ref.current) return;
		const observer = new ResizeObserver(([entry]) => {
			setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
		});
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		if (!size.width || !size.height || !data.length) return;

		const svgContainer = d3.select(ref.current);
		svgContainer.selectAll("*").remove();

		const margin = { top: 60, right: 30, bottom: 40, left: 120 };
		const width = size.width - margin.left - margin.right;
		const height = size.height - margin.top - margin.bottom;

		const svg = svgContainer.append("svg")
			.attr("width", size.width)
			.attr("height", size.height)
			.append("g")
			.attr("transform", `translate(${margin.left},${margin.top})`);

		// === Title ===
		svg.append("text")
			.attr("x", width / 2)
			.attr("y", -20)
			.attr("text-anchor", "middle")
			.style("font-size", 16)
			.style("font-weight", "bold")
			.text(title);

		const y = d3.scaleBand()
			.domain(data.map(d => d.label))
			.range([0, height])
			.padding(0.2);

		const x = d3.scaleLinear()
			.domain([0, d3.max(data, d => d3.sum(d.group1) + d3.sum(d.group2)) * 1.1])
			.range([0, width]);

		const color = d3.scaleOrdinal().range(blueRange);

		// === Axes ===
		svg.append("g").call(d3.axisLeft(y));
		svg.append("g")
			.attr("transform", `translate(0,${height})`)
			.call(d3.axisBottom(x).ticks(6).tickFormat(formatBMK));

		// === Tooltip ===
		const tooltip = d3.select(ref.current)
			.append("div")
			.style("position", "absolute")
			.style("background", "white")
			.style("border", "1px solid #ccc")
			.style("border-radius", "6px")
			.style("padding", "6px 10px")
			.style("font-size", "13px")
			.style("pointer-events", "none")
			.style("opacity", 0);

		// === Draw bars group1 ===
		svg.selectAll(".bar-group1")
			.data(data)
			.enter()
			.append("g")
			.attr("transform", d => `translate(0,${y(d.label)})`)
			.each(function(d) {
				let xOffset = 0;
				d.group1.forEach((val, i) => {
					d3.select(this)
						.append("rect")
						.attr("x", x(xOffset))
						.attr("y", 0)
						.attr("height", y.bandwidth()/2 - 2)
						.attr("width", x(val))
						.attr("fill", color(i))
						.on("mouseover", (event) => {
							tooltip.transition().duration(150).style("opacity",1);
							tooltip.html(`<b>Group1 - ${i}</b><br/>${d.label}: ${formatBMK(val)}`)
								.style("left", event.offsetX + 12 + "px")
								.style("top", event.offsetY - 30 + "px");
						})
						.on("mousemove", (event) => {
							tooltip.style("left", event.offsetX + 12 + "px")
								.style("top", event.offsetY - 30 + "px");
						})
						.on("mouseout", () => tooltip.transition().duration(150).style("opacity",0));
					xOffset += val;
				});
			});

		// === Draw bars group2 ===
		svg.selectAll(".bar-group2")
			.data(data)
			.enter()
			.append("g")
			.attr("transform", d => `translate(0,${y(d.label) + y.bandwidth()/2})`)
			.each(function(d) {
				let xOffset = 0;
				d.group2.forEach((val, i) => {
					d3.select(this)
						.append("rect")
						.attr("x", x(xOffset))
						.attr("y", 0)
						.attr("height", y.bandwidth()/2 - 2)
						.attr("width", x(val))
						.attr("fill", color(i + d.group1.length))
						.on("mouseover", (event) => {
							tooltip.transition().duration(150).style("opacity",1);
							tooltip.html(`<b>Group2 - ${i}</b><br/>${d.label}: ${formatBMK(val)}`)
								.style("left", event.offsetX + 12 + "px")
								.style("top", event.offsetY - 30 + "px");
						})
						.on("mousemove", (event) => {
							tooltip.style("left", event.offsetX + 12 + "px")
								.style("top", event.offsetY - 30 + "px");
						})
						.on("mouseout", () => tooltip.transition().duration(150).style("opacity",0));
					xOffset += val;
				});
			});

	}, [data, size, title]);

	return (
		<div style={{ width: "100%", height: "100%", position: "relative" }}>
			<div ref={ref} style={{ width: "100%", height: "100%" }} />
			{loading && (
				<div
					style={{
						position: "absolute",
						top: "50%",
						left: "50%",
						transform: "translate(-50%, -50%)",
						pointerEvents: "none",
					}}
				>
					<span className="spinner spinner-primary" />
				</div>
			)}
			{!loading && !data.length && (
				<div
					style={{
						position: "absolute",
						top: "50%",
						left: "50%",
						transform: "translate(-50%, -50%)",
						color: "#888",
						fontSize: 12,
						pointerEvents: "none",
					}}
				>
					Không có dữ liệu
				</div>
			)}
		</div>
	);
};

export default D3DoubleHorizontalStackBar;
