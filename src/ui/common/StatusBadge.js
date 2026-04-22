import React from "react";
import clsx from "clsx";
const STATUS_BG = {
    success: "tw-bg-status-success-bg",
    warning: "tw-bg-status-warning-bg",
    error: "tw-bg-status-error-bg",
	unlinked: "tw-bg-secondary tw-border tw-border-line",
	linked: "tw-bg-primary-bg-light tw-border tw-border-primary tw-text-primary",
	secondary: "tw-bg-secondary",
	infoLight: "tw-bg-info",
  };
export default function StatusBadge({ type = "success", label, leftIcon = false, rightIcon = false, className }) {
	return (
		<div
			className={clsx(
				"tw-inline-flex",
				"tw-items-center",
				"tw-gap-1.5",
				"tw-h-7.5",
				"tw-px-2.5",
				"tw-rounded",
				"tw-text-status-text",
				"tw-text-xs",
				"tw-font-medium",
				"tw-py-1",
				STATUS_BG[type],
				className
			)}
		>
			{leftIcon && (
				<svg xmlns="http://www.w3.org/2000/svg"  fill="currentColor" className="bi bi-info-circle tw-w-4 tw-h-4" viewBox="0 0 16 16">
                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                </svg>
			)}

			<span>{label}</span>

			{rightIcon && (
				<svg xmlns="http://www.w3.org/2000/svg"  fill="currentColor" className="bi bi-info-circle tw-w-4 tw-h-4" viewBox="0 0 16 16">
                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z" />
                    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
                </svg>
			)}
		</div>
	);
};
