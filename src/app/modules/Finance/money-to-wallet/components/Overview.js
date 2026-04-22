import React, { memo, useMemo } from "react";
import { useIntl } from "react-intl";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import { formatNumberToCurrency } from "../../../../../utils";
import queryString from "querystring";
import { useLocation } from "react-router-dom";
import Card from "@/ui/common/Card";

const Overview = ({ loading, dataSummaryIn, dataSummaryOut }) => {
    const { formatMessage } = useIntl();
    const location = useLocation();
    const params = queryString.parse(location.search.slice(1, 100000));    

    const dataOverview = useMemo(() => {
        return [
            {
                title: formatMessage({ defaultMessage: "Tổng tiền vào ví" }),
                color: "#00DB6D",
                total: dataSummaryIn?.total_amount || 0,
            },
            {
                title: formatMessage({ defaultMessage: "Tổng tiền ra ví" }),
                color: "#FE5629",
                total: dataSummaryOut?.total_amount || 0,
            },
        ];
    }, [dataSummaryIn, dataSummaryOut]);

    return (
        <>
            <Card>
                <div className="d-flex align-items-center overview_income">
                    {dataOverview.map((item, index) => (
                        <div
                            key={`overview-payment-${index}`}
                            className="box col-6"
                            style={{ borderRight: "2px solid #d9d9d9" }}
                        >
                            <div className="d-flex align-items-center gap-2 justify-content-center">
                                <span
                                    className="text-dark"
                                    style={{
                                        fontSize: "16px",
                                        fontWeight: 700,
                                    }}
                                >
                                    {item.title}
                                </span>
                            </div>
                            <div className="d-flex align-items-center mt-1">
                                <div className="d-flex align-items-center justify-content-center w-100">
                                    {loading ? (
                                        <div className="mt-3 spinner spinner-primary" />
                                    ) : (
                                        <div
                                            className="text-dark"
                                            style={{
                                                fontSize: "25px",
                                                fontWeight: 700,
                                            }}
                                        >
                                            <span
                                                style={{ color: item?.color }}
                                            >
                                                {formatNumberToCurrency(
                                                    item?.total,
                                                )}{" "}
                                                đ
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
        </>
    );    
};

export default memo(Overview);
