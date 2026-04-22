import { Formik } from "formik";
import queryString from 'querystring';
import React, { useMemo } from "react";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import { Input, Button } from "../../../../../ui/common";

const FunnelIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sliders-horizontal-icon lucide-sliders-horizontal"><path d="M10 5H3" /><path d="M12 19H3" /><path d="M14 3v4" /><path d="M16 17v4" /><path d="M21 12h-9" /><path d="M21 19h-5" /><path d="M21 5h-7" /><path d="M8 10v4" /><path d="M8 12H3" /></svg>
);

export function ProductsFilter({
  onDelete,
  onHide,
  onShow,
  onCreateOnStore,
  onCreateMutilTag,
  onUpdateProduct,
  onToggleDrawer,
  nameSearch,
  setNameSearch }) {
  const location = useLocation()
  const history = useHistory()
  const { formatMessage } = useIntl()
  const params = queryString.parse(location.search.slice(1, 100000))

  const checkedFilterBoxProducts = useMemo(
    () => {
      const KEYS_IN_BOX_SEARCH = ['tags', 'has_product_connected', 'has_origin_image', 'brands'];

      let checked = KEYS_IN_BOX_SEARCH?.some(
        _key => _key in params
      );

      return checked;
    }, [location.search]
  );

  return (
    <>

      <div className='d-flex w-100 mb-1 pt-2'>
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
              handleSubmit,
            }) => (
              <form onSubmit={handleSubmit} className="form form-label-right" style={{ marginBottom: 0 }}>
                <div className="form-group row d-flex align-items-end" style={{ marginBottom: 0 }} >
                  <div className="col-4" >
                    <Input
                      type="text"
                      size="default"
                      placeholder={formatMessage({ defaultMessage: "Tên sản phẩm/SKU" })}
                      leftIcon={<i className="flaticon2-search-1"></i>}
                      value={nameSearch || ''}
                      onBlur={(e) => {
                        history.push(`${location.pathname}?${queryString.stringify({
                          ...(params || {}),
                          page: 1
                        })}`)
                        !!setNameSearch && setNameSearch(e.target.value)
                      }}
                      onChange={(e) => {
                        !!setNameSearch && setNameSearch(e.target.value)
                      }}
                      onKeyDown={e => {
                        if (e.keyCode == 13) {
                          history.push(`${location.pathname}?${queryString.stringify({
                            ...(params || {}),
                            page: 1
                          })}`)
                          !!setNameSearch && setNameSearch(e.target.value)
                        }
                      }}
                    />
                  </div>

                  <Button
                    variant="secondary"
                    size="default"
                    onClick={onToggleDrawer}
                    style={{
                      color: checkedFilterBoxProducts ? '#ff6d49' : '',
                      border: `1px solid ${checkedFilterBoxProducts ? '#ff6d49' : '#ebecf3'}`,
                      backgroundColor: checkedFilterBoxProducts ? 'transparent' : '#E5E5E5',
                    }}
                    rightIcon={<FunnelIcon size={16} />}
                  >
                    {formatMessage({ defaultMessage: 'Lọc sản phẩm' })}
                  </Button>
                </div>
              </form>
            )}
          </Formik>
        </div>
      </div>
    </>
  );
}
