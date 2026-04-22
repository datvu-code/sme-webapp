import React, { useCallback, useState, Fragment, useLayoutEffect } from "react";
import { OrderFulfillmentProvider, useOrderFulfillmentContext } from "../context/OrderFulfillmentContext";
import { useSubheader } from "../../../../../_metronic/layout";
import { useIntl } from "react-intl";
import { Helmet } from "react-helmet-async";
import LoadingDialog from "../../../FrameImage/LoadingDialog";
import { RouterPrompt } from "../../../../../components/RouterPrompt";
import { Form, Formik } from "formik";
import { Card } from "../../../../../_metronic/_partials/controls";
import SectionActions from "./SectionActions";
import SectionFilter from "./SectionFilter";
import SectionTable from "./SectionTable";
import { useToasts } from "react-toast-notifications";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useHistory } from 'react-router-dom';
import mutate_sfCreateSessionPickup from "../../../../../graphql/mutate_sfCreateSessionPickup";
import ModalResultCreatePickup from "../components/ModalResultCreatePickup";
import ModalConfigWarehouse from "../components/ModalConfigWarehouse";
import query_scGetPackagesFFM2 from "../../../../../graphql/query_scGetPackagesFFM2";
import dayjs from "dayjs";
import query_sme_catalog_product_variant from "../../../../../graphql/query_sme_catalog_product_variant";
import query_scSfPackageCount from "../../../../../graphql/query_scSfPackageCount";

const OrderFulfillmentCreate = () => {
    const { formatMessage } = useIntl();
    const {
        filtersPackage,
        ids,
        initialValues,
        isInitLoadPackages,
        optionsSmeWarehouse,
        searchParams,
        setFiltersPackage,
        setSearchParams,
        validateSchema,
        smeWarehouse
    } = useOrderFulfillmentContext();
    const { addToast } = useToasts();
    const history = useHistory();
    const [dataResults, setDataResults] = useState(null);
    const [configWarehouse, setConfigWarehouse] = useState(null);
    const [filtersTable, setFiltersTable] = useState({
        page: 1,
        limit: 25,
        sort: 'desc',
        order_by: 'order_at'
    });

    const [mutateCreatePickup, { loading }] = useMutation(mutate_sfCreateSessionPickup);

    const onCreateOrderFulfillment = useCallback(async (values, total, isCreateFilter, cb, isCheckConfig = true) => {
        try {
            const warehouse = optionsSmeWarehouse?.find(wh => wh?.value == values?.smeWarehouse);

            if (isCheckConfig && (!warehouse?.max_mio || !warehouse?.max_sio || !warehouse?.max_mixio)) {
                setConfigWarehouse({ values, total, isCreateFilter, cb, isCheckConfig: false })
                return;
            }

            const { data } = await mutateCreatePickup({
                variables: {
                    ...(isCreateFilter ? {} : {
                        list_package_id: ids?.map(item => item?.id)
                    }),
                    session_pickup_type: values?.session_pickup_type == 'grp'
                        ? values?.session_sub_pickup_type
                        : [values?.session_pickup_type],
                    session_pickup_note: values?.session_pickup_note,
                    search: {
                        is_connected: 1,
                        is_smart_fulfillment: 1,
                        ...searchParams,
                    }
                }
            })

            if (data?.sfCreateSessionPickup) {
                cb();
                if (data?.sfCreateSessionPickup?.success == 0) {
                    addToast(data?.sfCreateSessionPickup?.message, { appearance: "error" })
                }
                else setDataResults(data?.sfCreateSessionPickup)
            } else {
                addToast(formatMessage({ defaultMessage: 'Tạo danh sách xử lý đơn thất bại' }), { appearance: 'error' })
            }


        } catch (error) {
            addToast(formatMessage({ defaultMessage: 'Có lỗi xảy ra, xin vui lòng thử lại' }), { appearance: 'error' })
        }
    }, [ids, searchParams, optionsSmeWarehouse]);

    const [getPackage, { data, loading: loadingGetPackages, error, refetch }] = useLazyQuery(query_scGetPackagesFFM2, {
        fetchPolicy: "cache-and-network",
    });

    const [getSmeProductVariants, { data: smeVariantsData, loading: loadingSmeVariant }] = useLazyQuery(query_sme_catalog_product_variant, { fetchPolicy: "network-only" })

    const [getPackageCount, { data: dataPackageCount }] = useLazyQuery(query_scSfPackageCount, {
        fetchPolicy: "cache-and-network",
    });

    const onSearch = async (_filtersTable = null) => { // = null khi bấm nút tìm kiếm
        const __filtersTable = _filtersTable ?? filtersTable
        const _filtersPackage = filtersPackage.map(item => ({ ...item, valueActive: item?.value }))
        setFiltersPackage(_filtersPackage)
        let search = {};

        if (!!smeWarehouse) {
            search = { ...search, warehouse_filer: 2, warehouse_id: smeWarehouse }
        }

        (_filtersPackage || []).forEach(pk => {
            if (!pk?.valueActive) return;
            if (pk?.type == 'range_time') {
                search = {
                    ...search,
                    range_time: pk?.valueActive?.map(item => dayjs(item).unix())
                }
            }

            if (pk?.type == 'shipping_unit') {
                search = {
                    ...search,
                    shipping_unit: pk?.valueActive?.map(item => item?.value)
                }
            }

            if (pk?.type == 'channel') {
                search = {
                    ...search,
                    connector_channel_code: pk?.valueActive?.map(item => item?.value)
                }
            }

            if (pk?.type == 'store') {
                search = {
                    ...search,
                    list_store: pk?.valueActive?.map(item => item?.value)
                }
            }

            if (pk?.type == 'ref_order_id') {
                search = {
                    ...search,
                    ref_order_id: pk?.valueActive
                }
            }

            if (pk?.type == 'tracking_number') {
                search = {
                    ...search,
                    tracking_number: pk?.valueActive
                }
            }

            if (pk?.type == 'sku') {
                search = {
                    ...search,
                    sku: pk?.valueActive
                }
            }

            if (pk?.type == 'processing_deadline') {
                search = {
                    ...search,
                    tts_expired: pk?.valueActive?.map(item => dayjs(item).unix())
                }
            }

            if (pk?.type == 'filter_order_type') {
                search = {
                    ...search,
                    filter_order_type: pk?.valueActive?.value
                }
            }
        });
        setSearchParams(search)

        getPackage({
            variables: {
                page: +__filtersTable?.page,
                per_page: +__filtersTable?.limit,
                order_by: __filtersTable?.order_by,
                order_by_type: __filtersTable?.sort,
                search: {
                    is_connected: 1,
                    is_smart_fulfillment: 1,
                    is_gsgn: 0,
                    ...search
                }
            }
        }).then(({ data }) => {
            const _id_in = data?.scGetPackages?.flatMap(order => order?.orderItems?.map(item => item?.sme_variant_id))?.filter(Boolean)
            if (!!_id_in?.length)
                getSmeProductVariants({
                    variables: {
                        where: {
                            id: { _in: _id_in },
                        },
                    }
                });
        })

        if (!_filtersTable) {
            getPackageCount({
                variables: {
                    search: {
                        is_connected: 1,
                        is_smart_fulfillment: 1,
                        ...search
                    }
                }
            }
            )
        }

        // getSmeProductVariants({
        //     variables: {
        //         where: {
        //             id: { _in: data?.scGetPackages?.flatMap(order => order?.orderItems?.map(item => item?.sme_variant_id))?.filter(Boolean) },
        //         },
        //     }
        // });
    }

    return <Fragment>
        <LoadingDialog />
        <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={validateSchema}
        >
            {({ values }) => {
                const changed = values['__changed__'];

                const warehouseSelected = optionsSmeWarehouse?.find(wh => wh?.value == values?.smeWarehouse);

                return (
                    <Form>
                        <RouterPrompt
                            when={changed}
                            title={formatMessage({ defaultMessage: 'Bạn đang tạo danh sách xử lý. Mọi thông tin bạn tạo trước đó sẽ bị xoá nếu bạn thoát màn hình này. Bạn có chắc chắn muốn thoát?' })}
                            cancelText={formatMessage({ defaultMessage: 'Không' })}
                            okText={formatMessage({ defaultMessage: 'Có, Thoát' })}
                            onOK={() => true}
                            onCancel={() => false}
                        />
                        <LoadingDialog show={loading} />
                        <ModalConfigWarehouse
                            show={!!configWarehouse}
                            onHide={() => setConfigWarehouse(null)}
                            onConfirm={() => onCreateOrderFulfillment(configWarehouse?.values, configWarehouse?.total, configWarehouse?.isCreateFilter, configWarehouse?.cb, configWarehouse?.isCheckConfig)}
                            warehouse={warehouseSelected}
                        />
                        <ModalResultCreatePickup
                            result={dataResults}
                            onHide={() => {
                                setDataResults(null);
                                history.push('/orders/fulfillment/list');
                            }}
                        />
                        <div className="row">
                            <div className="col-9">
                                <Card>
                                    <SectionFilter onSearch={() => {
                                        onSearch()
                                    }} />
                                    {!isInitLoadPackages &&
                                        <Fragment>
                                            <div className="w-100" style={{ height: 1, background: '#ebedf3' }} />
                                            <SectionTable
                                                setFiltersTable={(_) => {
                                                    onSearch(_)
                                                    setFiltersTable(_)
                                                }}
                                                filtersTable={filtersTable}
                                                data={data}
                                                loading={loadingGetPackages}
                                                error={error}
                                                refetch={refetch}
                                                smeVariants={smeVariantsData?.sme_catalog_product_variant || []}
                                                loadingSmeVariant={loadingSmeVariant}
                                            />
                                        </Fragment>}
                                </Card>
                            </div>
                            <div className="col-3" style={{ position: "relative" }}>
                                <SectionActions
                                    onCreateOrderFulfillment={onCreateOrderFulfillment}
                                    data={dataPackageCount}
                                />
                            </div>
                        </div>
                    </Form>
                )
            }}
        </Formik>
    </Fragment>
}

const OrderFulfillmentCreateWrapper = () => {
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();

    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: 'Tạo danh sách xử lý' }) }
        ])
    }, []);

    return <Fragment>
        <Helmet
            titleTemplate={formatMessage({ defaultMessage: 'Tạo danh sách xử lý' })}
            defaultTitle={formatMessage({ defaultMessage: 'Tạo danh sách xử lý' })}
        >
            <meta
                name="description"
                content={formatMessage({ defaultMessage: 'Tạo danh sách xử lý' })}
            />
        </Helmet>
        <OrderFulfillmentProvider>
            <OrderFulfillmentCreate />
        </OrderFulfillmentProvider>
    </Fragment>
}

export default OrderFulfillmentCreateWrapper;