/*
 * Updated Pagination UI (Tailwind style)
 */
import React, { memo } from "react";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { useIntl } from "react-intl";

const defaultOptions = [25, 50, 100];

export default memo(({ page, totalPage, loading, limit, totalRecord, count, basePath, showOptions = true, pageParamName = "page", limitParamName = "limit" }) => {
	const { formatMessage } = useIntl();
	const history = useHistory();
	const params = queryString.parse(useLocation().search.slice(1));

	const totalPages = totalPage;

	const startItem = (page - 1) * limit + 1;
	const endItem = (page - 1) * limit + count;

	const pushPage = (newPage) => {
		const newParams = {
			...params,
			[pageParamName]: newPage,
			[limitParamName]: limit,
		};

		history.push(`${basePath}?${queryString.stringify(newParams)}`);
	};

	const generatePages = () => {
		const pages = [];

		if (totalPages <= 7) {
			for (let i = 1; i <= totalPages; i++) pages.push(i);
			return pages;
		}

		if (page <= 5) {
			for (let i = 1; i <= 5; i++) pages.push(i);
			pages.push("dots-right");
			pages.push(totalPages);
			return pages;
		}

		if (page >= totalPages - 4) {
			pages.push(1);
			pages.push("dots-left");
			for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
			return pages;
		}

		pages.push(1);
		pages.push("dots-left");
		pages.push(page - 1);
		pages.push(page);
		pages.push(page + 1);
		pages.push("dots-right");
		pages.push(totalPages);

		return pages;
	};

	const pages = generatePages();

	if (totalPages <= 0) return null;

	return (
		<div className="tw-flex tw-items-center tw-justify-between tw-font-roboto tw-ml-auto tw-w-full tw-text-base">
			<div className="tw-flex tw-items-center">
				<div className="tw-relative tw-inline-block">
					<select
						value={limit}
						disabled={!showOptions}
						onChange={(e) => {
							const newParams = {
								...params,
								[pageParamName]: 1,
								[limitParamName]: e.target.value,
							};
							history.push(`${basePath}?${queryString.stringify(newParams)}`);
						}}
						className="
							tw-w-28
							tw-h-8
							tw-bg-white
							tw-border
							tw-rounded-md
							tw-appearance-none
							tw-pr-3
							tw-pl-3
							tw-outline-none
							tw-color-pagination
							tw-border-pagination-border
							focus:tw-ring-1
							focus:tw-ring-brand
							focus:tw-border-brand
							hover:tw-border-brand
						"
					>
						{defaultOptions.map((size) => (
							<option key={size} value={size}>
								{size}/Trang
							</option>
						))}
					</select>

					<div className="tw-absolute tw-inset-y-0 tw-right-0 tw-w-4.5 tw-flex tw-items-center tw-pointer-events-none">
						<i className="ki ki-bold-arrow-down icon-xs tw-w-4 tw-h-4"></i>
					</div>
				</div>

				<div className="tw-ml-4 tw-color-pagination">
					{formatMessage({ defaultMessage: "Hiển thị" })} {startItem} - {endItem} {formatMessage({ defaultMessage: "của" })} {totalRecord}
				</div>

				{loading && <div className="tw-ml-4 tw-text-gray-400">{formatMessage({ defaultMessage: "Đang tải..." })}</div>}
			</div>

			<div className="tw-flex tw-items-center">
				{page > 1 && <button
					disabled={page === 1}
					onClick={() => pushPage(1)}
					className="tw-w-8 tw-h-8 tw-flex tw-items-center tw-justify-center tw-border tw-mr-1 tw-border-pagination-border tw-rounded-md disabled:tw-opacity-40"
				>
					<i className="ki ki-bold-double-arrow-back icon-xs"></i>
				</button>}
				<button
					disabled={page === 1}
					onClick={() => pushPage(page - 1)}
					className="tw-w-8 tw-h-8 tw-flex tw-items-center tw-justify-center tw-border tw-mr-1 tw-border-pagination-border tw-rounded-md disabled:tw-opacity-40"
				>
					<i className="ki ki-bold-arrow-back icon-xs"></i>
				</button>

				{pages.map((p, index) => {
					if (p === "dots-left" || p === "dots-right") {
						return (
							<div key={index} className="tw-w-8 tw-h-8 tw-flex tw-items-center tw-justify-center">
								...
							</div>
						);
					}

					const isActive = p === page;

					return (
						<button
							key={p}
							onClick={() => pushPage(p)}
							className="tw-w-8 tw-h-8 tw-flex tw-items-center tw-justify-center tw-mr-2 tw-color-pagination tw-rounded-md"
							style={{
								backgroundColor: isActive ? "rgba(0,0,0,0.05)" : "transparent",
								fontWeight: isActive ? 600 : 400,
							}}
						>
							{p}
						</button>
					);
				})}

				<button
					disabled={page === totalPages}
					onClick={() => pushPage(page + 1)}
					className="tw-w-8 tw-h-8 tw-flex tw-items-center tw-justify-center tw-border tw-ml-1 tw-border-pagination-border tw-rounded-md disabled:tw-opacity-40"
				>
					<i className="ki ki-bold-arrow-next icon-xs"></i>
				</button>
				{page < totalPage && 
					<button
						disabled={page === totalPages}
						onClick={() => pushPage(totalPage)}
						className="tw-w-8 tw-h-8 tw-flex tw-items-center tw-justify-center tw-border tw-ml-1 tw-border-pagination-border tw-rounded-md disabled:tw-opacity-40"
					>
						<i className="ki ki-bold-double-arrow-next icon-xs"></i>
					</button>}
			</div>
		</div>
	);
});
