import _ from "lodash";
import queryString from "querystring";
import React, { useEffect, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { useIntl } from "react-intl";

const AreaManagementFilter = ({setShowAdd}) => {
    const location = useLocation()
    const history = useHistory();
    const {formatMessage} = useIntl()
    const params = queryString.parse(location.search.slice(1, 100000));
    const [searchText, setSearchText] = useState(params?.q || '')

    useEffect(() => {
        setSearchText(params?.q || '')
    }, [params?.warehouse, params?.q])
    return <>
        <div className="row">
            <div className="col-3 input-icon " style={{ height: 'fit-content' }} >
                <input type="text" className="form-control" placeholder={formatMessage({ defaultMessage: "Tìm kiếm khu vực" })}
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
            <div className="col-9 d-flex justify-content-end">
                <button
                    className="btn btn-primary btn-elevate"
                    onClick={(e) => {
                        e.preventDefault();
                        setShowAdd('area')
                    }}
                >
                    {formatMessage({ defaultMessage: "Thêm mới" })}
                </button>
            </div>
        </div>
    </>
}

export default AreaManagementFilter