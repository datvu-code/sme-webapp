import { Formik } from "formik";
import queryString from 'querystring';
import React, { useEffect, useMemo } from "react";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import Card from "@/ui/common/Card"
import { Tab, ReSelectStandalone, Input, Tooltip, Button } from "@/ui/common";

export function ProductsFilter({ onSearch, onDelete, onHide, onShow, onCreateOnStore, onCreateMutilTag, onToggleDrawer, onUpdateProduct, nameSearch, setNameSearch }) {
  const location = useLocation()
  const history = useHistory()
  const { addToast } = useToasts();
  const { formatMessage } = useIntl()
  const params = queryString.parse(location.search.slice(1, 100000))

  const [localKeyword, setLocalKeyword] = React.useState(nameSearch || "");

  const checkedFilterBoxProducts = useMemo(
    () => {
      const KEYS_IN_BOX_SEARCH = ['tags', 'has_product_connected', 'has_origin_image'];

      let checked = KEYS_IN_BOX_SEARCH?.some(
        _key => _key in params
      );

      return checked;
    }, [location.search]
  );

  useEffect(() => {
    setLocalKeyword(nameSearch || "");
  }, [nameSearch]);

  return (
    <>
    <Card>
      <div className='d-flex w-100'>
        <div style={{ flex: 1 }} >
          <Formik
            initialValues={{
              status: "", // values => All=""/Selling=0/Sold=1
              condition: "", // values => All=""/New=0/Used=1
              searchText: "",
            }}
            onSubmit={(values) => {
            }}
          >
            {({
              values,
              handleSubmit,
              handleBlur,
              handleChange,
              setFieldValue,
            }) => (
              <form onSubmit={handleSubmit} className="form form-label-right" style={{ marginBottom: 0 }}>
                <div className="form-group row d-flex align-items-end" style={{ marginBottom: 0 }}>
                  <div className="col-4 input-icon tw-mr-1" >
                    <Input
                      type="text"
                      placeholder={formatMessage({ defaultMessage: "Tên sản phẩm/SKU" })}
                      value={localKeyword}
                      onChange={(e) => setLocalKeyword(e.target.value)}
                      leftIcon={<i className="flaticon2-search-1 icon-md" />}
                      onBlur={() => {
                        onSearch(localKeyword);
                        history.push(
                          `${location.pathname}?${queryString.stringify({
                            ...(params || {}),
                            page: 1,
                          })}`
                        );
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          onSearch(localKeyword);
                          history.push(
                            `${location.pathname}?${queryString.stringify({
                              ...(params || {}),
                              page: 1,
                            })}`
                          );
                        }
                      }}
                    />
                    {/* <span><i className="flaticon2-search-1 icon-md ml-6"></i></span> */}
                  </div>

                  {/*
            <Button
                variant="secondary"
                className="tw-justify-between tw-px-4"
                onClick={onToggleDrawer}
              >
                <span className="tw-flex tw-items-center tw-text-xs tw-font-medium">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-settings2-icon lucide-settings-2 tw-mr-2" style={{ color: checkedFilterBoxOrders ? "#ff6d49" : "#40464D" }}>
                    <path d="M14 17H5"/>
                    <path d="M19 7h-9"/>
                    <circle cx="17" cy="17" r="3"/>
                    <circle cx="7" cy="7" r="3"/>
                  </svg>
                  {formatMessage({ defaultMessage: "Lọc nâng cao" })}
            </span>
              </Button>
                  */}

              <Button
                variant="secondary"
                className="tw-justify-between tw-px-4"
                onClick={onToggleDrawer}
              >
                <span className="tw-flex tw-items-center tw-text-xs tw-font-medium">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-settings2-icon lucide-settings-2 tw-mr-2"
                    style={{
                      color: checkedFilterBoxProducts ? '#ff6d49' : '',
                      // border: `1px solid ${checkedFilterBoxProducts ? '#ff6d49' : '#ebecf3'}`,
                      // borderRadius: 6, height: 40, cursor: 'pointer'
                    }}
                  >
                    <path d="M14 17H5"/>
                    <path d="M19 7h-9"/>
                    <circle cx="17" cy="17" r="3"/>
                    <circle cx="7" cy="7" r="3"/>
                  </svg>
                  {formatMessage({ defaultMessage: "Lọc sản phẩm" })}
                </span>
              </Button>
                  
                  {/* <div className="col-3 pl-1">
                    <div
                      className="d-flex align-items-center justify-content-between px-4 py-2"
                      style={{
                        color: checkedFilterBoxProducts ? '#ff6d49' : '',
                        border: `1px solid ${checkedFilterBoxProducts ? '#ff6d49' : '#ebecf3'}`,
                        borderRadius: 6, height: 40, cursor: 'pointer'
                      }}
                      onClick={onToggleDrawer}
                    >
                      <span>{formatMessage({ defaultMessage: 'Lọc sản phẩm' })}</span>
                      <span><i style={{ color: checkedFilterBoxProducts ? '#ff6d49' : '' }} className="fas fa-filter icon-md ml-6"></i></span>
                    </div>
                  </div> */}


                </div>
              </form>
            )}
          </Formik>
        </div>
      </div>
      </Card>
    </>
  );
}
