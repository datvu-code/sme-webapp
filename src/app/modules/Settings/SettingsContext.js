import React, { createContext, useContext } from 'react';
import { useQuery } from '@apollo/client';
import query_obGetSmeWhiteListUseWorkspace from '../../../graphql/query_obGetSmeWhiteListUseWorkspace';

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
    const { data, loading } = useQuery(query_obGetSmeWhiteListUseWorkspace, {
        fetchPolicy: 'cache-first' // Sử dụng cache nếu đã có
    });

    const value = {
        whiteListData: data?.obGetSmeWhiteListUseWorkspace,
        loadingWhiteList: loading
    };

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettingsContext = () => {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error('useSettingsContext must be used within SettingsProvider');
    }
    return context;
};

