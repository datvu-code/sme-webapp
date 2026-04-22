import React, { useMemo, useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import objectPath from "object-path";
import { Brand } from "../brand/Brand";
import { AsideMenu } from "./aside-menu/AsideMenu";
import { AsideMenuNavigation, getActiveMenuIdFromPath } from "./aside-menu/AsideMenuNavigation";
import { useHtmlClassService } from "../../_core/MetronicLayout";
import clsx from "clsx";

export function Aside({ isShowAsideMenu, onMenuVisibilityChange }) {
  const uiService = useHtmlClassService();
  const location = useLocation();
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [isMenuManuallyClosed, setIsMenuManuallyClosed] = useState(false);

  const resolvedActiveMenuId = activeMenuId ?? getActiveMenuIdFromPath(location.pathname);

  const isDashboard = location.pathname === '/' || location.pathname === '/dashboard';
  // Trang không thuộc section nào (vd: /user-profile/update-information) → đóng panel menu
  const shouldShowMenu = !isMenuManuallyClosed && resolvedActiveMenuId != null && (!isDashboard || resolvedActiveMenuId !== 'homepage');
  const isMenuHidden = isDashboard && !shouldShowMenu;
  const isAsideCollapsed = !(isShowAsideMenu && shouldShowMenu);

  useEffect(() => {
    if (onMenuVisibilityChange) {
      onMenuVisibilityChange(shouldShowMenu);
    }
  }, [shouldShowMenu, onMenuVisibilityChange]);

  const layoutProps = useMemo(() => {
    return {
      disableScroll:
        objectPath.get(uiService.config, "aside.menu.dropdown") === "true" ||
        false,
      asideClassesFromConfig: uiService.getClasses("aside", true),
      disableAsideSelfDisplay:
        objectPath.get(uiService.config, "aside.self.display") === false,
      headerLogo: uiService.getLogo()
    };
  }, [uiService]);

  return (
    <>
      {isShowAsideMenu && (
        <AsideMenuNavigation
          onMenuChange={(menuId) => {
            setActiveMenuId(menuId);
            if (menuId) {
              setIsMenuManuallyClosed(false);
            }
          }}
          isMenuManuallyClosed={isMenuManuallyClosed}
        />
      )}

      <div
        id="kt_aside"
        style={{
          position: 'fixed',
          top: 0,
          left: 64,
          zIndex: 99,
          visibility: isAsideCollapsed ? 'hidden' : 'unset',
          height: '100vh',
          width: isAsideCollapsed ? 0 : 176,
          minWidth: isAsideCollapsed ? 0 : 176,
          maxWidth: isAsideCollapsed ? 0 : 176,
          transition: 'left 0.3s ease, width 0.3s ease, min-width 0.3s ease, max-width 0.3s ease',
          boxShadow: 'none',
          borderRight: isAsideCollapsed ? 'none' : '1px solid #e5e7eb',
          overflow: 'hidden',
        }}
        className={clsx('aside aside-left', layoutProps.asideClassesFromConfig, 'd-flex flex-column flex-row-auto', isMenuHidden && 'menu-hidden')}>
        <div id="kt_aside_menu_wrapper" className="aside-menu-wrapper flex-column-fluid">
          {layoutProps.disableAsideSelfDisplay && (
            <>
              <div className="header-logo">
                <Link to="">
                  <img alt="logo" src={layoutProps.headerLogo} />
                </Link>
              </div>
            </>
          )}
          <AsideMenu
            disableScroll={layoutProps.disableScroll}
            activeMenuId={resolvedActiveMenuId}
            onCloseMenu={() => {
              setActiveMenuId(null);
              setIsMenuManuallyClosed(true);
            }}
          />
        </div>
      </div>
    </>
  );
}
