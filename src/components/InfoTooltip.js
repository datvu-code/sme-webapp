import React, { memo, useMemo } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";

const InfoTooltip = ({
    content = "",
    placement = "top",
    iconClass = "fas fa-info-circle ml-2",
    iconStyle = { cursor: "pointer" },
    id,
}) => {
    const renderContent = useMemo(() => {
        if (!content) return null;

        // Nếu là string có xuống dòng thì tách ra
        if (typeof content === "string") {
            return content.split("\n").map((line, index) => (
                <div key={index} style={{ textAlign: "left" }}>
                    {line}
                </div>
            ));
        }

        return content;
    }, [content]);

    if (!content) return null;

    return (
        <OverlayTrigger
            placement={placement}
            overlay={
                <Tooltip id={id || "info-tooltip"}>{renderContent}</Tooltip>
            }
        >
            <i className={iconClass} style={iconStyle} />
        </OverlayTrigger>
    );
};

export default memo(InfoTooltip);
