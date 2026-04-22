import React, { useMemo } from "react";
import objectPath from "object-path";
import { useHtmlClassService } from "../../_core/MetronicLayout";
import { Topbar } from "./Topbar";
import { HeaderMenuWrapper } from "./header-menu/HeaderMenuWrapper";
import { AnimateLoading } from "../../../_partials/controls";
import clsx from "clsx";

export function Header({ isShowAsideMenu }) {
  const uiService = useHtmlClassService();

  const layoutProps = useMemo(() => {
    return {
      headerClasses: uiService.getClasses("header", true),
      headerAttributes: uiService.getAttributes("header"),
      headerContainerClasses: uiService.getClasses("header_container", true),
      menuHeaderDisplay: objectPath.get(
        uiService.config,
        "header.menu.self.display"
      )
    };
  }, [uiService, isShowAsideMenu]);

  // console.log({ layoutProps, isShowAsideMenu })

  return (
    <>
      <div
        className={clsx(`header ${layoutProps.headerClasses}`, !isShowAsideMenu && 'aside-hide')}
        id="kt_header"
        style={{ visibility: isShowAsideMenu ? 'unset' : 'hidden' }}

        {...layoutProps.headerAttributes}
      >
        <div className={` ${layoutProps.headerContainerClasses} d-flex align-items-stretch justify-content-between`}>
          <AnimateLoading />
          {layoutProps.menuHeaderDisplay && <HeaderMenuWrapper />}
          {!layoutProps.menuHeaderDisplay && <div />}
          <Topbar />
        </div>
      </div>
    </>
  );
}
