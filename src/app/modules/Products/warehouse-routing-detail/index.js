import { useMutation, useQuery } from "@apollo/client";
import queryString from "querystring";
import React, { Fragment, memo, useCallback, useLayoutEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import SVG from "react-inlinesvg";
import { useHistory, useLocation, useParams } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout";
import { useIntl } from "react-intl";
import { Formik } from "formik";
import * as Yup from "yup";
import { PRODUCT_TYPE_OPTIONS_WH_ROUTING, STATUS_TYPE } from "../ProductsUIHelpers";
import WarehouseRoutingInfo from "./components/WarehouseRoutingInfo";
import query_warehouse_transfers_by_pk from "../../../../graphql/query_warehouse_transfers_by_pk";
import LoadingDialog from "../product-new/LoadingDialog";
import WarehouseRoutingTable from "./components/WarehouseRoutingTable";
import WarehouseRoutingTableExpire from "./components/WarehouseRoutingTableExpire";

const WarehouseRoutingDetail = () => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const { addToast } = useToasts();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { setBreadcrumbs } = useSubheader();
    const [selectedVariants, setSelectedVariants] = useState([]);
    const [isFocus, setIsFocus] = useState(false);
    const [validateSchema, setValidateSchema] = useState({});
    const {id} = useParams()
    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: "Chi tiết phiếu chuyển kho" }),
            },
        ]);
    }, []);

    const {data: dataWarehouseRouting, loading: loadingDataWarehouseRouting} = useQuery(query_warehouse_transfers_by_pk, {
        variables: {
            id: +id
        },
        fetchPolicy: 'cache-and-network'
    })

    const initialValues = useMemo(() => {
        return {
            code: dataWarehouseRouting?.warehouse_transfers_by_pk?.code,
            warehouseIdIn: {label: dataWarehouseRouting?.warehouse_transfers_by_pk?.to_warehouse?.name},
            warehouseIdOut: {label: dataWarehouseRouting?.warehouse_transfers_by_pk?.from_warehouse?.name},
            brandId: {label: dataWarehouseRouting?.warehouse_transfers_by_pk?.brand?.name},
            note: dataWarehouseRouting?.warehouse_transfers_by_pk?.note,
            productType: PRODUCT_TYPE_OPTIONS_WH_ROUTING?.find((option) => option.value == dataWarehouseRouting?.warehouse_transfers_by_pk?.product_type),
            statusType: STATUS_TYPE?.find((option) => option?.value?.toLocaleLowerCase() == dataWarehouseRouting?.warehouse_transfers_by_pk?.product_status_code?.toLocaleLowerCase()),
            __changed__: false,
        };
    }, [dataWarehouseRouting, STATUS_TYPE]);

    return (
        <Fragment>
            <Card>
                <Helmet titleTemplate={`${formatMessage({ defaultMessage: "Chi tiết phiếu chuyển kho" })} - UpS`} defaultTitle={`${formatMessage({ defaultMessage: "Chi tiết phiếu chuyển kho" })} - UpS`}>
                    <meta name="description" content={`${formatMessage({ defaultMessage: "Chi tiết phiếu chuyển kho" })} - UpS`} />
                </Helmet>
                <LoadingDialog show={loadingDataWarehouseRouting} />
                <Formik
                    initialValues={initialValues}
                    validationSchema={Yup.object().shape(validateSchema)}
                    enableReinitialize
                    onSubmit={async (values) => {
                        
                    }}
                >
                    {({ values, handleSubmit, validateForm, setFieldValue }) => {
                        const changed = values["__changed__"];
                        return (
                            <>
                                <WarehouseRoutingInfo status={dataWarehouseRouting?.warehouse_transfers_by_pk?.status}/>
                                {values?.productType?.value == 0 && (
                                    <WarehouseRoutingTable status={dataWarehouseRouting?.warehouse_transfers_by_pk?.status}/>
                                )}
                                {values?.productType?.value == 1 && (
                                    <WarehouseRoutingTableExpire status={dataWarehouseRouting?.warehouse_transfers_by_pk?.status}/>
                                )}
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

export default memo(WarehouseRoutingDetail);
