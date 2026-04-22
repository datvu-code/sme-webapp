import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { useCubeQueryCustom } from "../../../../../utils/useCubeQueryCustom";
import { generateColorRange, mappingName } from "../helpers";

const D3DoubleDonutChart = ({ cubeQuery, dimension, measures, title, widget, primaryColor }) => {
	const ref = useRef(null);
	const [size, setSize] = useState({ width: 0, height: 0 });
	const { data: dataCube, loading, error } = useCubeQueryCustom(cubeQuery);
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

	const getDimensionLabel = (code) => {
		return mappingName?.[code] || code;
	};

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

	useEffect(() => {
		if (!size.width || !size.height) return;

		d3.select(ref.current)
			.selectAll("svg")
			.remove();

		const data = dataCube?.data?.map((d) => ({
			name: d[dimension],
			...measures.reduce((acc, m) => ({ ...acc, [m]: +d[m] }), {}),
		}));

		const width = size.width;
		const height = size.height;
		const radius = Math.min(width, height) / 2 - 30;
		const ringWidth = radius / (measures.length + 0.5);

		const svg = d3
			.select(ref.current)
			.append("svg")
			.attr("width", width)
			.attr("height", height)
			.append("g");
		// .attr("transform", `translate(${width / 2},${height / 2})`);
		const colorRange = generateColorRange(primaryColor, data?.length);
		const color = d3.scaleOrdinal().range(colorRange);
		if (title) {
			svg.append("text")
				.attr("x", width / 2)
				.attr("y", 25)
				.attr("text-anchor", "middle")
				.style("font-size", "14px")
				.style("font-weight", "600")
				.text(title);
		}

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

		// nhóm riêng cho chart — nằm thấp hơn title
		const chartGroup = svg.append("g").attr("transform", `translate(${width / 2}, ${height / 2 + 10})`);

		// === Render từng vòng (measure) ===
		// === Render từng vòng (measure) ===
		measures.forEach((measure, i) => {
			const pie = d3
				.pie()
				.value((d) => d[measure])
				.sort(null);

			const arc = d3
				.arc()
				.innerRadius(radius - (i + 1) * ringWidth)
				.outerRadius(radius - i * ringWidth - 5);

			const group = chartGroup.append("g").attr("class", `ring-${i}`);

			const arcs = group
				.selectAll("path")
				.data(pie(data))
				.enter()
				.append("path")
				.attr("d", arc)
				.attr("fill", (d) => color(d.data.name))
				.attr("stroke", "#fff")
				.attr("stroke-width", 1.5)
				.attr("opacity", 0.9)
				.each(function(d) {
					this._current = d;
				}) // phục vụ animation
				.append("title")
				.text((d) => `${getDimensionLabel(d.data.name)}\n${getLabel(measure)}: ${d3.format(",")(getUnit(measure) == '%' ? d.data[measure]*100 : d.data[measure])}${getUnit(measure)}`);

			// === Animation xuất hiện mượt ===
			group
				.selectAll("path")
				.transition()
				.duration(300)
				.attrTween("d", function(d) {
					const iInterp = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
					return function(t) {
						return arc(iInterp(t));
					};
				});

			// === Tính tổng để ra % ===
			const total = d3.sum(data, (d) => d[measure]);

			// === Hiển thị phần trăm trong mỗi lát ===
			group
				.selectAll("text.percent")
				.data(pie(data))
				.enter()
				.append("text")
				.attr("class", "percent")
				.attr("transform", (d) => `translate(${arc.centroid(d)})`)
				.attr("text-anchor", "middle")
				.attr("dy", "0.35em")
				.style("font-size", "9px")
				.style("fill", "#fff")
				.style("pointer-events", "none")
				.text((d) => {
					const pct = (d.data[measure] / total) * 100;
					return pct >= 3 ? `${pct.toFixed(1)}%` : ""; // chỉ hiển thị nếu đủ lớn
				});
		});

		// === Legend ===
		const legend = chartGroup.append("g").attr("transform", `translate(${radius + 30},${-radius})`);

		data.forEach((d, i) => {
			const g = legend.append("g").attr("transform", `translate(0, ${i * 22})`);
			g.append("rect")
				.attr("width", 14)
				.attr("height", 14)
				.attr("fill", color(d.name));
			g.append("text")
				.text(getDimensionLabel(d.name))
				.attr("x", 20)
				.attr("y", 11)
				.style("font-size", "10px");
		});
	}, [dataCube, loading, error, size, dimension, measures, title]);

	return (
		<div
			ref={ref}
			style={{
				width: "100%",
				height: "100%",
				position: "relative",
				minHeight: 200,
			}}
		>
			{loading && (
				<div
					style={{
						position: "absolute",
						top: "50%",
						left: "50%",
						transform: "translate(-50%, -50%)",
					}}
				>
					<span className="spinner spinner-primary" />
				</div>
			)}
		</div>
	);
};

export default D3DoubleDonutChart;
