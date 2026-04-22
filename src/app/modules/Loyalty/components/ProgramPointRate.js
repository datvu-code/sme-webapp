import React, { Fragment, useEffect, useMemo } from "react";
import {
  Card,
  CardBody,
  CardHeader,
  InputVertical,
} from "../../../../_metronic/_partials/controls";
import LabelField from "./LabelField";
import { ErrorMessage, Field, FieldArray } from "formik";
import { Divider } from "@material-ui/core";
import { INITIAL_VALUES_EARNING, PROGRAM_TYPES } from "../const";
import { useIntl } from "react-intl";
import SectionHeading from "./SectionHeader";
import useGetRanks from "../hooks/useGetRanks";

const ProgramPointRate = ({
  values,
  isViewOnly = false,
  type,
  setFieldValue,
  errors,
  touched,
}) => {
  const { formatMessage } = useIntl();
  const { dataRanks } = useGetRanks();
  const ranks = useMemo(() => {
    // Use existing levels (editing) as the source of truth; otherwise fallback to fetched ranks (creating)
    if (Array.isArray(values?.levels) && values.levels.length > 0) {
      return values.levels.map((l) => ({ id: l?.rankId, name: l?.rankName }));
    }
    return dataRanks?.lsRanks?.data?.items || [];
  }, [values?.levels, dataRanks]);

  useEffect(() => {
    if (!Array.isArray(ranks) || ranks.length === 0) return;
    const currentLevels = Array.isArray(values?.levels) ? values.levels : [];

    // If editing and levels already exist, do not realign from fetched ranks
    if (currentLevels.length > 0) return;

    // Initialize levels only when empty (creating flow)
    const nextLevels = ranks.map((rank, index) => ({
      rankId: rank?.id,
      rankName: rank?.name,
      multiplier: index === 0 ? 1 : undefined,
    }));

    if (typeof setFieldValue === "function") {
      setFieldValue("levels", nextLevels);
    }
  }, [ranks, setFieldValue, values?.levels]);

  useEffect(() => {
    if (
      (values?.unitPrice === null || values?.unitPrice === undefined || values?.unitPrice === 0)) {
      setFieldValue("isEnableRank", false);
    }
  }, [values?.unitPrice, values?.isEnableRank, setFieldValue]);

  return (
    <Card>
      <CardHeader title={formatMessage({ defaultMessage: "Tỷ lệ quy đổi" })} />
      <CardBody>
        <div
          className={`mb-5 d-flex ${
            type === PROGRAM_TYPES.earn ? "flex-row" : "flex-row-reverse"
          } align-items-start justify-content-between`}
          style={{ maxWidth: "423px" }}
        >
          <div style={{ minWidth: "180px" }}>
            <div className="mb-2">
              <LabelField required>
                {formatMessage({ defaultMessage: "Số tiền chi tiêu" })}
              </LabelField>
            </div>
            <Field
              name="unitPrice"
              component={InputVertical}
              placeholder="VD: 100,000"
              disabled={isViewOnly}
              maxChar={10}
              addOnRight="VND"
              type="number"
              style={{ background: "transparent" }}
              required
            />
          </div>
          <p
            className="px-8 mt-12"
            style={{ fontSize: "14px", color: "#888484" }}
          >
            =
          </p>
          <div style={{ minWidth: "180px" }}>
            <div className="mb-3">
              <LabelField>
                {formatMessage({ defaultMessage: "Điểm thành viên (điểm)" })}
              </LabelField>
            </div>
            <Field
              name="point"
              component={InputVertical}
              addOnRight={"điểm"}
              placeholder="1"
              required
              disabled={true}
            />
          </div>
        </div>

        {type === PROGRAM_TYPES.redeem && (
          <div className="d-flex flex-row" style={{ alignItems: "center" }}>
            <i
              className="fas fa-info-circle fs-14 ml-2 mr-2"
              style={{ marginTop: "1px" }}
            ></i>
            <p style={{ marginBottom: "0px" }}>
              {formatMessage({
                defaultMessage:
                  "Khách hàng sẽ đổi được 1 điểm thành xx đồng khi thanh toán.",
              })}
            </p>
          </div>
        )}
        {type === PROGRAM_TYPES.earn && ranks.length > 0 && (
          <>
            <Divider />

            <SectionHeading
              title={"Thiết lập nâng cao"}
              uppercase
              showDivider={false}
              className="mt-2"
            />

            <div className="">
              <div className="d-flex justify-content-start align-items-center">
                <span className="d-flex justify-content-center mr-3">
                  <span className="switch d-flex justify-content-center" style={{ transform: 'scale(0.9)' }}>
                    <label>
                      <input
                        type={'checkbox'}
                        style={{ background: '#F7F7FA', border: 'none' }}
                        disabled={isViewOnly || !values?.unitPrice}
                        onChange={() => {
                          setFieldValue('isEnableRank', !values?.isEnableRank);
                        }}
                        checked={!!values?.isEnableRank}
                      />
                      <span></span>
                    </label>
                  </span>
                </span>
                <LabelField noBottom>
                  {formatMessage({ defaultMessage: "Tích điểm theo thứ hạng" })}
                </LabelField>
              </div>
            </div>

            {values?.isEnableRank && (
              <table className="table mt-3" style={{ maxWidth: "600px" }}>
                <thead>
                  <tr>
                    <th style={{ minWidth: "150px", fontWeight: "400" }}>
                      {formatMessage({ defaultMessage: "Hạng" })}
                    </th>
                    <th style={{ fontWeight: "400" }}>
                      {formatMessage({ defaultMessage: "Hệ số nhân" })}
                    </th>
                    <th style={{ fontWeight: "400" }}>
                      {formatMessage({
                        defaultMessage: "Số tiền chi tiêu quy đổi",
                      })}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <FieldArray name="levels">
                    {() =>
                      (values?.levels || []).map((level, index) => (
                        <tr key={level?.rankId || index}>
                          <td style={{ verticalAlign: "middle" }}>
                            {level?.rankName}
                          </td>
                          <td>
                            <div style={{ maxWidth: "180px" }}>
                              <Field name={`levels[${index}].rankId`} type="hidden" value={level?.rankId} />
                              <Field name={`levels[${index}].rankName`} type="hidden" value={level?.rankName} />
                              <Field
                                name={`levels[${index}].multiplier`}
                                type="number"
                                disabled={index === 0 || isViewOnly}
                                style={{ background: "transparent" }}
                                component={InputVertical}
                                className="form-control"
                                placeholder={index + 1}
                                decimalScale={2}
                              />
                              <ErrorMessage
                                name={`levels[${index}].multiplier`}
                                component="div"
                                className="text-danger"
                              />
                            </div>
                          </td>
                          <td className="vertical-align-middle">
                            <div style={{ maxWidth: "180px" }}>
                              <Field
                                name="unitPrice"
                                type="number"
                                component={InputVertical}
                                className="form-control"
                                addOnRight={
                                  "VND = " +
                                  (level?.multiplier ?? 1) +
                                  " điểm"
                                }
                                disabled
                                // style={{ color: "#999" }}
                              />
                            </div>  
                          </td>
                        </tr>
                      ))
                    }
                  </FieldArray>
                </tbody>
              </table>
            )}
          </>
        )}
      </CardBody>
    </Card>
  );
};

export default ProgramPointRate;
