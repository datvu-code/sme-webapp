import { useMutation } from "@apollo/client";
import React, { Fragment, memo } from "react";
import { useIntl } from "react-intl";
import coExportPackageViaFilter from "../../../../../graphql/mutate_coExportPackageViaFilter";
import LoadingDialog from "../../../ProductsStore/product-new/LoadingDialog";
import { useToasts } from "react-toast-notifications";
import _ from "lodash";
import AuthorizationWrapper from "../../../../../components/AuthorizationWrapper";
import { Button } from "@/ui/common";
import Card from "@/ui/common/Card";

const BlockExportOrderMulti = ({ ids, setIds, total, whereCondition }) => {
    const { addToast } = useToasts();
    const { formatMessage } = useIntl();

    const [mutate, { loading: loadingCoExportPackageViaFilter, data: dataCoExportPackageViaFilter }] = useMutation(coExportPackageViaFilter, {
        awaitRefetchQueries: true,
        refetchQueries: ['scGetPackages']
    });

    const handleExportPackageViaFilter = async (type = 'single') => {
        let variables = {
            list_id: ids.map(_ord => _ord.id),
            search: { ...whereCondition }
        }

        const { data } = await mutate({ variables: { ...(type == 'single' ? { ..._.omit(variables, ['search']) } : { ..._.omit(variables, ['list_id']) }) } })
        if (data?.coExportPackageViaFilter?.success) {
            fetch(data?.coExportPackageViaFilter?.url).then((response) => {
                response.blob().then((blob) => {
                    const fileURL = window.URL.createObjectURL(blob)
                    let alink = document.createElement("a");
                    alink.href = fileURL;
                    alink.download = data?.coExportPackageViaFilter?.file_name;
                    alink.click();
                });
            });
            setIds([])
        } else {
            addToast('Thất bại', { appearance: 'error' });
            setIds([])
        }
    }

    return (
        <Fragment>
            <LoadingDialog show={loadingCoExportPackageViaFilter} />

            <Card
                className="tw-mb-4"
                title={formatMessage({ defaultMessage: "Xuất kiện hàng hàng loạt" })}
                headClassName="tw-justify-center"
            >
                <AuthorizationWrapper keys={['order_list_batch_export_package_multiple']}>
                    <div className="tw-flex tw-flex-col tw-gap-2">
                        <div className="tw-flex tw-flex-col tw-gap-2">
                            <span>{formatMessage({ defaultMessage: "Kiện hàng đã chọn" })}: {ids?.length}</span>
                            <Button
                                variant="primary"
                                disabled={ids?.length == 0}
                                onClick={async () => await handleExportPackageViaFilter()}
                                className="tw-w-full"
                            >
                                {formatMessage({ defaultMessage: "Xuất kiện hàng" })}
                            </Button>
                        </div>
                        <div className="tw-flex tw-flex-col tw-gap-2">
                            <span>{formatMessage({ defaultMessage: "Kiện hàng theo bộ lọc" })}: {total}</span>
                            <Button
                                variant="secondary"
                                disabled={total == 0}
                                onClick={async () => await handleExportPackageViaFilter('multi')}
                                className="tw-w-full"
                            >
                                {formatMessage({ defaultMessage: "Xuất kiện hàng theo bộ lọc" })}
                            </Button>
                        </div>
                    </div>
                </AuthorizationWrapper>
            </Card>

        </Fragment>
    );
};

export default memo(BlockExportOrderMulti);