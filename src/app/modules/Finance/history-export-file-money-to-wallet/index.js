
import React, { useLayoutEffect } from 'react'
import { Helmet } from 'react-helmet';
import { ArrowBackIos } from '@material-ui/icons';
import { useIntl } from 'react-intl';
import { useSubheader } from '../../../../_metronic/layout';
import { Card, CardBody } from '../../../../_metronic/_partials/controls';
import Table from './Table';
import { toAbsoluteUrl } from '../../../../_metronic/_helpers';
import SVG from "react-inlinesvg";
import { useLocation } from "react-router-dom";
import queryString from "querystring";

const HistoryExportFileMoneyToWallet = () => {
    const { formatMessage } = useIntl()
    const { setBreadcrumbs } = useSubheader();
    const params = queryString.parse(useLocation().search.slice(1, 100000));

    useLayoutEffect(() => {
        setBreadcrumbs([
            {
                title: formatMessage({ defaultMessage: "Lịch sử xuất giao dịch về ví" }),
            },
        ]);
    }, []);

    return (
        <>
            <a
                href={`/finance/money-to-wallet${params?.is_old_order == 1 ? '?page=1&is_old_order=1' : '?page=1'}`}
                className="mb-5"
                style={{ display: "block", color: "#ff5629" }}
            >
                <ArrowBackIos />
                {formatMessage({ defaultMessage: "Quay lại danh sách giao dịch về ví " })}
            </a>
            <Card>
                <Helmet
                    titleTemplate={formatMessage({ defaultMessage: "Lịch sử xuất giao dịch về ví" }) + " - UpS"}
                    defaultTitle={formatMessage({ defaultMessage: "Lịch sử xuất giao dịch về ví" }) + " - UpS"}
                >
                    <meta name="description" content={formatMessage({ defaultMessage: "Lịch sử xuất giao dịch về ví" }) + "- UpS"} />
                </Helmet>

                <CardBody>
                    <p className="text-info mb-2" style={{ fontStyle: 'italic', fontSize: 12, paddingLeft: 6 }}>{formatMessage({defaultMessage: 'Hệ thống chỉ lưu trữ dữ liệu file tải xuống trong vòng 7 ngày gần nhất.'})}</p>
                    <Table />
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
                }}>
                <span className="svg-icon">
                    <SVG
                        src={toAbsoluteUrl("/media/svg/icons/Navigation/Down-2.svg")}
                        title={" "}
                    ></SVG>
                </span>
            </div>
        </>
    );
}

export default HistoryExportFileMoneyToWallet
