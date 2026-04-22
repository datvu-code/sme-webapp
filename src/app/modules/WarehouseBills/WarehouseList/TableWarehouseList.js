import React, { useState, useCallback } from 'react'
import mutate_userSetDefaultWarehouse from "../../../../graphql/mutate_userSetDefaultWarehouse";
import mutate_update_sme_warehouses_by_pk from "../../../../graphql/mutate_update_sme_warehouses_by_pk";
import mutate_userEnableWarehouse from '../../../../graphql/mutate_userEnableWarehouse';
import { useIntl } from "react-intl";
import RowTable from './RowTable';
import { useQuery, useMutation } from '@apollo/client';
import Pagination from '../../../../components/Pagination';
import { useMemo } from 'react';
import { useLocation, useHistory } from "react-router-dom";
import queryString from 'querystring';
import WarehouseDialog from './dialogs/WarehouseDialog';
import ConfirmDialog from './dialogs/ConfirmDialog';
import { useToasts } from 'react-toast-notifications'
import LoadingDialog from '../../ProductsStore/product-new/LoadingDialog';
import { typesAction } from './constants';
import mutate_userCreateWarehouse from '../../../../graphql/mutate_userCreateWarehouse';
import AuthorizationWrapper from '../../../../components/AuthorizationWrapper';
import query_smeWarehouse from '../../../../graphql/query_smeWarehouse';
import Button from '@/ui/common/Button';
import { TableBasic } from "@/ui/common/TableBasic"
import Input from "@/ui/common/Input"
import Card from "@/ui/common/Card"

const TableWarehouseList = () => {
    const { addToast } = useToasts()

    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const params = queryString.parse(location.search.slice(1, 100000))
    const [search, setSearch] = useState('')

    const [dialogWh, setDialogWh] = useState({
        isOpen: false,
        title: '',
        typeAction: '',
        infoWh: {}
    })
    const [dialogConfirm, setDialogConfirm] = useState({
        isOpen: false,
        idWh: null,
        title: '',
        typeAction: typesAction['SET_DEFAULT_WAREHOUSE'],
        preallocateType: null
    })


    const limit = useMemo(() => {
        return params?.limit ? +params?.limit : 25
    }, [params?.limit])

    const page = useMemo(() => {
        return params?.limit ? +params?.page : 1
    }, [params?.page])

    const searchText = useMemo(() => {
        if (params?.q) {
            setSearch(params?.q)
            return { name: { _ilike: `%${params?.q}%` } }
        }
        return {}
    }, [params.q]);


    const { data: dataWarehouse, loading, error, refetch } = useQuery(query_smeWarehouse, {
        fetchPolicy: "network-only",
        variables: {
            limit,
            offset: (page - 1) * limit,
            order_by: {
                created_at: 'desc'
            },
            where: { ...searchText }
        }
    });

    const [mutateDefaultWarehouse, { loading: loadingSetWhDefault }] = useMutation(
        mutate_userSetDefaultWarehouse,
        {
            awaitRefetchQueries: true,
        }
    );

    const [mutateUpdateWarehouse, { loading: loadingUpdateWh }] = useMutation(mutate_update_sme_warehouses_by_pk, { awaitRefetchQueries: true, refetchQueries: ['smeWarehouse'] });

    const [mutateEnableWarehouse, { loading: loadingEnableWh }] = useMutation(mutate_userEnableWarehouse, { awaitRefetchQueries: true, refetchQueries: ['smeWarehouse'] });

    const [mutate_insertWarehouse, { loading: loadingCreateWh }] = useMutation(mutate_userCreateWarehouse, { awaitRefetchQueries: true, refetchQueries: ['smeWarehouse'] });

    const updatePreallocate = useCallback(async () => {
        await mutateUpdateWarehouse({
            variables: {
                userUpdateWarehouseInput: {
                    id: dialogConfirm.idWh,
                    allow_preallocate: dialogConfirm?.preallocateType
                }
            }
        })
    }, [dialogConfirm.idWh, dialogConfirm?.preallocateType])

    const setDefaultWarehouse = useCallback(async () => {
        const { data } = await mutateDefaultWarehouse({
            variables: {
                id: dialogConfirm.idWh
            }
        })
        if (data?.userSetDefaultWarehouse?.success) {
            addToast(data?.userSetDefaultWarehouse?.message, { appearance: 'success' })
            refetch()
            setDialogConfirm({
                isOpen: false,
                idWh: null,
                title: ''
            })
            return
        } else {
            addToast(data?.userSetDefaultWarehouse?.message || 'Có lỗi xảy ra', { appearance: 'error' })
        }

    }, [dialogConfirm.idWh])

    const setIsLocationManage = useCallback(async () => {
        const { data } = await mutateUpdateWarehouse({
            variables: {
                userUpdateWarehouseInput: {
                    id: dialogConfirm.idWh,
                    is_location_manage: dialogConfirm?.isLocationManage
                }
            }
        })
        if (data?.userUpdateWarehouse?.success) {
            addToast(data?.userUpdateWarehouse?.message, { appearance: 'success' })
            setDialogConfirm({
                isOpen: false,
                idWh: null,
                title: ''
            })
            return
        } else {
            addToast(data?.userUpdateWarehouse?.message || 'Có lỗi xảy ra', { appearance: 'error' })
        }

    }, [dialogConfirm.idWh])

    let totalRecord = dataWarehouse?.smeWarehouse?.meta?.total || 0
    let totalPage = Math.ceil(totalRecord / limit)

    const actionMap = {
        [typesAction.SET_DEFAULT_WAREHOUSE]: setDefaultWarehouse,
        [typesAction.UPDATE_PREALLOCATE]: updatePreallocate,
        [typesAction.IS_LOCATION_MANAGE]: setIsLocationManage,
    };

    const COL_WIDTHS_PX = { name: 144, linked: 120, products: 96, prefix: 144, address: 144, config: 240, status: 180, actions: 120 };

    const columns = useMemo(() => [
        {
            key: "name",
            title: formatMessage({ defaultMessage: "Tên kho" }),
            dataIndex: "name",
            width: COL_WIDTHS_PX.name,
            className: "pl-6"
        },
        {
            key: "linked",
            title: formatMessage({ defaultMessage: "Kho liên kết" }),
            width: COL_WIDTHS_PX.linked,
            align: "center"
        },
        {
            key: "products",
            title: formatMessage({ defaultMessage: "Hàng hoá" }),
            width: COL_WIDTHS_PX.products,
            align: "center"
        },
        {
            key: "prefix",
            title: formatMessage({ defaultMessage: "Tiền tố của phiếu" }),
            width: COL_WIDTHS_PX.prefix,
            align: "center"
        },
        {
            key: "address",
            title: formatMessage({ defaultMessage: "Địa chỉ" }),
            width: COL_WIDTHS_PX.address
        },
        {
            key: "config",
            title: formatMessage({ defaultMessage: "Cấu hình" }),
            width: COL_WIDTHS_PX.config,
            align: "center"
        },
        {
            key: "status",
            title: formatMessage({ defaultMessage: "Trạng thái hoạt động" }),
            width: COL_WIDTHS_PX.status,
            align: "center"
        },
        {
            key: "actions",
            title: formatMessage({ defaultMessage: "Thao tác" }),
            width: COL_WIDTHS_PX.actions,
            align: "center"
        }
    ], [formatMessage]);

    return (
        <>
            {dialogConfirm.isOpen && <ConfirmDialog action={actionMap[dialogConfirm.typeAction]}
                onHide={() => setDialogConfirm({ isOpen: false, id: null })}
                show={dialogConfirm.isOpen}
                title={dialogConfirm.title} />}

            {dialogWh.isOpen && <WarehouseDialog mutate={dialogWh.typeAction == typesAction['CREATE_WAREHOUSE'] ? mutate_insertWarehouse : mutateUpdateWarehouse} refetch={refetch} dialogWh={dialogWh} onHide={() => setDialogWh({ isOpen: false })} setDialogWh={setDialogWh} />}

            <LoadingDialog show={loadingCreateWh || loadingSetWhDefault || loadingUpdateWh || loadingEnableWh} />

            <div className="d-flex align-items-center justify-content-end mb-4">
                {/* <h1 className="mb-0 font-weight-bold" style={{ fontSize: '1.25rem' }}>
                    {formatMessage({ defaultMessage: 'Danh sách kho' })}
                </h1> */}
                <AuthorizationWrapper keys={['warehouse_action']}>
                    <Button
                        onClick={() => history.push('/products/warehouse-mutate', {
                            typeAction: typesAction['CREATE_WAREHOUSE'],
                            title: formatMessage({ defaultMessage: 'Thêm kho' }),
                            isOpen: true
                        })}
                    >
                        {formatMessage({ defaultMessage: 'Thêm kho' })}
                    </Button>
                </AuthorizationWrapper>
            </div>

            <Card className="mb-4">
                <div className="row">
                    <div className="col-md-5 col-lg-4">
                        <Input
                            type="text"
                            value={search || ""}
                            placeholder={formatMessage({ defaultMessage: "Nhập tên kho" })}
                            leftIcon={<i className="flaticon2-search-1 icon-md" />}
                            size="medium"
                            onChange={(e) => {
                                setSearch(e?.target?.value);
                            }}
                            onBlur={(e) => {
                                history.push(
                                    `${location?.pathname}?${queryString.stringify({
                                        ...params,
                                        page: 1,
                                        q: e?.target?.value,
                                    })}`
                                );
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    history.push(
                                        `${location?.pathname}?${queryString.stringify({
                                            ...params,
                                            page: 1,
                                            q: e?.target?.value,
                                        })}`
                                    );
                                }
                            }}
                        />
                    </div>
                </div>
            </Card>

            <TableBasic
                columns={columns}
                data={dataWarehouse?.smeWarehouse?.data}
                loading={loading}
                error={error}
                refetch={refetch}
                headerSticky
                tableLayout="fixed"
                tableStyle={{ width: "100%", minWidth: 1188, tableLayout: "fixed" }}
                renderBody={(data) =>
                    data.map((warehouse) => (
                        <RowTable
                            key={warehouse?.id}
                            columnWidths={COL_WIDTHS_PX}
                            mutateUpdateWarehouse={mutateUpdateWarehouse}
                            setDialogConfirm={setDialogConfirm}
                            mutateEnableWarehouse={mutateEnableWarehouse}
                            warehouse={warehouse}
                            setDialogWh={() => {
                                history.push('/products/warehouse-mutate', {
                                    title: formatMessage({ defaultMessage: 'Cập nhật kho' }),
                                    isOpen: true,
                                    typeAction: typesAction['UPDATE_WAREHOUSE'],
                                    infoWh: {
                                        id: warehouse?.id,
                                        name: warehouse?.name,
                                        address: warehouse?.address,
                                        code: warehouse?.code,
                                        inbound_prefix: warehouse?.inbound_prefix,
                                        outbound_prefix: warehouse?.outbound_prefix,
                                        fulfillment_scan_export_mode: warehouse?.fulfillment_scan_export_mode || 2,
                                        fulfillment_scan_pack_mode: warehouse?.fulfillment_scan_pack_mode || 2,
                                        fulfillment_by: warehouse?.fulfillment_by,
                                        fulfillment_provider_wms_code: warehouse?.fulfillment_provider_wms_code,
                                        fulfillment_provider_connected_id: warehouse?.fulfillment_provider_connected_id,
                                        contact_phone: warehouse?.contact_phone,
                                        contact_name: warehouse?.contact_name,
                                        district_code: warehouse?.district_code,
                                        province_code: warehouse?.province_code,
                                        max_mio: warehouse?.max_mio,
                                        max_sio: warehouse?.max_sio,
                                        max_mixio: warehouse?.max_mixio,
                                        ward_code: warehouse?.ward_code,
                                        longtitude: warehouse?.lng,
                                        latitude: warehouse?.lat
                                    }
                                })
                            }}
                        />
                    ))
                }
                pagination={{
                    page,
                    totalPage,
                    limit,
                    totalRecord,
                    count: dataWarehouse?.smeWarehouse?.data?.length,
                    loading,
                    basePath: '/products/warehouselist'
                }}
            />
        </>
    )
}

export default TableWarehouseList