import dayjs from 'dayjs';
import _ from 'lodash';
import React, { memo, useCallback, useMemo, useState, useEffect } from 'react';
import { useIntl, FormattedMessage } from 'react-intl';
import Select from 'react-select';
import { useHistory } from 'react-router-dom';
import { CardBody } from '../../../../../_metronic/_partials/controls';
import { TableBasic, DropdownWrapper } from '../../../../../ui/common';
import Button from '../../../../../ui/common/Button';
import { useQuery } from '@apollo/client';
import query_userGetSubUsers from '../../../../../graphql/query_userGetSubUsers';
import query_userGetRoles from '../../../../../graphql/query_userGetRoles';
import query_sc_stores_basics from '../../../../../graphql/query_sc_stores_basic'
import { OverlayTrigger, Popover, Tooltip } from 'react-bootstrap';
import clsx from 'clsx';
import SVG from "react-inlinesvg";
import { toAbsoluteUrl } from '../../../../../_metronic/_helpers';
import query_sme_brands from '../../../../../graphql/query_sme_brands';
import query_smeWarehouse from '../../../../../graphql/query_smeWarehouse';


const SubuserSection = ({ page, limit, setCurrentSubUserDelete, onPaginationChange }) => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const [searchText, setSearchText] = useState(null);
    const [searchType, setSearchType] = useState('username');

    const SEARCH_OPTIONS = [
        { value: 'username', label: formatMessage({ defaultMessage: 'Tên tài khoản' }), placeholder: formatMessage({ defaultMessage: 'Nhập tên tài khoản' }) },
        { value: 'name', label: formatMessage({ defaultMessage: 'Tên người dùng' }), placeholder: formatMessage({ defaultMessage: 'Nhập tên người dùng' }) },
    ];

    const { data: dataRoles, loading: loadingRoles } = useQuery(query_userGetRoles, {
        variables: {
            pageSize: 100,
            page: 1,
        },
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataBrands, loading: loadingBrands } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataStores, loading: loadingStores } = useQuery(query_sc_stores_basics, {
        variables: {
            context: 'order',
            context_channel: 'order'
        },
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataWarehouses, loading: loadingWarehouses } = useQuery(query_smeWarehouse, {
        fetchPolicy: 'cache-and-network'
    });

    const { data, loading, error: errorSubUser, refetch } = useQuery(query_userGetSubUsers, {
        variables: {
            page,
            pageSize: limit,
            searchText: searchText || '',
            searchType: searchType == 'username' ? 1 : 0
        },
        fetchPolicy: 'cache-and-network'
    });

    console.log({ dataRoles, data });

    const renderRole = useCallback((rolesSubUser) => {
        if (!dataRoles || dataRoles?.userGetRoles?.items?.length == 0) return [];
        const mappedRoles = dataRoles?.userGetRoles?.items
            ?.filter(_role => rolesSubUser?.includes(_role?.code))
            ?.map(_role => _role?.name);

        return mappedRoles.map(item => <span>{item}</span>)
    }, [dataRoles]);

    const stores = useCallback((storeIds) => {
        if (!dataStores || dataStores?.sc_stores?.length == 0) return [];
        const mappedStores = dataStores?.sc_stores
            ?.filter(store => storeIds?.includes(store?.id))
            ?.map(store => {
                const channel = dataStores?.op_connector_channels?.find(cn => cn?.code == store?.connector_channel_code)
                return {
                    ...store,
                    logoChannel: channel?.logo_asset_url
                }
            })

        return mappedStores
    }, [dataStores]);

    const brands = useCallback((brandsId) => {
        if (!dataBrands || dataBrands?.sme_brands?.length == 0) return [];
        const mappedBrands = dataBrands?.sme_brands
            ?.filter(brand => brandsId?.includes(brand?.id))
        return mappedBrands
    }, [dataBrands]);

    const warehouses = useCallback((warehouseIds) => {
        if (!dataWarehouses || dataWarehouses?.smeWarehouse?.data?.length == 0) return [];
        const mappedWh = dataWarehouses?.smeWarehouse?.data
            ?.filter(wh => warehouseIds?.includes(wh?.id))
        return mappedWh
    }, [dataWarehouses]);

    const columns = useMemo(() => [
        { key: 'username', title: formatMessage({ defaultMessage: 'Tên tài khoản' }), width: '10%' },
        { key: 'name', title: formatMessage({ defaultMessage: 'Tên người dùng' }), width: '10%' },
        { key: 'roles', title: formatMessage({ defaultMessage: 'Nhóm quyền' }), width: '20%' },
        // Center-align these 3 headers to match the centered body content
        { key: 'brands', title: formatMessage({ defaultMessage: 'Nhãn hàng' }), width: '10%', align: 'center' },
        { key: 'stores', title: formatMessage({ defaultMessage: 'Gian hàng' }), width: '10%', align: 'center' },
        { key: 'warehouses', title: formatMessage({ defaultMessage: 'Kho hàng' }), width: '10%', align: 'center' },
        { key: 'time', title: formatMessage({ defaultMessage: 'Thời gian' }), width: '20%' },
        { key: 'actions', title: formatMessage({ defaultMessage: 'Thao tác' }), width: '10%' },
    ], [formatMessage]);

    const renderBody = useCallback((list) => (
        list?.map(subUser => {
            const storeList = stores(subUser?.stores);
            const warehouseList = warehouses(subUser?.warehouses);
            const brandList = brands(subUser?.brands);
            return (
                <tr key={`sub-user-${subUser?.id}`} style={{ borderBottom: '1px solid #D9D9D9' }}>
                    <td style={{ width: '10%', wordBreak: 'break-all', whiteSpace: 'normal' }}>
                        <span>{subUser?.username}</span>
                    </td>
                    <td style={{ width: '10%', fontSize: '14px' }}>
                        <span>{subUser?.name}</span>
                    </td>
                    <td style={{ width: '20%', fontSize: '14px' }}>
                        <div className='d-flex flex-column' style={{ gap: 6 }}>
                            {renderRole(subUser?.roles?.map(item => item?.code))}
                        </div>
                    </td>
                    <td style={{ width: '10%', fontSize: '14px', textAlign: 'center' }}>
                        {subUser?.brands?.length == 1 && subUser?.brands[0] == -1 ? <div className='text-center'>{formatMessage({ defaultMessage: 'Tất cả' })}</div> :
                            <div className='text-center'>
                                <OverlayTrigger
                                    className='cursor-pointer'
                                    rootClose
                                    trigger="click"
                                    placement="bottom"
                                    container={document.body}
                                    popperConfig={{
                                        modifiers: [
                                            { name: 'preventOverflow', options: { boundary: 'viewport', padding: 8 } },
                                            { name: 'flip', options: { fallbackPlacements: ['top', 'bottom', 'right', 'left'] } },
                                        ],
                                    }}
                                    overlay={<Popover className='mt-2 ' style={{ minWidth: 260, maxWidth: 320 }}>
                                        <Popover.Content>
                                            {!!brandList?.length && brandList?.map((brand, idx) => (
                                                <div key={idx} className="d-flex flex-column">
                                                    <div className={clsx('d-flex justify-content-between align-items-center', brandList?.length - 1 != idx && 'mb-4')}>
                                                        <div className='d-flex align-items-center'>
                                                            <span
                                                                className='fs-14 ml-2'
                                                                style={{ maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                                                                title={brand?.name}
                                                            >
                                                                {brand?.name}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            {loadingBrands && <div className='d-flex justify-content-center align-items-center my-4'>
                                                <span className="spinner spinner-primary" style={{ position: 'relative', right: 10 }} />
                                            </div>}
                                        </Popover.Content>
                                    </Popover>}
                                >
                                    <span className='cursor-pointer text-primary'>
                                        {formatMessage({ defaultMessage: '{count} nhãn hàng' }, { count: brandList?.length })}
                                    </span>
                                </OverlayTrigger>
                            </div>
                        }
                    </td>
                    <td style={{ width: '10%', fontSize: '14px', textAlign: 'center' }}>
                        {subUser?.stores?.length == 1 && subUser?.stores[0] == -1 ? <div className='text-center'>{formatMessage({ defaultMessage: 'Tất cả' })}</div> :
                            <div className='text-center'>
                                <OverlayTrigger
                                    className='cursor-pointer'
                                    rootClose
                                    trigger="click"
                                    placement="bottom"
                                    overlay={<Popover className='mt-2 ' style={{ minWidth: 250 }}>
                                        <Popover.Content>
                                            {!!storeList?.length && storeList?.map((store, idx) => (
                                                <div key={idx} className="d-flex flex-column ">
                                                    <div className={clsx('d-flex justify-content-between align-items-center', storeList?.length - 1 != idx && 'mb-4')}>
                                                        <div className='d-flex align-items-center'>
                                                            <img
                                                                src={toAbsoluteUrl(`/media/logo_${store?.connector_channel_code}.png`)}
                                                                style={{ width: 20, height: 20, objectFit: "contain" }}
                                                            />
                                                            <span className='fs-14 ml-2'>{store?.name}</span>
                                                            {store?.status == 2 && <span className='ml-2' style={{ position: 'relative', top: -3 }}>
                                                                <OverlayTrigger
                                                                    overlay={
                                                                        <Tooltip>
                                                                            <FormattedMessage defaultMessage="Gian hàng đã bị ngắt kết nối" />
                                                                        </Tooltip>
                                                                    }
                                                                >
                                                                    <SVG src={toAbsoluteUrl("/media/svg/ic-warning.svg")} />
                                                                </OverlayTrigger>
                                                            </span>}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            {loadingStores && <div className='d-flex justify-content-center align-items-center my-4'>
                                                <span className="spinner spinner-primary" style={{ position: 'relative', right: 10 }} />
                                            </div>}
                                        </Popover.Content>
                                    </Popover>}
                                >
                                    <span className='cursor-pointer text-primary'>
                                        {formatMessage({ defaultMessage: '{count} gian hàng' }, { count: storeList?.length })}
                                    </span>
                                </OverlayTrigger>
                            </div>
                        }
                    </td>
                    <td style={{ width: '10%', fontSize: '14px', textAlign: 'center' }}>
                        {subUser?.warehouses?.length == 1 && subUser?.warehouses[0] == -1 ? <div className='text-center'>{formatMessage({ defaultMessage: 'Tất cả' })}</div> :
                            <div className='text-center'>
                                <OverlayTrigger
                                    className='cursor-pointer'
                                    rootClose
                                    trigger="click"
                                    placement="bottom"
                                    overlay={<Popover className='mt-2' style={{ minWidth: 250 }}>
                                        <Popover.Content>
                                            {!!warehouseList?.length && warehouseList?.map((warehouse, idx) => (
                                                <div key={idx} className="d-flex flex-column">
                                                    <div className={clsx('d-flex justify-content-between align-items-center', warehouseList?.length - 1 != idx && 'mb-4')}>
                                                        <div className='d-flex align-items-center'>
                                                            <span className='fs-14 ml-2'>{warehouse?.name}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            {loadingWarehouses && <div className='d-flex justify-content-center align-items-center my-4'>
                                                <span className="spinner spinner-primary" style={{ position: 'relative', right: 10 }} />
                                            </div>}
                                        </Popover.Content>
                                    </Popover>}
                                >
                                    <span className='cursor-pointer text-primary'>
                                        {formatMessage({ defaultMessage: '{count} kho hàng' }, { count: warehouseList?.length })}
                                    </span>
                                </OverlayTrigger>
                            </div>
                        }
                    </td>
                    <td style={{ width: '20%', fontSize: '14px' }}>
                        <div className="d-flex flex-column mb-4">
                            <span className="mb-1">{formatMessage({ defaultMessage: 'Thời gian tạo' })}:</span>
                            {dayjs.unix(subUser.createdAt).format('DD/MM/YYYY HH:mm')}
                        </div>
                        <div className="d-flex flex-column">
                            <span className="mb-1">{formatMessage({ defaultMessage: 'Thời gian cập nhật' })}:</span>
                            {dayjs.unix(subUser.updatedAt).format('DD/MM/YYYY HH:mm')}
                        </div>
                    </td>
                    <td className='text-center' style={{ width: '10%', fontSize: '14px' }}>
                        <DropdownWrapper
                            variant="default"
                            toggle={formatMessage({ defaultMessage: 'Chọn' })}
                            options={[
                                ...(subUser?.provider != 'agency' ? [{
                                    label: formatMessage({ defaultMessage: 'Đổi mật khẩu' }),
                                    onClick: (e) => {
                                        e?.preventDefault?.();
                                        history.push({ pathname: '/setting/users/change-password-sub-user', state: { sub_user: subUser } });
                                    },
                                }] : []),
                                {
                                    label: formatMessage({ defaultMessage: 'Cập nhật thông tin' }),
                                    onClick: (e) => {
                                        e?.preventDefault?.();
                                        history.push({ pathname: '/setting/users/update-sub-user', state: { sub_user: subUser } });
                                    },
                                },
                                ...(subUser?.provider != 'agency' ? [{
                                    label: formatMessage({ defaultMessage: 'Xóa' }),
                                    onClick: (e) => {
                                        e?.preventDefault?.();
                                        setCurrentSubUserDelete({ id: subUser?.id, username: subUser?.username });
                                    },
                                }] : []),
                            ]}
                        />
                    </td>
                </tr>
            );
        })
    ), [stores, warehouses, brands, renderRole, formatMessage, loadingBrands, loadingStores, loadingWarehouses, history, setCurrentSubUserDelete]);

    useEffect(() => {
        if (!onPaginationChange) return;
        if (!errorSubUser && !loading) {
            onPaginationChange({
                page,
                loading,
                limit,
                totalPage: data?.userGetSubUsers?.pagination?.totalPage,
                totalRecord: data?.userGetSubUsers?.pagination?.total,
                count: data?.userGetSubUsers?.items?.length,
                basePath: '/setting/users',
            });
            return;
        }
        onPaginationChange(null);
    }, [onPaginationChange, errorSubUser, loading, page, limit, data?.userGetSubUsers?.pagination?.totalPage, data?.userGetSubUsers?.pagination?.total, data?.userGetSubUsers?.items?.length]);

    return (
        <>
            <CardBody>
                <div className="row mb-8 d-flex align-items-center">
                    <div className="col-2 pr-0 d-flex align-items-center">
                        <Select
                            className='w-100 custom-select-warehouse'
                            theme={(theme) => ({
                                ...theme,
                                borderRadius: 0,
                                colors: {
                                    ...theme.colors,
                                    primary: '#ff5629'
                                }
                            })}
                            isLoading={false}
                            value={
                                _.find(_.omit(SEARCH_OPTIONS, ['placeholder']), _option => _option?.value == searchType)
                                || _.omit(SEARCH_OPTIONS[0], ['placeholder'])
                            }
                            defaultValue={_.omit(SEARCH_OPTIONS[0], ['placeholder'])}
                            options={_.map(SEARCH_OPTIONS, _option => _.omit(_option, ['placeholder']))}
                            onChange={value => {
                                setSearchType(value.value)
                            }}
                            formatOptionLabel={(option, labelMeta) => {
                                return <div>{option.label}</div>
                            }}
                        />
                    </div>
                    <div className="col-5 input-icon pl-0" style={{ height: 'fit-content' }} >
                        <input
                            type="text"
                            className="form-control"
                            style={{ height: 38, borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
                            onBlur={(e) => {
                                setSearchText(e.target.value)
                            }}
                            onKeyDown={e => {
                                if (e.keyCode == 13) {
                                    setSearchText(e.target.value)
                                }
                            }}
                            placeholder={_.find(SEARCH_OPTIONS, _option => _option.value == searchType)?.placeholder || SEARCH_OPTIONS[0].placeholder}
                        />
                        <span><i className="flaticon2-search-1 icon-md ml-6 mr-6"></i></span>
                    </div>
                    <div className="col-5">
                        <Button
                            variant="primary"
                            className="float-right"
                            onClick={() => history.push('/setting/users/create-sub-user')}
                        >
                            {formatMessage({ defaultMessage: 'Thêm tài khoản phụ' })}
                        </Button>
                    </div>
                </div>

                <div style={{
                    boxShadow: "inset 1px 0px 0px #D9D9D9, inset 0px 1px 0px #D9D9D9",
                    borderRadius: 6, minHeight: 220
                }} >
                    <TableBasic
                        columns={columns}
                        data={data?.userGetSubUsers?.items ?? []}
                        renderBody={renderBody}
                        loading={loading || loadingStores || loadingWarehouses}
                        error={errorSubUser}
                        refetch={refetch}
                        headerSticky={true}
                        headerStickyTop={60}
                        tableLayout="fixed"
                        emptyMessage={formatMessage({ defaultMessage: 'Chưa có tài khoản phụ' })}
                    />

                </div>
            </CardBody>
        </>
    )
}

export default memo(SubuserSection);