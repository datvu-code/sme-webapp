import React, { useMemo } from "react";
import { AsideMenuList } from "./AsideMenuList";
import { useHtmlClassService } from "../../../_core/MetronicLayout";
import { useIntl } from "react-intl";
export function AsideMenu({ disableScroll, activeMenuId, onCloseMenu }) {
  const { formatMessage } = useIntl()
  const uiService = useHtmlClassService();
  const layoutProps = useMemo(() => {
    return {
      layoutConfig: uiService.config,
      asideMenuAttr: uiService.getAttributes("aside_menu"),
      ulClasses: uiService.getClasses("aside_menu_nav", true),
      asideClassesFromConfig: uiService.getClasses("aside_menu", true)
    };
  }, [uiService]);

  return (
    <>
      {/* begin::Menu Container */}
      <div
        id="kt_aside_menu"
        data-menu-vertical="1"
        style={{ maxHeight: '100vh', paddingTop: '65px', backgroundColor: '#f5f5f5' }}
        className={`aside-menu mb-4 ${layoutProps.asideClassesFromConfig}`}
        {...layoutProps.asideMenuAttr}
      >
        <AsideMenuList layoutProps={layoutProps} activeMenuId={activeMenuId} onCloseMenu={onCloseMenu} />
      </div>
      {/* end::Menu Container */}
    </>
  );
}
