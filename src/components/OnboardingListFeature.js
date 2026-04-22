import { useQuery } from "@apollo/client";
import React, { useEffect, useState } from "react";
import { useIntl } from "react-intl";
import query_opGetListFeature from "../graphql/query_opGetListFeature";
import ListFeatureSection from "./ListFeatureSection";
import { useDispatch, useSelector } from "react-redux";
import { actions } from "../app/modules/Auth";
import { toAbsoluteUrl } from "../_metronic/_helpers";

const OnboardingListFeature = (props) => {
	const onboardingState = useSelector((state) => state?.auth?.onboardingState);
	const activeFeature = useSelector((state) => state?.auth?.onboardingState?.currentFeature);
	const dispatch = useDispatch();
	const { formatMessage } = useIntl();
	const { data: dataOpGetListFeature, loading: loadingOpGetListFeature } = useQuery(query_opGetListFeature, {
		fetchPolicy: "cache-and-network",
	});

	useEffect(() => {
		if (!loadingOpGetListFeature && dataOpGetListFeature) {
			const featureList = dataOpGetListFeature?.opGetListFeature?.data || [];

			const completedFeature = featureList.find((feature) => {
				return feature?.op_o_feature_screen?.every((screen) => !!screen?.status);
			});
			const is_ignored_onboard = dataOpGetListFeature?.opGetListFeature?.onboard_status?.is_ignored_onboard;

			if (!!completedFeature || !!is_ignored_onboard) {
				return;
			}
			// tìm feature chưa hoàn thành
			const currentFeature = featureList.find((feature) => {
				return feature?.op_o_feature_screen?.some((screen) => !screen?.status);
			});

			if (currentFeature && !activeFeature) {
				// tìm màn hình đầu tiên chưa hoàn thành trong feature đó
				let currentScreen = currentFeature?.op_o_feature_screen?.find((screen) => !screen?.status);

				dispatch(actions.showOnboard(currentFeature?.id, currentScreen?.id));
			}
		}
	}, [loadingOpGetListFeature, dataOpGetListFeature]);

	return (
		<>
			{!onboardingState?.show && (

				<div
					style={{
						right: "10px", backgroundColor: "white", bottom: 100, cursor: "pointer", position: "fixed", cursor: "pointer", zIndex: 99, width: 70, height: 70, borderRadius: "50%",
						boxShadow: "0px 4px 20px 0px rgba(0, 0, 0, 0.35)",

					}}
					className="d-flex justify-content-center align-items-center"
					onClick={() => {
						if (!onboardingState?.show) {
							const currentFeature = dataOpGetListFeature?.opGetListFeature?.data?.find(feature => {
								if (dataOpGetListFeature?.opGetListFeature?.onboard_status?.last_feature_id) {
									return feature?.id == dataOpGetListFeature?.opGetListFeature?.onboard_status?.last_feature_id
								}
								return !!feature?.id
							})
							let currentScreen = currentFeature?.op_o_feature_screen?.find(screen => !screen?.status)
							console.log(currentFeature, currentScreen)
							dispatch(actions.showOnboard(currentFeature?.id, currentScreen?.id));
						} else {
							dispatch(actions.hideOnboard());
						}
					}}
				>
					<img src={toAbsoluteUrl("/media/onboarding_icon.svg")} alt="onboarding" style={{ width: "40px" }} />
				</div >
			)}

			{onboardingState?.show && (
				<div
					style={{
						right: 10,
						backgroundColor: "white",
						bottom: 100,
						position: "fixed",
						zIndex: 99,
						borderRadius: "8px",
						width: 400,
						overflow: "hidden",
						boxShadow: "0px 4px 20px 0px rgba(0, 0, 0, 0.15)",
						animation: "slideInFromCorner 0.5s ease-out",
						paddingBottom: 20
					}}
				>
					<div style={{ background: "url('/media/onboarding_background.png') no-repeat center center", backgroundSize: "cover", color: "white", padding: 20, paddingRight: 80, position: "relative" }}>
						<button
							onClick={() => dispatch(actions.hideOnboard())}
							style={{
								position: "absolute",
								top: 10,
								right: 10,
								background: "transparent",
								border: "none",
								color: "#2B2B2B4D",
								fontSize: "24px",
								cursor: "pointer",
								width: "30px",
								height: "30px",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								fontWeight: "medium",
								lineHeight: "1"
							}}
						>
							×
						</button>
						<p className="fs-14" style={{ color: "black", fontWeight: "600" }}>{formatMessage({ defaultMessage: "Chào mừng bạn đến với UpS 🎉" })}</p>
						<p style={{ color: "black" }}>{formatMessage({ defaultMessage: "Khám phá ngay những tính năng giúp doanh nghiệp bạn tăng trưởng vượt bậc." })}</p>
					</div>
					<div>
						<ListFeatureSection listFeature={dataOpGetListFeature?.opGetListFeature?.data} />
					</div>
				</div>
			)
			}
		</>
	);
};

export default OnboardingListFeature;
