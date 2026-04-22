import { useMutation, useQuery } from "@apollo/client";
import queryString from "querystring";
import React, { Fragment, memo, useCallback, useLayoutEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import SVG from "react-inlinesvg";
import { useHistory, useLocation } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout";
import { useIntl } from "react-intl";
import WarehouseRoutinInfo from "./components/WarehouseRoutinInfo";
import { Formik } from "formik";
import * as Yup from "yup";
import query_sme_brands from "../../../../graphql/query_sme_brands";
import { PRODUCT_TYPE_OPTIONS_WH_ROUTING, STATUS_TYPE } from "../ProductsUIHelpers";
import WarehouseRoutingTable from "./components/WarehouseRoutingTable";
import mutate_CreateWarehouseTransfer from "../../../../graphql/mutate_ createWarehouseTransfer";
import WarehouseRoutingtableExpire from "./components/WarehouseRoutingTableExpire";
import dayjs from "dayjs";
import mutate_updateStatusWarehouseTransfer from "../../../../graphql/mutate_updateStatusWarehouseTransfer";
import LoadingDialog from "../product-new/LoadingDialog";
import ModalConfirm from "../warehouse-routing/dialogs/ModalConfirm";
import ModalResult from "../../WarehouseBills/WarehouseBillCreate/components/ModalResult";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import query_smeWarehouse from "../../../../graphql/query_smeWarehouse";

const WarehouseRoutingCreate = () => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const { addToast } = useToasts();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { setBreadcrumbs } = useSubheader();
    const [selectedVariants, setSelectedVariants] = useState([]);
    const [isFocus, setIsFocus] = useState(false);
    const [modalConfirm, setModalConfirm] = useState(null);
    const state = location.state
    const [openResult, setOpenResult] = useState(false)
    const [dataError, setDataError] = useState([])
    const [validateSchema, setValidateSchema] = useState({
        warehouseIdIn: Yup.object()
            .nullable()
            .required(formatMessage({ defaultMessage: "Kho nhận không được bỏ trống" })),
        warehouseIdOut: Yup.object()
            .nullable()
            .required(formatMessage({ defaultMessage: "Kho chuyển không được bỏ trống" })),
        brandId: Yup.object()
            .nullable()
            .required(formatMessage({ defaultMessage: "Thương hiệu không được bỏ trống" })),
        productType: Yup.object()
            .nullable()
            .required(formatMessage({ defaultMessage: "Loại sản phẩm không được bỏ trống" })),
        statusType: Yup.object()
            .nullable()
            .required(formatMessage({ defaultMessage: "Trạng thái không được bỏ trống" })),
        note: Yup.string()
            .notRequired()
            .max(255, formatMessage({ defaultMessage: "Nội dung chuyển kho tối đa 255 ký tự" })),
    });
    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: "Tạo phiếu chuyển kho" }),
            },
        ]);
    }, []);

    const { data: dataWarehouse } = useQuery(query_smeWarehouse, {
        fetchPolicy: "cache-and-network",
        variables: {
            where: {
                fulfillment_by: {
                    _in: [1, 4],
                },
                status: { _eq: 10 },
            },
        },
    });

    const { data: dataBrand } = useQuery(query_sme_brands, {
        fetchPolicy: "cache-and-network",
    });

    const [createWarehouseTransfer, { loading: loadingCreateBill }] = useMutation(mutate_CreateWarehouseTransfer, {
        awaitRefetchQueries: true,
        refetchQueries: ["warehouse_transfers"],
    });

    const [updateStatusWarehouseTransfer, { loading: loadingUpdateStatusWarehouseTransfer }] = useMutation(mutate_updateStatusWarehouseTransfer, {
        awaitRefetchQueries: true,
        refetchQueries: ["warehouse_transfers", "warehouse_transfers_aggregate", "warehouse_transfers_by_pk"],
    });

    const brandIdDefault = () => {
        let sme_brands = dataBrand?.sme_brands || [];
        let brand = {};
        if (sme_brands.length > 0) {
            brand = sme_brands.find((element) => element.is_default == 1);
            if(state?.brandId) {
                brand = sme_brands.find((element) => element?.id == state?.brandId)
            }
            return {
                label: brand?.name,
                value: brand?.id,
            };
        }
        return null;
    };

    const warehouseIdIn = () => {
        let sme_warehouses = dataWarehouse?.smeWarehouse?.data || [];
        let warehouse = null;
        if (sme_warehouses.length > 0 && state?.warehouseIdIn) {
            warehouse = sme_warehouses.find((element) => element?.id == state?.warehouseIdIn)
            return {
                label: warehouse?.name,
                value: warehouse?.id,
            };
        }
        return null;
    };

    const warehouseIdOut= () => {
        let sme_warehouses = dataWarehouse?.smeWarehouse?.data || [];
        let warehouse = null;
        if (sme_warehouses.length > 0 && state?.warehouseIdOut) {
            warehouse = sme_warehouses.find((element) => element?.id == state?.warehouseIdOut)
            return {
                label: warehouse?.name,
                value: warehouse?.id,
            };
        }
        return null;
    };

    const initialValues = useMemo(() => {
        return {
            warehouseIdIn: warehouseIdIn(),
            warehouseIdOut: warehouseIdOut(),
            brandId: brandIdDefault(),
            note: state?.note || "",
            productType: state?.productType ? PRODUCT_TYPE_OPTIONS_WH_ROUTING?.find((option) => option.value == state?.productType) : PRODUCT_TYPE_OPTIONS_WH_ROUTING?.find((option) => option.value == 0),
            statusType: state?.statusType ? STATUS_TYPE?.find((option) => option?.value == state?.statusType) : STATUS_TYPE?.find((option) => option?.value == "new"),
            __changed__: false,
        };
    }, [dataWarehouse, STATUS_TYPE]);

    const warehouseVariants = useMemo(() => {
        const uniqVariants = selectedVariants?.reduce((result, value) => {
            const isExist = result?.some((item) => item?.variant?.id == value?.variant?.id);

            result = isExist ? result : result.concat(value);
            return result;
        }, []);
        return uniqVariants;
    }, [selectedVariants]);

    return (
        <Fragment>
            <Card>
                <Helmet titleTemplate={`${formatMessage({ defaultMessage: "Tạo phiếu chuyển kho" })} - UpS`} defaultTitle={`${formatMessage({ defaultMessage: "Tạo phiếu chuyển kho" })} - UpS`}>
                    <meta name="description" content={`${formatMessage({ defaultMessage: "Tạo phiếu chuyển kho" })} - UpS`} />
                </Helmet>
                {openResult && <ModalResult onHide={() => {setOpenResult(false)}} dataResults={dataError} />}
                <Formik
                    initialValues={initialValues}
                    validationSchema={Yup.object().shape(validateSchema)}
                    enableReinitialize
                    onSubmit={async (values) => {
                        try {
                            let items = [];
                            if (values?.productType?.value == 1) {
                                warehouseVariants?.forEach((variant) => {
                                    variant?.bill_items?.forEach((item) => {
                                        items.push({
                                            note: values[`bill-${variant?.variant_id}-${item?.id}-note`] || "",
                                            quantity: item?.expiration_date ? item?.qty : values[`bill-${variant?.variant_id}-${item?.id}-qty`],
                                            variantId: variant?.variant?.id,
                                            productId: variant?.product_id,
                                            expiredDate: item?.expiration_date ? dayjs(item?.expiration_date).format("DD/MM/YYYY") : "",
                                        });
                                    });
                                });
                            }
                            let { data } = await createWarehouseTransfer({
                                variables: {
                                    data: {
                                        fromWarehouseId: values?.warehouseIdOut?.value || null,
                                        toWarehouseId: values?.warehouseIdIn?.value || null,
                                        note: values?.note || null,
                                        brandId: values?.brandId?.value || null,
                                        productType: values?.productType?.value || 0,
                                        productStatusCode: values?.statusType?.value || "new",
                                        items:
                                            values?.productType?.value == 1
                                                ? items
                                                : warehouseVariants?.map((variant) => {
                                                      return {
                                                          quantity: values[`bill-${variant?.variant_id}-qty`],
                                                          variantId: variant?.variant?.id,
                                                          productId: variant?.product_id,
                                                          note: values[`bill-${variant?.variant_id}-note`] || "",
                                                      };
                                                  }),
                                    },
                                },
                            });

                            if (data?.createWarehouseTransfer?.success) {
                                if (data?.createWarehouseTransfer?.errors?.length == 0) {
                                    addToast(formatMessage({ defaultMessage: "Tạo phiếu chuyển kho thành công" }), { appearance: "success" });
                                    history.push(`/products/warehouse-routing/${data?.createWarehouseTransfer?.id}`);
                                } else {
                                    setDataError({
                                        total: warehouseVariants?.length,
                                        totalSuccess: warehouseVariants?.length - data?.createWarehouseTransfer?.errors?.length,
                                        errors: data?.createWarehouseTransfer?.errors,
                                    });
                                    setOpenResult(true);
                                }
                            } else {
                                if (data?.createWarehouseTransfer?.errors?.length == 0) {
                                    addToast(data?.createWarehouseTransfer?.message || formatMessage({ defaultMessage: "Tạo phiếu chuyển kho không thành công" }), { appearance: "error" });
                                } else {
                                    setDataError({
                                        total: warehouseVariants?.length,
                                        totalSuccess: warehouseVariants?.length - data?.createWarehouseTransfer?.errors?.length,
                                        errors: data?.createWarehouseTransfer?.errors,
                                    });
                                    setOpenResult(true);
                                }
                            }
                        } catch (error) {
                            console.log(error);
                        }
                    }}
                >
                    {({ values, handleSubmit, validateForm, setFieldValue }) => {
                        const changed = values["__changed__"];
                        return (
                            <>
                            {!!modalConfirm?.show && (
                                <ModalConfirm
                                    show={modalConfirm?.show}
                                    onHide={() => {
                                        setModalConfirm(null);
                                    }}
                                    title={modalConfirm?.title}
                                    onConfirm={async () => {
                                        let items = [];
                                        if (values?.productType?.value == 1) {
                                            warehouseVariants?.forEach((variant) => {
                                                variant?.bill_items?.forEach((item) => {
                                                    items.push({
                                                        note: values[`bill-${variant?.variant_id}-${item?.id}-note`] || "",
                                                        quantity: item?.expiration_date ? item?.qty : values[`bill-${variant?.variant_id}-${item?.id}-qty`],
                                                        variantId: variant?.variant?.id,
                                                        productId: variant?.product_id,
                                                        expiredDate: item?.expiration_date ? dayjs(item?.expiration_date).format("DD/MM/YYYY") : "",
                                                    });
                                                });
                                            });
                                        }
                                        let { data } = await createWarehouseTransfer({
                                            variables: {
                                                data: {
                                                    fromWarehouseId: values?.warehouseIdOut?.value || null,
                                                    toWarehouseId: values?.warehouseIdIn?.value || null,
                                                    note: values?.note || null,
                                                    brandId: values?.brandId?.value || null,
                                                    productType: values?.productType?.value || 0,
                                                    productStatusCode: values?.statusType?.value || "new",
                                                    items:
                                                        values?.productType?.value == 1
                                                            ? items
                                                            : warehouseVariants?.map((variant) => {
                                                                    return {
                                                                        quantity: values[`bill-${variant?.variant_id}-qty`],
                                                                        variantId: variant?.variant?.id,
                                                                        productId: variant?.product_id,
                                                                        note: values[`bill-${variant?.variant_id}-note`] || "",
                                                                    };
                                                                }),
                                                },
                                            },
                                        });

                                        if (data?.createWarehouseTransfer?.success) {
                                            if (data?.createWarehouseTransfer?.errors?.length == 0) {
                                                let { data: dataApproved } = await updateStatusWarehouseTransfer({
                                                    variables: {
                                                        id: Number(data?.createWarehouseTransfer?.id),
                                                        status: "approved",
                                                    },
                                                });
                                                if (dataApproved?.updateStatusWarehouseTransfer?.success) {
                                                    addToast(formatMessage({ defaultMessage: "Duyệt phiếu chuyển kho thành công" }), { appearance: "success" });
                                                } else {
                                                    addToast(formatMessage({ defaultMessage: "Duyệt phiếu chuyển kho thất bại" }), { appearance: "error" });
                                                }
                                                history.push(`/products/warehouse-routing/${data?.createWarehouseTransfer?.id}`);
                                            } else {
                                                setDataError({
                                                    total: warehouseVariants?.length,
                                                    totalSuccess: warehouseVariants?.length - data?.createWarehouseTransfer?.errors?.length,
                                                    errors: data?.createWarehouseTransfer?.errors,
                                                });
                                                setOpenResult(true);
                                            }
                                        } else {
                                            if (data?.createWarehouseTransfer?.errors?.length == 0) {
                                                addToast(data?.createWarehouseTransfer?.message || formatMessage({ defaultMessage: "Tạo phiếu chuyển kho không thành công" }), { appearance: "error" });
                                            } else {
                                                setDataError({
                                                    total: warehouseVariants?.length,
                                                    totalSuccess: warehouseVariants?.length - data?.createWarehouseTransfer?.errors?.length,
                                                    errors: data?.createWarehouseTransfer?.errors,
                                                });
                                                setOpenResult(true);
                                            }
                                        }
                                        setModalConfirm(null);
                                    }}
                                />
                            )}
                                <WarehouseRoutinInfo dataBrand={dataBrand} dataWarehouse={dataWarehouse} />
                                <LoadingDialog show={loadingCreateBill || loadingUpdateStatusWarehouseTransfer} />
                                {values?.productType?.value == 0 && (
                                    <WarehouseRoutingTable
                                        warehouse={dataWarehouse?.smeWarehouse?.data?.find((wh) => wh.id == values?.warehouseIdOut?.value)}
                                        brand={dataBrand?.sme_brands?.find((br) => br.id == values?.brandId?.value)}
                                        typeProduct={values?.productType?.value}
                                        statusType={values?.statusType?.value}
                                        onSetSchema={(schema) => setValidateSchema(schema)}
                                        validateSchema={validateSchema}
                                        selectedVariants={warehouseVariants}
                                        setSelectedVariants={setSelectedVariants}
                                    />
                                )}
                                {values?.productType?.value == 1 && (
                                    <WarehouseRoutingtableExpire
                                        warehouse={dataWarehouse?.smeWarehouse?.data?.find((wh) => wh.id == values?.warehouseIdOut?.value)}
                                        brand={dataBrand?.sme_brands?.find((br) => br.id == values?.brandId?.value)}
                                        typeProduct={values?.productType?.value}
                                        statusType={values?.statusType?.value}
                                        onSetSchema={(schema) => setValidateSchema(schema)}
                                        validateSchema={validateSchema}
                                        selectedVariants={warehouseVariants}
                                        setSelectedVariants={setSelectedVariants}
                                    />
                                )}
                                <div className="form-group d-flex justify-content-end mt-8 group-button-fixed-bottom pr-10">
                                    <button
                                        className="btn btn-secondary mr-2"
                                        style={{ width: 150 }}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            history.push(`/products/warehouse-routing/list`);
                                        }}
                                    >
                                        {formatMessage({ defaultMessage: "Hủy bỏ" })}
                                    </button>
                                    <AuthorizationWrapper keys={['warehouse_routing_create']}>
                                        <button
                                            className="btn btn-primary mr-2"
                                            style={{ width: 150 }}
                                            type="submit"
                                            disabled={!selectedVariants?.length}
                                            onClick={async () => {
                                                setIsFocus(true);
                                                setFieldValue("__changed__", false);
                                                let error = await validateForm(values);
                                                handleSubmit();
                                                console.log(error);
                                                if (Object.values(error).length != 0) {
                                                    console.log(error);
                                                    addToast(formatMessage({ defaultMessage: "Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ" }), { appearance: "error" });
                                                    return;
                                                }
                                            }}
                                        >
                                            {formatMessage({ defaultMessage: "Lưu lại" })}
                                        </button>
                                    </AuthorizationWrapper>
                                    <AuthorizationWrapper keys={['warehouse_routing_action']}>
                                        <button
                                            className="btn btn-primary mr-2"
                                            style={{ width: 150 }}
                                            disabled={!selectedVariants?.length}
                                            onClick={async (e) => {
                                                e.preventDefault();
                                                setIsFocus(true);
                                                setFieldValue("__changed__", false);
                                                let error = await validateForm(values);
                                                if (Object.values(error).length != 0) {
                                                    handleSubmit();
                                                    addToast(formatMessage({ defaultMessage: "Vui lòng nhập đầy đủ các trường thông tin đã được khoanh đỏ" }), { appearance: "error" });
                                                    return;
                                                }
                                                setModalConfirm({
                                                    show: true,
                                                    title: "Hệ thống sẽ thực hiện tạo phiếu cần xuất để thực hiện chuyển kho. Bạn có đồng ý duyệt ?",
                                                    action: "approved",
                                                });
                                                return
                                            }}
                                        >
                                            {formatMessage({ defaultMessage: "Duyệt phiếu" })}
                                        </button>
                                    </AuthorizationWrapper>
                                </div>
                            </>
                        );
                    }}
                </Formik>
            </Card>
            <div
                id="kt_scrolltop1"
                className="scrolltop"
                style={{ bottom: 80 }}
                onClick={() => {
                    window.scrollTo({
                        letf: 0,
                        top: document.body.scrollHeight,
                        behavior: "smooth",
                    });
                }}
            >
                <span className="svg-icon">
                    <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title={" "}></SVG>
                </span>{" "}
            </div>
        </Fragment>
    );
};

export default memo(WarehouseRoutingCreate);
