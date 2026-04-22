import query_lsRanks from "../../../../graphql/query_lsRanks";
import { useQuery, useMutation } from "@apollo/client";

const useGetRanks = ({ page, pageSize } = {}) => {
  const queryOptions = { fetchPolicy: "cache-and-network" };
  if (page && pageSize) {
    queryOptions.variables = {
      searchInput: {
        page,
        pageSize,
      },
    };
  }

  const {
    data: dataRanks,
    loading: loadingRanks,
    refetch: refetchRanks,
  } = useQuery(query_lsRanks, queryOptions);

  return {
    dataRanks,
    loadingRanks,
    refetchRanks,
  };
};

export default useGetRanks;
