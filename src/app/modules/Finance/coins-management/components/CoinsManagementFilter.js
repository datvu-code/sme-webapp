import React, { useState, useCallback, useMemo, useEffect } from "react";
import { useIntl } from "react-intl";
import makeAnimated from "react-select/animated";
import Select from "react-select";
import queryString from "querystring";
import DateRangePicker from "rsuite/DateRangePicker";
import { optionsSearchByTimes, optionsTransactionType } from "../constants";
import dayjs from "dayjs";
import _, { omit } from "lodash";
import { formatNumberToCurrency } from "../../../../../utils";
import ModalUploadFile from "../dialogs/ModalUploadFile";
import mutate_cfExportCoin from "../../../../../graphql/mutate_cfExportCoin";
import { useMutation } from "@apollo/client";
import { useToasts } from "react-toast-notifications";
import { saveAs } from "file-saver";
import LoadingDialog from "../../../Products/product-edit/LoadingDialog";
import Card from "@/ui/common/Card";
import { ReSelectStandalone, Button } from "@/ui/common";

const animatedComponents = makeAnimated();

const CoinsManagementFilter = ({
    pushToUrl,
    optionStores,
    variables,
    netCoins,
    dataLastImportCoinHistory,
}) => {
    const { params, history, location } = pushToUrl;
    const { formatMessage } = useIntl();
    const [valueRangeTime, setValueRangeTime] = useState([]);
    const { addToast } = useToasts();
    const [showModalUpload, setShowModalUpload] = useState(false);

    const currentTransactionType = useMemo(() => {
        if (!params?.transaction_type) return null;

        return optionsTransactionType.find(
            (op) => String(op?.value) == String(params?.transaction_type),
        );
    }, [params?.transaction_type]);

    const currentStores = useMemo(() => {
        if (!params?.stores) return [];

        const storeIds = params?.stores.split(",");

        return optionStores.filter((option) =>
            storeIds.includes(String(option?.value)),
        );
    }, [params?.stores, optionStores]);

    const [cfExportFile, { loading: loadingExportFile }] = useMutation(
        mutate_cfExportCoin,
        {
            awaitRefetchQueries: true,
            refetchQueries: ["cfGetLastImportCoinHistory"],
        },
    );

    useEffect(() => {
        if (!params?.gt || !params?.lt) {
            if (params?.is_old_order) {
                setValueRangeTime([
                    new Date(
                        dayjs()
                            .subtract(156, "day")
                            .startOf("day"),
                    ),
                    new Date(
                        dayjs()
                            .subtract(150, "day")
                            .endOf("day"),
                    ),
                ]);
            } else {
                setValueRangeTime([
                    new Date(
                        dayjs()
                            .subtract(6, "day")
                            .startOf("day"),
                    ),
                    new Date(dayjs().endOf("day")),
                ]);
            }
        } else {
            setValueRangeTime(
                [params?.gt, params?.lt].map((v) => new Date(v * 1000)),
            );
        }
    }, [params?.is_old_order, params?.gt, params?.lt]);

    const disabledFutureDate = useCallback(
        (date) => {
            const unixDate = dayjs(date).unix();
            const fromDate = dayjs()
                .startOf("day")
                .add(-149, "day")
                .unix();
            const toDate = !!params?.is_old_order
                ? dayjs()
                      .endOf("day")
                      .add(-150, "day")
                      .unix()
                : dayjs()
                      .endOf("day")
                      .unix();

            return !!params?.is_old_order
                ? unixDate > toDate
                : unixDate < fromDate || unixDate > toDate;
        },
        [params?.is_old_order],
    );

    const handleExportFile = useCallback(async () => {
        try {
            const { data } = await cfExportFile({
                variables,
            });

            const result = data?.cfExportCoin;

            if (result?.success) {
                saveAs(result?.link_file_export);
                addToast(
                    result?.message ||
                        formatMessage({
                            defaultMessage: "Xuất file thành công",
                        }),
                    { appearance: "success" },
                );
            } else {
                addToast(
                    result?.detail_error ||
                        result?.message ||
                        formatMessage({ defaultMessage: "Xuất file thất bại" }),
                    { appearance: "error" },
                );
            }
        } catch (error) {
            addToast(
                error?.message ||
                    formatMessage({
                        defaultMessage: "Có lỗi xảy ra, xin vui lòng thử lại",
                    }),
                { appearance: "error" },
            );
        }
    }, [cfExportFile, variables]);

    return (
        <>
            <LoadingDialog show={loadingExportFile} />
            {showModalUpload && (
                <ModalUploadFile
                    show={showModalUpload}
                    onHide={() => setShowModalUpload(false)}
                    optionStores={optionStores}
                />
            )}

            <Card>
                <div className="row" style={{ zIndex: 95 }}>
                    <div className="col-5 row">
                        <div
                            style={{ zIndex: 23 }}
                            className="col-4 mr-0 pr-0 d-flex align-items-center"
                        >
                            <span style={{ fontWeight: 500 }}>
                                {formatMessage({
                                    defaultMessage: "Ngày phát sinh giao dịch:",
                                })}
                            </span>
                        </div>
                        <div className="col-8 ml-0 pl-0">
                            <DateRangePicker
                                style={{ width: "100%" }}
                                character={" - "}
                                // className="custome__style__input__date_filter"
                                format={"dd/MM/yyyy"}
                                value={valueRangeTime}
                                placeholder={"dd/mm/yyyy - dd/mm/yyyy"}
                                placement={"bottomEnd"}
                                disabledDate={disabledFutureDate}
                                cleanable={false}
                                onChange={(values) => {
                                    let queryParams = {};
                                    setValueRangeTime(values);

                                    if (values?.length == 2) {
                                        let [gtCreateTime, ltCreateTime] = [
                                            dayjs(values[0])
                                                .startOf("day")
                                                .unix(),
                                            dayjs(values[1])
                                                .endOf("day")
                                                .unix(),
                                        ];
                                        queryParams = {
                                            ...params,
                                            page: 1,
                                            gt: gtCreateTime,
                                            lt: ltCreateTime,
                                        };
                                        let rangeTimeConvert = [
                                            gtCreateTime,
                                            ltCreateTime,
                                        ]?.map(
                                            (_range) => new Date(_range * 1000),
                                        );
                                        setValueRangeTime(rangeTimeConvert);
                                    } else {
                                        queryParams = omit(
                                            { ...params, page: 1 },
                                            ["gt", "lt"],
                                        );
                                    }
                                    history.push(
                                        `${
                                            location?.pathname
                                        }?${queryString.stringify(
                                            queryParams,
                                        )}`,
                                    );
                                }}
                            />
                        </div>
                    </div>

                    <div className="col-4">
                        <div className="d-flex align-items-center">
                            <ReSelectStandalone
                                options={optionStores}
                                // className="w-100 select-report-custom"
                                // isFilter
                                placeholder="Chọn gian hàng"
                                // components={animatedComponents}
                                isClearable
                                isMulti
                                value={currentStores}
                                onChange={(values) => {
                                    const stores =
                                        values?.length > 0
                                            ? _.map(values, "value")?.join(",")
                                            : undefined;

                                    history.push(
                                        `${
                                            location?.pathname
                                        }?${queryString.stringify({
                                            ...params,
                                            page: 1,
                                            stores: stores,
                                        })}`.replaceAll("%2C", ","),
                                    );
                                }}
                                formatOptionLabel={(option) => {
                                    return (
                                        <div className="d-flex align-items-center">
                                            {!!option?.logo && (
                                                <img
                                                    src={option?.logo}
                                                    style={{
                                                        width: 15,
                                                        height: 15,
                                                        marginRight: 4,
                                                    }}
                                                />
                                            )}
                                            <span>{option?.label}</span>
                                        </div>
                                    );
                                }}
                            />
                        </div>
                    </div>

                    <div className="col-3">
                        <ReSelectStandalone
                            isFilter
                            options={optionsTransactionType}
                            // className="w-100"
                            placeholder="Loại giao dịch"
                            // components={animatedComponents}
                            isClearable
                            value={currentTransactionType}
                            onChange={(value) => {
                                const transactionType = value?.value;

                                history.push(
                                    `${
                                        location?.pathname
                                    }?${queryString.stringify({
                                        ...params,
                                        page: 1,
                                        transaction_type: transactionType,
                                    })}`,
                                );
                            }}
                            formatOptionLabel={(option) => (
                                <div>{option?.label}</div>
                            )}
                        />
                    </div>
                </div>
            </Card>

            <Card isCardInline>
                <div className="row align-items-center tw-mb-4">
                    {!params?.is_old_order && (
                        <div className="col-md-6 d-flex align-items-center justify-items-center">
                            <div className="mr-4">
                                <Button
                                    variant="secondary"
                                    onClick={() => setShowModalUpload(true)}
                                    leftIcon={
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="16"
                                            height="16"
                                            fill="currentColor"
                                            className="mr-2 bi bi-cloud-upload"
                                            viewBox="0 0 16 16"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M4.406 1.342A5.53 5.53 0 0 1 8 0c2.69 0 4.923 2 5.166 4.579C14.758 4.804 16 6.137 16 7.773 16 9.569 14.502 11 12.687 11H10a.5.5 0 0 1 0-1h2.688C13.979 10 15 8.988 15 7.773c0-1.216-1.02-2.228-2.313-2.228h-.5v-.5C12.188 2.825 10.328 1 8 1a4.53 4.53 0 0 0-2.941 1.1c-.757.652-1.153 1.438-1.153 2.055v.448l-.445.049C2.064 4.805 1 5.952 1 7.318 1 8.785 2.23 10 3.781 10H6a.5.5 0 0 1 0 1H3.781C1.708 11 0 9.366 0 7.318c0-1.763 1.266-3.223 2.942-3.593.143-.863.698-1.723 1.464-2.383z"
                                            />
                                            <path
                                                fillRule="evenodd"
                                                d="M7.646 4.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 5.707V14.5a.5.5 0 0 1-1 0V5.707L5.354 7.854a.5.5 0 1 1-.708-.708z"
                                            />
                                        </svg>
                                    }
                                >
                                    {formatMessage({
                                        defaultMessage: "Nhập dữ liệu",
                                    })}
                                </Button>
                            </div>

                            <p className="mb-0">
                                {formatMessage({
                                    defaultMessage:
                                        "Thời gian cập nhật gần nhất: ",
                                })}
                                <span style={{ color: "#00DB6D" }}>
                                    {" "}
                                    {dayjs(
                                        dataLastImportCoinHistory?.import_date,
                                    ).format("DD/MM/YYYY HH:mm")}
                                </span>
                            </p>
                        </div>
                    )}

                    <div
                        className={`${
                            !params?.is_old_order ? "col-md-6" : "col-md-12"
                        } d-flex justify-content-end align-items-center`}
                    >
                        <Button
                            // type="submit"
                            // className="btn btn-primary btn-elevate mr-8"
                            onClick={handleExportFile}
                        >
                            {formatMessage({ defaultMessage: "Xuất dữ liệu" })}
                        </Button>
                    </div>
                </div>
            
                <div>
                    <span style={{ color: "#ff5629", fontWeight: "bold" }}>
                        {formatMessage({ defaultMessage: "Tổng xu: " })}{" "}
                        {formatNumberToCurrency(netCoins)}
                    </span>
                </div>
            </Card>
        </>
    );
};

export default CoinsManagementFilter;
