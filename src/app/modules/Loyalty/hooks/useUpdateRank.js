import { useMutation } from "@apollo/client";
import mutate_lsUpdateRank from "../../../../graphql/mutate_lsUpdateRank";

const useUpdateRank = () => {

  const [updateRankMutation, { 
    data: updateRankData, 
    loading: isUpdatingRank, 
    error: updateRankError 
  }] = useMutation(mutate_lsUpdateRank);

  const updateRank = async (rankId, updateRankInput) => {
    const result = await updateRankMutation({
      variables: {
        id: +rankId,
        updateRankInput: updateRankInput,
      },
      errorPolicy: 'all', // Trả về cả data và errors
    });
    return result;
  };

  return {
    updateRank,
    updateRankData,
    isUpdatingRank,
    updateRankError,
  };
};

export default useUpdateRank;
