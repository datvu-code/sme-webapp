import React, { useState, useEffect, useRef } from "react";
import { Modal } from "react-bootstrap";
import { useIntl } from "react-intl";

const ModalAttachLink = ({ show, onHide, onConfirm, initialUrl = "", initialLabel = "Xem thêm" }) => {
	const { formatMessage } = useIntl();
	const [url, setUrl] = useState(initialUrl);
	const [label, setLabel] = useState(initialLabel);
	const [urlError, setUrlError] = useState("");
	const urlInputRef = useRef(null);

	useEffect(() => {
		if (show) {
			setUrl(initialUrl);
			setLabel(initialLabel || "Xem thêm");
			setUrlError("");
			// Auto focus vào URL input khi modal mở
			setTimeout(() => {
				if (urlInputRef.current) {
					urlInputRef.current.focus();
				}
			}, 100);
		}
	}, [show, initialUrl, initialLabel]);

	const validateUrl = (urlString) => {
		if (!urlString || urlString.trim() === "") {
			return formatMessage({ defaultMessage: "URL không được để trống" });
		}
		try {
			// Basic URL validation
			const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
			if (!urlPattern.test(urlString.trim())) {
				return formatMessage({ defaultMessage: "URL không hợp lệ" });
			}
		} catch (e) {
			return formatMessage({ defaultMessage: "URL không hợp lệ" });
		}
		return "";
	};

	const handleSave = () => {
		const error = validateUrl(url);
		if (error) {
			setUrlError(error);
			return;
		}
		onConfirm({ url: url.trim(), label: label.trim() || "Xem thêm" });
		onHide();
	};

	const handleKeyDown = (e) => {
		if (e.key === "Escape") {
			onHide();
		} else if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
			e.preventDefault();
			handleSave();
		}
	};

	return (
		<Modal show={show} onHide={onHide} aria-labelledby="modal-attach-link" centered onKeyDown={handleKeyDown}>
			<Modal.Header closeButton>
				<Modal.Title>{formatMessage({ defaultMessage: "Gắn link" })}</Modal.Title>
			</Modal.Header>
			<Modal.Body>
				<div className="form-group">
					<label style={{ marginBottom: "8px", display: "block", fontWeight: 500 }}>
						{formatMessage({ defaultMessage: "URL" })} <span style={{ color: "red" }}>*</span>
					</label>
					<input
						ref={urlInputRef}
						type="text"
						value={url}
						onChange={(e) => {
							setUrl(e.target.value);
							if (urlError) setUrlError("");
						}}
						placeholder={formatMessage({ defaultMessage: "Nhập URL (ví dụ: https://example.com)" })}
						style={{
							width: "100%",
							padding: "8px 12px",
							border: urlError ? "1px solid #dc3545" : "1px solid #ddd",
							borderRadius: "4px",
							fontSize: "14px",
						}}
					/>
					{urlError && <div style={{ color: "#dc3545", fontSize: "12px", marginTop: "4px" }}>{urlError}</div>}
				</div>
				<div className="form-group">
					<label style={{ marginBottom: "8px", display: "block", fontWeight: 500 }}>
						{formatMessage({ defaultMessage: "Tên hiển thị" })}
					</label>
					<input
						type="text"
						value={label}
						onChange={(e) => setLabel(e.target.value)}
						placeholder={formatMessage({ defaultMessage: "Xem thêm" })}
						style={{
							width: "100%",
							padding: "8px 12px",
							border: "1px solid #ddd",
							borderRadius: "4px",
							fontSize: "14px",
						}}
					/>
				</div>
			</Modal.Body>
			<Modal.Footer>
				<button className="btn btn-secondary" onClick={onHide}>
					{formatMessage({ defaultMessage: "Hủy" })}
				</button>
				<button className="btn btn-primary" onClick={handleSave}>
					{formatMessage({ defaultMessage: "Lưu" })}
				</button>
			</Modal.Footer>
		</Modal>
	);
};

export default ModalAttachLink;

