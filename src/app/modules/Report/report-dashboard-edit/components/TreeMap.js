import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { useCubeQueryCustom } from "../../../../../utils/useCubeQueryCustom";
import { blueRange } from "../helpers";

const D3Treemap = ({cubeQuery, dimension, measures, title = 'Biểu đồ'}) => {
	const ref = useRef(null);
	const [size, setSize] = useState({ width: 0, height: 0 });

	useEffect(() => {
		if (!ref.current) return;
		const observer = new ResizeObserver(([entry]) => {
			const { width, height } = entry.contentRect;
			setSize({ width, height });
		});
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, []);

    const { data: dataCube, loading } = useCubeQueryCustom(cubeQuery);
    
    // === Map dataCube sang data dạng [{ label, value }] ===
    const data = React.useMemo(() => {
        if (!dataCube?.data?.length) return [];
        return dataCube?.data?.map((d) => ({
            label: d[dimension],
            value: Number(d[measures]),
        }));
    }, [dataCube]);

	useEffect(() => {
		if (!ref.current || size.width === 0 || size.height === 0) return;

		const svgContainer = d3.select(ref.current);
		svgContainer.selectAll("*").remove();

		const { width, height } = size;
		const margin = { top: 50, right: 20, bottom: 20, left: 20 };

		const svg = svgContainer
			.append("svg")
			.attr("width", width)
			.attr("height", height)
			.style("font-family", "sans-serif")
			.style("font-size", "12px");

		// Title
		svg.append("text")
			.attr("x", width / 2)
			.attr("y", margin.top / 2)
			.attr("text-anchor", "middle")
			.attr("font-size", 18)
			.attr("font-weight", "600")
			.attr("fill", "#333")
			.text(title);

		if (loading) return;
		if (!data?.length) {
			svg.append("text")
				.attr("x", width / 2)
				.attr("y", height / 2)
				.attr("text-anchor", "middle")
				.attr("font-size", 14)
				.attr("fill", "#888")
				.text("Không có dữ liệu");
			return;
		}

		const color = d3.scaleOrdinal(
			data.map((d) => d.label)
		).range(blueRange);

		const root = d3
			.hierarchy({ children: data })
			.sum((d) => d.value)
			.sort((a, b) => b.value - a.value);

		d3
			.treemap()
			.tile(d3.treemapSquarify)
			.size([width - margin.left - margin.right, height - margin.top - margin.bottom])
			.paddingInner(2)
			.round(true)(root);
			
		const chartGroup = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

		const tooltip = d3
			.select(ref.current)
			.append("div")
			.style("position", "absolute")
			.style("background", "rgba(0,0,0,0.75)")
			.style("color", "#fff")
			.style("padding", "6px 10px")
			.style("border-radius", "4px")
			.style("font-size", "12px")
			.style("pointer-events", "none")
			.style("opacity", 0);

		chartGroup
			.selectAll("rect")
			.data(root.leaves())
			.enter()
			.append("rect")
			.attr("x", (d) => d.x0)
			.attr("y", (d) => d.y0)
			.attr("width", (d) => d.x1 - d.x0)
			.attr("height", (d) => d.y1 - d.y0)
			.attr("fill", (d) => {
				let p = d;
				while (p.depth > 1) p = p.parent;
				return color(p.data.label);
			})
			.attr("fill-opacity", 0.85)
			.attr("stroke", "#fff")
			.attr("stroke-width", 1)
			.on("mousemove", (event, d) => {
				tooltip
					.style("opacity", 1)
					.html(`<strong>${d.data.label}</strong><br/>Giá trị: ${d3.format(",")(d.value)}`)
					.style("left", event.offsetX + 10 + "px")
					.style("top", event.offsetY - 28 + "px");
			})
			.on("mouseleave", () => {
				tooltip.style("opacity", 0);
			});

		chartGroup
			.selectAll("text")
			.data(root.leaves())
			.enter()
			.append("text")
			.attr("x", (d) => d.x0 + 4)
			.attr("y", (d) => d.y0 + 14)
			.attr("fill", "#fff")
			.attr("font-weight", "500")
			.text((d) => d.data.label)
			.style("pointer-events", "none")
			.style("font-size", "11px")
			.each(function(d) {
				const rectWidth = d.x1 - d.x0;
				if (this.getComputedTextLength() > rectWidth - 8) {
					d3.select(this).text(d.data.label.slice(0, 10) + "…");
				}
			});
	}, [data, size, title, loading]);

	return (
		<div
			style={{
				width: "100%",
				height: "100%",
				position: "relative",
				background: "linear-gradient(180deg,#f8fbff 0%,#eef3ff 100%)",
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

export default D3Treemap;
