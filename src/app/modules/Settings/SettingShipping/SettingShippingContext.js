import React, { createContext, useContext, useMemo, useState, useCallback } from "react";
import useSettingShippingSchema from "./useSettingShippingSchema";
import query_coGetListSettingShippingConfigFee from "../../../../graphql/query_coGetListSettingShippingConfigFee";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import { useQuery } from "@apollo/client";

const SettingShippingContext = createContext();
export const useSettingShippingContext = () => useContext(SettingShippingContext);

export const SettingShippingProvider = ({ children }) => {
    const [newRows, setNewRows] = useState([]);

    const {
        data: dataFee,
        loading: loadingFee,
        error: errorFee,
        refetch: refetchFee,
    } = useQuery(query_coGetListSettingShippingConfigFee, {
        fetchPolicy: "cache-and-network",
    });

    const {
        data: dataStore,
        loading: loadingStore,
        error: errorStore,
    } = useQuery(query_sc_stores_basic, {
        variables: { context: "order" },
        fetchPolicy: "cache-and-network",
    });

    const listConfig = dataFee?.coGetListSettingShippingConfigFee?.list_setting_shipping_fee ?? [];

    const op_connector_channels = dataFee?.op_connector_channels ?? [];

    const { get_setting_shipping_schema } = useSettingShippingSchema();

    // Kết hợp listConfig từ API và newRows
    const allConfigs = useMemo(() => {
        return [...listConfig, ...newRows];
    }, [listConfig, newRows]);

    const settingShippingSchema = useMemo(() =>
        get_setting_shipping_schema(allConfigs),
        [allConfigs, get_setting_shipping_schema]
    );

    const updateSchemaWithNewRows = useCallback((rows) => {
        setNewRows(rows);
    }, []);

    const value = useMemo(
        () => ({
            settingShippingSchema,
            listConfig,
            dataStore,
            op_connector_channels,
            loading: loadingFee || loadingStore,
            error: errorFee || errorStore,
            refetchFee,
            updateSchemaWithNewRows,
        }),
        [
            settingShippingSchema,
            listConfig,
            dataStore,
            op_connector_channels,
            loadingFee,
            loadingStore,
            errorFee,
            errorStore,
            refetchFee,
            updateSchemaWithNewRows,
        ]
    );

    return (
        <SettingShippingContext.Provider value={value}>
            {children}
        </SettingShippingContext.Provider>
    );
};