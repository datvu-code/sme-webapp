import React, { useState, useEffect, useRef, useMemo } from "react";
import { ButtonToolbar, Overlay, Popover } from "react-bootstrap";
import { useIntl } from "react-intl";
import * as Yup from "yup";

const PopoverAttachLink = ({ children, onConfirm, initialUrl = "", initialLabel = "Xem thêm" }) => {
	const { formatMessage } = useIntl();
	const [show, setShow] = useState(false);
	const [url, setUrl] = useState(initialUrl);
	const [label, setLabel] = useState(initialLabel);
	const [urlError, setUrlError] = useState("");
	const [isFocused, setIsFocused] = useState(false);
	const target = useRef(null);
	const urlInputRef = useRef(null);
	const popoverRef = useRef(null);

	useEffect(() => {
		if (show) {
			setUrl(initialUrl);
			setLabel(initialLabel || "Xem thêm");
			setUrlError("");
			setIsFocused(false);
			setTimeout(() => {
				if (urlInputRef.current) {
					urlInputRef.current.focus();
				}
			}, 100);
		}
	}, [show, initialUrl, initialLabel]);

	// Tính style cho input URL dựa trên state
	const urlInputStyle = useMemo(() => ({
		width: "100%",
		padding: "8px 12px",
		border: urlError
			? "1px solid #dc3545"
			: isFocused
				? "1px solid #1890ff"
				: "1px solid transparent",
		borderRadius: "4px",
		fontSize: "14px",
		outline: "none",
		boxSizing: "border-box",
		backgroundColor: isFocused ? "#FFFFFF" : "#F5F5F5",
	}), [urlError, isFocused]);

	const handleSave = async () => {
		const trimmedUrl = url.trim();
		
		if (!trimmedUrl) {
			setUrlError("");
			onConfirm({ url: "", label: label.trim() || "Xem thêm" });
			setShow(false);
			return;
		}

		try {
			await Yup.string().url(formatMessage({ defaultMessage: "URL không hợp lệ" })).validate(trimmedUrl);
			setUrlError("");
			onConfirm({ url: trimmedUrl, label: label.trim() || "Xem thêm" });
			setShow(false);
		} catch (error) {
			if (error instanceof Yup.ValidationError) {
				setUrlError(error.message);
			}
		}
	};

	const handleClose = () => {
		setShow(false);
		setUrlError("");
	};

	const handleKeyDown = (e) => {
		if (e.key === "Escape") {
			handleClose();
		} else if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
			e.preventDefault();
			handleSave();
		}
	};

	return (
		<div style={{ position: "relative" }}>
			<ButtonToolbar>
				<div ref={target} onClick={() => setShow(!show)}>
					{children}
				</div>

				<Overlay
					rootClose
					onHide={handleClose}
					show={show}
					target={target.current}
					placement="bottom"
				>
					<Popover
						id="popover-attach-link"
						ref={popoverRef}
						style={{
							maxWidth: 320,
							width: "100%",
						}}
						onKeyDown={handleKeyDown}
					>
						<Popover.Content style={{ padding: "16px" }}>
							<div style={{ marginBottom: "16px" }}>
								<label
									style={{
										marginBottom: "8px",
										display: "block",
										fontSize: "14px",
										fontWeight: 500,
										color: "#1F1F1F",
									}}
								>
									{formatMessage({ defaultMessage: "URL:" })}
								</label>
								<input
									ref={urlInputRef}
									type="text"
									value={url}
									onChange={(e) => {
										setUrl(e.target.value);
										if (urlError) setUrlError("");
									}}
									placeholder={formatMessage({ defaultMessage: "Nhập link (ví dụ: https://example.com)" })}
									style={urlInputStyle}
									onFocus={(e) => {
										e.stopPropagation();
										setIsFocused(true);
									}}
									onBlur={(e) => {
										setIsFocused(false);
									}}
									onKeyDown={handleKeyDown}
								/>
								{urlError && (
									<div style={{ color: "#dc3545", fontSize: "12px", marginTop: "4px" }}>
										{urlError}
									</div>
								)}
							</div>
							<div style={{ marginBottom: "16px" }}>
								<label
									style={{
										marginBottom: "8px",
										display: "block",
										fontSize: "14px",
										fontWeight: 500,
										color: "#1F1F1F",
									}}
								>
									{formatMessage({ defaultMessage: "Text hiển thị:" })}
								</label>
								<input
									type="text"
									value={label}
									onChange={(e) => setLabel(e.target.value)}
									placeholder={formatMessage({ defaultMessage: "Xem thêm" })}
                                    maxLength={120}
									style={{
										width: "100%",
										padding: "8px 12px",
										border: "1px solid #E0E0E0",
										borderRadius: "4px",
										fontSize: "14px",
										outline: "none",
										boxSizing: "border-box",
									}}
									onFocus={(e) => e.stopPropagation()}
									onKeyDown={handleKeyDown}
								/>
							</div>
							<div style={{ display: "flex", justifyContent: "flex-end" }}>
								<button
									onClick={handleSave}
									style={{
										backgroundColor: "#ff5628",
										color: "#FFFFFF",
										border: "none",
										padding: "8px 16px",
										borderRadius: "4px",
										fontSize: "14px",
										fontWeight: 500,
										cursor: "pointer",
										transition: "all 0.2s ease",
									}}
									onMouseEnter={(e) => {
										e.currentTarget.style.backgroundColor = "#e64a19";
									}}
									onMouseLeave={(e) => {
										e.currentTarget.style.backgroundColor = "#ff5628";
									}}
								>
									{formatMessage({ defaultMessage: "Lưu" })}
								</button>
							</div>
						</Popover.Content>
					</Popover>
				</Overlay>
			</ButtonToolbar>
		</div>
	);
};

export default PopoverAttachLink;

