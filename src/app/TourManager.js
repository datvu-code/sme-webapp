import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import Shepherd from "shepherd.js";
import "shepherd.js/dist/css/shepherd.css";
import { useLazyQuery, useQuery } from "@apollo/client";
import query_opGetListStepByScreen from "../graphql/query_opGetListStepByScreen";
import { actions } from "./modules/Auth";
import query_opGetListFeature from "../graphql/query_opGetListFeature";


export default function TourManager() {
	const location = useLocation();
	const dispatch = useDispatch();
	const pendingTour = useSelector((state) => state?.auth?.pendingTour);
	const currentFeature = useSelector((state) => state?.auth?.onboardingState?.currentFeature);
	const currentScreen = useSelector((state) => state?.auth?.onboardingState?.currentStep);
	const { data, refetch } = useQuery(query_opGetListStepByScreen, {
		variables: { op_o_screen_id: pendingTour?.op_o_screen_id },
		skip: !pendingTour?.op_o_screen_id,
	});
	const { data: dataFeature } = useQuery(query_opGetListFeature);
	const tourRef = useRef(null);

	useEffect(() => {
		if (pendingTour?.op_o_screen_id) {
			refetch();
		}
	}, [location, pendingTour]);
	useEffect(() => {
		if (data?.opGetListStepByScreen?.data?.length && pendingTour.op_o_screen_id) {
			const steps = data.opGetListStepByScreen.data;
			if (tourRef.current) {
				tourRef.current.cancel();
			}
			tourRef.current = new Shepherd.Tour({
				defaultStepOptions: {
					cancelIcon: { enabled: true },
					scrollTo: { behavior: "smooth", block: "center" },
					classes: "shepherd-theme-custom",
				},
				useModalOverlay: false,
				arrow: true,
			});

			let currentIndex = 0;

			const getNextFeature = () => {
				if (!dataFeature?.opGetListFeature?.data) return null;

				const featureList = dataFeature.opGetListFeature.data;
				const currentFeatureIndex = featureList.findIndex(f => f.id === currentFeature);

				for (let i = currentFeatureIndex + 1; i < featureList.length; i++) {
					const feature = featureList[i];
					const hasIncompleteScreen = feature?.op_o_feature_screen?.some(screen => !screen?.status);
					if (hasIncompleteScreen) {
						return feature;
					}
				}
				return null;
			};

			const addStepAtIndex = (i) => {
				const step = steps[i];
				if (!step) return;
				if (tourRef.current.getById(step.id)) return;

				const currentElement = document.querySelector(`#${step.element_id}`);

				if (!currentElement) {
					if (i < steps.length - 1) {
						currentIndex++;
						addStepAtIndex(currentIndex);
					} else {
						tourRef.current.cancel();
						dispatch(actions.showOnboard(currentFeature, currentScreen));
					}
					return;
				}

				tourRef.current.addStep({
					id: step.id,
					title: step.title,
					text: step.description,
					attachTo: {
						element: `#${step.element_id}`,
						on: step.tool_tip_float || "bottom",
					},
					options: {
						offset: [0, 20],
					},
					beforeShowPromise: () =>
						new Promise((resolve) => {
							const interval = setInterval(() => {
								const el = document.querySelector(`#${step.element_id}`);
								if (el) {
									clearInterval(interval);
									resolve();
								}
							}, 100);
						}),
					buttons: [
						...(i > 0
							? [
								{
									text: "Quay lại",
									classes: "custom-btn",
									action: () => {
										currentIndex--;
										tourRef.current.back();
									},
								},
							]
							: []),
						{
							text: i === steps.length - 1 ? "Kết thúc" : "Tiếp tục",
							classes: `btn btn-primary`,
							disabled: !!step?.disable_button_next_action,
							action: () => {
								if (i < steps.length - 1) {
									currentIndex++;
									addStepAtIndex(currentIndex);
									tourRef.current.next();
								} else {
									tourRef.current.cancel();
									dispatch(actions.showOnboard(currentFeature, currentScreen));
								}
							},
						},
					],
					when: {
						show: () => {
							if (step.disable_button_next_action) {
								const target = document.querySelector(`#${step.element_id}`);
								if (target) {
									target.addEventListener("click", handleElementClick, { once: true });
								}
							}
						},
					},
				});
				const handleElementClick = () => {
					if (i < steps.length - 1) {
						currentIndex++;
						addStepAtIndex(currentIndex);
						tourRef.current.next();
					} else {
						tourRef.current.cancel();
						dispatch(actions.showOnboard(currentFeature, currentScreen));
					}
				};
			};

			// thêm step đầu tiên
			addStepAtIndex(currentIndex);
			tourRef.current.start();
			dispatch(actions.clearPendingTour());
		}
	}, [data, pendingTour?.op_o_screen_id, location.pathname, dataFeature]);

	useEffect(() => {
		return () => {
			if (tourRef.current) {
				tourRef.current.cancel();
				tourRef.current = null;
			}
		};
	}, [location.pathname]);

	return null;
}
