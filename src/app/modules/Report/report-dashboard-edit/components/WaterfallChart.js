import React, { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { formatBMK } from "../helpers";
import { useCubeQueryCustom } from "../../../../../utils/useCubeQueryCustom";
import { omit } from "lodash";

const hexToRgba = (hex, alpha = 1) => {
	const r = parseInt(hex.slice(1, 3), 16);
	const g = parseInt(hex.slice(3, 5), 16);
	const b = parseInt(hex.slice(5, 7), 16);
	return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};  

const D3WaterfallChart = ({cubeQuery, widget, measures, title = 'Biểu đồ', primaryColor}) => {
	const ref = useRef(null);
	const [size, setSize] = useState({ width: 0, height: 0 });
	
	const { data: dataCube, loading } = useCubeQueryCustom(omit(cubeQuery, ['dimensions']));
	const measureLabelMap = useMemo(() => {
		const map = {};
		widget?.measure_config?.forEach(m => {
			map[m?.code] = m?.label;
		});
		return map;
	}, [widget]);

	const data = React.useMemo(() => {
		if (!dataCube?.data?.length) return [];
	  
		const first = dataCube.data[0];
		// Lọc measure thôi
		const measureKeys = Object.keys(first).filter((k) =>
			measures.some((m) => m == k)
		);
		
		const revenueEntry = measureKeys.find((e) => e.includes("revenue"));
		const revenueValue = revenueEntry ? first[revenueEntry] : 0;

		// Lợi nhuận: measure có total_profit
		const profitEntry = measureKeys.find((e) => e.includes("profit"));
		const profitValue = profitEntry ? first[profitEntry] : 0;

		//  Các chi phí khác (âm)
		const costEntries = measureKeys
			.filter(
				(e) => e !== revenueEntry && e !== profitEntry
			)

		// Kết hợp
		const result = [
			{ name: measureLabelMap?.[revenueEntry] || revenueEntry, value: Math.abs(revenueValue) },
			...costEntries?.map(item => ({
				name: measureLabelMap?.[item] || item,
				value: -Math.abs(Number(first[item] || 0))
			})),
			{ name: measureLabelMap?.[profitEntry] || profitEntry, value: -Math.abs(profitValue) },
		];
		return result;
	}, [dataCube, measures, measureLabelMap]);

	const legendData = useMemo(() => {
		if (!data?.length) return [];
	  
		return data.map((d, i) => ({
		  key: d.name,
		  label: d.name,
		  color:
			i === 0
			  ? primaryColor
			  : i === data.length - 1
			  ? hexToRgba(primaryColor, 0.8)
			  : hexToRgba(primaryColor, 0.45), // Cost
		}));
	}, [data, primaryColor]);	  
	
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
		if (!ref.current || size.width === 0 || size.height === 0) return;

		// Clear old chart
		d3.select(ref.current)
			.selectAll("*")
			.remove();
		const LEGEND_HEIGHT = 60;
		const margin = { 
			top: 40, 
			right: 60, 
			bottom: 40 + LEGEND_HEIGHT, 
			left: 80 
		};
		const width = size.width - margin.left - margin.right;
		const height = size.height - margin.top - margin.bottom;

		const svg = d3
			.select(ref.current)
			.append("svg")
			.attr("width", width + margin.left + margin.right)
			.attr("height", height + margin.top + margin.bottom)
			.append("g")
			.attr("transform", `translate(${margin.left},${margin.top})`);
		svg.append("text")
			.attr("x", 0)
			.attr("y", -20)
			.attr("font-size", "14px")
			.attr("font-weight", "bold")
			.attr("fill", "#333")
			.text(title);

		if (loading) return;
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

		// === Chuẩn bị dữ liệu ===
		const totalRevenue = data[0]?.value;
		let cumulative = 0;

		const formattedData = data.map((d, i) => {
			const start = cumulative;
			cumulative += d.value;
			const end = cumulative;
			const percent = (Math.abs(d.value) / totalRevenue) * 100;
			return { ...d, start, end, percent };
		});

		const minY = d3.min(formattedData, (d) => Math.min(d.start, d.end));
		const maxY = d3.max(formattedData, (d) => Math.max(d.start, d.end));

		const x = d3
			.scaleBand()
			.domain(formattedData.map((d) => d.name))
			.range([0, width])
			.padding(0.4);

		const y = d3
			.scaleLinear()
			.domain([0, maxY * 1.1])
			.range([height, 0]);

		// === Trục ===
		svg.append("g")
				.attr("transform", `translate(0,${height})`)
				.call(d3.axisBottom(x))
				.selectAll("text")
				.text((d) => d?.length > 6 ? d?.slice(0, 6) + "…" : d)
				.attr("font-size", "10px")
				.attr("text-anchor", "middle");

		svg.append("g").call(
			d3
				.axisLeft(y)
				.ticks(6)
				.tickFormat((d) => d3.format(",")(d))
		);

		// === Cột ===
		svg.selectAll(".bar")
			.data(formattedData)
			.enter()
			.append("rect")
			.attr("x", (d) => x(d.name))
			.attr("y", (d) => y(Math.max(d.start, d.end)))
			.attr("height", (d) => Math.abs(y(d.start) - y(d.end)))
			.attr("width", x.bandwidth())
			.attr(
				"fill",
				(d, i) =>
					i === 0
					? primaryColor
					: i === data.length - 1
					? hexToRgba(primaryColor, 0.8)
					: hexToRgba(primaryColor, 0.45),
					)
			.attr("rx", 3);

		// === Đường nối giữa các cột ===
		svg.selectAll(".connector")
			.data(formattedData.slice(1))
			.enter()
			.append("line")
			.attr("x1", (d, i) => x(formattedData[i].name) + x.bandwidth())
			.attr("x2", (d) => x(d.name))
			.attr("y1", (d, i) => y(formattedData[i].end))
			.attr("y2", (d) => y(d.start))
			.attr("stroke", "#999")
			.attr("stroke-dasharray", "3,3");

		// === Nhãn số tiền (phía trên mỗi cột) ===
		svg.selectAll(".label-value")
			.data(formattedData)
			.enter()
			.append("text")
			.attr("x", (d) => x(d.name) + x.bandwidth() / 2)
			.attr("y", (d) => y(Math.max(d.start, d.end)) - 5)
			.attr("text-anchor", "middle")
			.attr("fill", "#0D47A1")
			.attr("font-size", "10px")
			.text((d) => formatBMK(Math.abs(d.value)) + " đ");

		// === Nhãn phần trăm giữa các cột ===
		svg.selectAll(".label-percent")
			.data(formattedData)
			.enter()
			.append("text")
			.attr("x", (d) => x(d.name) + x.bandwidth() / 2)
			.attr("y", (d) => (y(d.start) + y(d.end)) / 2)
			.attr("text-anchor", "middle")
			.attr("fill", "#000")
			.attr("font-size", "10px")
			.text((d, i) => (i === 0 ? "" : `${d.percent.toFixed(2)}%`));

		const legendY = height + 20;

		const legend = svg
		.append("g")
		.attr("class", "legend")
		.attr("transform", `translate(0, ${legendY})`);

		let xPos = 0;
		let yPos = 0;
		const itemPadding = 16;
		const maxLegendWidth = width;

		legendData.forEach((item) => {
		const temp = legend.append("g");

		temp.append("rect")
			.attr("width", 12)
			.attr("height", 12);

		temp.append("text")
			.attr("x", 18)
			.attr("y", 10)
			.attr("font-size", 10)
			.text(item.label);

		const box = temp.node().getBBox();
		const itemWidth = box.width + itemPadding;

		if (xPos + itemWidth > maxLegendWidth) {
			xPos = 0;
			yPos += 20;
		}

		const legendItem = legend
			.append("g")
			.attr("transform", `translate(${xPos}, ${yPos})`);

		legendItem.append("rect")
			.attr("width", 12)
			.attr("height", 12)
			.attr("rx", 2)
			.attr("fill", item.color);

		legendItem.append("text")
			.attr("x", 18)
			.attr("y", 10)
			.attr("font-size", 10)
			.attr("fill", "#333")
			.text(item.label);

		xPos += itemWidth;
		temp.remove();
		});

	}, [data, size, legendData, title, loading]);
	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				position: "relative",
				// background: "linear-gradient(180deg,#f8fbff 0%,#eef3ff 100%)",
				borderRadius: 8,
				padding: 8,
				overflow: "hidden",
			}}
		>
			<div
				ref={ref}
				style={{ width: "100%", height: "100%", position: "relative" }}
			/>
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
	);
};

export default D3WaterfallChart;
