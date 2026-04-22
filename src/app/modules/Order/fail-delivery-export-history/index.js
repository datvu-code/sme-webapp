import { ArrowBackIos } from "@material-ui/icons";
import React, { memo, useEffect } from "react";
import SVG from "react-inlinesvg";
import { useIntl } from "react-intl";
import { useLocation } from 'react-router-dom';
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import {
    Card,
    CardBody
} from "../../../../_metronic/_partials/controls";
import { useSubheader } from "../../../../_metronic/layout/_core/MetronicSubheader";
import OrderTable from "./OrderTable";
export default memo(() => {
    const location = useLocation()
    const { formatMessage } = useIntl()
    const { appendBreadcrumbs } = useSubheader()

    useEffect(() => {
        appendBreadcrumbs({
            title: formatMessage({ defaultMessage: 'Lịch sử xuất đơn hàng' }),
            pathname: ``
        })
    }, [location.pathname])

    return (
        <>
            <a href="/orders/fail-delivery-order" className='mb-2' style={{ color: '#ff5629' }} > <ArrowBackIos /> {formatMessage({ defaultMessage: 'Quay lại danh sách đơn huỷ bất thường' })}</a>
            <Card style={{ marginTop: 16 }}>
                <CardBody>
                    <OrderTable />
                </CardBody>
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
            </Card>
        </>
    )
});
