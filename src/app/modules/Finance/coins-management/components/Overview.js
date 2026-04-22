import React, { useMemo } from "react";
import { useIntl } from "react-intl";
import { formatNumberToCurrency } from "../../../../../utils";
import Card from "@/ui/common/Card"

const Overview = ({ loading, dataSummary }) => {
    const { formatMessage } = useIntl();

    const dataOverview = useMemo(() => {
        return [
            {
                title: formatMessage({ defaultMessage: "Tổng xu nhận" }),
                color: "#00DB6D",
                total: dataSummary?.total_coins_in || 0,
            },
            {
                title: formatMessage({ defaultMessage: "Tổng xu chi" }),
                color: "#FE5629",
                total: dataSummary?.total_coins_out || 0,
            },
        ];
    }, [dataSummary]);

    return (
        <Card>
            <div className="d-flex align-items-center overview_income">
                {dataOverview.map((item) => (
                    <div
                        className="box col-6"
                        style={{ borderRight: "2px solid #d9d9d9" }}
                    >
                        <div className="d-flex align-items-center gap-2 justify-content-center">
                            <span
                                className="text-dark"
                                style={{ fontSize: "16px", fontWeight: 700 }}
                            >
                                {item?.title}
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
                                        <span style={{ color: item?.color }}>
                                            {formatNumberToCurrency(
                                                item?.total,
                                            )}{" "}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
};

export default Overview;
