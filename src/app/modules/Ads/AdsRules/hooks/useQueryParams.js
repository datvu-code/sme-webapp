import { useCallback, useMemo } from "react";
import { useLocation, useHistory } from "react-router-dom";
import queryString from "query-string";
import _ from "lodash";

export function useQueryParams(defaultValues = {}) {
  const location = useLocation();
  const history = useHistory();

  const params = useMemo(() => {
    const parsed = queryString.parse(location.search);
    return {
      ...defaultValues,
      ...parsed,
    };
  }, [location.search, defaultValues]);

  const setParams = useCallback(
    (newValues) => {
      const cleaned = _.omitBy(
        { ...params, ...newValues },
        (v) => v === "" || v === null || v === undefined
      );

      const search = queryString.stringify(cleaned);

      history.push({
        pathname: location.pathname,
        search: `?${search}`,
      });
    },
    [history, location.pathname, params]
  );

  return { params, setParams };
}
