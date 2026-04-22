import React, { useLayoutEffect, useMemo } from "react";
import { Helmet } from "react-helmet";
import { ArrowBackIos } from "@material-ui/icons";
import { useIntl } from "react-intl";
import { useSubheader } from "../../../../_metronic/layout";
import { Card, CardBody } from "../../../../_metronic/_partials/controls";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import SVG from "react-inlinesvg";
import MainTable from "./Table"
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import { useQuery } from "@apollo/client";
import queryString from "querystring";
import { useLocation } from "react-router-dom";
import query_cfGetListHistoryImportIncome from "../../../../graphql/query_cfGetListHistoryImportIncome";
import LoadingDialog from "../../Products/product-edit/LoadingDialog";

const HistoryImportFileServiceFeeProcessed = () => {
    const { formatMessage } = useIntl();
    const { setBreadcrumbs } = useSubheader();
    const params = queryString.parse(useLocation().search.slice(1, 100000));

    const page = useMemo(() => {
        try {
            let _page = Number(params?.page);
            if (!Number.isNaN(_page)) {
                return Math.max(1, _page);
            } else {
                return 1;
            }
        } catch (error) {
            return 1;
        }
    }, [params.page]);

    const limit = useMemo(() => {
        try {
            let _value = Number(params?.limit);
            if (!Number.isNaN(_value)) {
                return Math.max(25, _value);
            } else {
                return 25;
            }
        } catch (error) {
            return 25;
        }
    }, [params.limit]);

    const { data: dataStores, loading: loadingDataStores } = useQuery(query_sc_stores_basic,
        {
            variables: {
                status: 1,
            },
            fetchPolicy: "cache-and-network",
        },
    );

    const optionsStore = useMemo(() => {
        return dataStores?.sc_stores
            ?.filter(store => store?.connector_channel_code == 'shopee')
            ?.map(store => ({
                value: store?.id,
                label: store?.name,
                logo: dataStores?.op_connector_channels?.find(channel => channel?.code == store?.connector_channel_code)?.logo_asset_url,
                connector_channel_code: store?.connector_channel_code
            }));
    }, [dataStores]);

    const { data: dataHistory, loading: loadingHistory } = useQuery(query_cfGetListHistoryImportIncome, {
        variables: {
            page,
            perPage: limit,
        },
        fetchPolicy: "cache-and-network",
    });

    const totalRecord = dataHistory?.cfGetListHistoryImportIncome?.metadata?.total || 0;
    const totalPage = dataHistory?.cfGetListHistoryImportIncome?.metadata?.last_page || 1;

    const dataPaging = useMemo(() => {
        return dataHistory?.cfGetListHistoryImportIncome?.data || [];
    }, [dataHistory]);

    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({
                    defaultMessage:
                        "Lịch sử nhập dữ liệu phí dịch vụ đã quyết toán",
                }),
            },
        ]);
    }, []);

    return (
        <>
            <LoadingDialog show={loadingHistory || loadingDataStores} />
            
            <a
                href="/finance/payment-reconciliation"
                className="mb-5"
                style={{ display: "block", color: "#ff5629" }}
            >
                <ArrowBackIos />
                {formatMessage({
                    defaultMessage: "Quay lại danh sách đã quyết toán",
                })}
            </a>

            <Card>
                <Helmet
                    titleTemplate={formatMessage({ defaultMessage: "Lịch sử nhập dữ liệu phí dịch vụ đã quyết toán" }) + " - UpS"}
                    defaultTitle={formatMessage({ defaultMessage: "Lịch sử nhập dữ liệu phí dịch vụ đã quyết toán" }) + " - UpS"}
                >
                    <meta
                        name="description"
                        content={formatMessage({ defaultMessage: "Lịch sử nhập dữ liệu phí dịch vụ đã quyết toán" }) + "- UpS"}
                    />
                </Helmet>

                <CardBody>
                    <p
                        className="text-info mb-2"
                        style={{
                            fontStyle: "italic",
                            fontSize: 12,
                            paddingLeft: 6,
                        }}
                    >
                        {formatMessage({ defaultMessage: "Hệ thống chỉ lưu trữ dữ liệu file tải xuống trong vòng 62 ngày gần nhất." })}
                    </p>

                    <MainTable 
                        dataStores={optionsStore}
                        dataSource={dataPaging}
                        page={page}
                        limit={limit}
                        totalPage={totalPage}
                        totalRecord={totalRecord}
                    />
                </CardBody>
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
                    <SVG
                        src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")}
                        title={" "}
                    ></SVG>
                </span>{" "}
            </div>
        </>
    );
};

export default HistoryImportFileServiceFeeProcessed;
