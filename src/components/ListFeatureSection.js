import React, { useEffect, useState } from "react";
import { ProgressBar } from "react-bootstrap";
import { useIntl } from "react-intl";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import { actions } from "../app/modules/Auth";
import { useMutation } from "@apollo/client";
import mutate_opUpdateLastFeatureOnboard from "../graphql/mutate_opUpdateLastFeatureOnboard";
import mutate_opCreateEventDone from "../graphql/mutate_opCreateEventDone";
import { useToasts } from "react-toast-notifications";
import { toAbsoluteUrl } from "../_metronic/_helpers/AssetsHelpers";

const NOTIFICATION_COLOR = "#0088FF"

const ListFeatureSection = ({ listFeature }) => {
	const { formatMessage } = useIntl();
	const history = useHistory();
	const dispatch = useDispatch();
	const { addToast } = useToasts();
	const currentFeature = useSelector((state) => state?.auth?.onboardingState?.currentFeature);
	const currentScreen = useSelector((state) => state?.auth?.onboardingState?.currentStep);
	const showError = useSelector((state) => state?.auth?.showError);
	const [loadingStates, setLoadingStates] = useState({});

	const [opUpdateLastFeatureOnboard] = useMutation(mutate_opUpdateLastFeatureOnboard, {
		awaitRefetchQueries: true,
		refetchQueries: ["opGetListFeature"],
	});
	const [opCreateEventDone] = useMutation(mutate_opCreateEventDone, {
		awaitRefetchQueries: true,
		refetchQueries: ["opGetListFeature"],
	});

	// console.log(showError)
	return (
		<div style={{ maxHeight: 400, overflow: 'scroll' }}>
			{listFeature?.map((feature) => {
				const completedStep = feature?.op_o_feature_screen?.filter((step) => !!step?.status);
				const totalStep = feature?.op_o_feature_screen;

				const isNewFeatureList = !listFeature?.some((feature) => {
					return feature?.op_o_feature_screen?.some(screen => screen?.status === 1);
				});

				return (
					<div style={{ padding: "12px 0", margin: "0 20px", borderBottom: "0.5px solid rgba(0, 0, 0, 0.15)" }}>
						<div
							className="d-flex justify-content-between align-items-center"
							onClick={() => {
								if (currentFeature == feature?.id) {
									dispatch(actions.hideFeature());
								} else {
									const currentScreen = feature?.op_o_feature_screen?.find((step) => !step?.status);
									dispatch(actions.showOnboard(feature?.id, currentScreen?.id));
								}
							}}
						>
							<strong style={{ cursor: 'pointer' }}>{feature?.title}</strong>
							{currentFeature == feature?.id ? (
								<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
									<path
										fill-rule="evenodd"
										clip-rule="evenodd"
										d="M7.64614 4.64604C7.69259 4.59948 7.74776 4.56253 7.80851 4.53733C7.86926 4.51212 7.93438 4.49915 8.00014 4.49915C8.06591 4.49915 8.13103 4.51212 8.19178 4.53733C8.25252 4.56253 8.3077 4.59948 8.35414 4.64604L14.3541 10.646C14.448 10.7399 14.5008 10.8673 14.5008 11C14.5008 11.1328 14.448 11.2602 14.3541 11.354C14.2603 11.4479 14.1329 11.5007 14.0001 11.5007C13.8674 11.5007 13.74 11.4479 13.6461 11.354L8.00014 5.70704L2.35414 11.354C2.26026 11.4479 2.13292 11.5007 2.00014 11.5007C1.86737 11.5007 1.74003 11.4479 1.64614 11.354C1.55226 11.2602 1.49951 11.1328 1.49951 11C1.49951 10.8673 1.55226 10.7399 1.64614 10.646L7.64614 4.64604Z"
										fill="#212529"
									/>
								</svg>
							) : (
								<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
									<path
										fill-rule="evenodd"
										clip-rule="evenodd"
										d="M1.64592 4.64604C1.69236 4.59948 1.74754 4.56253 1.80828 4.53733C1.86903 4.51212 1.93415 4.49915 1.99992 4.49915C2.06568 4.49915 2.13081 4.51212 2.19155 4.53733C2.2523 4.56253 2.30747 4.59948 2.35392 4.64604L7.99992 10.293L13.6459 4.64604C13.6924 4.59955 13.7476 4.56267 13.8083 4.53752C13.8691 4.51236 13.9342 4.49941 13.9999 4.49941C14.0657 4.49941 14.1308 4.51236 14.1915 4.53752C14.2522 4.56267 14.3074 4.59955 14.3539 4.64604C14.4004 4.69253 14.4373 4.74772 14.4624 4.80846C14.4876 4.86919 14.5005 4.9343 14.5005 5.00004C14.5005 5.06578 14.4876 5.13088 14.4624 5.19162C14.4373 5.25236 14.4004 5.30755 14.3539 5.35404L8.35392 11.354C8.30747 11.4006 8.2523 11.4375 8.19155 11.4628C8.13081 11.488 8.06568 11.5009 7.99992 11.5009C7.93415 11.5009 7.86903 11.488 7.80828 11.4628C7.74754 11.4375 7.69236 11.4006 7.64592 11.354L1.64592 5.35404C1.59935 5.30759 1.56241 5.25242 1.5372 5.19167C1.512 5.13093 1.49902 5.06581 1.49902 5.00004C1.49902 4.93427 1.512 4.86915 1.5372 4.80841C1.56241 4.74766 1.59935 4.69248 1.64592 4.64604Z"
										fill="#2B2B2B"
									/>
								</svg>
							)}
						</div>
						{currentFeature == feature?.id && (
							<div
								className={`feature-content ${currentFeature == feature?.id ? "open" : ""}`}
								style={{
									animation: "slideDownCustom 0.5s ease-out",
								}}
							>
								<p className="mt-4 mb-2">
									{formatMessage({ defaultMessage: "Đã hoàn thành {completed} trên {total} bước" }, { completed: completedStep?.length, total: totalStep?.length })}
								</p>
								<div>
									<ProgressBar style={{ height: 8 }} className="fs-14 mb-2" now={((completedStep?.length / totalStep?.length) * 100).toFixed()} label={``} />
								</div>
								{feature?.op_o_feature_screen?.map((screen, index) => {
									const hasCompletedScreen = feature?.op_o_feature_screen?.some(screen => screen?.status === 1);
									const shouldShowTooltip = !hasCompletedScreen;
									const isLoading = loadingStates[screen?.id] || false;

									return currentScreen == screen?.id ? (
										<div style={{ borderRadius: 4, padding: "8px 8px", background: "rgba(0, 0, 0, 0.05)", animation: "slideDownCustom 0.5s ease-out", cursor: 'pointer' }}>
											<div className="d-flex align-items-start" style={{ gap: 4 }}>
												<div>
													{!!screen?.status ? (
														<svg className="mt-1" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
															<g clipPath="url(#clip0_28864_6966)">
																<path
																	d="M16 8C16 10.1217 15.1571 12.1566 13.6569 13.6569C12.1566 15.1571 10.1217 16 8 16C5.87827 16 3.84344 15.1571 2.34315 13.6569C0.842855 12.1566 0 10.1217 0 8C0 5.87827 0.842855 3.84344 2.34315 2.34315C3.84344 0.842855 5.87827 0 8 0C10.1217 0 12.1566 0.842855 13.6569 2.34315C15.1571 3.84344 16 5.87827 16 8ZM12.03 4.97C11.9586 4.89882 11.8735 4.84277 11.7799 4.80522C11.6863 4.76766 11.5861 4.74936 11.4853 4.75141C11.3845 4.75347 11.2851 4.77583 11.1932 4.81717C11.1012 4.85851 11.0185 4.91797 10.95 4.992L7.477 9.417L5.384 7.323C5.24183 7.19052 5.05378 7.1184 4.85948 7.12183C4.66518 7.12525 4.47979 7.20397 4.34238 7.34138C4.20497 7.47879 4.12625 7.66418 4.12283 7.85848C4.1194 8.05278 4.19152 8.24083 4.324 8.383L6.97 11.03C7.04128 11.1012 7.12616 11.1572 7.21958 11.1949C7.313 11.2325 7.41305 11.2509 7.51375 11.2491C7.61444 11.2472 7.71374 11.2251 7.8057 11.184C7.89766 11.1429 7.9804 11.0837 8.049 11.01L12.041 6.02C12.1771 5.8785 12.2523 5.68928 12.2504 5.49296C12.2485 5.29664 12.1698 5.10888 12.031 4.97H12.03Z"
																	fill="#FF5629"
																/>
															</g>
															<defs>
																<clipPath id="clip0_28864_6966">
																	<rect width="16" height="16" fill="white" />
																</clipPath>
															</defs>
														</svg>
													) : (
														<svg className="mt-1" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
															<circle cx="8" cy="8" r="7.5" stroke="black" stroke-opacity="0.25" stroke-dasharray="2.91 2.91" />
														</svg>
													)}
												</div>
												<div>
													<p className="fs-14 mb-4" style={{ textDecoration: screen?.status ? "line-through" : "none", cursor: 'pointer' }}>
														{screen?.tiltle}
													</p>
													<p className="mb-4">{screen?.description}</p>
													<div className="d-flex" style={{ gap: 10 }}>
														<button
															style={{ cursor: 'pointer' }}
															onClick={async () => {
																history.push(`/${screen?.action_url}`);
																dispatch(actions.hideOnboard());
																dispatch(actions.showTour(screen?.op_o_screen_id))
																await opUpdateLastFeatureOnboard({
																	variables: {
																		last_feature_id: feature?.id,
																	},
																});
															}}
															className="btn btn-primary btn-elevate"
														>
															{screen?.action_title}
														</button>
														{screen?.status === 0 && <button
															type="button"
															disabled={isLoading}
															onClick={async () => {
																try {
																	// Set loading state for this specific screen
																	setLoadingStates(prev => ({ ...prev, [screen?.id]: true }));

																	let { data } = await opCreateEventDone({
																		variables: {
																			event_code: screen?.event_code
																		}
																	})
																	if (!data?.opCreateEventDone?.status) {
																		dispatch(actions.showError(screen?.op_o_screen_id))
																	} else {
																		const currentScreenIndex = feature?.op_o_feature_screen?.findIndex(s => s.id === screen.id);
																		const nextScreen = feature?.op_o_feature_screen?.[currentScreenIndex + 1];

																		if (nextScreen) {
																			dispatch(actions.showScreen(nextScreen.id));
																		} else {
																			dispatch(actions.hideFeature());
																		}
																	}
																} catch (error) {
																	addToast(error || formatMessage({ defaultMessage: 'Có lỗi xảy ra!' }), { appearance: 'error' })
																} finally {
																	// Clear loading state
																	setLoadingStates(prev => ({ ...prev, [screen?.id]: false }));
																}
															}}
															className="btn btn-secondary mr-4"
															style={{ width: 120 }}
														>
															{isLoading ? (
																<>
																	<span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
																</>
															) : (
																formatMessage({ defaultMessage: 'Đã hiểu' })
															)}
														</button>}
													</div>

													{isNewFeatureList && (
														<div
															className="d-flex align-items-center"
															style={{
																backgroundColor: 'white',
																padding: '10px',
																gap: "8px",
																width: '100%',
																fontWeight: 400,
																marginTop: 10,
																border: `1px solid ${NOTIFICATION_COLOR}`,
																borderRadius: '4px',
																fontSize: '12px',
																color: NOTIFICATION_COLOR,
																zIndex: 1000
															}}
														>
															<div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
																<img src={toAbsoluteUrl(`/media/logos/info.svg`)} style={{ width: 16, height: 16 }} />
															</div>
															<div>
																{formatMessage({ defaultMessage: 'Nhấn ' })}{' '}
																<span style={{ fontWeight: 500 }}>"{formatMessage({ defaultMessage: 'Đã hiểu' })}"</span>
																{' '}
																{formatMessage({ defaultMessage: ' để xác nhận hoàn thành bước hướng dẫn.' })}
															</div>
														</div>
													)}
												</div>
											</div>
											{!!screen?.error_message && !screen?.status && showError?.includes(screen?.op_o_screen_id) && <p className="text-warning mx-3 my-1" style={{ padding: '8px 10px' }}>{screen?.error_message}</p>}
										</div>
									) : (
										<div style={{ padding: "10px 8px" }}>
											<div className="d-flex align-items-center" style={{ gap: 4 }}>
												{!!screen?.status ? (
													<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
														<g clipPath="url(#clip0_28864_6966)">
															<path
																d="M16 8C16 10.1217 15.1571 12.1566 13.6569 13.6569C12.1566 15.1571 10.1217 16 8 16C5.87827 16 3.84344 15.1571 2.34315 13.6569C0.842855 12.1566 0 10.1217 0 8C0 5.87827 0.842855 3.84344 2.34315 2.34315C3.84344 0.842855 5.87827 0 8 0C10.1217 0 12.1566 0.842855 13.6569 2.34315C15.1571 3.84344 16 5.87827 16 8ZM12.03 4.97C11.9586 4.89882 11.8735 4.84277 11.7799 4.80522C11.6863 4.76766 11.5861 4.74936 11.4853 4.75141C11.3845 4.75347 11.2851 4.77583 11.1932 4.81717C11.1012 4.85851 11.0185 4.91797 10.95 4.992L7.477 9.417L5.384 7.323C5.24183 7.19052 5.05378 7.1184 4.85948 7.12183C4.66518 7.12525 4.47979 7.20397 4.34238 7.34138C4.20497 7.47879 4.12625 7.66418 4.12283 7.85848C4.1194 8.05278 4.19152 8.24083 4.324 8.383L6.97 11.03C7.04128 11.1012 7.12616 11.1572 7.21958 11.1949C7.313 11.2325 7.41305 11.2509 7.51375 11.2491C7.61444 11.2472 7.71374 11.2251 7.8057 11.184C7.89766 11.1429 7.9804 11.0837 8.049 11.01L12.041 6.02C12.1771 5.8785 12.2523 5.68928 12.2504 5.49296C12.2485 5.29664 12.1698 5.10888 12.031 4.97H12.03Z"
																fill="#FF5629"
															/>
														</g>
														<defs>
															<clipPath id="clip0_28864_6966">
																<rect width="16" height="16" fill="white" />
															</clipPath>
														</defs>
													</svg>
												) : (
													<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
														<circle cx="8" cy="8" r="7.5" stroke="black" stroke-opacity="0.25" stroke-dasharray="2.91 2.91" />
													</svg>
												)}
												<p
													className="fs-14 mb-0"
													style={{ textDecoration: screen?.status ? "line-through" : "none" }}
													onClick={() => {
														dispatch(actions.showScreen(screen?.id));
													}}
												>
													{screen?.tiltle}
												</p>
											</div>
										</div>
									);
								})}
							</div>
						)}
					</div>
				);
			})}
		</div>
	);
};

export default ListFeatureSection;
