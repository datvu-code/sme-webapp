import { useMutation } from "@apollo/client";
import mutate_lsRemoveRank from "../../../../graphql/mutate_lsRemoveRank";

const useRemoveRank = () => {
  const [
    removeRankMutation,
    { loading: removeRankLoading, error: removeRankError },
  ] = useMutation(mutate_lsRemoveRank);
  
  const removeRank = async (id) => {
    const result = await removeRankMutation({
      variables: { id: +(id) },
      errorPolicy: "all",
    });
    return result;
  };
  
  return { removeRank, removeRankLoading, removeRankError };
};

export default useRemoveRank;
