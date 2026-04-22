import { useQuery } from "@apollo/client";
import queryString from "querystring";
import React, { Fragment, memo, useLayoutEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import SVG from "react-inlinesvg";
import { useHistory, useLocation } from "react-router-dom";
import { useToasts } from "react-toast-notifications";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import { useSubheader } from "../../../../_metronic/layout";
import LoadingDialog from "../../Products/product-new/LoadingDialog";
import ModalDeleteWarehouseBill from "../dialogs/ModalDeleteWarehouseBill";
import { useIntl } from "react-intl";
import query_sme_brands from "../../../../graphql/query_sme_brands";
import query_sme_suppliers from "../../../../graphql/query_sme_suppliers";
import query_prvListProviderConnected from "../../../../graphql/query_prvListProviderConnected";
import ModalUploadFilePO from "../dialogs/ModalUploadFilePO";
import PoBillFilter from "./components/PoBillFilter";
import PoBill from "./components/PoBill";
import WarehouseBillTableVietful from "../WarehouseBillList/WarehouseBillTableVietful";
import query_smeWarehouse from "../../../../graphql/query_smeWarehouse";
import { Tab, Button } from "@/ui/common";
import { TYPE_PO } from "../WarehouseBillsUIHelper";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import dayjs from "dayjs";
import Pagination from "@/ui/common/Pagination";

const PoBillList = () => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const { addToast } = useToasts();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { setBreadcrumbs } = useSubheader();
    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: "Đặt hàng" }),
            },
        ]);
    }, []);

    const [showUploadFilePO, setShowUploadFilePO] = useState(false);
    const [currentIdDelete, setCurrentIdDelete] = useState(null);
    const [paginationMeta, setPaginationMeta] = useState(null);

    const typeWarehouseBill = params?.type || "in";

    const { data: dataProviderConnected } = useQuery(query_prvListProviderConnected, {
        variables: { category_code: "fulfillment" },
        fetchPolicy: "cache-and-network",
    });

    const typeTabs = useMemo(() => {
        const list = [...TYPE_PO];
        if (dataProviderConnected?.prvListProviderConnected?.data?.find((prv) => prv?.system_code === "vietful")) {
            list.push({ title: formatMessage({ defaultMessage: "Đẩy sang Vietfull" }), type: "vietful" });
        }
        return list.map((t) => ({
            value: t.type,
            label: t.title,
            isActive: () => (params?.type || "po") === t.type,
            onClick: () => {
                if (t.type === "vietful") {
                    history.push(
                        `/products/po-bill/list?${queryString.stringify({
                            type: t.type,
                            gt: dayjs().subtract(29, "day").startOf("day").unix(),
                            lt: dayjs().endOf("day").unix(),
                        })}`
                    );
                } else {
                    history.push(`/products/po-bill/list?${queryString.stringify({ ...params, page: 1, type: t.type })}`);
                }
            },
        }));
    }, [dataProviderConnected, params, formatMessage, history]);

    const { data: dataWarehouse, loading: loadingWarehouse } = useQuery(query_smeWarehouse, {
        fetchPolicy: "cache-and-network",
        variables: {
            where: {
                fulfillment_by: {
                    _nin: [2, 3],
                },
                status: { _eq: 10 },
            },
        },
    });

    const { data: dataBrand, loading: loadingBrand } = useQuery(query_sme_brands, {
        fetchPolicy: "cache-and-network",
    });

    const { data: dataSupplier, loadingSupplier } = useQuery(query_sme_suppliers, {
        fetchPolicy: "cache-and-network",
    });

    return (
        <Fragment>
            <Helmet titleTemplate={`${formatMessage({ defaultMessage: "Đặt hàng" })} - UpS`} defaultTitle={`${formatMessage({ defaultMessage: "Đặt hàng" })} - UpS`}>
                <meta name="description" content={`${formatMessage({ defaultMessage: "Đặt hàng" })} - UpS`} />
            </Helmet>

            <LoadingDialog show={loadingBrand || loadingSupplier || loadingWarehouse} />
            {showUploadFilePO && (
                <ModalUploadFilePO dataWarehouse={dataWarehouse} dataBrand={dataBrand} dataSupplier={dataSupplier} onHide={() => setShowUploadFilePO(false)} />
            )}
            <ModalDeleteWarehouseBill id={currentIdDelete} type={typeWarehouseBill} onHide={() => setCurrentIdDelete(null)} />

            {/* Tab loại: ĐẶT HÀNG / ĐẨY SANG VIETFUL */}
            <div className="tw-mb-4">
                <Tab tabs={typeTabs} size="large"/>
            </div>

            {/* Card: chỉ các ô filter */}
            <PoBillFilter />

            {/* Div: Action + Tab status + Bảng */}
            <div className="tw-mt-4 tw-bg-white tw-rounded-lg tw-shadow-sm">
                {params?.type !== "vietful" && (
                    <>
                        <div className="tw-px-4 tw-pt-4 tw-pb-2">
                            <AuthorizationWrapper keys={["po_bill_actions"]}>
                                <div className="tw-flex tw-justify-end">
                                    <Button
                                        variant="secondary"
                                        type="button"
                                        className="tw-mr-2"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            setShowUploadFilePO(true);
                                        }}
                                    >
                                        {formatMessage({ defaultMessage: "Nhập file" })}
                                    </Button>
                                    <Button
                                        variant="primary"
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            history.push("/products/po-bill/create");
                                        }}
                                    >
                                        {formatMessage({ defaultMessage: "Thêm phiếu đặt hàng" })}
                                    </Button>
                                </div>
                            </AuthorizationWrapper>
                        </div>
                        <PoBill dataBrand={dataBrand} type={params?.type || "po"} hidePagination onPaginationChange={setPaginationMeta} />
                    </>
                )}
                {params?.type === "vietful" && <WarehouseBillTableVietful />}
            </div>

            {/* Pagination bên ngoài */}
            {params?.type !== "vietful" && paginationMeta && !paginationMeta.loading && (
                <div className="tw-mt-4">
                    <Pagination
                        page={paginationMeta.page}
                        totalPage={paginationMeta.totalPage}
                        limit={paginationMeta.limit}
                        totalRecord={paginationMeta.totalRecord}
                        count={paginationMeta.count}
                        loading={paginationMeta.loading}
                        basePath="/products/po-bill/list"
                    />
                </div>
            )}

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

export default memo(PoBillList);
