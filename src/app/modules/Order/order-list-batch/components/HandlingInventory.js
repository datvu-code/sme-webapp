import React, { memo, useState, Fragment, useCallback } from "react";
import {
    Card,
    CardBody,
} from "../../../../../_metronic/_partials/controls";
import _ from "lodash";
import ModalResultHandlingInventory from "../dialog/ModalResultHandlingInventory";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import mutate_coRetryWarehouseActionMultiPackage from '../../../../../graphql/mutate_coRetryWarehouseActionMultiPackage';
// import { useToasts } from "react-toast-notifications";
import { useMutation } from "@apollo/client";
import mutate_coRetryWarehousePackageViaFilter from "../../../../../graphql/mutate_coRetryWarehousePackageViaFilter";
import { useIntl } from "react-intl";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import ModalInprogress from "../dialog/ModalInprogress";
import { Alert } from "../../../../../ui/common";

const CHUNK = 10;
const HandlingInventory = ({ ids, total, whereCondition, setIds }) => {
    const [dataResults, setDataResults] = useState(null);
    const [totalOrder, setTotalOrder] = useState(0);
    // const { addToast } = useToasts();
    const { formatMessage } = useIntl()
    const [loadingInprogress, setLoadingInprogress] = useState(false);
    const [totalInprogress, setTotalInprogress] = useState(0);
    const [totalOrderSuccess, setTotalOrderSuccess] = useState(0);
    const [totalOrderError, setTotalOrderError] = useState(0);

    const [retryWarehousePackageViaFilter] = useMutation(mutate_coRetryWarehousePackageViaFilter, { //exclude_package_ids
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'coGetSmeWarehousesFromListPackage', 'coGetShippingCarrierFromListPackage']
    });

    const [retryWarehouseActionMultiPackage, { loading: loadingActionMultiPackage }] = useMutation(mutate_coRetryWarehouseActionMultiPackage, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages', 'coGetSmeWarehousesFromListPackage', 'coGetShippingCarrierFromListPackage']
    });

    const onRetryWarehouseActionMultiPackage = async (idsx, totalSuccess = 0, totalFail = 0, list_fail = [], inProcess = 0) => {
        const result = { list_fail }
        try {
            setLoadingInprogress(true);
            if (idsx?.length == 0) throw "";

            let _idsx = idsx?.slice(0, CHUNK).map(_id => _id?.id)
            setTotalInprogress(ids?.length - inProcess);

            let variables = {
                list_package_id: _idsx
            }
            let { data } = await retryWarehouseActionMultiPackage({
                variables: variables
            });

            inProcess += _idsx?.length
            const _ids = idsx?.slice(CHUNK, _ids?.length);

            if (_ids?.length == 0)
                setIds([]);

            if (data?.coRetryWarehouseActionMultiPackage?.success == 0) {
                throw "";
            }

            if (!!data?.coRetryWarehouseActionMultiPackage) {
                const _list_fail = [...list_fail, ...data?.coRetryWarehouseActionMultiPackage?.list_fail]
                totalSuccess += (data?.coRetryWarehouseActionMultiPackage?.total - data?.coRetryWarehouseActionMultiPackage?.total_fail);
                totalFail += data?.coRetryWarehouseActionMultiPackage?.total_fail;
                setTotalOrderSuccess(totalSuccess);
                setTotalOrderError(totalFail);
                onRetryWarehouseActionMultiPackage(_ids, totalSuccess, totalFail, _list_fail, inProcess);
            } else {
                throw "";
            }
        } catch (e) {
            onSetDataResult(result)
            setIds([])
        }
    }

    const onSetDataResult = useCallback((result) => {
        // refetch();
        setTotalInprogress(0);
        setLoadingInprogress(false);
        setTotalOrderSuccess(0);
        setTotalOrderError(0);
        setDataResults(result);
    }, []);

    const onRetryWarehousePackageViaFilter = async (variables, count, totalSuccess = 0, totalFail = 0, listFail = []) => {
        const result = {
            // total_success: totalSuccess,
            // total_fail: totalFail,
            list_fail: listFail
        };
        try {
            setTotalInprogress(count);
            setLoadingInprogress(true);

            if (count == 0) throw "";

            const { data } = await retryWarehousePackageViaFilter({
                variables: {
                    ...variables,
                    search: {
                        ...variables?.search,
                        exclude_package_ids: listFail?.map(item => item?.package_id)
                    }
                }
            });

            if (!data?.coRetryWarehousePackageViaFilter?.success) throw "";

            if (data?.coRetryWarehousePackageViaFilter) {
                totalSuccess += (data?.coRetryWarehousePackageViaFilter?.total - data?.coRetryWarehousePackageViaFilter?.total_fail);
                totalFail += data?.coRetryWarehousePackageViaFilter?.total_fail;
                listFail = listFail?.concat(data?.coRetryWarehousePackageViaFilter?.list_fail);
                setTotalOrderSuccess(totalSuccess);
                setTotalOrderError(totalFail);

                onRetryWarehousePackageViaFilter(
                    variables,
                    data?.coRetryWarehousePackageViaFilter?.total_remaining,
                    totalSuccess,
                    totalFail,
                    listFail
                );
            }
        }
        catch (e) {
            onSetDataResult(result);
        }
    }

    return (
        <Fragment>
            <LoadingDialog show={loadingActionMultiPackage} />
            <ModalResultHandlingInventory
                totalOrder={totalOrder}
                dataResults={dataResults}
                onHide={() => setDataResults(null)}
            />
            <ModalInprogress
                type="pack-inventory"
                show={loadingInprogress}
                total={totalOrder}
                totalInprogress={totalInprogress}
                totalOrderError={totalOrderError}
                totalOrderSuccess={totalOrderSuccess}
            />
            <Card className="mb-1">
                <div style={{ padding: '0px', textAlign: 'center', fontSize: '15px', fontWeight: 'bold', display: 'flex', alignItems: 'center' }} className="card-header">
                    {formatMessage({ defaultMessage: 'Xử lý hàng hàng loạt' })}
                </div>
                <CardBody>
                    <Alert
                        className="tw-mb-4"
                        type='info'
                        message={formatMessage({ defaultMessage: 'Với những sản phẩm thiếu hàng sẽ cần thực hiện nhập kho để đảm bảo đủ tồn cho đơn hàng' })}
                    />
                    <AuthorizationWrapper keys={['order_list_batch_retry_package_multiple']}>
                        <div className="d-flex flex-column mb-3">
                            <span className="mb-2">{formatMessage({ defaultMessage: 'Kiện hàng đã chọn' })}: {ids?.length}</span>
                            <button
                                type="button"
                                className="media-q btn btn-primary btn-elevate w-80 mt-2 mb-2"
                                disabled={ids?.length == 0}
                                onClick={(e) => {
                                    e.preventDefault();
                                    onRetryWarehouseActionMultiPackage(ids);
                                    setTotalOrder(ids?.length);
                                }}
                            >
                                {formatMessage({ defaultMessage: 'Xử lý tồn' })}
                            </button>
                        </div>
                        <div className="d-flex flex-column">
                            <span className="mb-2">{formatMessage({ defaultMessage: 'Số kiện theo bộ lọc' })}: {total}</span>
                            <button
                                type="button"
                                className="media-q btn btn-outline-primary btn-elevate w-80 mt-2 mb-2"
                                disabled={total == 0}
                                onClick={(e) => {
                                    e.preventDefault();
                                    setTotalOrder(total);
                                    onRetryWarehousePackageViaFilter({ search: whereCondition }, total);
                                }}
                            >
                                {formatMessage({ defaultMessage: 'Xử lý tồn theo bộ lọc' })}
                            </button>
                        </div>
                    </AuthorizationWrapper>
                </CardBody>
            </Card>
        </Fragment>
    )
};

export default memo(HandlingInventory);