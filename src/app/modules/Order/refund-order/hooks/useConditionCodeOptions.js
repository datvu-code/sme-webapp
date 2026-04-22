import { useMemo } from "react";
import { useQuery } from "@apollo/client";
import query_global_product_status from "../../../../../graphql/query_global_product_status";

const useConditionCodeOptions = () => {
    const { data, loading } = useQuery(query_global_product_status, {
        fetchPolicy: "cache-and-network",
    });

    const options = useMemo(() => {
        const statuses = data?.global_product_status || [];
        const mapped = statuses
            .filter((item) => !!item?.status_code)
            .map((item) => ({
                label: item?.name,
                value: item?.status_code,
            }));

        const uniqueOptions = mapped.filter(
            (item, index, arr) => arr.findIndex((x) => x.value === item.value) === index
        );

        return [
            { label: "Mới", value: "new" },
            ...uniqueOptions.filter((item) => item.value !== "new"),
        ];
    }, [data]);

    return {
        options,
        loading,
    };
};

export default useConditionCodeOptions;
