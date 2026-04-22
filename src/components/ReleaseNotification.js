import React, { useEffect } from "react";
import { useQuery } from "@apollo/client";
import { useIntl } from "react-intl";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import query_opGetLastVersion from "../graphql/query_opGetLastVersion";
import { Modal } from "react-bootstrap";
import SwipperCore, { Navigation, Pagination } from 'swiper';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/swiper.scss';
import 'swiper/components/navigation/navigation.scss';
import 'swiper/components/pagination/pagination.scss';
import { actions } from "../app/modules/Auth";
SwipperCore.use([Navigation]);
SwipperCore.use([Pagination]);

const ReleaseNotification = () => {
    const location = useLocation();
    const user = useSelector((state) => state.auth.user)
    const smeId = user?.sme_id;
    const stateReleaseAll = JSON.parse(localStorage.getItem('stateRelease') || '{}');
    const stateReleaseLocal = stateReleaseAll[smeId] || {};
    const showReleaseNoti = useSelector(state => state.auth.showReleaseNoti)
    const { formatMessage } = useIntl()
    const dispatch = useDispatch()

    const { data: opGetLastVersion, loading: loadingOpGetLastVersion, refetch: refetchOpGetLastVersion } = useQuery(query_opGetLastVersion, {
        fetchPolicy: 'no-cache'
    })
    useEffect(() => {
        if (!smeId) return;
        refetchOpGetLastVersion();
    }, [location.pathname, showReleaseNoti]);
    useEffect(() => {
        if (loadingOpGetLastVersion || !smeId || !opGetLastVersion?.opGetLastVersion?.data?.id) return;

        const lastVersionId = opGetLastVersion?.opGetLastVersion?.data?.id;
        const savedVersionId = stateReleaseLocal?.last_version_id;

        if (!savedVersionId || savedVersionId !== lastVersionId) {
            dispatch(actions.showReleaseNoti());
        } else {
            dispatch(actions.hideReleaseNoti());
        }
    }, [smeId, stateReleaseLocal, opGetLastVersion]);

    return <>
        <Modal show={showReleaseNoti} aria-labelledby="example-modal-sizes-title-sm" centered
            onHide={() => { return }}
            size="xl"
            backdrop={true}
            dialogClassName={"body-dialog-connect"}>
            <Modal.Header className="justify-content-center">
                <Modal.Title className="d-flex justify-content-center">
                    {formatMessage({ defaultMessage: "CẬP NHẬT TÍNH NĂNG MỚI" })}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="overlay overlay-block cursor-default">
                <Swiper
                    onSlideChange={() => { }}
                    onSwiper={(swiper) => { }}
                    observer={true}
                    // slidesPerGroup={5}                    
                    observeParents={true}
                    freeMode={true}
                    watchSlidesVisibility={true}
                    watchSlidesProgress={true}
                    modules={[Navigation, Pagination]}
                    navigation={{ clickable: true }}
                    pagination={{ clickable: true }}
                    style={{ padding: '5px 0px' }}
                    autoplay={{
                        delay: 3000,
                        disableOnInteraction: false
                    }}
                    breakpoints={{
                        0: {
                            slidesPerView: 1,
                            slidesPerGroup: 1,
                        },
                        480: {
                            slidesPerView: 1,
                            slidesPerGroup: 1,
                        },
                        768: {
                            slidesPerView: 1,
                            slidesPerGroup: 1,
                        },
                        1024: {
                            slidesPerView: 1,
                            slidesPerGroup: 1,
                        },
                        1280: {
                            slidesPerView: 1,
                            slidesPerGroup: 1,
                        },
                        1500: {
                            slidesPerView: 1,
                            slidesPerGroup: 1,
                        }
                    }}
                >
                    {opGetLastVersion?.opGetLastVersion?.data?.contents?.map((item, idx) => {
                        return <SwiperSlide className='mb-8 custom_slide' key={idx}>
                            <div
                                style={{
                                    maxHeight: '500px', // or any height you want
                                    overflowY: 'auto',
                                    padding: '1rem',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <p style={{ textAlign: 'center', fontSize: 22 }}>
                                        <strong>{item?.title}</strong>
                                    </p>
                                    <div className="ql-editor" dangerouslySetInnerHTML={{ __html: item.content }} />
                                </div>
                            </div>
                        </SwiperSlide>

                    })}
                </Swiper>
            </Modal.Body>
            <Modal.Footer className="form" style={{ borderTop: "1px solid #dbdbdb", justifyContent: "end", paddingTop: 10, paddingBottom: 10 }}>
                <div className="form-group">
                    <button type="button" onClick={() => {
                        const stateReleaseAll = JSON.parse(localStorage.getItem('stateRelease') || '{}');
                        stateReleaseAll[smeId] = {
                            last_version_id: opGetLastVersion?.opGetLastVersion?.data?.id,
                            isHiden: true
                        };
                        localStorage.setItem('stateRelease', JSON.stringify(stateReleaseAll));
                        dispatch(actions.hideReleaseNoti())
                        window.location.reload()
                    }} className="btn btn-primary btn-elevate mr-3" style={{ width: 100 }}>
                        {formatMessage({ defaultMessage: "Đã hiểu" })}
                    </button>
                    <button type="button" onClick={() => {
                        const stateReleaseAll = JSON.parse(localStorage.getItem('stateRelease') || '{}');
                        stateReleaseAll[smeId] = {
                            last_version_id: opGetLastVersion?.opGetLastVersion?.data?.id,
                            isHiden: false
                        };
                        localStorage.setItem('stateRelease', JSON.stringify(stateReleaseAll));
                        dispatch(actions.hideReleaseNoti())
                        window.location.reload()
                    }} className="btn btn-secondary" style={{ width: 100 }}>
                        {formatMessage({ defaultMessage: "Bỏ qua" })}
                    </button>
                </div>
            </Modal.Footer>
        </Modal>
    </>;
};

export default ReleaseNotification;
