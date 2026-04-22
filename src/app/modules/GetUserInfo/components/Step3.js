import React from "react";
import { Card, Checkbox, InputVertical } from "../../../../_metronic/_partials/controls";
import { Field, useFormikContext } from "formik";
import { useIntl } from "react-intl";
import { BUSSINESS_TYPE_OPTION, CHANNEL_OPTION, ORDER_COUNT_OPTION } from "../constants";
import { Swiper, SwiperSlide } from "swiper/react";
import { useMutation, useQuery } from "@apollo/client";
import query_opGetListFeature from "../../../../graphql/query_opGetListFeature";
import mutate_opCollectInforOnboard from "../../../../graphql/mutate_opCollectInforOnboard";
import { useToasts } from "react-toast-notifications";
import { useHistory } from 'react-router-dom'
import { useDispatch } from "react-redux";
import { actions } from "../../Auth";

export default function Step3({ setStep }) {
    const { formatMessage } = useIntl()
    const history = useHistory()
    const dispatch = useDispatch()
    const { values, setFieldValue } = useFormikContext()
    const { addToast } = useToasts()

    const { data: opGetListFeature, loading: loadingOpGetListFeature } = useQuery(query_opGetListFeature, {
        fetchPolicy: 'cache-and-network'
    })

    const [opCollectInforOnboard] = useMutation(mutate_opCollectInforOnboard)

    return (
        <>
            <div className="">
                <Swiper
                    onSlideChange={() => { }}
                    onSwiper={(swiper) => { }}
                    observer={true}
                    observeParents={true}
                    freeMode={true}
                    watchSlidesVisibility={true}
                    watchSlidesProgress={true}
                    modules={[Navigation]}
                    navigation={{ clickable: true }}
                    style={{ padding: '5px 0px' }}
                    autoplay={{
                        delay: 3000,
                        disableOnInteraction: false
                    }}
                    breakpoints={{
                        0: {
                            slidesPerView: 1,
                            slidesPerGroup: 1,
                            spaceBetween: 10
                        },
                        480: {
                            slidesPerView: 2,
                            slidesPerGroup: 2,
                            spaceBetween: 10
                        },
                        768: {
                            slidesPerView: 3,
                            slidesPerGroup: 3,
                            spaceBetween: 10,
                        },
                        1024: {
                            slidesPerView: 3,
                            slidesPerGroup: 3,
                            spaceBetween: 15
                        },
                        1280: {
                            slidesPerView: 4,
                            slidesPerGroup: 4,
                            spaceBetween: 15
                        },
                        1500: {
                            slidesPerView: 4,
                            slidesPerGroup: 4,
                            spaceBetween: 20
                        }
                    }}
                >
                    {!loadingOpGetListFeature && opGetListFeature?.opGetListFeature?.data?.map(
                        (feature, index) => (
                            <SwiperSlide key={`static-report-${index}`}>
                                <div
                                    className='d-flex flex-column justify-content-between px-4'
                                    style={{
                                        borderRadius: 8,
                                        minHeight: '470px',
                                        // overflow: 'hidden',
                                        border: '1px solid rgba(0, 0, 0, 0.1)'
                                    }}
                                >
                                    <div className="d-flex flex-column">
                                        <img src={feature?.thumbnail_url} />
                                        <p className="fs-14 mt-4"
                                            style={{ minHeight: '40px' }}
                                        ><strong>{feature?.title}</strong></p>
                                        <p className="mb-8">{feature?.description}</p>
                                    </div>
                                    <div className="d-flex justify-content-end mb-4">
                                        <button
                                            className="btn"
                                            style={{ color: "#ff5629", borderColor: "#ff5629", background: "#ffffff" }}
                                            type="submit"
                                            onClick={async (e) => {
                                                let { data } = await opCollectInforOnboard({
                                                    variables: {
                                                        payload: JSON.stringify(values),
                                                        step: 2,
                                                        is_collected: 1
                                                    }
                                                })
                                                if (data?.opCollectInforOnboard?.success) {
                                                    const currentScreen = feature?.op_o_feature_screen?.find((step) => !step?.status)
                                                    history.push('/dashboard')
                                                    dispatch(actions.showOnboard(feature?.id, currentScreen?.id))
                                                } else {
                                                    addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra vui lòng thử lại' }), { appearance: 'error' })
                                                }
                                            }}
                                        >
                                            {formatMessage({ defaultMessage: "Khám phá ngay" })}
                                        </button>
                                    </div>
                                </div>
                            </SwiperSlide>
                        )
                    )}
                </Swiper>
            </div >
            <div className="row my-4">
                <div className="col-12 d-flex justify-content-between align-items-center">
                    <div className="d-flex justify-content-end align-items-center cursor-pointer" style={{ gap: 4 }} onClick={() => setStep(2)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" class="bi bi-chevron-left" viewBox="0 0 16 16">
                            <path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z" />
                        </svg>
                        <span>Quay lại</span>
                    </div>
                    <div className="d-flex justify-content-end align-items-center cursor-pointer" style={{ gap: 4 }} onClick={async () => {
                        let { data } = await opCollectInforOnboard({
                            variables: {
                                payload: JSON.stringify(values),
                                step: 2,
                                is_collected: 1
                            }
                        })
                        if (data?.opCollectInforOnboard?.success) {
                            history.push('/dashboard')
                            const currentFeature = opGetListFeature?.opGetListFeature?.data?.length ? opGetListFeature?.opGetListFeature?.data[0] : null
                            const currentScreen = currentFeature?.op_o_feature_screen?.length ? currentFeature?.op_o_feature_screen?.[0] : null
                            dispatch(actions.showOnboard(currentFeature?.id, currentScreen?.id))
                        } else {
                            addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra vui lòng thử lại' }), { appearance: 'error' })
                        }
                    }}>
                        <span>Tiếp theo</span>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            fill="currentColor"
                            class="bi bi-chevron-right"
                            viewBox="0 0 16 16"
                        >
                            <path
                                fill-rule="evenodd"
                                d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"
                            />
                        </svg>
                    </div>
                </div>
            </div>
        </>
    );
}
