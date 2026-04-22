import React, { useMemo, useState } from "react";
import objectPath from "object-path";
// LayoutContext
import { useHtmlClassService } from "../_core/MetronicLayout";
// Import Layout components
import { Header } from "./header/Header";
import { HeaderMobile } from "./header-mobile/HeaderMobile";
import { Aside } from "./aside/Aside";
import { Footer } from "./footer/Footer";
import { LayoutInit } from "./LayoutInit";
import { SubHeader } from "./subheader/SubHeader";
import { QuickPanel } from "./extras/offcanvas/QuickPanel";
import { QuickUser } from "./extras/offcanvas/QuickUser";
import { ScrollTop } from "./extras/ScrollTop";
import { StickyToolbar } from "./extras/StickyToolbar";
import StepModal from "../../../components/StepModal";
import { useLocation, useHistory } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { actions } from "../../../app/modules/Auth";
import clsx from "clsx";
import ZaloChatWidget from "../../../components/ZaloWidget";
import ModalExpired from "../../../components/ModalExpired";
import OnboardingListFeature from "../../../components/OnboardingListFeature";
import queryString from 'querystring'

export function Layout({ children }) {
    const location = useLocation();
    const history = useHistory();
    const dispatch = useDispatch();
    const uiService = useHtmlClassService();
    const showIntroStep = useSelector((state) => state.auth.showIntroStep);
    const params = queryString.parse(location.search.slice(1, 100000));
    const [shouldShowMenu, setShouldShowMenu] = useState(true);
    // const user = useSelector((state) => state.auth.user)
    // const [showChangePassword, setShowChangePassword] = useState(false)

    // useMemo(() => {
    //     if (isMoreThanSixMonths(user?.last_change_password_at)) {
    //         setShowChangePassword(true)
    //     } else {
    //         setShowChangePassword(false)
    //     }
    // }, [user])
    // console.log(user)

    const layoutProps = useMemo(() => {
        return {
            layoutConfig: uiService.config,
            selfLayout: objectPath.get(uiService.config, "self.layout"),
            asideDisplay: objectPath.get(uiService.config, "aside.self.display"),
            subheaderDisplay: objectPath.get(uiService.config, "subheader.display"),
            desktopHeaderDisplay: objectPath.get(
                uiService.config,
                "header.self.fixed.desktop"
            ),
            contentCssClasses: uiService.getClasses("content", true),
            contentContainerClasses: uiService.getClasses("content_container", true),
            contentExtended: objectPath.get(uiService.config, "content.extended")
        };
    }, [uiService]);

    const [isShowStepIntro, onHideStepIntro] = useMemo(() => {
        return [
            location.pathname != '/user-profile/update-information' && !!showIntroStep,
            () => {
                dispatch(actions.hideIntroStep());
                history.push('/dashboard');
            }
        ]
    }, [location?.pathname, showIntroStep]);

    const isShowAsideMenu = useMemo(() => {
        return location?.pathname != '/frame-image/create-editor' && !params?.fullScreen && location?.pathname != '/workspace/create' && !location?.pathname?.startsWith('/workspace/edit/') && !location?.pathname?.startsWith('/frame-image/editor');
    }, [location?.pathname, params]);

    const isShowFooter = useMemo(() => {
        return location?.pathname != '/workspace/create' && !location?.pathname?.startsWith('/workspace/edit/');
    }, [location?.pathname]);

    const isShowFloatingButtons = useMemo(() => {
        return location?.pathname != '/workspace/create' && !location?.pathname?.startsWith('/workspace/edit/');
    }, [location?.pathname]);

    const fromAgency = localStorage.getItem('fromAgency')
    const jwt = localStorage.getItem('jwt')

    return layoutProps.selfLayout !== "blank" ? (
        <>
            {!!fromAgency && !jwt && <ModalExpired />}
            <HeaderMobile />
            <StepModal show={isShowStepIntro} onHide={onHideStepIntro} />
            <Header isShowAsideMenu={isShowAsideMenu} />
            <div className="d-flex flex-column flex-root">
                <div className="d-flex flex-row flex-column-fluid page">
                    {layoutProps.asideDisplay && location?.pathname != '/report/dashboard/edit' && <Aside isShowAsideMenu={isShowAsideMenu} onMenuVisibilityChange={setShouldShowMenu} style={{ borderRight: '1px solid #e0e0e0' }} />}
                    <div className={clsx("d-flex flex-column flex-row-fluid wrapper", !isShowAsideMenu && 'layout-aside-hide', !shouldShowMenu && 'menu-manually-closed')} id="kt_wrapper">
                        <div
                            id="kt_content"
                            className={`content ${layoutProps.contentCssClasses} d-flex flex-column flex-column-fluid`}
                        >
                            {/* {layoutProps.subheaderDisplay && <SubHeader/>} */}
                            {!layoutProps.contentExtended && (
                                <div className="d-flex flex-column-fluid">
                                    <div className={layoutProps.contentContainerClasses} style={{ padding: '12px' }}>
                                        <div className="tw-px-0 tw-py-0">
                                            {children}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {layoutProps.contentExtended && { children }}
                        </div>
                        {/* {isShowFooter && <Footer />} */}
                    </div>
                </div>
            </div>
            <QuickUser />
            <QuickPanel />
            {isShowFloatingButtons && <ScrollTop />}
            {/* <StickyToolbar/> */}
            <LayoutInit />
            {isShowFloatingButtons && <ZaloChatWidget />}
            {isShowFloatingButtons && <OnboardingListFeature />}
            {/* {showChangePassword && <ModalChangePassword show={showChangePassword} onSubmit={() => {
                history.push('/setting/users/change-password')
                setShowChangePassword(false)
            }} onHide={() => {
                setShowChangePassword(false)
            }} />} */}
        </>
    ) : (
        // BLANK LAYOUT
        <div className="d-flex flex-column flex-root">{children}</div>
    );
}
