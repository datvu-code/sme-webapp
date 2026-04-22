import { useMutation } from "@apollo/client";
import React, { Fragment, memo, useCallback, useState } from "react";
import { useIntl } from "react-intl";
import mutate_coActionPackageViaFilter from "../../../../../graphql/mutate_coActionPackageViaFilter";
import ModalInprogress from "../dialog/ModalInprogress";
import ModalPackPreparingBatch from "../dialog/ModalPackPreparingBatch";
import ModalResult from "../dialog/ModalResult";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { button_prepare_good_by_filter, get_on_boarding_key } from "../../../../../utils/onboardingKey";
import { useLocation } from "react-router-dom";
import Card from "@/ui/common/Card";
import { Button } from "@/ui/common";

const BlockPackPreparing = ({ ids, total, whereCondition, orderHandleBatch, refetch }) => {
    const location = useLocation()
    const [action, setAction] = useState('');
    const [dataResults, setDataResults] = useState(null);
    const [totalOrderSuccess, setTotalOrderSuccess] = useState(0);
    const [totalOrderError, setTotalOrderError] = useState(0);
    const [totalInprogress, setTotalInprogress] = useState(0);
    const [loadingInprogress, setLoadingInprogress] = useState(false);
    const { formatMessage } = useIntl();
    const [coActionPackageViaFilter] = useMutation(mutate_coActionPackageViaFilter, {
        awaitRefetchQueries: true,
    });

    const onSetDataResult = useCallback((result) => {
        refetch();
        setTotalInprogress(0);
        setLoadingInprogress(false);
        setTotalOrderSuccess(0);
        setTotalOrderError(0);
        setDataResults(result);
    }, []);

    const onActionPackageViaFilter = async (variables, count, totalSuccess = 0, totalFail = 0, listFail = []) => {
        const result = {
            total_success: totalSuccess,
            total_fail: totalFail,
            list_package_fail: listFail
        };
        try {
            setTotalInprogress(count);
            setLoadingInprogress(true);

            if (count == 0) {
                onSetDataResult(result);
                return
            };

            const { data } = await coActionPackageViaFilter({
                variables: {
                    ...variables,
                    search: {
                        ...variables?.search,
                        exclude_package_ids: listFail?.map(item => item?.package_id)
                    }
                }
            });
            if (!data?.coActionPackageViaFilter?.success) {
                onSetDataResult(result);
                return
            }

            if (data?.coActionPackageViaFilter) {
                totalSuccess += data?.coActionPackageViaFilter?.data?.total_success;
                totalFail += data?.coActionPackageViaFilter?.data?.total_fail;
                listFail = listFail?.concat(data?.coActionPackageViaFilter?.data?.list_package_fail);
                setTotalOrderSuccess(totalSuccess);
                setTotalOrderError(totalFail);

                onActionPackageViaFilter(
                    variables,
                    data?.coActionPackageViaFilter?.total_remaining,
                    totalSuccess,
                    totalFail,
                    listFail
                );
            } else {
                onSetDataResult(result);
            }
        } catch (error) {
            onSetDataResult(result);
        }
    };

    return (
        <Fragment>
            <ModalPackPreparingBatch
                action={action}
                ids={ids}
                dataOrder={{}}
                total={total}
                orderHandleBatch={orderHandleBatch}
                whereCondition={whereCondition}
                onActionPackageViaFilter={variables => onActionPackageViaFilter(variables, total)}
                onHide={() => setAction('')}
            />

            <ModalInprogress
                type="pack-prepare"
                show={loadingInprogress}
                total={total}
                totalInprogress={totalInprogress}
                totalOrderError={totalOrderError}
                totalOrderSuccess={totalOrderSuccess}
            />

            <ModalResult
                dataResults={dataResults}
                type={'pack-prepare'}
                onHide={() => setDataResults(null)}
            />

            <Card
                className="tw-border-none tw-mb-4"
                title={formatMessage({ defaultMessage: "Chuẩn bị hàng hàng loạt" })}
                headClassName="tw-justify-center"
            >
                <AuthorizationWrapper keys={['order_list_batch_order_prepare_multiple']}>
                    <div className="tw-flex tw-flex-col tw-gap-2">
                        <div className="tw-flex tw-flex-col tw-gap-2">
                            <span>{formatMessage({ defaultMessage: "Kiện hàng đã chọn" })}: {ids?.length}</span>
                            <Button
                                variant="primary"
                                className="tw-w-full"
                                disabled={ids?.length == 0}
                                onClick={() => {
                                    setAction('mutiple');
                                }}
                            >
                                {formatMessage({ defaultMessage: "Chuẩn bị hàng" })}
                            </Button>
                        </div>
                        <div className="tw-flex tw-flex-col tw-gap-2">
                            <span>{formatMessage({ defaultMessage: "Số kiện theo bộ lọc" })}: {total}</span>
                            <Button
                                variant="secondary"
                                className="tw-w-full"
                                disabled={total == 0}
                                id={get_on_boarding_key(location.pathname, button_prepare_good_by_filter)}
                                onClick={() => {
                                    setAction('mutipleViaFilter');
                                }}
                            >
                                {formatMessage({ defaultMessage: "Chuẩn bị hàng theo bộ lọc" })}
                            </Button>
                        </div>
                    </div>
                </AuthorizationWrapper>
            </Card>
        </Fragment>
    );
};

export default memo(BlockPackPreparing);