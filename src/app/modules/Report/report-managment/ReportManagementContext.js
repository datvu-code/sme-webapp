import React, { createContext, useContext, useState, useCallback, useMemo, useRef } from "react";
import { useQuery } from "@apollo/client";
import query_dimReportDateOption from "../../../../graphql/query_dimReportDateOption";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";

const ReportManagementUIContext = createContext();
export function useReportManagementUIContext() {
    return useContext(ReportManagementUIContext);
}
  
export const ReportManagementUIConsumer = ReportManagementUIContext.Consumer;

export function ReportManagementUIProvider({ children }) {
    const { data: dataStore, loading: loadingStore } = useQuery(query_sc_stores_basic, {
        variables: {
            context: 'order',
            context_channel: 'order'
        },
        fetchPolicy: 'cache-and-network'
    });

    const { data: dataMonthYear, loading: loadingDataMonthYear } = useQuery(query_dimReportDateOption, {
        fetchPolicy: 'cache-and-network'
    });

    const value = {
        dataStore,
        loadingStore,
        dataMonthYear,
        loadingDataMonthYear
    };
    return (
        <ReportManagementUIContext.Provider value={value}>
          {children}
        </ReportManagementUIContext.Provider>
    );
}