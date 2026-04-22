import query_lsCheckRankDuplicate from "../../../../graphql/query_lsCheckRankDuplicate";
import { useQuery } from "@apollo/client";

const useCheckRankDuplicate = () => {
  const { refetch } = useQuery(query_lsCheckRankDuplicate, {
    fetchPolicy: "network-only",
    skip: true,
  });

  const checkRankDuplicate = (checkInput) => refetch({ checkInput });

  return { checkRankDuplicate };
};
export default useCheckRankDuplicate;
