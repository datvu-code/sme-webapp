import { useState, useEffect, useRef } from "react";

// Hook để track width của .react-grid-layout element
export const useRglWidth = (gridLayoutRef) => {
	const [rglWidth, setRglWidth] = useState(0);

	useEffect(() => {
		let resizeObserver = null;
		let timeoutId = null;
		let fallbackResizeHandler = null;

		const updateWidth = () => {
			if (gridLayoutRef.current) {
				// Tìm .react-grid-layout element
				const rglElement = gridLayoutRef.current.querySelector('.react-grid-layout');
				if (rglElement) {
					// Lấy clientWidth (không bao gồm scrollbar) - đây là width thực tế của RGL
					const width = rglElement.clientWidth;
					if (width > 0) {
						setRglWidth((prevWidth) => {
							// Chỉ update nếu width thay đổi
							if (prevWidth !== width) {
								return width;
							}
							return prevWidth;
						});
					}
				}
			}
		};

		// Hàm setup ResizeObserver
		const setupObserver = () => {
			if (!gridLayoutRef.current) {
				return;
			}

			// Tìm .react-grid-layout element
			const rglElement = gridLayoutRef.current.querySelector('.react-grid-layout');
			if (!rglElement) {
				// Nếu chưa có, retry sau
				timeoutId = setTimeout(setupObserver, 100);
				return;
			}

			// Kiểm tra ResizeObserver support
			if (window.ResizeObserver) {
				// Tạo ResizeObserver để track .react-grid-layout element
				resizeObserver = new ResizeObserver((entries) => {
					for (const entry of entries) {
						// Chỉ track .react-grid-layout element
						if (entry.target.classList.contains('react-grid-layout')) {
							const width = entry.contentRect.width;
							if (width > 0) {
								setRglWidth((prevWidth) => {
									// Chỉ update nếu width thay đổi
									if (prevWidth !== width) {
										return width;
									}
									return prevWidth;
								});
							}
						}
					}
				});

				// Observe .react-grid-layout element trực tiếp
				resizeObserver.observe(rglElement);
			} else {
				// Fallback cho browsers không support ResizeObserver
				fallbackResizeHandler = updateWidth;
				window.addEventListener("resize", fallbackResizeHandler);
			}
			
			// Update width ngay lập tức
			updateWidth();
		};

		// Delay một chút để đảm bảo .react-grid-layout đã được render
		timeoutId = setTimeout(setupObserver, 100);

		// Cleanup
		return () => {
			if (timeoutId) {
				clearTimeout(timeoutId);
			}
			if (resizeObserver) {
				resizeObserver.disconnect();
			}
			if (fallbackResizeHandler) {
				window.removeEventListener("resize", fallbackResizeHandler);
			}
		};
	}, [gridLayoutRef]); // Chỉ chạy một lần khi mount

	return rglWidth;
};

