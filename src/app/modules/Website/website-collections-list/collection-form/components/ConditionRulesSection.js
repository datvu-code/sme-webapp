import React, { useCallback, useMemo } from "react";
import { Field, useFormikContext, getIn } from "formik";
import { useIntl } from "react-intl";
import { Card, CardBody } from "../../../../../../_metronic/_partials/controls";
import { COLLECTION_FORM_SCRIPT } from "./CollectionFormScript";
import { useGetFacets } from "../hooks/useGetFacets";
import styles from "../styles/CollectionFormPage.module.css";

const ACCENT_COLOR = "#FF5629";
const TOGGLE_BG = "#F3F4F6";
const TOGGLE_SELECTED_BG = "#FFFFFF";

const generateConditionId = () => `cond-${Date.now()}-${Math.random().toString(36).slice(2)}`;

/** Kiểm tra (facetCode, facetValueId) đã tồn tại ở điều kiện khác (bỏ qua indexToSkip). */
const isDuplicateCondition = (conditions, indexToSkip, facetCode, facetValueId) => {
  if (!facetCode || !facetValueId) return false;
  const key = `${facetCode}|${facetValueId}`;
  return conditions.some((c, i) => {
    if (i === indexToSkip) return false;
    const id = c?.facetValueIds?.[0];
    return c?.facetCode && id && `${c.facetCode}|${id}` === key;
  });
};

const DUPLICATE_CONDITION_MESSAGE = "Không được chọn trùng điều kiện (cùng thuộc tính và cùng giá trị).";

const ConditionRulesSection = () => {
  const { formatMessage } = useIntl();
  const { values, setFieldValue } = useFormikContext();
  const { facets, isLoading: facetsLoading, error: facetsError } = useGetFacets();

  const facetOptions = useMemo(
    () => facets.map((f) => ({ value: f.code, label: f.name })),
    [facets]
  );

  const operatorOptions = useMemo(
    () => [
      { value: "CONTAINS", label: formatMessage({ defaultMessage: "chứa" }) },
      { value: "NOT_CONTAINS", label: formatMessage({ defaultMessage: "không chứa" }) },
    ],
    [formatMessage]
  );

  const automaticConditions = values[COLLECTION_FORM_SCRIPT.automaticConditions] || {
    combineWith: "AND",
    conditions: [{ id: generateConditionId() }],
  };
  const { combineWith, conditions } = automaticConditions;

  const setConditions = useCallback(
    (nextConditions) => {
      setFieldValue(COLLECTION_FORM_SCRIPT.automaticConditions, {
        ...automaticConditions,
        conditions: nextConditions,
      });
    },
    [automaticConditions, setFieldValue]
  );

  const setCombineWith = useCallback(
    (value) => {
      setFieldValue(COLLECTION_FORM_SCRIPT.automaticConditions, {
        ...automaticConditions,
        combineWith: value,
      });
    },
    [automaticConditions, setFieldValue]
  );

  const addCondition = useCallback(() => {
    setConditions([...conditions, { id: generateConditionId() }]);
  }, [conditions, setConditions]);

  const removeCondition = useCallback(
    (index) => {
      const next = conditions.filter((_, i) => i !== index);
      setConditions(next.length ? next : [{ id: generateConditionId() }]);
    },
    [conditions, setConditions]
  );

  const basePath = `${COLLECTION_FORM_SCRIPT.automaticConditions}.conditions`;
  const selectedFacet = useCallback(
    (facetCode) => facets.find((f) => f.code === facetCode),
    [facets]
  );

  return (
    <Card>
      <CardBody>
        {/* Header: Điều kiện (trái) | Sản phẩm phải chứa + toggle (phải) */}
        <div
          className="d-flex align-items-center justify-content-between flex-wrap"
          style={{ gap: 12, marginBottom: 16 }}
        >
          <p className={styles.cardTitle} style={{ marginBottom: 0 }}>
            {formatMessage({ defaultMessage: "Điều kiện" })}
          </p>
          <div className="d-flex align-items-center" style={{ gap: 10 }}>
            <span style={{ color: ACCENT_COLOR, fontWeight: 500, fontSize: 14 }}>
              {formatMessage({ defaultMessage: "Sản phẩm phải chứa" })}
            </span>
            <div
              className="d-flex"
              style={{
                background: TOGGLE_BG,
                borderRadius: 6,
                padding: 2,
              }}
            >
              <button
                type="button"
                onClick={() => setCombineWith("AND")}
                style={{
                  padding: "5px 12px",
                  border: "none",
                  borderRadius: 5,
                  background: combineWith === "AND" ? TOGGLE_SELECTED_BG : "transparent",
                  color: "#1F2937",
                  fontWeight: combineWith === "AND" ? 500 : 400,
                  fontSize: 13,
                  cursor: "pointer",
                  boxShadow: combineWith === "AND" ? "0 1px 2px rgba(0,0,0,0.05)" : "none",
                }}
              >
                {formatMessage({ defaultMessage: "Tất cả điều kiện" })}
              </button>
              <button
                type="button"
                onClick={() => setCombineWith("OR")}
                style={{
                  padding: "5px 12px",
                  border: "none",
                  borderRadius: 5,
                  background: combineWith === "OR" ? TOGGLE_SELECTED_BG : "transparent",
                  color: "#1F2937",
                  fontWeight: combineWith === "OR" ? 500 : 400,
                  fontSize: 13,
                  cursor: "pointer",
                  boxShadow: combineWith === "OR" ? "0 1px 2px rgba(0,0,0,0.05)" : "none",
                }}
              >
                {formatMessage({ defaultMessage: "Bất kỳ điều kiện" })}
              </button>
            </div>
          </div>
        </div>

        {facetsError && (
          <div
            className={styles.subText}
            style={{ marginBottom: 12, color: "#f14336" }}
          >
            {facetsError}
          </div>
        )}

        {/* Condition rows - 100% width, dùng Field đồng bộ với form khác */}
        {conditions.map((condition, index) => {
          const facet = selectedFacet(condition.facetCode);
          const facetCodePath = `${basePath}.${index}.facetCode`;
          const operatorPath = `${basePath}.${index}.operator`;
          const facetValueIdsPath = `${basePath}.${index}.facetValueIds`;
          return (
            <div
              key={condition.id}
              className="d-flex align-items-center flex-wrap"
              style={{ gap: 12, marginBottom: 12, width: "100%" }}
            >
              <div style={{ flex: "1 1 0", minWidth: 140 }}>
                <Field name={facetCodePath}>
                  {({ field, form }) => (
                    <select
                      {...field}
                      value={field.value ?? ""}
                      className={styles.conditionSelect}
                      disabled={facetsLoading}
                      onChange={(e) => {
                        const v = e.target.value || undefined;
                        form.setFieldValue(facetCodePath, v);
                        form.setFieldValue(facetValueIdsPath, []);
                      }}
                    >
                      <option value="">
                        {facetsLoading
                          ? formatMessage({ defaultMessage: "Đang tải..." })
                          : formatMessage({ defaultMessage: "Thuộc tính sản phẩm" })}
                      </option>
                      {facetOptions.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
              </div>

              <div style={{ flex: "0 0 auto", width: 120 }}>
                <Field name={operatorPath}>
                  {({ field, form }) => (
                    <select
                      {...field}
                      value={field.value ?? "CONTAINS"}
                      className={styles.conditionSelect}
                      onChange={(e) => {
                        form.setFieldValue(
                          operatorPath,
                          e.target.value === "NOT_CONTAINS" ? "NOT_CONTAINS" : "CONTAINS"
                        );
                      }}
                    >
                      {operatorOptions.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
              </div>

              <div style={{ flex: "1 1 0", minWidth: 140 }}>
                <Field name={facetValueIdsPath}>
                  {({ field, form }) => {
                    const currentId = (field.value && field.value[0]) || "";
                    const error = getIn(form.errors, facetValueIdsPath);
                    const touched = getIn(form.touched, facetValueIdsPath);
                    return (
                      <div>
                        <select
                          className={styles.conditionSelect}
                          value={currentId}
                          disabled={!facet}
                          onChange={(e) => {
                            const id = e.target.value || undefined;
                            if (id && facet?.code && isDuplicateCondition(conditions, index, facet.code, id)) {
                              form.setFieldError(
                                facetValueIdsPath,
                                formatMessage({ defaultMessage: DUPLICATE_CONDITION_MESSAGE })
                              );
                              form.setFieldTouched(facetValueIdsPath, true);
                              return;
                            }
                            form.setFieldError(facetValueIdsPath, undefined);
                            setFieldValue(facetValueIdsPath, id ? [id] : []);
                          }}
                        >
                          <option value="">
                            {formatMessage({ defaultMessage: "Chọn thuộc tính" })}
                          </option>
                          {(facet ? facet.values : []).map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.name}
                            </option>
                          ))}
                        </select>
                        {touched && error && (
                          <div className={styles.conditionError}>{error}</div>
                        )}
                      </div>
                    );
                  }}
                </Field>
              </div>

              <button
                type="button"
                onClick={() => removeCondition(index)}
                style={{
                  padding: 8,
                  border: "none",
                  background: "transparent",
                  color: ACCENT_COLOR,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                title={formatMessage({ defaultMessage: "Xóa điều kiện" })}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="15"
                  height="15"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z" />
                  <path
                    fillRule="evenodd"
                    d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"
                  />
                </svg>
              </button>
            </div>
          );
        })}

        <button
          type="button"
          onClick={addCondition}
          style={{
            marginTop: 8,
            padding: 0,
            border: "none",
            background: "transparent",
            color: "#FF5629",
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 700,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M8 12h8" />
            <path d="M12 8v8" />
          </svg>
          {formatMessage({ defaultMessage: "Thêm điều kiện" })}
        </button>
      </CardBody>
    </Card>
  );
};

export default ConditionRulesSection;
