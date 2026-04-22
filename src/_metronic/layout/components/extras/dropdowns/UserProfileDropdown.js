/* eslint-disable no-restricted-imports */
/* eslint-disable no-script-url,jsx-a11y/anchor-is-valid */
import Avatar from "@material-ui/core/Avatar";
import React from "react";
import Dropdown from "react-bootstrap/Dropdown";
import { useIntl } from "react-intl";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { DropdownTopbarItemToggler } from "../../../../_partials/dropdowns";

export function UserProfileDropdown() {
  const { user } = useSelector((state) => state.auth);
  const { formatMessage } = useIntl();
  // const uiService = useHtmlClassService();
  // const layoutProps = useMemo(() => {
  //   return {
  //     light:
  //       objectPath.get(uiService.config, "extras.user?.dropdown.style") ===
  //       "light",
  //   };
  // }, [uiService]);

  const fromAgency = localStorage.getItem('fromAgency')

  return (
    <Dropdown drop="down" alignRight>
      <Dropdown.Toggle
        as={DropdownTopbarItemToggler}
        id="dropdown-toggle-user-profile"
      >
        <div
          className={
            "btn btn-icon w-auto btn-clean d-flex align-items-center btn-lg px-1"
          }
        >
          <Avatar variant='circular' style={{ width: '35px', height: '35px' }} src={user?.avatar_url}>
            {!user?.avatar_url && (user?.full_name?.[0] || user?.email?.[0] || 'D')}
          </Avatar>
        </div>
      </Dropdown.Toggle>
      <Dropdown.Menu className="p-0 m-0 dropdown-menu-right dropdown-menu-user dropdown-menu-anim dropdown-menu-top-unround dropdown-menu-xl">
        <div className="navi navi-spacer-x-0 my-4">

          <div to="/user-profile/update-information" className="navi-item border-bottom px-8 cursor-pointer">
            <div className="navi-link" style={{ overflow: 'hidden' }}>
              <div className="navi-text">
                <div className="font-weight-bold cursor-pointer">
                  <div style={{ fontWeight: 'bold' }}>{user?.email}</div>
                  {!!user?.is_subuser ? (
                    <small>{user?.full_name}</small>
                  ) : (
                    <small>
                      {(() => {
                        switch (user?.business_model) {
                          case 'enterprise':
                            return formatMessage({ defaultMessage: 'Doanh nghiệp' })
                          case 'individual':
                            return formatMessage({ defaultMessage: 'Cá nhân' })
                          default:
                            return ''
                        }
                      })()}
                    </small>
                  )}
                </div>
              </div>
            </div>
          </div>
          {!fromAgency && (
            <>
              {
                window.location.pathname != "/user-profile/update-information" ?
                  <Link to="/user-profile/update-information" className="navi-item px-8 border-bottom cursor-pointer">
                    <div className="navi-link">
                      <div className="navi-text">
                        <div className="font-weight-bold cursor-pointer">
                          {formatMessage({ defaultMessage: 'Thông tin cá nhân' })}
                        </div>
                      </div>
                    </div>
                  </Link>
                  :
                  <div className="navi-item px-8 border-bottom cursor-pointer">
                    <div className="navi-link">
                      <div className="navi-text">
                        <div className="font-weight-bold cursor-pointer">
                          {formatMessage({ defaultMessage: 'Thông tin cá nhân' })}
                        </div>
                      </div>
                    </div>
                  </div>
              }
            </>
          )}
          <Link to="/logout" className="navi-item px-8 cursor-pointer">
            <div className="navi-link">
              <div className="navi-text">
                <div className="font-weight-bold cursor-pointer">
                  {formatMessage({ defaultMessage: 'Đăng xuất' })}
                </div>
              </div>
            </div>
          </Link>
        </div>
      </Dropdown.Menu>
    </Dropdown>
  );
}
