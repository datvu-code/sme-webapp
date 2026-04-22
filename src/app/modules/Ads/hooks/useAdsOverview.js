import { useQuery } from "@apollo/client";
import { useMemo } from "react";
import get from "lodash/get";
import omit from "lodash/omit";

import query_adsReportCampaignOverview from "../../../../graphql/query_adsReportCampaignOverview";
import { MEASURE_OPTION } from "../constants";

const useAdsOverview = ({ filterPayload }) => {
  const query = useQuery(query_adsReportCampaignOverview, {
    variables: {
      search: filterPayload,
    },
    fetchPolicy: "no-cache",
  });

  const apiData = query.data?.adsReportCampaignOverview?.data;

  const mergedMeasures = useMemo(() => {
    if (!apiData) return MEASURE_OPTION;

    return MEASURE_OPTION.map((item) => {
      const metric = get(apiData, item.code);

      const mergedItem = {
        ...item,
        ...omit(metric, ["__typename"]),
      };

      if (item.unit === "%" && mergedItem.current != null) {
        mergedItem.current = mergedItem.current * 100;
      }

      return mergedItem;
    });
  }, [apiData]);

  return {
    ...query,
    mergedMeasures,
  };
};

export { useAdsOverview };
