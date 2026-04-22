import { useQuery } from "@apollo/client";
import query_lsPreviewRankChanges from "../../../../graphql/query_lsPreviewRankChanges";

const usePreviewRankChanges = (previewInput) => {
  const {
    data: previewRankChangesData,
    loading: isPreviewRankChangesLoading,
    error: previewRankChangesError,
  } = useQuery(query_lsPreviewRankChanges, {
    fetchPolicy: "cache-and-network",
    variables: { previewInput },
  });

  return {
    previewRankChangesData,
    isPreviewRankChangesLoading,
    previewRankChangesError,
  };
};

export default usePreviewRankChanges;
