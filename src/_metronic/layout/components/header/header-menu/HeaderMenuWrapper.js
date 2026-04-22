import React, { useMemo, useLayoutEffect } from "react";
import objectPath from "object-path";
import { Link, useLocation } from "react-router-dom";
import { toAbsoluteUrl } from "../../../../_helpers";
import { useHtmlClassService } from "../../../_core/MetronicLayout";
import { getBreadcrumbsAndTitle, useSubheader } from "../../../_core/MetronicSubheader";
import { BreadCrumbs } from "../../subheader/components/BreadCrumbs";

export function HeaderMenuWrapper() {
    const uiService = useHtmlClassService();
    const location = useLocation();
    const subheader = useSubheader();

    const layoutProps = useMemo(() => {
        return {
            config: uiService.config,
            ktMenuClasses: uiService.getClasses("header_menu", true),
            rootArrowEnabled: objectPath.get(
                uiService.config,
                "header.menu.self.root-arrow"
            ),
            menuDesktopToggle: objectPath.get(uiService.config, "header.menu.desktop.toggle"),
            headerMenuAttributes: uiService.getAttributes("header_menu"),
            headerSelfTheme: objectPath.get(uiService.config, "header.self.theme"),
            ulClasses: uiService.getClasses("header_menu_nav", true),
            disabledAsideSelfDisplay:
                objectPath.get(uiService.config, "aside.self.display") === false,
            subheaderDisplay: objectPath.get(uiService.config, "subheader.display"),
        };
    }, [uiService]);

    useLayoutEffect(() => {
        const aside = getBreadcrumbsAndTitle("kt_aside_menu", location.pathname);
        const header = getBreadcrumbsAndTitle("kt_header_menu", location.pathname);
        const breadcrumbs = (aside && aside.breadcrumbs.length > 0) ? aside.breadcrumbs : header.breadcrumbs;
        subheader.setBreadcrumbs(breadcrumbs);
        subheader.setTitle((aside && aside.title && aside.title.length > 0) ? aside.title : header.title);
    }, [location.pathname]);

    const getHeaderLogo = () => {
        let result = "logo-dark.svg";
        if (layoutProps.headerSelfTheme && layoutProps.headerSelfTheme !== "dark") {
            result = "logo-dark.svg";
        }
        return toAbsoluteUrl(`/media/logos/${result}`);
    };

    return (
        <div className="header-menu-wrapper header-menu-wrapper-left d-flex align-items-center" id="kt_header_menu_wrapper">
            <div className="header-logo mr-3">
                <Link to="/">
                    <img alt="logo" style={{ height: 35 }} src={getHeaderLogo()} />
                </Link>
            </div>
            <div className="d-flex align-items-center flex-wrap" style={{ fontSize: 14, fontWeight: 700 }}>
                {!!subheader.title && (
                    <span className="mr-2" style={{ color: '#8C8C8C' }}>{subheader.title}</span>
                )}
                <BreadCrumbs items={subheader.breadcrumbs} title={subheader.title} />
            </div>
            {layoutProps.subheaderDisplay && (
                <div className="d-flex align-items-center ml-auto">
                    {subheader.toolBar[location.pathname]}
                </div>
            )}
        </div>
    );
}
