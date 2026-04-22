import { useQuery, useMutation } from "@apollo/client";
import query_lsLoyaltyRankLogos from "../../../../graphql/query_lsLoyaltyRankLogos";
import mutate_lsDeleteLoyaltyRankLogo from "../../../../graphql/mutate_lsDeleteLoyaltyRankLogo";
import mutate_lsCreateLoyaltyRankLogo from "../../../../graphql/mutate_lsCreateLoyaltyRankLogo";
import { useToasts } from "react-toast-notifications";
import { useIntl } from "react-intl";

const useRankLogo = () => {
    const { formatMessage } = useIntl();
    const { addToast } = useToasts();

    const { 
        data: rankLogosData, 
        loading: isLoadingRankLogos, 
        error: rankLogosError, 
        refetch: refetchRankLogos 
    } = useQuery(query_lsLoyaltyRankLogos, {
        fetchPolicy: "cache-and-network",
        onError: (error) => {
            addToast(formatMessage({ defaultMessage: "Lỗi tải dữ liệu" }), { appearance: "error" });
        },
    });

    const [deleteRankLogoMutation, { 
        loading: isDeletingRankLogo, 
        error: deleteRankLogoError 
    }] = useMutation(mutate_lsDeleteLoyaltyRankLogo);

    const [createRankLogoMutation, { 
        loading: isCreatingRankLogo, 
        error: createRankLogoError 
    }] = useMutation(mutate_lsCreateLoyaltyRankLogo);

    const getRankLogos = () => {
        if (rankLogosData?.lsLoyaltyRankLogos?.success) {
            return rankLogosData?.lsLoyaltyRankLogos?.data;
        }
        return [];
    }


    const deleteRankLogo = async (logoId) => {
        try {
            const result = await deleteRankLogoMutation({
                variables: { id: +logoId },
            });
            await refetchRankLogos();
            return result;
        } catch (error) {
            addToast(formatMessage({ defaultMessage: "Lỗi xóa logo hạng" }), { appearance: "error" });
        }
    }

 
    const createRankLogo = async (logoSource) => {
        try {
            const result = await createRankLogoMutation({
                variables: { createInput: { source: logoSource } },
            });
            await refetchRankLogos();
            return result;
        } catch (error) {
            addToast(formatMessage({ defaultMessage: "Lỗi tạo logo hạng" }), { appearance: "error" });
        }
    }

    return {
        rankLogos: rankLogosData?.lsLoyaltyRankLogos?.data || [],
        getRankLogos,
        
        isLoadingRankLogos,
        isDeletingRankLogo,
        isCreatingRankLogo,
        
        rankLogosError,
        deleteRankLogoError,
        createRankLogoError,
        
        refetchRankLogos,
        deleteRankLogo,
        createRankLogo,
    }
}

export default useRankLogo;