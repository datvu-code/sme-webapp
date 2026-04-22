import React, { memo, useMemo, useCallback, useState, useLayoutEffect, Fragment } from 'react';
import { Helmet } from 'react-helmet-async';
import { FormattedMessage, useIntl } from 'react-intl';
import { useSubheader } from '../../../../../_metronic/layout';
import { useToasts } from 'react-toast-notifications';
import { useHistory, useLocation } from 'react-router-dom';
import query_sc_stores_basic from '../../../../../graphql/query_sc_stores_basic';
import { Card, CardBody } from '../../../../../_metronic/_partials/controls';
import ProductReserveFilter from './ProductReserveFilter';
import { Button } from '../../../../../ui/common';
import AuthorizationWrapper from '../../../../../components/AuthorizationWrapper';
import { Dropdown } from 'react-bootstrap';
import { useMutation, useQuery } from '@apollo/client';
import ModalInfoVariant from '../dialogs/ModalInfoVariant';
import ProductReserveTable from './ProductReserveTable';
import Pagination from '../../../../../ui/common/Pagination';
import queryString from 'querystring';
import mutate_delete_warehouse_reserve_tickets from '../../../../../graphql/mutate_delete_warehouse_reserve_tickets';
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog';
import mutate_userReserveRetryByTicket from '../../../../../graphql/mutate_userReserveRetryByTicket';
import mutate_userFinishReserveTicket from '../../../../../graphql/mutate_userFinishReserveTicket';
import ModalConfirm from '../dialogs/ModalConfirm';
import ModalResults from '../dialogs/ModalResults';
import query_sme_brands from '../../../../../graphql/query_sme_brands';
import ModalImportFile from './dialogs/ModalImportFile';
import ModalResult from './dialogs/ModalResult';

const ProductReserveList = () => {
    const { formatMessage } = useIntl();
    const history = useHistory();
    const location = useLocation();
    const { addToast } = useToasts();
    const { setBreadcrumbs } = useSubheader();
    const params = queryString.parse(location.search.slice(1, 100000));

    const [ids, setIds] = useState([]);
    const [action, setAction] = useState(null);
    const [dataResults, setDataResults] = useState(null);
    const [currentIdAction, setCurrentIdAction] = useState(null);
    const [showImportFile, setShowImportFile] = useState(false);
    const [dataResult, setDataResult] = useState(null);

    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: 'Dự trữ' }) },
        ])
    }, []);

    const { data: dataStores, loading: loadingStores } = useQuery(query_sc_stores_basic, {
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
        fetchPolicy: 'cache-and-network'
    });

    const [deleteReserveTicket, { loading: loadingDeleteReserveTicket }] = useMutation(mutate_delete_warehouse_reserve_tickets, {
        awaitRefetchQueries: true,
        refetchQueries: ['warehouse_reserve_tickets']
    });

    const [userReserveRetryByTicket, { loading: loadingUserReserveRetryByTicket }] = useMutation(mutate_userReserveRetryByTicket, {
        awaitRefetchQueries: true,
        refetchQueries: ['warehouse_reserve_tickets', 'warehouse_reserve_tickets_aggregate']
    });

    const [userFinishReserveTicket, { loading: loadingUserFinishReserveTicket }] = useMutation(mutate_userFinishReserveTicket, {
        awaitRefetchQueries: true,
        refetchQueries: ['warehouse_reserve_tickets', 'warehouse_reserve_tickets_aggregate']
    });

    const optionBrands = useMemo(() => {
        if (!dataBrand?.sme_brands?.length) return []
        let _options = dataBrand?.sme_brands?.map(brand => {
            return { label: brand.name, value: brand.id }
        })
        return _options
    }, [dataBrand])

    const optionsStore = useMemo(() => {
        if (params?.brands) {
            const stores = dataStores?.sc_stores?.filter(store => !!params?.brands?.split(',')?.map(item => +item)?.includes(store?.sme_brand_id))?.map(store => {
                let findedChannel = dataStores?.op_connector_channels?.find(_ccc => _ccc.code == store.connector_channel_code);

                return {
                    label: store?.name,
                    value: store?.id,
                    logo: findedChannel?.logo_asset_url
                };
            });

            return stores || [];
        }
        const stores = dataStores?.sc_stores?.map(store => {
            let findedChannel = dataStores?.op_connector_channels?.find(_ccc => _ccc.code == store.connector_channel_code);

            return {
                label: store?.name,
                value: store?.id,
                logo: findedChannel?.logo_asset_url
            };
        });

        return stores || [];
    }, [dataStores, params?.brands]);

    const sc_store_id = useMemo(() => {
        if (params?.sc_store_id) {
            return {
                sc_store_id: {
                    _in: params?.sc_store_id?.split(',').map(store => Number(store))
                }
            }

        }
        if (params?.brands) {
            return {
                sc_store_id: {
                    _in: dataStores?.sc_stores?.filter(store => !!params?.brands?.split(',')?.map(item => +item)?.includes(store?.sme_brand_id)).map(store => Number(store?.id))
                }
            }
        }
        return {};

    }, [params?.sc_store_id, params?.brands, dataStores]);

    const status = useMemo(() => {
        if (!params?.status) return {};

        switch (params?.status) {
            case 'done':
                return {
                    status: { _eq: 'processing' }
                }
            case 'finished':
                return { status: { _eq: params?.status } }
            case 'error':
                return {
                    total_error: { _gt: 0 },
                    status: { _eq: 'processing' }
                }
            default:
                return {}
        }
    }, [params?.status]);

    const search = useMemo(() => {
        try {
            if (!params?.q) return {}

            return {
                name: {
                    _ilike: `%${params?.q?.trim()}%`
                }
            }
        } catch (err) {
            return {}
        }
    }, [params?.search_type, params?.q]);

    const whereCondition = useMemo(() => {
        return {
            ...status,
            ...sc_store_id,
            ...search
        }
    }, [status, sc_store_id, search]);

    const whereConditionCount = useMemo(() => {
        return {
            ...sc_store_id,
            ...search
        }
    }, [sc_store_id, search]);

    const titleAction = useMemo(() => {
        if (action == 'finish') {
            return formatMessage({ defaultMessage: 'Bạn có đồng ý dừng dự trữ phiếu?' })
        }
        if (action == 'delete') {
            return formatMessage({ defaultMessage: 'Bạn có đồng ý xóa dự trữ phiếu?' })
        }
    }, [action]);

    const onRemoveTicket = useCallback(async () => {
        try {
            const { data } = await deleteReserveTicket({
                variables: {
                    id: currentIdAction
                }
            });

            if (!!data?.delete_warehouse_reserve_tickets?.affected_rows) {
                addToast(formatMessage({ defaultMessage: 'Xóa phiếu dự trữ thành công' }), { appearance: "success" });
            } else {
                addToast(formatMessage({ defaultMessage: 'Xóa phiếu dự trữ thất bại' }), { appearance: "error" });
            }
        } catch (err) {
            addToast(formatMessage({ defaultMessage: 'Xóa phiếu dự trữ thất bại' }), { appearance: "error" });
        }
    }, [currentIdAction]);

    const onFinishTicket = useCallback(async () => {
        try {
            const { data } = await userFinishReserveTicket({
                variables: {
                    ids: [currentIdAction]
                }
            });

            if (!!data?.userFinishReserveTicket?.[0]?.success) {
                addToast(formatMessage({ defaultMessage: 'Dừng dự trữ thành công' }), { appearance: "success" });
            } else {
                addToast(formatMessage({ defaultMessage: 'Dừng dự trữ thất bại' }), { appearance: "error" });
            }
        } catch (err) {
            addToast(formatMessage({ defaultMessage: 'Dừng dự trữ thất bại' }), { appearance: "error" });
        }
    }, [currentIdAction]);

    const onRetryTicket = useCallback(async (id) => {
        try {
            const { data } = await userReserveRetryByTicket({
                variables: { ids: [id] }
            });

            if (!!data?.userReserveRetryByTicket?.[0]?.success) {
                addToast(formatMessage({ defaultMessage: 'Khấu trừ dự trữ thành công' }), { appearance: "success" });
            } else {
                addToast(formatMessage({ defaultMessage: 'Khấu trừ dự trữ thất bại' }), { appearance: "error" });
            }
        } catch (err) {
            addToast(formatMessage({ defaultMessage: 'Khấu trừ dự trữ thất bại' }), { appearance: "error" });
        }
    }, []);

    const onFinishMutilTicket = useCallback(async () => {
        try {
            const { data } = await userFinishReserveTicket({
                variables: {
                    ids: ids?.map(item => item?.id)
                }
            });

            setDataResults(data?.userFinishReserveTicket);
            setIds([]);
        } catch (err) {
            setIds([]);
            addToast(formatMessage({ defaultMessage: 'Dừng dự trữ thất bại' }), { appearance: "error" });
        }
    }, [ids]);

    const onRetryMutilTicket = useCallback(async (id) => {
        try {
            const { data } = await userReserveRetryByTicket({
                variables: {
                    ids: ids?.map(item => item?.id)
                }
            });
            const newDataResult = data?.userReserveRetryByTicket?.map(item => {
                let currentTicket = ids?.find(ticket => ticket?.id == item?.id)
                return {
                    ...item,
                    ticket_name: currentTicket?.name
                }
            })
            setDataResults(newDataResult);
            setIds([]);
        } catch (err) {
            setIds([]);
            addToast(formatMessage({ defaultMessage: 'Khấu trừ dự trữ thất bại' }), { appearance: "error" });
        }
    }, [ids]);

    return (
        <Fragment>
            <Helmet
                titleTemplate={formatMessage({ defaultMessage: "Dự trữ" }) + " - UpS"}
                defaultTitle={formatMessage({ defaultMessage: "Dự trữ" }) + " - UpS"}
            >
                <meta name="description" content={formatMessage({ defaultMessage: "Dự trữ" }) + " - UpS"} />
            </Helmet>
            <LoadingDialog show={loadingDeleteReserveTicket || loadingUserFinishReserveTicket || loadingUserReserveRetryByTicket} />
            <ModalInfoVariant show={false} />
            {!!action && (
                <ModalConfirm
                    show={!!action}
                    title={titleAction}
                    onConfirm={() => {
                        if (action == 'delete') onRemoveTicket();
                        if (action == 'finish') onFinishTicket();
                        setAction(null);
                    }}
                    onHide={() => {
                        setAction(null);
                        setCurrentIdAction(null);
                    }}
                />
            )}
            {!!dataResults && (
                <ModalResults
                    dataResults={dataResults}
                    onHide={() => setDataResults(null)}
                />
            )}
            {showImportFile && <ModalImportFile
                uploadFile={showImportFile}
                onHide={() => {
                    setShowImportFile(false)
                }}
                setDataResult={setDataResult}
            />}
            {!!dataResult && <ModalResult
                result={dataResult}
                onHide={() => setDataResult(null)}
            />}
            <div className="d-flex justify-content-end tw-my-4">
                <AuthorizationWrapper keys={['product_reserve_action']}>
                    <div className='d-flex align-items-center'>
                        <Button
                            variant="secondary"
                            size="default"
                            style={{ marginRight: 16 }}
                            onClick={() => {
                                setShowImportFile(true)
                            }}
                        >
                            {formatMessage({ defaultMessage: 'Tạo dự trữ theo file' })}
                        </Button>
                        <Button
                            variant="primary"
                            size="default"
                            style={{ minWidth: 120 }}
                            onClick={(e) => {
                                e.preventDefault();
                                history.push('/products/reserve-create')
                            }}
                            leftIcon={
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                    <path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h12zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2z" />
                                    <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z" />
                                </svg>
                            }
                        >
                            {formatMessage({ defaultMessage: "Tạo dự trữ" })}
                        </Button>
                    </div>
                </AuthorizationWrapper>
            </div>
            <Card className="mb-8">
                <CardBody>
                    <ProductReserveFilter
                        loadingStores={loadingStores}
                        optionsStore={optionsStore}
                        optionBrands={optionBrands}
                        loadingBrand={loadingBrand}
                    />
                </CardBody>
            </Card>
            <ProductReserveTable
                ids={ids}
                setIds={setIds}
                onRetryTicket={(id) => onRetryTicket(id)}
                onShowAction={(id, type) => {
                    setAction(type);
                    setCurrentIdAction(id);
                }}
                headerSticky={true}
                headerStickyTop={60}
                whereCondition={whereCondition}
                whereConditionCount={whereConditionCount}
                optionsStore={optionsStore}
            >
                {({ tableContent, paginationProps }) => (
                    <>
                        <Card>
                            <CardBody style={{ paddingLeft: 0, paddingRight: 0, paddingBottom: 0 }}>
                                {(params?.status == 'done' || params?.status == 'error') && (
                                    <div className="mb-4 d-flex align-items-center justify-content-start tw-gap-2">
                                        <div>
                                            <AuthorizationWrapper keys={['product_reserve_finish']}>
                                                {params?.status == 'done' && (
                                                    <Button
                                                        variant="primary"
                                                        size="default"
                                                        disabled={ids?.length == 0}
                                                        style={{
                                                            width: 'max-content',
                                                            minWidth: 120,
                                                            backgroundColor: ids?.length == 0 ? "#6c757d" : undefined,
                                                            borderColor: ids?.length == 0 ? "#6c757d" : undefined,
                                                        }}
                                                        onClick={onFinishMutilTicket}
                                                    >
                                                        {formatMessage({ defaultMessage: "Kết thúc" })}
                                                    </Button>
                                                )}
                                            </AuthorizationWrapper>
                                            {params?.status == 'error' && (
                                                <Dropdown drop='down'>
                                                    <Dropdown.Toggle disabled={ids?.length == 0} className={` btn ${ids.length ? 'btn-primary' : 'btn-darkk'}`}>
                                                        {formatMessage({ defaultMessage: "Thao tác hàng loạt" })}
                                                    </Dropdown.Toggle>

                                                    <Dropdown.Menu>
                                                        <AuthorizationWrapper keys={['product_reserve_action']}>
                                                            <Dropdown.Item onClick={onRetryMutilTicket} className="mb-1 d-flex">
                                                                {formatMessage({ defaultMessage: "Thử lại" })}
                                                            </Dropdown.Item>
                                                        </AuthorizationWrapper>
                                                        <AuthorizationWrapper keys={['product_reserve_finish']}>
                                                            <Dropdown.Item onClick={onFinishMutilTicket} className="d-flex" >
                                                                {formatMessage({ defaultMessage: "Kết thúc" })}
                                                            </Dropdown.Item>
                                                        </AuthorizationWrapper>
                                                    </Dropdown.Menu>

                                                </Dropdown>
                                            )}
                                        </div>
                                        <div className="text-primary" style={{ fontSize: 14, color: '#FF5629' }}>
                                            {formatMessage({ defaultMessage: "Đã chọn {selected}" }, { selected: ids?.length })}
                                        </div>
                                    </div>
                                )}
                                {tableContent}
                            </CardBody>
                        </Card>
                        {paginationProps && <Pagination {...paginationProps} />}
                    </>
                )}
            </ProductReserveTable>
        </Fragment>
    )
}

export default memo(ProductReserveList);

export const actionKeys = {
    "product_reserve_view": {
        router: '/products/reserve',
        actions: [
            "sc_stores",
            "op_connector_channels",
            "warehouse_reserve_tickets",
            "warehouse_reserve_tickets_aggregate",
            "scGetProductVariantLinked",
            "sme_catalog_product_tags",
            'sme_brands',
            'sme_brands_aggregate',
        ],
        name: "Danh sách phiếu dự trữ",
        group_code: 'product_reserve',
        group_name: 'Dự trữ',
        cate_code: 'product_service',
        cate_name: 'Quản lý kho',
    },
    "product_reserve_action": {
        router: '',
        actions: [
            "delete_warehouse_reserve_tickets",
            "userReserveRetryByTicket",
            "warehouse_reserve_ticket_items",
            'warehouse_reserve_tickets',
            'warehouse_reserve_tickets_aggregate',
            "sc_stores",
            "op_connector_channels",
            "userCreateReserveTicket",
            "sme_catalog_product_variant",
            "sme_catalog_product_variant_aggregate",
            "scGetWarehouseMapping",
            "scGetProductVariants",
            "sme_catalog_product_tags",
            "userReserveAddItem",
            "userReserveRemoveItem",
            "userReserveRetryByVariant"
        ],
        name: "Các thao tác phiếu dự trữ",
        group_code: 'product_reserve',
        group_name: 'Dự trữ',
        cate_code: 'product_service',
        cate_name: 'Quản lý kho',
    },
};