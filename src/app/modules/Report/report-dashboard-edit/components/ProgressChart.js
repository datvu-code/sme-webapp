import React, { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3";
import { formatBMK, blueRange, generateColorRange, lightenColor } from "../helpers";
import { useCubeQueryCustom } from "../../../../../utils/useCubeQueryCustom";

const D3ProgressSingle = ({ title, cubeQuery, dimension, measures, primaryColor, widget }) => {
    const ref = useRef(null);
    const [size, setSize] = useState({ width: 0, height: 0 });

    // === Fetch Cube Data ===
    const { data: dataCube, loading } = useCubeQueryCustom(cubeQuery);

    // === Convert Data ===
    const { actual, target } = useMemo(() => {
        if (!dataCube?.data?.length) return { actual: 0, target: 0 };
        const row = dataCube.data[0];

        return {
            actual: Number(row?.[measures?.[0]] || 0),
            target: Number(row?.[measures?.[1]] || 0)
        };
    }, [dataCube, measures]);

    const percent = target ? (actual / target) * 100 : 0;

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

    const measureUnitMap = useMemo(() => {
        const map = {};
        if (!widget?.measure_config) return map;
    
        const measures = widget.measure_config;
        measures.forEach((m, idx) => {
            map[m.code] = m?.unit || '';
        });
    
        return map;
    }, [widget]);

    // === Resize Observer ===
    useEffect(() => {
        const obs = new ResizeObserver(([entry]) => {
            setSize(entry.contentRect);
        });
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, []);

    // === Draw ===
    useEffect(() => {
        if (!ref.current || size.width === 0) return;
    
        const { width, height } = size;
        const barHeight = 16;
        const margin = { top: 55, bottom: 90, left: 20, right: 20 };
    
        const svgContainer = d3.select(ref.current);
        svgContainer.selectAll("*").remove();
    
        const svg = svgContainer
            .append("svg")
            .attr("width", width)
            .attr("height", height);
    
        // === Lấy màu dựa theo measure code ===
        const actualColor = measureColorMap[measures[0]];   // primary shade
        const targetColor = measureColorMap[measures[1]];   // plan màu xám
    
        // Title
        svg.append("text")
            .attr("x", 0)
            .attr("y", 20)
            .attr("font-size", 14)
            .attr("font-weight", 600)
            .attr("fill", "#333")
            .text(title);

        if (loading) return;
    
        // Percentage
        svg.append("text")
            .attr("x", width / 2)
            .attr("y", 50)
            .attr("text-anchor", "middle")
            .attr("font-size", 20)
            .attr("font-weight", 700)
            .attr("fill", "#333")
            .text(`${percent.toFixed(0)}%`);
    
        // Background bar = target color → nhưng sáng hơn để nhìn nền
        svg.append("rect")
            .attr("x", margin.left)
            .attr("y", 75)
            .attr("width", width - margin.left - margin.right)
            .attr("height", barHeight)
            .attr("rx", 10)
            .attr("fill", d3.color(targetColor));
    
        // Progress bar = actual color
        svg.append("rect")
            .attr("x", margin.left)
            .attr("y", 75)
            .attr("height", barHeight)
            .attr("rx", 10)
            .attr("fill", actualColor)
            .attr("width", 0)
            .transition()
            .duration(700)
            .attr("width", percent < 100 ? (((width - margin.left - margin.right) * percent) / 100) : (width - margin.left - margin.right));
    
        // Label bottom
        svg.append("text")
            .attr("x", width / 2)
            .attr("y", 75 + barHeight + 35)
            .attr("text-anchor", "middle")
            .attr("font-size", 12)
            .attr("fill", "#666")
            .text(`Hiện tại: ${measureUnitMap[measures[0]] == '%' ? formatBMK(actual*100) : formatBMK(actual)}${measureUnitMap[measures[0]]} | Mục tiêu: ${measureUnitMap[measures[1]] == '%' ? formatBMK(target*100) : formatBMK(target)}${measureUnitMap[measures[1]]}`);
    
    }, [size, actual, target, title, measureColorMap, measureUnitMap, loading]);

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

export default D3ProgressSingle;
