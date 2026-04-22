/**
 * Chuẩn hoá store_name / store_id cho GA4 khi form có thể là một gian hàng (scalar)
 * hoặc mảng option react-select (multi).
 *
 * @param {string|number|Array<{ value?: *, label?: string }>|null|undefined} storeVal
 * @param {Array<{ value: *, label: string }>|undefined} storeOptions
 * @returns {{ store_name: string|null, store_id: string|number|null }}
 */
export function getStoreTrackingParams(storeVal, storeOptions) {
  if (Array.isArray(storeVal)) {
    const store_name =
      storeVal
        .map((s) => s?.label ?? storeOptions?.find((o) => String(o.value) === String(s?.value))?.label)
        .filter(Boolean)
        .join(',') || null;
    const store_id =
      storeVal
        .map((s) => s?.value)
        .filter((v) => v !== undefined && v !== null)
        .join(',') || null;
    return { store_name, store_id };
  }

  const opt = storeOptions?.find((s) => String(s.value) === String(storeVal));
  return {
    store_name: opt?.label ?? null,
    store_id:
      storeVal !== '' && storeVal != null ? +storeVal || null : null,
  };
}
