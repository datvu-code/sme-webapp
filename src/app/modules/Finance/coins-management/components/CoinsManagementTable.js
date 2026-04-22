import React, { useMemo } from "react";
import { useIntl } from "react-intl";
import { toAbsoluteUrl } from "../../../../../_metronic/_helpers";
import Table from "rc-table";
import Pagination from "../../../../../components/Pagination";
import { optionsTransactionType, optionsType } from "../constants";
import dayjs from "dayjs";
import { TableBasic } from "@/ui/common"

const CoinsManagementTable = ({ pushToUrl, dataListCoins }) => {
    const { formatMessage } = useIntl();
    const { params, location } = pushToUrl;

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
    }, [params?.page]);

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
    }, [params?.limit]);

    const columns = [
        {
            title: formatMessage({ defaultMessage: "Loại giao dịch" }),
			align: "center",
			width: "15%",
            dataIndex: 'transaction_type',
            key: 'transaction_type',
            render: (value) => {
                const found = optionsTransactionType.find(item => item?.value == value);
                return <span>{found ? found?.label : "--"}</span>;
            },
        },
        {
            title: formatMessage({ defaultMessage: "Ngày giao dịch" }),
			align: "center",
			width: "20%",
            dataIndex: 'transaction_time',
            key: 'transaction_time',
            render: (value) => (
                <span>{value ? dayjs(value).format("DD/MM/YYYY") : "--"}</span>
            ),
        },
        {
            title: formatMessage({ defaultMessage: "Xu của shop" }),
			align: "center",
			width: "20%",
            dataIndex: 'coins',
            key: 'coins',
            render: (value) => {
                if (value === null || value === undefined) return "--";

                const num = Number(value);
                let color = "#000";
                let displayValue = num;

                if (num > 0) {
                    color = "#00DB6D";
                    displayValue = `+ ${num}`;
                } else if (num < 0) {
                    color = "#FE5629";
                    displayValue = `- ${Math.abs(num)}`;
                }

                return (
                    <span style={{ color }}>{displayValue}</span>
                );
            },
        },
        {
            title: formatMessage({ defaultMessage: "Hình thức" }),
			align: "center",
			width: "20%",
            dataIndex: 'type',
            key: 'type',
            render: (value) => {
                const found = optionsType.find(item => item?.value == value);
                return <span>{found ? found?.label : "--"}</span>;
            },
        },
        {
            title: formatMessage({ defaultMessage: "Mô tả" }),
			align: "center",
			width: "25%",
            dataIndex: 'description',
            key: 'description',
            render: (value) => (
                <span>{value || "--" }</span>
            ),
        },
    ]

    const metadata = dataListCoins?.metadata;

    return (
        <>
            <TableBasic
                columns={columns}
                data={dataListCoins?.data || []}
                headerSticky
                    pagination={{
                    page,
                    totalPage: metadata?.last_page || 0,
                    limit,
                    totalRecord: metadata?.total || 0,
                    count: metadata?.total ? dataListCoins?.data?.length : 0,
                    basePath: location.pathname,
                }}
            />
            {/* <Pagination
                page={page}
                limit={limit}
                totalPage={metadata?.last_page || 0}
                totalRecord={metadata?.total || 0}
                count={metadata?.total ? dataListCoins?.data?.length : 0}
                style={{ zIndex: 100 }}
                basePath={`${location?.pathname}`}
                emptyTitle={formatMessage({
                    defaultMessage: "Không tìm thấy giao dịch",
                })}
            /> */}
        </>
    );
};

export default CoinsManagementTable;
