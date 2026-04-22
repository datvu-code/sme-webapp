import React, { useState, useCallback, useMemo } from "react";
import { useLocation, useHistory } from "react-router-dom";
import queryString from "querystring";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { TABS } from "../constant";
import { useIntl } from "react-intl";
import { omit } from "lodash";

export default function ReportDashboardFilter() {
	const location = useLocation();
    const history = useHistory();
	const params = queryString.parse(location.search.slice(1, 100000));
	const { formatMessage } = useIntl();
	const activeTab = useMemo(() => {
		if (params?.code) {
			return TABS?.find((item) => item?.code == params?.code);
		}
		return TABS[0];
	}, [params?.code]);
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [titleValue, setTitleValue] = useState(activeTab?.title || "");

    const handleTitleSave = () => {
        setIsEditingTitle(false);
        // TODO: gọi API lưu tiêu đề nếu cần
        console.log("Lưu tiêu đề:", titleValue);
    };
	return (
		<Card className="mb-0">
			<CardBody>
				<div className="d-flex justify-content-between align-items-center">
					<div className="fs-14 flex-grow-1">
                    {!isEditingTitle ? (
                        <span
                            style={{
                            fontSize: 18,
                            fontWeight: 600,
                            cursor: "pointer",
                            display: "inline-block",
                            width: "100%",
                            }}
                            onClick={() => setIsEditingTitle(true)}
                        >
                            {titleValue}
                        </span>
                        ) : (
                        <input
                            type="text"
                            autoFocus
                            className="form-control"
                            value={titleValue}
                            onChange={(e) => setTitleValue(e.target.value)}
                            onBlur={handleTitleSave}
                            onKeyDown={(e) => {
                            if (e.key === "Enter") handleTitleSave();
                            }}
                            style={{
                            fontSize: 18,
                            fontWeight: 600,
                            width: "100%",
                            }}
                        />
                        )}
					</div>
					{!isEditingTitle && <div className="d-flex" style={{ gap: 10 }}>
						{!params?.fullScreen && <>
                            <button
                                type="button"
                                className="btn btn-outline-primary btn-elevate mr-2 d-flex align-items-center px-4"
                                onClick={() => {
                                    history.push(`/report/dashboard/edit`)
                                }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-gear" viewBox="0 0 16 16">
                                    <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0"/>
                                    <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z"/>
                                </svg>
                                <span className="ml-2">Tuỳ chỉnh</span>
                            </button>
                            <button
                                type="button"
                                // className="btn btn-light-primary btn-sm d-flex align-items-center gap-2"
                                className="btn btn-outline-primary btn-elevate mr-2 d-flex align-items-center px-4"
                                onClick={() => {
                                    history.push(`/report/dashboard?${queryString.stringify(
                                        { ...params, fullScreen: 1 }
                                    )}`)
                                }}
                            >
                                <span>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                    <path d="M1.5 1a.5.5 0 0 0-.5.5v4a.5.5 0 0 1-1 0v-4A1.5 1.5 0 0 1 1.5 0h4a.5.5 0 0 1 0 1zM10 .5a.5.5 0 0 1 .5-.5h4A1.5 1.5 0 0 1 16 1.5v4a.5.5 0 0 1-1 0v-4a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 1-.5-.5M.5 10a.5.5 0 0 1 .5.5v4a.5.5 0 0 0 .5.5h4a.5.5 0 0 1 0 1h-4A1.5 1.5 0 0 1 0 14.5v-4a.5.5 0 0 1 .5-.5m15 0a.5.5 0 0 1 .5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a.5.5 0 0 1 0-1h4a.5.5 0 0 0 .5-.5v-4a.5.5 0 0 1 .5-.5" />
                                </svg>
                                </span>
                                <span className="ml-2">Toàn màn hình</span>
                            </button>
                        </>}
                        {!!params?.fullScreen &&<button
							type="button"
                            className="btn btn-outline-primary btn-elevate mr-2 d-flex align-items-center px-4"
							onClick={() => {
                                history.push(`/report/dashboard?${queryString.stringify(
                                    omit(params, ['fullScreen'])
                                )}`)
                            }}
						>
							<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-fullscreen-exit" viewBox="0 0 16 16">
                                <path d="M5.5 0a.5.5 0 0 1 .5.5v4A1.5 1.5 0 0 1 4.5 6h-4a.5.5 0 0 1 0-1h4a.5.5 0 0 0 .5-.5v-4a.5.5 0 0 1 .5-.5m5 0a.5.5 0 0 1 .5.5v4a.5.5 0 0 0 .5.5h4a.5.5 0 0 1 0 1h-4A1.5 1.5 0 0 1 10 4.5v-4a.5.5 0 0 1 .5-.5M0 10.5a.5.5 0 0 1 .5-.5h4A1.5 1.5 0 0 1 6 11.5v4a.5.5 0 0 1-1 0v-4a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 1-.5-.5m10 1a1.5 1.5 0 0 1 1.5-1.5h4a.5.5 0 0 1 0 1h-4a.5.5 0 0 0-.5.5v4a.5.5 0 0 1-1 0z"/>
                            </svg>
							<span className="ml-2">Thu nhỏ màn hình</span>
						</button>}
					</div>}
				</div>
			</CardBody>
		</Card>
	);
}
