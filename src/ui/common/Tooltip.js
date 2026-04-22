import React from "react";
import { OverlayTrigger, Tooltip as BSTooltip } from "react-bootstrap";

export function Tooltip({
  content,
  children,
  placement = "top",
  disabled = false,
  className = "",
  tooltipClassName = "rounded-md",
  delayShow,
  delayHide,
  ...rest
}) {
  if (disabled) {
    return <>{children}</>;
  }

  const delay =
    delayShow != null || delayHide != null
      ? { show: delayShow ?? 0, hide: delayHide ?? 0 }
      : undefined;

  const overlay = (
    <BSTooltip id={rest.id} className={tooltipClassName}>
      {content}
    </BSTooltip>
  );

  const trigger = className ? (
    <span className={className}>{children}</span>
  ) : (
    children
  );

  return (
    <OverlayTrigger
      placement={placement}
      delay={delay}
      overlay={overlay}
      {...rest}
    >
      {trigger}
    </OverlayTrigger>
  );
}
