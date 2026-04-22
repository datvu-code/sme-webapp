import React, { useState, useCallback, useMemo, Fragment, memo, useEffect } from 'react';
import { useIntl } from 'react-intl';
import { useHistory, useLocation } from "react-router-dom";
import queryString from 'querystring';
import { SEARCH_OPTIONS } from '../ProductsReserveUIHelpers';
import { map } from 'lodash';
import query_sme_brands from '../../../../../graphql/query_sme_brands';
import { useQuery } from '@apollo/client';
import { ReSelectStandalone, Input } from '../../../../../ui/common';

const ProductReserveFilter = ({ loadingStores, optionBrands, optionsStore, loadingBrand }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000));

    const [searchQ, setSearchQ] = useState(params?.q || '');
    useEffect(() => {
        setSearchQ(params?.q || '');
    }, [params?.q]);

    const currentStore = useMemo(() => {
        let _current = !!params?.sc_store_id
            ? optionsStore?.filter(
                _store => !!_store?.value && params?.sc_store_id?.split(',').some(_param => Number(_param) == _store.value)
            )
            : null;

        return _current
    }, [params?.sc_store_id, optionsStore]);

    const currentBrands = useMemo(
        () => {
            let parseParamsBrands = params?.brands?.split(',');
            let _current = optionBrands?.filter(
                _option => parseParamsBrands?.some(param => Number(param) == _option?.value)
            );

            return _current || []
        }, [params?.brands, optionBrands]
    );

    return (
        <Fragment>
            <div className='row' style={{ marginBottom: 0 }}>
                <div className='col-6'>
                    <div className="row mb-4">
                        <div className="col-3 d-flex align-items-center">
                            <span style={{ textAlign: 'left' }}>{formatMessage({ defaultMessage: 'Nhãn quản lý' })}:</span>
                        </div>
                        <div className="col-9">
                            <ReSelectStandalone
                                options={optionBrands}
                                placeholder={formatMessage({ defaultMessage: 'Chọn nhãn quản lý' })}
                                isClearable
                                isMulti
                                value={currentBrands}
                                isLoading={loadingBrand}
                                onChange={values => {
                                    const brandPush = values?.length > 0
                                        ? map(values, 'value')?.join(',')
                                        : undefined;

                                    history.push(`/products/reserve?${queryString.stringify({
                                        ...params,
                                        brands: brandPush,
                                        sc_store_id: undefined,
                                        page: 1,
                                    })}`.replaceAll('%2C', '\,'))
                                }}
                                formatOptionLabel={(option) => {
                                    return <div className='d-flex align-items-center'>
                                        <span>{option.label}</span>
                                    </div>
                                }}
                            />
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-3 d-flex align-items-center">
                            <span style={{ textAlign: 'left' }}>{formatMessage({ defaultMessage: 'Tên phiếu dự trữ' })}:</span>
                        </div>
                        <div className="col-9">
                            <Input
                                type="text"
                                placeholder={formatMessage({ defaultMessage: "Tìm kiếm" })}
                                value={searchQ}
                                onChange={(e) => setSearchQ(e.target.value)}
                                leftIcon={
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="11" cy="11" r="8"></circle>
                                        <path d="m21 21-4.35-4.35"></path>
                                    </svg>
                                }
                                onBlur={() => {
                                    history.push(`/products/reserve?${queryString.stringify({
                                        ...params,
                                        q: searchQ || undefined
                                    })}`.replaceAll('%2C', '\,'))
                                }}
                                onKeyDown={(e) => {
                                    if (e.keyCode === 13) {
                                        history.push(`/products/reserve?${queryString.stringify({
                                            ...params,
                                            q: searchQ || undefined
                                        })}`.replaceAll('%2C', '\,'))
                                    }
                                }}
                            />
                        </div>
                    </div>
                </div>

                <div className='col-6'>
                    <div className="row mb-4">
                        <div className="col-3 d-flex align-items-center">
                            <span style={{ textAlign: 'left' }}>{formatMessage({ defaultMessage: 'Gian hàng' })}:</span>
                        </div>
                        <div className="col-9">
                            <ReSelectStandalone
                                options={optionsStore}
                                placeholder={formatMessage({ defaultMessage: 'Tất cả' })}
                                isClearable
                                isMulti
                                value={currentStore}
                                isLoading={loadingStores}
                                onChange={values => {
                                    const storesPush = values?.length > 0
                                        ? map(values, 'value')?.join(',')
                                        : undefined;

                                    history.push(`/products/reserve?${queryString.stringify({
                                        ...params,
                                        sc_store_id: storesPush
                                    })}`.replaceAll('%2C', '\,'))
                                }}
                                formatOptionLabel={(option) => {
                                    return <div className='d-flex align-items-center'>
                                        {!!option.logo && <img src={option.logo} style={{ width: 15, height: 15, marginRight: 8 }} alt="" />}
                                        <span>{option.label}</span>
                                    </div>
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </Fragment>
    )
};

export default memo(ProductReserveFilter);