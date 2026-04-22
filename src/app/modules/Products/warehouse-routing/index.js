import { useMutation, useQuery } from "@apollo/client";
import queryString from 'querystring';
import React, { Fragment, memo, useCallback, useLayoutEffect, useMemo, useState } from "react";
import { Helmet } from 'react-helmet-async';
import SVG from "react-inlinesvg";
import { useHistory, useLocation } from 'react-router-dom';
import { useToasts } from "react-toast-notifications";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import {
    Card,
    CardBody
} from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout";
import { useIntl } from 'react-intl';
import { Button } from "../../../../ui/common";
import AuthorizationWrapper from "../../../../components/AuthorizationWrapper";
import WarehouseRoutingFilter from "./components/WarehouseRoutingFilter";
import WarehouseRoutingList from "./components/WarehouseRoutingList";
import Pagination from "../../../../ui/common/Pagination";
import ModalUploadFile from "./dialogs/ModalUploadFile";
import HtmlPrint from "../../Order/HtmlPrint";
import _ from "lodash";

const WarehouseRouting = () => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const { addToast } = useToasts();
    const params = queryString.parse(location.search.slice(1, 100000));
    const { setBreadcrumbs } = useSubheader()
    const [showUploadFile, setShowUploadFile] = useState(false)
    const [html, setHtml] = useState(false);
    const [namePrint, setNamePrint] = useState("");
    const [pagination, setPagination] = useState(null);
    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: 'Chuyển kho' }),
            },
        ])
    }, []);

    const status = useMemo(() => {
        try {
            let _status = params.status;
            if (_status) {
                return {
                    status: {
                        _eq: _status
                    }
                }
            } else {
                return {
                    status: {
                        _eq: "pending"
                    }
                };
            }
        } catch (error) {
            return {
                status: {
                    _eq: "pending"
                }
            };
        }
    }, [params.status]);

    const time = useMemo(() => {
        try {
            if (params?.date_search_type == 'outbound_at') {
                return {
                    warehouse_bills: {
                        processed_at: {
                            _gte: params?.gt ? new Date(params.gt * 1000).toISOString() : null,
                            _lte: params?.lt ? new Date(params.lt * 1000).toISOString() : null
                        },
                        type: {
                            _eq: 'out'
                        }
                    }
                }
            }
            if (params?.date_search_type == 'inbound_at') {
                return {
                    warehouse_bills: {
                        processed_at: {
                            _gte: params?.gt ? new Date(params.gt * 1000).toISOString() : null,
                            _lte: params?.lt ? new Date(params.lt * 1000).toISOString() : null
                        },
                        type: {
                            _eq: 'in'
                        }
                    }
                }
            }
            return {
                created_at: {
                    _gte: params?.gt ? new Date(params.gt * 1000).toISOString() : null,
                    _lte: params?.lt ? new Date(params.lt * 1000).toISOString() : null
                }
            }
        } catch (error) {
            return {
                created_at: {
                    _gte: params?.gt ? new Date(params.gt * 1000).toISOString() : null,
                    _lte: params?.lt ? new Date(params.lt * 1000).toISOString() : null
                }
            }
        }
    }, [params.gt, params.lt, params.date_search_type]);

    const warehouseIdOut = useMemo(() => {
        try {
            let _warehouseIdOut = params.warehouseIdOut;
            if (_warehouseIdOut) {
                return {
                    from_warehouse_id: {
                        _in: _warehouseIdOut?.split(',')?.map(id => +id)
                    }
                }
            } else {
                return {};
            }
        } catch (error) {
            return {};
        }
    }, [params.warehouseIdOut])

    const warehouseIdIn = useMemo(() => {
        try {
            let _warehouseIdIn = params.warehouseIdIn;
            if (_warehouseIdIn) {
                return {
                    to_warehouse_id: {
                        _in: _warehouseIdIn?.split(',')?.map(id => +id)
                    }
                }
            } else {
                return {};
            }
        } catch (error) {
            return {};
        }
    }, [params.warehouseIdIn])

    const warehouseBill = useMemo(() => {
        try {
            if (!params?.q) {
                return {};
            }
            if (params?.search_type == 'warehouse_bill_out') {
                return {
                    warehouse_bills: {
                        code: {
                            _ilike: `%${params?.q}%`
                        },
                        type: {
                            _eq: "out"
                        }
                    }
                }
            }
            if (params?.search_type == 'warehouse_bill_in') {
                return {
                    warehouse_bills: {
                        code: {
                            _ilike: `%${params?.q}%`
                        },
                        type: {
                            _eq: "in"
                        }
                    }
                }
            }
            return {
                code: {
                    _ilike: `%${params?.q}%`
                }
            }
        } catch (error) {
            return {};
        }
    }, [params?.search_type, params?.q])

    const brandId = useMemo(() => {
        try {
            let _brandId = params?.brands?.split(',')?.map(brand => +brand);
            if (_brandId?.length) {
                return {
                    brand_id: {
                        _in: _brandId
                    }
                }
            } else {
                return {};
            }
        } catch (error) {
            return {};
        }
    }, [params.brands]);

    const whereCondition = useMemo(() => {
        return {
            ...status,
            ...time,
            ...warehouseIdOut,
            ...warehouseIdIn,
            ...warehouseBill,
            ...brandId,
        }
    }, [status, time, warehouseIdOut, warehouseIdIn, warehouseBill, brandId]);

    return (
        <Fragment>
            <Helmet
                titleTemplate={`${formatMessage({ defaultMessage: 'Chuyển kho' })} - UpS`}
                defaultTitle={`${formatMessage({ defaultMessage: 'Chuyển kho' })} - UpS`}
            >
                <meta name="description" content={`${formatMessage({ defaultMessage: 'Chuyển kho' })} - UpS`} />
            </Helmet>

            {showUploadFile && <ModalUploadFile
                show={showUploadFile}
                onHide={() => setShowUploadFile(false)}
            />}
            {html && namePrint && <HtmlPrint setNamePrint={setNamePrint} html={html} setHtml={setHtml} namePrint={namePrint} />}

            <div className="d-flex justify-content-end tw-my-4">
                <AuthorizationWrapper keys={['warehouse_routing_create']}>
                    <div className='d-flex align-items-center'>
                        <Button
                            variant="secondary"
                            size="default"
                            style={{ marginRight: 16 }}
                            onClick={(e) => {
                                e.preventDefault();
                                setShowUploadFile(true);
                            }}
                        >
                            {formatMessage({ defaultMessage: 'Nhập file' })}
                        </Button>
                        <Button
                            variant="primary"
                            size="default"
                            onClick={(e) => {
                                e.preventDefault();
                                history.push(`/products/warehouse-routing/create`);
                            }}
                        >
                            {formatMessage({ defaultMessage: 'Tạo phiếu chuyển kho' })}
                        </Button>
                    </div>
                </AuthorizationWrapper>
            </div>

            <Card className="mb-8">
                <CardBody>
                    <WarehouseRoutingFilter />
                </CardBody>
            </Card>
            <Card>
                <CardBody className="tw-px-0 tw-pb-0">
                    <WarehouseRoutingList
                        setHtml={setHtml}
                        setNamePrint={setNamePrint}
                        whereCondition={whereCondition}
                        onPaginationChange={setPagination}
                    />
                </CardBody>
            </Card>
            {pagination && (
                <Pagination
                    page={pagination.page}
                    totalPage={pagination.totalPage}
                    loading={pagination.loading}
                    limit={pagination.limit}
                    totalRecord={pagination.totalRecord}
                    count={pagination.count}
                    basePath={pagination.basePath}
                    isShowEmpty={pagination.isShowEmpty}
                    pageParamName={pagination.pageParamName}
                    limitParamName={pagination.limitParamName}
                />
            )}
            <div
                id="kt_scrolltop1"
                className="scrolltop"
                style={{ bottom: 80 }}
                onClick={() => {
                    window.scrollTo({
                        letf: 0,
                        top: document.body.scrollHeight,
                        behavior: 'smooth'
                    });
                }}
            >
                <span className="svg-icon">
                    <SVG src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")} title={' '}></SVG>
                </span>{" "}
            </div>
        </Fragment>
    )
};

export default memo(WarehouseRouting);
