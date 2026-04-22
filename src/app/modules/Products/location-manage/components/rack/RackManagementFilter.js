import _ from "lodash";
import queryString from "querystring";
import React, { useEffect, useMemo, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { useIntl } from "react-intl";
import Select from 'react-select'
import { useQuery } from "@apollo/client";
import query_locationManagerList from "../../../../../../graphql/query_locationManagerList";
import zIndex from "@material-ui/core/styles/zIndex";
import { OPTIONS_STATUS } from "../../constants";

const RackManagementFilter = ({setShowAdd, optionsWarehouse, setShowAddFile}) => {
    const location = useLocation()
    const history = useHistory();
    const {formatMessage} = useIntl()
    const params = queryString.parse(location.search.slice(1, 100000));
    const [searchText, setSearchText] = useState(params?.q || '')
    const [priority, setPriority] = useState(params?.priority || '')
    const warehouseId = useMemo(() => {
        if (!params?.warehouse) return optionsWarehouse?.[0]?.value
        return +params?.warehouse
    }, [params?.warehouse, optionsWarehouse])
    const { data: dataArea, loading: loadingDataArea } = useQuery(query_locationManagerList, {
        variables: {
            warehouseId,
            type: 'area',
        },
        fetchPolicy: "cache-and-network",
    });
    console.log(priority)
    useEffect(() => {
        setSearchText(params?.q || '')
        setPriority(params?.priority || '')
    }, [params?.warehouse, params?.q, params?.priority])
    const optionArea = useMemo(() => {
        if (!dataArea?.locationManagerList?.data?.length) return []
        return dataArea?.locationManagerList?.data?.map(item => ({
            label: item?.code,
            value: item?.id
        }))
    }, [dataArea])
    return <>
        <div className="row">
        <div className="col-3 input-icon " style={{ height: 'fit-content' }} >
                <input type="text" className="form-control" placeholder={formatMessage({ defaultMessage: "Tìm kiếm kệ" })}
                    onBlur={(e) => {
                        history.push(`${location.pathname}?${queryString.stringify({
                            ...params,
                            page: 1,
                            q: e.target.value
                        })}`)
                    }}
                    value={searchText}
                    onChange={(e) => {
                        setSearchText(e.target.value)
                    }}
                    onKeyDown={e => {
                        if (e.keyCode == 13) {
                            history.push(`${location.pathname}?${queryString.stringify({
                                ...params,
                                page: 1,
                                q: e.target.value
                            })}`)
                        }
                    }}
                />
                <span><i className="flaticon2-search-1 icon-md ml-6"></i></span>
            </div>
            <div className="col-3 input-icon " style={{ height: 'fit-content' }} >
                <input className="form-control" placeholder={formatMessage({ defaultMessage: "Mức độ ưu tiên" })}
                    onBlur={(e) => {
                        history.push(`${location.pathname}?${queryString.stringify({
                            ...params,
                            page: 1,
                            priority: e.target.value
                        })}`)
                    }}
                    type='number'
                    value={priority}
                    onChange={(e) => {
                        setPriority(e.target.value)
                    }}
                    onKeyDown={e => {
                        if (e.keyCode == 13) {
                            history.push(`${location.pathname}?${queryString.stringify({
                                ...params,
                                page: 1,
                                priority: e.target.value
                            })}`)
                        }
                    }}
                />
                <span><i className="flaticon2-search-1 icon-md ml-6"></i></span>
            </div>
            <div className="col-3 mb-4">
                <Select
                    placeholder={formatMessage({ defaultMessage: "Chọn khu vực" })}
                    isClearable={true}
                    className="w-100 custom-select-area-sme"
                    value={params?.area ? optionArea?.filter(item => params?.area?.split(',')?.map(item => +item)?.includes(item?.value)) : null}
                    options={optionArea}
                    isMulti={true}
                    onChange={(values) => {
                        if (!values) {
                            history.push(
                                `/products/location-manage?${queryString.stringify(
                                    _.omit(
                                        {
                                            ...params,
                                        },
                                        ["area"]
                                    )
                                )}`
                            );
                            return;
                        }
                        console.log(values)
                        history.push(
                            `/products/location-manage?${queryString.stringify({
                                ...params,
                                page: 1,
                                area: values?.map(item => item?.value)?.join(','),
                            })}`.replaceAll('%2C', ',')
                        );
                    }}
                />
            </div>
            <div className="col-3 mb-4">
                <Select
                    placeholder={formatMessage({ defaultMessage: "Chọn trạng thái" })}
                    isClearable={true}
                    className="w-100 custom-select-area-sme"
                    value={params?.isActive ? OPTIONS_STATUS?.find(item => item?.value == params?.isActive) : null}
                    options={OPTIONS_STATUS}
                    onChange={(value) => {
                        if (!value) {
                            history.push(
                                `/products/location-manage?${queryString.stringify(
                                    _.omit(
                                        {
                                            ...params,
                                        },
                                        ["isActive"]
                                    )
                                )}`
                            );
                            return;
                        }
                        history.push(
                            `/products/location-manage?${queryString.stringify({
                                ...params,
                                page: 1,
                                isActive: value?.value,
                            })}`
                        );
                    }}
                />
            </div>
            
        </div>
        <div className="row">
            
            <div className="col-12 d-flex justify-content-end" style={{gap: 8}}>
                <button
                    className="btn btn-outline-primary btn-elevate"
                    onClick={(e) => {
                        e.preventDefault();
                        setShowAddFile('rack')
                    }}
                >
                    {formatMessage({ defaultMessage: "Thêm theo file" })}
                </button>
                <button
                    className="btn btn-primary btn-elevate"
                    onClick={(e) => {
                        e.preventDefault();
                        setShowAdd('rack')
                    }}
                >
                    {formatMessage({ defaultMessage: "Thêm mới" })}
                </button>
            </div>
        </div>
    </>
}

export default RackManagementFilter