import React, { useState } from 'react'
import { Fragment } from "react";
import LoadingDialog from '../../../ProductsStore/product-new/LoadingDialog';
import queryString from 'querystring';
import { useHistory, useLocation } from "react-router-dom";
import { useIntl } from "react-intl";
import Card from '@/ui/common/Card';
import { Alert, Button } from '@/ui/common';

const BlockPackProcess = ({ setIDs, refetch, getOrderLoading, total }) => {
    const [detectLoading, setDetectLoading] = useState(false)
    const history = useHistory();
    const location = useLocation();
    const { formatMessage } = useIntl()
    const params = queryString.parse(location.search.slice(1, 100000));
    const [showAlert, setShowAlert] = useState(true)

    return (
        <Fragment>
            {<LoadingDialog show={getOrderLoading && detectLoading} />}
            <Card
                className="tw-border-none tw-mb-4"
                title={formatMessage({ defaultMessage: "Xử lý hàng hàng loạt" })}
                headClassName="tw-justify-center"
            >
                <div className="tw-flex tw-flex-col tw-gap-2">
                    <div className="tw-text-sm">
                        {showAlert && (
                            <Alert
                                type="info"
                                onClose={() => setShowAlert(false)}
                                message={formatMessage({ defaultMessage: "Những đơn hàng đã được tạo vận đơn sẽ được chuyển sang phần Đang đóng gói" })}
                            />
                        )}
                    </div>
                    <div className="tw-flex tw-flex-col tw-gap-2">
                        <span>{formatMessage({ defaultMessage: "Số kiện theo bộ lọc" })}: {total}</span>
                        <Button
                            variant="secondary"
                            disabled={total == 0}
                            className="tw-w-full"
                            onClick={() => {
                                setDetectLoading(true)
                                if (params.is_check_status) {
                                    refetch()
                                    setIDs([])
                                    return
                                }
                                setIDs([])
                                history.push(`/orders/list-batch?${queryString.stringify({
                                    ...params,
                                    is_check_status: 1
                                })}`)
                            }}
                        >
                            {formatMessage({ defaultMessage: "Kiểm tra trạng thái theo bộ lọc" })}
                        </Button>
                    </div>
                </div>
            </Card>
        </Fragment>
    )
}

export default BlockPackProcess