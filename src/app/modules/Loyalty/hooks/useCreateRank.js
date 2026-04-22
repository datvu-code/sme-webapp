import { useMutation } from "@apollo/client";
import mutate_lsCreateRank from "../../../../graphql/mutate_lsCreateRank";

const useCreateRank = () => {

  const [createRankMutation, { 
    data: createRankData, 
    loading: isCreatingRank, 
    error: createRankError 
  }] = useMutation(mutate_lsCreateRank);

  const createRank = async (createRankInput) => {
    const result = await createRankMutation({
      variables: {
        createRankInput: createRankInput,
      },
      errorPolicy: 'all', // Trả về cả data và errors
    });
    return result;
  };

  return {
    createRank,
    createRankData,
    isCreatingRank,
    createRankError,
  };
};

export default useCreateRank;
