import React, { useLayoutEffect, useMemo, useEffect, useState } from "react";
import { useSubheader } from "../../../../_metronic/layout";
import { useIntl } from "react-intl";
import { Helmet } from "react-helmet";
import { useHistory, useLocation } from "react-router-dom";
import queryString from "querystring";
import { useQuery, useMutation } from "@apollo/client";
import { STORE_STATUS } from "./constant";
import SettingTradingReportTable from "./components/SettingTradingReportTable"
import LoadingDialog from "../../Products/product-edit/LoadingDialog";
import ModalConfirm from "./dialogs/ModalConfirm"
import { useToasts } from 'react-toast-notifications';

import query_sc_stores_basic from "@/graphql/query_sc_stores_basic";
import query_cfGetListFeeConfig from "../../../../graphql/query_cfGetListFeeConfig";
import query_cfGetFinanceCostSetting from "@/graphql/query_cfGetFinanceCostSetting";
import mutate_cfUpdateLarkCostSetting from "@/graphql/mutate_cfUpdateLarkCostSetting";

const SettingTradingReport = () => {
    const { setBreadcrumbs } = useSubheader();
    const { formatMessage } = useIntl();
    const location = useLocation();
    const history = useHistory();
    const { addToast } = useToasts()
    const params = queryString.parse(location.search.slice(1, 100000));
    
    const [showConfirm, setShowConfirm] = useState(null);

    const { data: dataStores, loading: loadingDataStores } = useQuery(
        query_sc_stores_basic,
        {
            variables: {
                context: "order",
            },
            fetchPolicy: "cache-and-network",
        },
    );

    const filteredStores = useMemo(() => {
        return (dataStores?.sc_stores || []).filter((store) =>
            store?.status == STORE_STATUS.CONNECTED ||
            store?.status == STORE_STATUS.LOST_CONNECTED
        );
    }, [dataStores?.sc_stores]);

    const { data: dataListFeeConfig, loading: loadingDataListFeeConfig } = useQuery(
        query_cfGetListFeeConfig,
        {
            variables: {
                store_id: Number(params?.store_id),
            },
            fetchPolicy: "cache-and-network",
        },
    );

    const { data: cfGetFinanceCostSetting , loading: loadingCfGetFinanceCostSetting } = useQuery(query_cfGetFinanceCostSetting, {
        fetchPolicy: 'cache-and-network',
    });   

    const [cfUpdateLarkCostSetting, {loading: loaddingCfUpdateLarkCostSetting}] = useMutation(mutate_cfUpdateLarkCostSetting, {
        awaitRefetchQueries: true,
        refetchQueries: ['cfGetFinanceCostSetting']
    })

    const tabs = useMemo(() => {
        const currentStoreId = Number(params?.store_id);

        return filteredStores.map((store, index) => ({
            value: store?.id,
            label: store?.name,

            isActive: () =>
                currentStoreId
                    ? store?.id == currentStoreId
                    : index == 0, // default tab đầu tiên

            onClick: () => {
                const newParams = {
                    ...params,
                    store_id: store?.id,
                };

                history.push({
                    pathname: location.pathname,
                    search: queryString.stringify(newParams), // parse object newParams thành query string (chuỗi URL) để gắn lên URL
                });
            },
        }));
    }, [filteredStores, params, history, location.pathname]);

    const handleChangeLarkCost = (value) => {
        setShowConfirm({ show: true, value });
    };

    useLayoutEffect(() => {
        setBreadcrumbs([
            { title: formatMessage({ defaultMessage: "Cài đặt" }) },
            { title: formatMessage({ defaultMessage: "Cài đặt báo cáo kinh doanh" })},
        ]);
    }, []);

    useEffect(() => {
        if (!params?.store_id && filteredStores.length > 0) {
            const firstStore = filteredStores[0];

            const newParams = {
                ...params,
                store_id: firstStore?.id,
            };

            history.replace({
                pathname: location.pathname,
                search: queryString.stringify(newParams),
            });
        }
    }, [params?.store_id, filteredStores]);

    return (
        <>  
            {showConfirm?.show && <ModalConfirm 
                show={showConfirm?.show}
                onHide={() => {
                    setShowConfirm(null)
                }}
                onConfirm={async () => {
                    let { data } = await cfUpdateLarkCostSetting({
                        variables: {
                            is_load_cost_from_lark: Number(showConfirm?.value)
                        }
                    })
                    if (data?.cfUpdateLarkCostSetting?.success) {
                        addToast(formatMessage({defaultMessage: 'Cập nhật cài đặt đồng bộ dữ liệu từ Lark thành công'}), {appearance: 'success'})
                    } else {
                        addToast(data?.cfUpdateLarkCostSetting?.message || formatMessage({defaultMessage: 'Cập nhật cài đặt đồng bộ dữ liệu từ Lark thành công'}), {appearance: 'success'})
                    }
                    setShowConfirm(null)
                }}
                title={
                    showConfirm?.value == 1
                        ? formatMessage({ defaultMessage: 'Hệ thống sẽ tự động lấy dữ liệu theo API từ Lark đẩy sang, bạn có đồng ý bật đồng bộ?' })
                        : formatMessage({ defaultMessage: 'Hệ thống sẽ không lấy dữ liệu theo API từ Lark đẩy sang mà bạn cần nhập dữ liệu thủ công chi phí, bạn có đồng ý tắt đồng bộ?' })
                }
            />}

            <LoadingDialog show={
                loadingDataListFeeConfig || 
                loadingDataStores || 
                loaddingCfUpdateLarkCostSetting ||
                loadingCfGetFinanceCostSetting
            }/>

            <Helmet
                titleTemplate={formatMessage(
                    { defaultMessage: `Cài đặt báo cáo kinh doanh` },
                    { key: " - UpS" },
                )}
                defaultTitle={formatMessage(
                    { defaultMessage: `Cài đặt báo cáo kinh doanh` },
                    { key: " - UpS" },
                )}
            >
                <meta
                    name="description"
                    content={formatMessage(
                        { defaultMessage: `Cài đặt báo cáo kinh doanh` },
                        { key: " - UpS" },
                    )}
                />
            </Helmet>

            <SettingTradingReportTable 
                tabs={tabs}
                dataTable={dataListFeeConfig}
                onChangeLarkCost={handleChangeLarkCost}
                larkCostValue={cfGetFinanceCostSetting?.cfGetFinanceCostSetting?.is_load_cost_from_lark ?? 1}
            />
        </>
    );
};

export default SettingTradingReport;
