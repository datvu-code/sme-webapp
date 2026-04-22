import React, { memo, useEffect } from "react";
import {
    Card,
    CardBody
} from "../../../../_metronic/_partials/controls";
// import queryString from 'querystring';
import { useLocation } from 'react-router-dom';
import OrderTable from "./OrderTable";
import { toAbsoluteUrl } from "../../../../_metronic/_helpers";
import SVG from "react-inlinesvg";
import { useSubheader } from "../../../../_metronic/layout/_core/MetronicSubheader";
import ArrowBackIos from "@material-ui/icons/ArrowBackIos";
import dayjs from "dayjs";
import { useIntl } from "react-intl";

export default memo(() => {
    const location = useLocation()
    const { appendBreadcrumbs } = useSubheader()
    const { formatMessage } = useIntl()

    useEffect(() => {
        appendBreadcrumbs({
            title: formatMessage({ defaultMessage: 'Lịch sử xuất đơn hàng' }),
            pathname: ``
        })
    }, [location.pathname])

    return (
        <>
            <a href={`/orders/list?gt=${dayjs(new Date()).subtract(30, 'day').startOf('day').unix()}&lt=${dayjs(new Date()).endOf('day').unix()}`} className='mb-2' style={{ color: '#ff5629' }} > <ArrowBackIos /> {formatMessage({ defaultMessage: 'Quay lại danh sách đơn hàng' })}</a>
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
