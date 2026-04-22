import React, { Fragment, memo } from "react";
import { useIntl } from "react-intl";
import {
    Card,
    CardBody
} from "../../../../../_metronic/_partials/controls";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";

const BlockPickupRetry = ({ length, total }) => {
    const { formatMessage } = useIntl()

    return (
        <Fragment>
            <Card className="mb-1">
                <div style={{ padding: '0px', textAlign: 'center', fontSize: '15px', fontWeight: 'bold', display: 'flex', alignItems: 'center' }} className="card-header">
                    {formatMessage({ defaultMessage: 'Xử lý hàng hàng loạt' })}
                </div>
                <CardBody>
                    <AuthorizationWrapper keys={['']}>
                        <div className="d-flex flex-column mb-4">
                            <span className="mb-2">{formatMessage({ defaultMessage: 'Kiện hàng đã chọn' })}: {length}</span>
                            <button
                                type="button"
                                className="btn btn-primary btn-elevate w-100 mb-2"
                                disabled
                                onClick={(e) => {
                                    e.preventDefault();
                                }}
                            >
                                {formatMessage({ defaultMessage: 'Tìm lại tài xế' })}
                            </button>
                        </div>
                        <div className="d-flex flex-column mb-4">
                            <span className="mb-2">{formatMessage({ defaultMessage: 'Số kiện theo bộ lọc' })}: {total}</span>
                            <button
                                type="button"
                                className="btn btn-outline-primary btn-elevate w-100 mb-2"
                                disabled
                                onClick={(e) => {
                                    e.preventDefault();
                                }}
                            >
                                {formatMessage({ defaultMessage: 'Tìm lại tài xế theo bộ lọc' })}
                            </button>
                        </div>
                        <div className="d-flex align-items-start py-2 px-4" style={{ backgroundColor: '#CFF4FC', border: '1px solid #B6EFFB', borderRadius: 4 }}>
                            <svg style={{ position: 'relative', top: 3, minWidth: 'fit-content', color: '#055160' }} xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="mr-2 bi bi-info-circle" viewBox="0 0 16 16">
                                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                            </svg>
                            <span className="fs-14" style={{ color: '#055160' }}>
                                {formatMessage({ defaultMessage: 'Hiện tại sàn Shopee chưa hỗ trợ tính năng này. Vui lòng thao tác trên kênh người bán' })}
                            </span>
                        </div>
                    </AuthorizationWrapper>
                </CardBody>
            </Card>
        </Fragment>
    )
};

export default memo(BlockPickupRetry);