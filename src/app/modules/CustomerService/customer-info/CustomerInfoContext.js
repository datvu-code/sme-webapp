import React, { createContext, useCallback, useContext, useMemo, useState, useEffect } from "react";
import { useLazyQuery, useQuery } from "@apollo/client";
import { useIntl } from "react-intl";
import { useSelector } from "react-redux";
import useCustomerInfoSchema from "./useCustomerInfoSchema";
import query_userGetSubUsers from "../../../../graphql/query_userGetSubUsers";
import query_sc_stores_basic from "../../../../graphql/query_sc_stores_basic";
import query_crmGetTag from "../../../../graphql/query_crmGetTag";
import query_crmGetProvince from "../../../../graphql/query_crmGetProvince";
import query_crmGetDistrict from "../../../../graphql/query_crmGetDistrict";
import query_crmGetWards from "../../../../graphql/query_crmGetWards";
import { groupBy } from "lodash";
import { OLD_ADDRESS, NEW_ADDRESS } from "./customer-info-helper";

const CustomerInfoContext = createContext();
export const useCustomerInfoContext = () => useContext(CustomerInfoContext);

export const CustomerInfoProvider = ({ children }) => {
    const { formatMessage } = useIntl();
    const { get_info_identifier_schema, get_customer_info_schema, get_other_info_schema } =
        useCustomerInfoSchema();

    // --- Schema ---
    const identifierSchema = useMemo(() => get_info_identifier_schema(), []);
    const customerSchema = useMemo(() => get_customer_info_schema(), []);
    const otherSchema = useMemo(() => get_other_info_schema(), []);

    // --- Option loại địa chỉ ---
    const OPTION_TYPE_ADDRESS = useMemo(
        () => [
            { value: OLD_ADDRESS, label: formatMessage({ defaultMessage: "Theo đơn vị hành chính cũ" }) },
            { value: NEW_ADDRESS, label: formatMessage({ defaultMessage: "Theo đơn vị hành chính mới" }) },
        ],
        [formatMessage]
    );

    // --- Sub Users ---
    const [loadingSubUser, setLoadingSubUser] = useState(false);
    const [optionSubUsers, setOptionSubUsers] = useState([]);
    const [getSubUsers] = useLazyQuery(query_userGetSubUsers);
    const user = useSelector((state) => state.auth.user);
    const userId = user?.id;
    const userEmail = user?.email;

    const onGetSubUser = useCallback(async () => {
        if (optionSubUsers.length > 0) return optionSubUsers;

        setLoadingSubUser(true);
        try {
            const { data } = await getSubUsers({ variables: { page: 1, pageSize: 10000 } });
            const items = data?.userGetSubUsers?.items || [];
            const mapped = [
                { value: String(userId), label: userEmail },
                ...items.map((su) => ({
                    value: String(su?.id),
                    label: su?.username,
                })),
            ];

            setOptionSubUsers(mapped);
            return mapped;
        } catch (err) {
            console.error("Error fetching sub users:", err);
            return [];
        } finally {
            setLoadingSubUser(false);
        }
    }, [optionSubUsers, getSubUsers, user?.id, user?.email]);

    // --- Stores & Channels ---
    const { data: dataStoreAndChannel, loading: loadingStoreAndChannel } = useQuery(query_sc_stores_basic, {
        variables: { context: "order", context_channel: "order" },
    });

    const { stores, channels } = useMemo(() => {
        const sc_stores = dataStoreAndChannel?.sc_stores ?? [];
        const op_connector_channels = dataStoreAndChannel?.op_connector_channels ?? [];

        const channelsMapped = op_connector_channels.map((c) => ({
            value: c?.code,
            label: c?.name,
            logo: c?.logo_asset_url,
        }));

        const storesMapped = sc_stores.map((s) => ({
            value: s?.id,
            label: s?.name,
            connector_channel_code: s?.connector_channel_code,
            logo: channelsMapped.find((ch) => ch.value === s?.connector_channel_code)?.logo,
        }));

        return { stores: storesMapped, channels: channelsMapped };
    }, [dataStoreAndChannel]);

    // --- Tags ---
    const { data: dataTags, loading: loadingTags } = useQuery(query_crmGetTag);
    const tagsOption = useMemo(() => {
        return (dataTags?.crmGetTag ?? []).map((t) => ({
            value: t?.id,
            label: t?.title,
        }));
    }, [dataTags]);

    // --- Địa chỉ hành chính ---
    const [getProvince, { data: dataProvince, loading: loadingProvince }] = useLazyQuery(query_crmGetProvince);
    const [getDistrict, { data: dataDistrict, loading: loadingDistrict }] = useLazyQuery(query_crmGetDistrict);
    const [getWard, { data: dataWard, loading: loadingWard }] = useLazyQuery(query_crmGetWards);

    useEffect(() => {
        getProvince(); // fetch tỉnh mặc định khi load
    }, [getProvince]);

    const provinces = useMemo(() => {
        return (dataProvince?.crmGetProvince || []).map((p) => ({
            value: p?.code,
            label: p?.name,
        }));
    }, [dataProvince]);

    const districts = useMemo(() => {
        const list = (dataDistrict?.crmGetDistrict || []).map((d) => ({
            value: d?.code,
            label: d?.full_name,
            province_code: d?.province_code,
        }));
        return groupBy(list, "province_code");
    }, [dataDistrict]);

    const wards = useMemo(() => {
        return (dataWard?.crmGetWards || []).map((w) => ({
            value: w?.code,
            label: w?.full_name,
        }));
    }, [dataWard]);

    // --- Tổng hợp ---
    const value = useMemo(
        () => ({
            customerInfoSchema: {
                ...identifierSchema,
                ...customerSchema,
                ...otherSchema,
            },
            OPTION_TYPE_ADDRESS,

            // SubUser
            loadingSubUser,
            optionSubUsers,
            onGetSubUser,

            // Store & Channel
            stores,
            channels,
            loadingStoreAndChannel,

            // Tag
            tagsOption,
            loadingTags,

            // Address
            provinces,
            districts,
            wards,
            loadingProvince,
            loadingDistrict,
            loadingWard,
            getProvince,
            getDistrict,
            getWard,
        }),
        [
            identifierSchema,
            customerSchema,
            otherSchema,
            OPTION_TYPE_ADDRESS,
            loadingSubUser,
            optionSubUsers,
            onGetSubUser,
            stores,
            channels,
            loadingStoreAndChannel,
            tagsOption,
            loadingTags,
            provinces,
            districts,
            wards,
            loadingProvince,
            loadingDistrict,
            loadingWard,
            getProvince,
            getDistrict,
            getWard,
        ]
    );

    return <CustomerInfoContext.Provider value={value}>{children}</CustomerInfoContext.Provider>;
};
