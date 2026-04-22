import { useCallback, useState } from "react";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import mutate_scExportLinkProductVariant from "../../../../graphql/mutate_scExportLinkProductVariant";
import query_scGetExportLinkProductVariantStatus from "../../../../graphql/query_scGetExportLinkProductVariantStatus";

const EXPORT_FILE_STATUS = {
    PENDING: "pending",
    DONE: "done",
    ERROR: "error",
};

const downloadFile = async (url, fileName = "export.xlsx") => {
    const response = await fetch(url);
    const blob = await response.blob();

    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
};

const sanitizedVariables = (variables) => {
    return Object.keys(variables || {}).reduce((acc, key) => {
        const value = variables[key];
        if (value !== null && value !== undefined && value !== "") {
            acc[key] = value;
        }
        return acc;
    }, {});
};

const useExportFileProduct = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();
    const [loading, setLoading] = useState(false);

    const [exportFileProduct] = useMutation(mutate_scExportLinkProductVariant);
    const [getExportStatus] = useLazyQuery(query_scGetExportLinkProductVariantStatus, {
        fetchPolicy: "no-cache",
    });

    const pollExportStatus = useCallback(
        async (trackingId) => {
            try {
                const { data: statusData } = await getExportStatus({
                    variables: { tracking_id: trackingId },
                });

                const pollResponse = statusData?.scGetExportLinkProductVariantStatus;

                if (!pollResponse) {
                    throw new Error("Không có dữ liệu trạng thái xuất file");
                }

                if (pollResponse.status === EXPORT_FILE_STATUS.PENDING) {
                    setTimeout(() => pollExportStatus(trackingId), 5000);
                    return;
                }

                if (pollResponse.status === EXPORT_FILE_STATUS.DONE) {
                    if (pollResponse.url) {
                        await downloadFile(pollResponse.url, pollResponse.file_name);
                    }
                    addToast(
                        formatMessage({ defaultMessage: "Xuất file thành công" }),
                        { appearance: "success" }
                    );
                    setLoading(false);
                    return;
                }

                addToast(
                    formatMessage({ defaultMessage: "Xuất file không thành công" }),
                    { appearance: "error" }
                );
                setLoading(false);
            } catch (error) {
                addToast(
                    formatMessage({ defaultMessage: "Có lỗi xảy ra khi kiểm tra trạng thái xuất file" }),
                    { appearance: "error" }
                );
                setLoading(false);
            }
        },
        [addToast, formatMessage, getExportStatus]
    );

    const onExportFileProduct = useCallback(
        async (variables = {}) => {
            try {
                setLoading(true);

                const { data } = await exportFileProduct({
                    variables: sanitizedVariables(variables),
                });

                const exportResponse = data?.scExportLinkProductVariant;
                const trackingId = exportResponse?.tracking_id;

                if (!exportResponse?.success || !trackingId) {
                    addToast(
                        formatMessage({ defaultMessage: "Xuất file không thành công" }),
                        { appearance: "error" }
                    );
                    setLoading(false);
                    return false;
                }

                pollExportStatus(trackingId);
            } catch (error) {
                addToast(
                    formatMessage({ defaultMessage: "Có lỗi xảy ra khi xuất file" }),
                    { appearance: "error" }
                );
                setLoading(false);
                return false;
            }
        },
        [addToast, exportFileProduct, formatMessage, pollExportStatus]
    );

    return {
        onExportFileProduct,
        loadingExportFileProduct: loading,
    };
};

export default useExportFileProduct;
