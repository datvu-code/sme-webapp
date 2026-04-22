import React, { memo, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useHistory, useLocation } from "react-router-dom";
import queryString from 'querystring';
import Select from "react-select";
import { map } from "lodash";
import query_prvListCategory from '../../../../graphql/query_prvListCategory'
import { useQuery } from "@apollo/client";
import Card from "@/ui/common/Card";
import { Input, ReSelectStandalone } from "@/ui/common";

const FilterThirdPartyConnection = () => {
    const location = useLocation()
    const history = useHistory()
    const { formatMessage } = useIntl()
    const [inputSearchValue, setInputSearchValue] = useState('');
    const params = queryString.parse(location.search.slice(1, 100000))
    const { loading, data, error, refetch } = useQuery(query_prvListCategory, {
        fetchPolicy: "cache-and-network"
    });

    useMemo(() => {
        setInputSearchValue(params?.name || '');
    }, [params?.name]);

    const OPTIONS_CATEGORY = useMemo(() => {
        return data?.prvListCategory?.map(item => ({ label: item?.name, value: item?.id }))
    }, [data])

    const currentCategory = useMemo(() => {
        const _current = !!params?.list_category
            ? OPTIONS_CATEGORY?.filter(
                _cate => params?.list_category?.split(',').some(_param => +_param == _cate.value)
            )
            : [];

        return _current
    }, [params?.list_category, OPTIONS_CATEGORY]);

    return (
        <Card>
            <div className="row">
                <div className="col-4">
                    <Input
                        type="text"
                        // className="form-control"
                        isMulti
                        placeholder={formatMessage({ defaultMessage: "Tìm kiếm tên nhà cung cấp" })}
                        value={inputSearchValue}
                        leftIcon={<i className="flaticon2-search-1 icon-md" />}
                        onBlur={(e) => {
                            history.push(`${location.pathname}?${queryString.stringify({
                                ...params,
                                name: e.target.value,
                                page: 1
                            })}`)
                        }}
                        onKeyDown={e => {
                            if (e.keyCode == 13) {
                                history.push(`${location.pathname}?${queryString.stringify({
                                    ...params,
                                    name: e.target.value,
                                    page: 1
                                })}`)
                            }
                        }}
                        onChange={(e) => setInputSearchValue(e.target.value)}
                    />
                </div>
                <div className="col-4">
                    <ReSelectStandalone
                        // className='w-100'
                        hideBottom
                        isMulti
                        isClearable
                        isLoading={loading}
                        placeholder={formatMessage({ defaultMessage: 'Danh mục' })}
                        // styles={{ container: (styles) => ({ ...styles, zIndex: 9 }) }}
                        value={currentCategory}
                        options={OPTIONS_CATEGORY}
                        onChange={values => {
                            const valuesPush = values?.length > 0
                                ? map(values, 'value')?.join(',')
                                : undefined;

                            history.push(`${location.pathname}?${queryString.stringify({
                                ...params,
                                list_category: valuesPush
                            })}`.replaceAll('%2C', '\,'))
                        }}
                        formatOptionLabel={(option, labelMeta) => {
                            return <div>{option.label}</div>
                        }}
                    />
                </div>
            </div>
        </Card>
    )
};

export default memo(FilterThirdPartyConnection);