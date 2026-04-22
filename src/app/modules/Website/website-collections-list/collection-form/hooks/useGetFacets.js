import { useState, useEffect, useMemo } from "react";
import { handleGetFacets } from "../../../api/facets/query/query_GetFacets";

const normalizeFacets = (items) => {
  if (!Array.isArray(items)) return [];
  return items.map((f) => ({
    id: f.id,
    code: f.code,
    name: f.name,
    values: (f.values || []).map((v) => ({ id: v.id, name: v.name })),
  }));
};

export const useGetFacets = () => {
  const [facets, setFacets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchFacets = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await handleGetFacets(
          { take: 500 },
          (errorMessage) => {
            if (!cancelled) setError(errorMessage);
          }
        );
        if (cancelled) return;
        if (result?.items) {
          setFacets(normalizeFacets(result.items));
        } else {
          setFacets([]);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || "Lấy danh sách thuộc tính thất bại");
          setFacets([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchFacets();
    return () => {
      cancelled = true;
    };
  }, []);

  return useMemo(
    () => ({ facets, isLoading, error }),
    [facets, isLoading, error]
  );
};
