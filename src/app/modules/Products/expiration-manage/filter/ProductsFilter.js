import React, { useEffect, useMemo, useState } from "react";
import { Formik } from "formik";
import _ from "lodash";
import { useProductsUIContext } from "../../ProductsUIContext";
import { useHistory, useLocation } from "react-router-dom";
import queryString from 'querystring'
import { useQuery } from "@apollo/client";
import Select from "react-select";
import query_sme_product_status from "../../../../../graphql/query_sme_product_status";
import { useToasts } from "react-toast-notifications";
import { useIntl } from "react-intl";
import { HistoryRounded } from "@material-ui/icons";
import ModalInventoryExport from "../dialog/ModalInventoryExport";
import query_sme_brands from "../../../../../graphql/query_sme_brands";
import query_smeWarehouse from "../../../../../graphql/query_smeWarehouse";
import Card from "@/ui/common/Card"
import { Tab, ReSelectStandalone, Input, Tooltip, Button } from "@/ui/common";

export function ProductsFilter() {
  const location = useLocation()
  const history = useHistory()
  const { addToast } = useToasts();
  const { formatMessage } = useIntl()
  const params = queryString.parse(location.search.slice(1, 100000))
  const [valueInput, setValueInput] = useState(params?.name || '')
  const [openModalInventory, setOpenModalInventory] = useState(false)
  // Products UI Context
  const { ids, setIds, optionsProductTag } = useProductsUIContext();
  
  const OPTIONS_TYPE_SEARCH = [
    { value: 'variant_name', label: formatMessage({ defaultMessage: 'Tên hàng hóa' }), placeholder: formatMessage({defaultMessage: 'Tên hàng hóa'}) },
    { value: 'sku', label: formatMessage({ defaultMessage: 'SKU' }), placeholder: formatMessage({defaultMessage: 'Mã SKU'}) },
    { value: 'lot_serial', label: formatMessage({ defaultMessage: 'Mã lô' }), placeholder: formatMessage({defaultMessage: 'Mã lô'}) },
  ];

  useEffect(() => {
    // return () => { setIds([]) }
  }, [location.search])
  const { loading, data } = useQuery(query_smeWarehouse)

  const {data: statusData} = useQuery(query_sme_product_status)
  const activeStatus = statusData?.sme_product_status?.filter((status) => status?.status)

  const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
    fetchPolicy: 'cache-and-network'
  });

  const optionBrands = useMemo(() => {
      if(!dataBrand?.sme_brands?.length) return []
      let _options = dataBrand?.sme_brands?.map(brand => {
          return { label: brand.name, value: brand.id}
      })
      return _options
  }, [dataBrand])

  const currentBrands = useMemo(
      () => {
          let parseParamsBrands = params?.brands?.split(',');
          let _current = optionBrands?.filter(
              _option => parseParamsBrands?.some(param => Number(param) == _option?.value)
          );

          return _current || []
      }, [params?.brands, optionBrands]
  );

  const placeholder = useMemo(() => {
    if(!!params?.typeSearch) {
      const searchOption = OPTIONS_TYPE_SEARCH?.find(option => option?.value == params?.typeSearch)
      return searchOption?.placeholder
    }
    return OPTIONS_TYPE_SEARCH[0]?.placeholder
  }, [params?.typeSearch]) 

  const currentSmeWarehouse = useMemo(() => {
    let parseSmeWarehouse = params?.warehouseid?.split(',')
    let optionWh = data?.smeWarehouse?.data?.map(wh => {
        return { label: wh?.name, value: wh?.id }
    })
    let currentSmeWarehouse = optionWh?.filter(_option => parseSmeWarehouse?.some(param => param == _option?.value));
    return currentSmeWarehouse
}, [data?.smeWarehouse?.data, params?.warehouseid])
  return (
    <>
      {openModalInventory && <ModalInventoryExport openModal={setOpenModalInventory} />}
      <Card className="tw-mb-4">
      <div className='d-flex w-100' style={{ zIndex: 3 }} >
        <div style={{ flex: 1 }} >
          <Formik
            initialValues={{
              status: "", // values => All=""/Selling=0/Sold=1
              condition: "", // values => All=""/New=0/Used=1
              searchText: "",
            }}
          >
            {({
              values,
              handleSubmit,
              handleBlur,
              handleChange,
              setFieldValue,
            }) => (
              <form onSubmit={handleSubmit} className="form form-label-right">
                <div className="form-group row d-flex align-items-center" style={{ marginBottom: 0 }}>
                  <div className="col-2 ml-0 h-100 pr-0">
                    <ReSelectStandalone
                          isFilter
                          hideBottom
                          options={OPTIONS_TYPE_SEARCH}
                          value={_.find(OPTIONS_TYPE_SEARCH, _item => _item?.value == params?.typeSearch) || OPTIONS_TYPE_SEARCH[0]}
                          onChange={values => {
                            history.push(`/products/expiration-manage?${queryString.stringify({
                              ...params,
                              page: 1,
                              typeSearch: values?.value
                            })}`)
                          }}
                          className="w-100 custom-select-order tw-rounded-r-none"
                          // styles={{
                          //   container: (styles) => ({
                          //     ...styles, 
                          //     zIndex: 20
                          //   })
                          // }}
                        />
                  </div>
                  <div className="col-2 pl-0" >
                    <Input 
                      type="text" 
                      placeholder={placeholder}
                      style={{ borderRadius: 0, borderTopRightRadius: 4, borderBottomRightRadius: 4 }}
                      leftIcon={<i className="flaticon2-search-1 icon-md" />}
                      size="default"
                      onBlur={(e) => {
                        history.push(`/products/expiration-manage?${queryString.stringify({
                          ...params,
                          page: 1,
                          name: valueInput
                        })}`)
                      }}
                      value={valueInput}
                      onChange={(e) => setValueInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.keyCode == 13) {
                          e.preventDefault()
                          history.push(`/products/expiration-manage?${queryString.stringify({
                            ...params,
                            page: 1,
                            name: valueInput
                          })}`)
                          // e.target.blur();
                        }
                      }}
                    />
                  </div>

                  <div className="col-3" style={{ display: 'flex', alignItems: 'center' }} >
                    {formatMessage({ defaultMessage: "Kho" })}
                    <div style={{ flex: 1, marginLeft: 12, zIndex: 100 }} >
                      <ReSelectStandalone
                        // isFilter
                        placeholder={formatMessage({ defaultMessage: "Tất cả" })}
                        isClearable
                        options={data?.smeWarehouse?.data?.map(__ => {
                          return {
                            label: __.name,
                            value: __.id
                          }
                        })}
                        value={currentSmeWarehouse}
                        isMulti
                        onChange={values => {
                          let paramsSmeWarehouse = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;
                          if (!values) {
                            history.push(`/products/expiration-manage?${queryString.stringify(
                              _.omit({
                                ...params,
                              }, ['warehouseid'])
                            )}`)
                            return
                          }
                          history.push(`/products/expiration-manage?${queryString.stringify({
                            ...params,
                            page: 1,
                            warehouseid: paramsSmeWarehouse
                          })}`.replaceAll('%2C', '\,'))
                        }}
                      />
                    </div>
                  </div>
                  <div className="col-3" style={{ display: 'flex', alignItems: 'center' }} >
                    {formatMessage({ defaultMessage: "Nhãn quản lý" })}
                    <div style={{ flex: 1, marginLeft: 12, zIndex: 11 }} >
                      <ReSelectStandalone
                        placeholder={formatMessage({ defaultMessage: "Chọn nhãn quản lý" })}
                        isClearable
                        loading={loadingBrand}
                        options={optionBrands}
                        value={currentBrands}
                        isMulti
                        onChange={values => {
                          let paramsSmeBrands = values?.length > 0
                                    ? _.map(values, 'value')?.join(',')
                                    : undefined;
                          if (!values) {
                            history.push(`/products/expiration-manage?${queryString.stringify(
                              _.omit({
                                ...params,
                              }, ['brands'])
                            )}`)
                            return
                          }
                          history.push(`/products/expiration-manage?${queryString.stringify({
                            ...params,
                            page: 1,
                            brands: paramsSmeBrands
                          })}`.replaceAll('%2C', '\,'))
                        }}
                      />
                    </div>
                  </div>
                  <div className='d-flex flex-column col-2'>
                    <div className="d-flex align-items-center justify-content-end">
                          <Button
                            variant="secondary"
                            onClick={(e) => {
                              e.preventDefault()
                              setOpenModalInventory(true)
                            }}
                            // className="btn btn-primary btn-elevate"
                          >
                            {formatMessage({ defaultMessage: 'Xuất file' })}
                          </Button>
                          <Button
                            className="ml-1"
                            variant="secondary"
                            onClick={(e) => {
                              e.preventDefault();
                              history.push("/products/expired-inventory-export-history");
                            }}
                          >
                            <HistoryRounded />
                          </Button>
                      </div>
                    </div>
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
