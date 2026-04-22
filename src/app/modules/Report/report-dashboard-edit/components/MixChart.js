import React, { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3";
import { useCubeQueryCustom } from "../../../../../utils/useCubeQueryCustom";
import { blueRange, formatBMK, formatTimeLabel, generateColorRange, lightenColor } from "../helpers";

const D3MixChart = ({ title = "Biểu đồ kết hợp", cubeQuery, dimension, widget, primaryColor }) => {
    const ref = useRef(null);
    const [size, setSize] = useState({ width: 0, height: 0 });
    const { data: dataCube, loading } = useCubeQueryCustom(cubeQuery);

    const timeDimensionConfig = cubeQuery?.timeDimensions?.[0];
	const timeKey = timeDimensionConfig?.dimension;
	const granularity = timeDimensionConfig?.granularity;

    const data = useMemo(() => {
        if (!dataCube?.data?.length) return [];
        const measureKeys = cubeQuery?.measures?.length > 0 ? cubeQuery.measures : Object.keys(dataCube.data[0]).filter((k) => k !== dimension);

        return dataCube.data.map((item) => {
            const rawLabel = item[dimension];
                        
            const label = !!timeKey
                ? formatTimeLabel(rawLabel, granularity)
                : rawLabel;
            const row = { label };
            measureKeys.forEach((m) => (row[m] = Number(item[m])));
            return row;
        });
    }, [dataCube, dimension, cubeQuery, timeKey, granularity]);

    useEffect(() => {
        if (!ref.current) return;
        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            setSize({ width, height });
        });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);
    
    const measureLabelMap = useMemo(() => {
        const map = {};
        widget?.measure_config?.forEach(m => {
          map[m?.code] = m?.label;
        });
        return map;
    }, [widget]);

    const measureUnitMap = useMemo(() => {
        const map = {};
        widget?.measure_config?.forEach(m => {
          map[m?.code] = m?.unit;
        });
        return map;
    }, [widget]);

    const measureColorMap = useMemo(() => {
        const map = {};
        if (!widget?.measure_config) return map;
    
        const measures = widget.measure_config;
        const pastMeasures = measures.filter((m) => m.code.includes("_last"));
        const planMeasures = measures.filter((m) => m.code.includes("_plan"));
        const normalMeasures = measures.filter((m) => !m.code.includes("_plan") && !m.code.includes("_last"));
    
        // Sinh màu cho measure bình thường dựa vào primaryColor
        const colorRange = generateColorRange(primaryColor, normalMeasures.length);
    
        normalMeasures.forEach((m, idx) => {
            map[m.code] = colorRange[idx];
        });
    
        pastMeasures.forEach((m) => {
            map[m.code] = "#DEE0E3";
        });

        planMeasures.forEach(m => {
            const baseCode = m.code.replace(/_plan$/, "");
            const baseColor = map[baseCode] || primaryColor;
            map[m.code] = lightenColor(baseColor);
        });
    
        return map;
    }, [widget, primaryColor]);

    useEffect(() => {
        if (!ref.current) return;
        const svgContainer = d3.select(ref.current);
        svgContainer.selectAll("*").remove();


        const { width, height } = size;
        if (size.width === 0) return;

        const legendHeight = Math.ceil(Object.keys(measureLabelMap).length / 3) * 25;
        const margin = {
            top: 30,
            right: 60,
            bottom: 50 + legendHeight,  // thêm chiều cao dynamic
            left: 40
        };


        const svg = svgContainer
            .append("svg")
            .attr("width", width)
            .attr("height", height);

        svg.append("text")
            .attr("x", width / 2)
            .attr("y", margin.top / 2 + 5) // luôn nằm giữa margin.top
            .attr("text-anchor", "middle")
            .attr("font-size", 14)
            .attr("font-weight", "600")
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
        const keys = Object.keys(data[0]).filter((k) => k !== "label");

        const barKeys = keys?.slice(0, 2);  // 2 chỉ số đầu – bar
        const lineKey = keys?.[2]; 

        const x0 = d3
            .scaleBand()
            .domain(data.map((d) => d.label))
            .range([margin.left, width - margin.right])
            .paddingInner(0.2);

        const x1 = d3
            .scaleBand()
            .domain(keys)
            .range([0, x0.bandwidth()])
            .padding(0.05);

        const yLeft = d3.scaleLinear()
            .domain([0, d3.max(data, (d) => d3.max(barKeys, (key) => Math.abs(d[key])))])
            .nice()
            .range([height - margin.bottom, margin.top]);
        
        const yRight = d3.scaleLinear()
            .domain([0, d3.max(data, d => Math.abs(d[lineKey]))])
            .nice()
            .range([height - margin.bottom, margin.top]);
        

        const color = d3.scaleOrdinal().domain(Object.keys(measureColorMap)).range(Object.values(measureColorMap));

        // === Skip tick logic ===
        const totalTicks = data.length;
        const approxMaxTicks = Math.floor(width / 80); // 1 nhãn mỗi 80px
        const skip = Math.ceil(totalTicks / approxMaxTicks);

        const xAxis = d3
            .axisBottom(x0)
            .tickValues(data.map((d, i) => (i % skip === 0 ? d.label : null)).filter(Boolean))
            .tickFormat((d) => {
                return d.length > 10 ? d.slice(0, 10) + "…" : d;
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
            .call(d3.axisLeft(yLeft).ticks(6).tickFormat(formatBMK));
        
        svg.append("g")
            .attr("transform", `translate(${width - margin.right},0)`)
            .call(d3.axisRight(yRight).ticks(6).tickFormat(formatBMK));
        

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

        const barGroups = svg
            .selectAll("g.layer")
            .data(data)
            .enter()
            .append("g")
            .attr("transform", (d) => `translate(${x0(d.label)},0)`);

        barGroups
            .selectAll("g.bar-item")
            .data((d) => barKeys.map((key) => ({ key, value: Math.abs(d[key]), label: d.label })))
            .enter()
            .append("g")
            .attr("class", "bar-item")
            .each(function (d) {
                const g = d3.select(this);
                const measureUnit = measureUnitMap?.[d?.key] || ''
                // Vẽ thanh cột
                g.append("rect")
                    .attr("x", x1(d.key))
                    .attr("y", yLeft(0))
                    .attr("width", x1.bandwidth())
                    .attr("height", 0)
                    .attr("fill", color(d.key))
                    .style("cursor", "pointer")
                    .transition()
                    .duration(600)
                    .attr("y", yLeft(d.value))
                    .attr("height", yLeft(0) - yLeft(d.value));

                
                // Thêm giá trị trên đầu cột
                g.append("text")
                    .attr("x", x1(d.key) + x1.bandwidth() / 2)
                    .attr("y", yLeft(d.value) - 5)
                    .attr("text-anchor", "middle")
                    .attr("font-size", 9)
                    .attr("fill", "#333")
                    .attr("pointer-events", "none") // không chặn hover
                    .text(`${measureUnit == '%' ? formatBMK(d.value*100) : formatBMK(d.value)}${measureUnit}`)
                    .style("opacity", 0)
                    .transition()
                    .delay(300)
                    .duration(300)
                    .style("opacity", 1);
            });
        // LINE PATH
        const line = d3.line()
            .x(d => x0(d.label) + x0.bandwidth() / 2)
            .y(d => yRight(d[lineKey]))
            .curve(d3.curveMonotoneX);

        svg.append("path")
            .datum(data)
            .attr("fill", "none")
            .attr("stroke", measureColorMap[lineKey])
            .attr("stroke-width", 2)
            .attr("d", line);

        // DOTS
        svg.selectAll(".line-dot")
            .data(data)
            .enter()
            .append("circle")
            .attr("class", "line-dot")
            .attr("cx", d => x0(d.label) + x0.bandwidth() / 2)
            .attr("cy", d => yRight(d[lineKey]))
            .attr("r", 4)
            .attr("fill", measureColorMap[lineKey]);
        
            svg.selectAll(".line-dot")
            .on("mouseover", function (event, d) {
                const measureName = measureLabelMap[lineKey] || lineKey;
                const measureUnit = measureUnitMap[lineKey] || '';
        
                d3.select(this)
                    .transition()
                    .duration(150)
                    .attr("r", 6);
        
                tooltip
                    .style("opacity", 1)
                    .html(
                        `<b>${measureName}</b><br/>${d.label}: ${measureUnit == '%' ? formatBMK(d[lineKey]*100) : formatBMK(d[lineKey])}${measureUnit}`
                    )
                    .style("left", event.offsetX + 12 + "px")
                    .style("top", event.offsetY - 30 + "px");
            })
            .on("mousemove", (event) => {
                tooltip
                    .style("left", event.offsetX + 12 + "px")
                    .style("top", event.offsetY - 30 + "px");
            })
            .on("mouseout", function () {
                d3.select(this)
                    .transition()
                    .duration(150)
                    .attr("r", 4);
        
                tooltip.style("opacity", 0);
            });
        
        
        // Giữ nguyên tooltip logic cũ (mouseover, mouseout, mousemove)
        barGroups
            .selectAll("rect")
            .on("mouseover", function (event, d) {
                const measureName = measureLabelMap[d?.key] || d?.key;
                const measureUnit = measureUnitMap[d?.key] || '';

                d3.select(this)
                    .transition()
                    .duration(150)
                    .attr("fill", d3.color(color(d.key)).darker(0.8));
        
                tooltip
                    .style("opacity", 1)
                    .html(`<b>${measureName}</b><br/>${d.label}: ${measureUnit == '%' ? formatBMK(d.value*100) : formatBMK(d.value)}${measureUnit}`)
                    .style("left", event.offsetX + 12 + "px")
                    .style("top", event.offsetY - 30 + "px");
            })
            .on("mousemove", (event) =>
                tooltip
                    .style("left", event.offsetX + 12 + "px")
                    .style("top", event.offsetY - 30 + "px")
            )
            .on("mouseout", function (event, d) {
                d3.select(this)
                    .transition()
                    .duration(150)
                    .attr("fill", color(d.key));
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

            keys.forEach((key) => {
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
    }, [data, size, title, loading]);

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                position: "relative",
                // background: "linear-gradient(180deg,#f8fbff 0%,#eef3ff 100%)",
                borderRadius: 8,
                padding: 8,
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

export default D3MixChart;
