import React from "react";
import clsx from "clsx";

export function CustomExpandIcon({ onExpand, record, expanded }) {
    if (!record?.children?.length) {
        return <span style={{ minWidth: 26 }} />;
    }

    return (
        <span
            style={{
                minWidth: 25,
                display: "inline-block",
                textAlign: "center",
            }}
        >
            <i
                className={clsx(
                    "fas text-dark cursor-pointer",
                    expanded ? "fa-chevron-down" : "fa-chevron-right",
                )}
                style={{
                    color: "#c4c4c4",
                    fontSize: "0.9rem",
                }}
                onClick={(e) => onExpand(record, e)}
            />
        </span>
    );
}
