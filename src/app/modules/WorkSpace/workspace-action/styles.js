// CSS cho outer grid layout
export const gridLayoutStyle = `
	.outer-grid-layout {
		position: relative;
		box-sizing: border-box;
	}
	
	/* RGL tự quản lý width của .react-grid-item, không override */
	.outer-grid-layout > .react-grid-item {
		z-index: 1;
		position: relative;
		/* Không set width ở đây - để RGL tự quản lý */
		box-sizing: border-box !important;
		overflow: hidden;
		/* Đảm bảo không có padding/margin ngang */
		padding-left: 0 !important;
		padding-right: 0 !important;
		margin-left: 0 !important;
		margin-right: 0 !important;
	}
	
	/* Đảm bảo content bên trong section không tràn */
	.outer-grid-layout > .react-grid-item > div {
		width: 100% !important;
		max-width: 100% !important;
		box-sizing: border-box !important;
		overflow: hidden;
		/* Không có padding/margin ngang */
		padding-left: 0 !important;
		padding-right: 0 !important;
		margin-left: 0 !important;
		margin-right: 0 !important;
	}
	
	/* Đảm bảo .react-grid-layout không có padding/margin */
	.react-grid-layout {
		position: relative;
		width: 100% !important;
		padding: 0 !important;
		margin: 0 !important;
		box-sizing: border-box;
	}
	
	/* Đảm bảo border được tính trong box-sizing: border-box */
	.outer-grid-layout > .react-grid-item {
		/* Border được tính trong box-sizing: border-box, không làm tăng width */
	}

	.outer-grid-layout .react-grid-item > .react-resizable-handle::after {
		content: "";
		position: absolute;
		right: 3;
		bottom: 3;
		width: 9px;
		height: 9px;
		background: #1990FF;  /* Màu tam giác */
		clip-path: polygon(0 0, 100% 0, 100% 100%);
		opacity: 0.5;
		transition: all 0.2s ease;
		transform: rotate(90deg);
		transform-origin: center center;
	}
	
`;

// Inject CSS vào document
export const injectGridLayoutStyles = () => {
	if (typeof document !== 'undefined') {
		const styleId = 'nested-grid-layout-style';
		if (!document.getElementById(styleId)) {
			const style = document.createElement('style');
			style.id = styleId;
			style.textContent = gridLayoutStyle;
			document.head.appendChild(style);
		}
	}
};

