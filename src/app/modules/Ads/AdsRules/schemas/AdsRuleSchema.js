import * as Yup from "yup";
import {
  ADS_RULE_SCRIPT,
  AUTO_CONFIG_GROUP,
  AUTO_CONFIG_ACTION,
  AUTO_CONFIG_CONDITION,
} from "../components";
import {
  ADS_RULE_CONSTANT,
  SPECIFIED_DAY,
  DAILY,
  TARGET_METRIC_NAME,
  ADJUSTMENT_UNIT,
  ADJUSTMENT_TYPE,
  METRIC_NAME_TYPE,
  COMPARE_TYPE,
  COMPARE_UNIT_TYPE,
} from "../constants";
import { MIN_BUDGET, MAX_BUDGET, MIN_ROI, MAX_ROI } from "../../schemas";
import {
  createUniqueFieldTest,
  createNonOverlappingTimeRangesTest,
} from "../../utils";

// Common validation schemas
const timeRangeSchema = Yup.object().shape({
  start_time: Yup.string()
    .nullable()
    .required("Thời gian bắt đầu là bắt buộc"),
  end_time: Yup.string()
    .nullable()
    .required("Thời gian kết thúc là bắt buộc")
    .test(
      "not-equal-start-time",
      "Thời gian kết thúc không được trùng với thời gian bắt đầu",
      function(value) {
        const { start_time } = this.parent;
        if (!value || !start_time) return true;
        return value !== start_time;
      }
    ),
});

// const appliedTimesSchema = Yup.array()
//   .of(timeRangeSchema)
//   .min(1, "Vui lòng thêm ít nhất một khung giờ áp dụng")
//   .test(
//     "non-overlapping-times",
//     null,
//     createNonOverlappingTimeRangesTest("Các khung giờ không được trùng nhau")
//   );

const ignoreHoursSchema = Yup.array()
  .of(timeRangeSchema)
  .test(
    "non-overlapping-times",
    null,
    createNonOverlappingTimeRangesTest("Các khung giờ không được trùng nhau")
  );

const nameSchema = Yup.string()
  .required("Tên bộ cấu hình là bắt buộc")
  .min(1, "Tên bộ cấu hình không được để trống")
  .test(
    "not-whitespace-only",
    "Tên bộ cấu hình không được chỉ chứa khoảng trắng",
    (value) => {
      if (!value) return true; // Let required() handle empty values
      return value.trim().length > 0;
    }
  )
  .max(
    ADS_RULE_CONSTANT.AUTO_BUDGET_CONFIG_NAME_MAX_LENGTH,
    `Tên bộ cấu hình không được vượt quá ${ADS_RULE_CONSTANT.AUTO_BUDGET_CONFIG_NAME_MAX_LENGTH} ký tự`
  );

export const AdsRuleSchema = () => {
  return {
    [ADS_RULE_SCRIPT.name]: Yup.string()
      .required("Tên quy tắc là bắt buộc")
      .test(
        "not-whitespace-only",
        "Tên quy tắc không được chỉ chứa khoảng trắng",
        (value) => {
          if (!value) return true; // Let required() handle empty values
          return value.trim().length > 0;
        }
      )
      .max(
        ADS_RULE_CONSTANT.NAME_MAX_LENGTH,
        `Tên quy tắc không được vượt quá ${ADS_RULE_CONSTANT.NAME_MAX_LENGTH} ký tự`
      ),
    [ADS_RULE_SCRIPT.channel]: Yup.string().required("Sàn là bắt buộc"),
    [ADS_RULE_SCRIPT.advertiser]: Yup.string().required(
      "Tài khoản quảng cáo là bắt buộc"
    ),
    [ADS_RULE_SCRIPT.campaign]: Yup.string().required("Chiến dịch là bắt buộc"),
    [ADS_RULE_SCRIPT.auto_budget_config_items]: Yup.array().when(
      [ADS_RULE_SCRIPT.auto_budget_config],
      {
        is: (auto_budget_config) => !!auto_budget_config,
        then: (schema) =>
          schema.of(
            Yup.object().shape({
              [AUTO_CONFIG_GROUP.name]: nameSchema,

              [ADS_RULE_SCRIPT.budget_schedule_items]: Yup.array()
                .of(
                  Yup.object().shape({
                    [AUTO_CONFIG_GROUP.budget]: Yup.number()
                      .required("Vui lòng nhập ngân sách")
                      .typeError("Vui lòng nhập ngân sách")
                      .test("not-zero", "Vui lòng nhập ngân sách", (value) => {
                        return (
                          value !== 0 && value !== null && value !== undefined
                        );
                      })
                      .test("not-negative", "Vui lòng nhập ngân sách", (value) => {
                        if (value == null) return true;
                        return value >= 0;
                      })
                      .test(
                        "min-100000",
                        `Vui lòng nhập ngân sách trong khoảng từ ${MIN_BUDGET} đến ${MAX_BUDGET}.`,
                        (value) => {
                          if (value == null || value === 0) return true;
                          return value >= MIN_BUDGET;
                        }
                      )
                      .max(
                        MAX_BUDGET,
                        `Vui lòng nhập ngân sách trong khoảng từ ${MIN_BUDGET} đến ${MAX_BUDGET}.`
                      ),

                    [AUTO_CONFIG_GROUP.roas]: Yup.number()
                      .required("Nhập ROI mục tiêu của bạn để tiếp tục")
                      .typeError("Nhập ROI mục tiêu của bạn để tiếp tục")
                      .min(MIN_ROI, `Nhập mục tiêu ROI từ 0,1-20.`)
                      .max(MAX_ROI, `Nhập mục tiêu ROI từ 0,1-20.`),

                    [AUTO_CONFIG_GROUP.cond_time]: Yup.string()
                      .nullable()
                      .required("Thời gian là bắt buộc"),
                  })
                )
                .test(
                  "unique-times",
                  null,
                  createUniqueFieldTest(
                    AUTO_CONFIG_GROUP.cond_time,
                    "Các thời điểm trong cùng 1 bộ điều kiện không được phép trùng nhau"
                  )
                ),

              // [AUTO_CONFIG_GROUP.applied_times]: Yup.array()
              //   .of(timeRangeSchema)
              //   .nullable(),

              [AUTO_CONFIG_GROUP.applied_days]: Yup.array().when(
                [AUTO_CONFIG_GROUP.cond_time_type],
                {
                  is: (cond_time_type) => cond_time_type === SPECIFIED_DAY,
                  then: (schema) =>
                    schema
                      .required("Vui lòng chọn ngày áp dụng")
                      .min(1, "Vui lòng chọn ít nhất một ngày áp dụng"),
                  otherwise: (schema) => schema.nullable(),
                }
              ),

              [AUTO_CONFIG_GROUP.ignore_hours]: Yup.array().when(
                [AUTO_CONFIG_GROUP.cond_time_type],
                {
                  is: (cond_time_type) => cond_time_type === DAILY,
                  then: (schema) => ignoreHoursSchema,
                  otherwise: (schema) => schema.nullable(),
                }
              ),
            })
          ),
        otherwise: (schema) => schema.notRequired().nullable(),
      }
    ),

    [ADS_RULE_SCRIPT.conditional_config_items]: Yup.array().when(
      [ADS_RULE_SCRIPT.conditional_adjustment_config],
      {
        is: (conditional_adjustment_config) => !!conditional_adjustment_config,
        then: (schema) =>
          schema.of(
            Yup.object().shape({
              [AUTO_CONFIG_GROUP.name]: nameSchema,
              [AUTO_CONFIG_GROUP.time_interval_execute]: Yup.string().when(
                [AUTO_CONFIG_GROUP.cond_time],
                {
                  is: (cond_time) => !cond_time,
                  then: (schema) =>
                    schema
                      .required("Thời gian giữa các lần thực thi là bắt buộc")
                      .typeError("Thời gian giữa các lần thực thi là bắt buộc")
                      .test(
                        "min-time-interval-execute",
                        "Thời gian thực thi tối thiểu là 30 phút",
                        (value) => {
                          if (value === undefined || value === null || value === "") {
                            return false;
                          }

                          const parts = String(value).split(":").map(Number);
                          const hours = parts[0];
                          const minutes = parts[1] || 0;

                          if (
                            Number.isNaN(hours) ||
                            Number.isNaN(minutes) ||
                            hours < 0 ||
                            minutes < 0 ||
                            minutes >= 60
                          ) {
                            return false;
                          }

                          const totalMinutes = hours * 60 + minutes;
                          return totalMinutes >= 30;
                        }
                      ),
                  otherwise: (schema) => schema.nullable(),
                }
              ),
              [AUTO_CONFIG_GROUP.daily_limit]: Yup.number()
                .nullable()
                .min(1, "Số lần thực thi tối đa mỗi ngày phải từ 1 đến 48")
                .max(48, "Số lần thực thi tối đa mỗi ngày phải từ 1 đến 48"),
              [AUTO_CONFIG_GROUP.applied_times]: Yup.array().when(
                [AUTO_CONFIG_GROUP.cond_time_type, AUTO_CONFIG_GROUP.cond_time],
                {
                  is: (cond_time_type, cond_time) =>
                    cond_time_type === SPECIFIED_DAY && !cond_time,
                  then: () => ignoreHoursSchema,
                  otherwise: (schema) => schema.nullable(),
                }
              ),
              [AUTO_CONFIG_GROUP.applied_days]: Yup.array().when(
                [AUTO_CONFIG_GROUP.cond_time_type],
                {
                  is: (cond_time_type) => cond_time_type === SPECIFIED_DAY,
                  then: (schema) =>
                    schema
                      .required("Vui lòng chọn ngày áp dụng")
                      .min(1, "Vui lòng chọn ít nhất một ngày áp dụng"),
                  otherwise: (schema) => schema.nullable(),
                }
              ),
              [AUTO_CONFIG_GROUP.ignore_hours]: Yup.array().when(
                [AUTO_CONFIG_GROUP.cond_time_type],
                {
                  is: (cond_time_type) => cond_time_type === DAILY,
                  then: (schema) => ignoreHoursSchema,
                  otherwise: (schema) => schema.nullable(),
                }
              ),
              [AUTO_CONFIG_CONDITION.conditions]: Yup.array().of(
                Yup.object().shape({
                  [AUTO_CONFIG_CONDITION.compare_type]: Yup.string()
                    .required("Vui lòng chọn loại so sánh")
                    .nullable(),
                  [AUTO_CONFIG_CONDITION.object]: Yup.string()
                    .required("Vui lòng chọn đối tượng")
                    .nullable(),
                  [AUTO_CONFIG_CONDITION.metric_name]: Yup.string()
                    .required("Vui lòng chọn chỉ số")
                    .nullable(),
                  // [AUTO_CONFIG_CONDITION.compare_time_type]: Yup.string()
                  //   .required("Vui lòng chọn khoảng thời gian")
                  //   .nullable(),
                  [AUTO_CONFIG_CONDITION.compare_operator]: Yup.string()
                    .required("Vui lòng chọn so sánh")
                    .nullable(),
                  [AUTO_CONFIG_CONDITION.compare_value]: Yup.number()
                    .required("Vui lòng nhập giá trị")
                    .typeError("Vui lòng nhập giá trị")
                    .when(
                      [
                        AUTO_CONFIG_CONDITION.compare_type,
                        AUTO_CONFIG_CONDITION.metric_name,
                        AUTO_CONFIG_CONDITION.compare_unit,
                      ],
                      {
                        is: (compare_type, metric_name, compare_unit) =>
                          compare_type === COMPARE_TYPE.METRIC &&
                          !!metric_name &&
                          !!compare_unit,
                        then: (schema) =>
                          schema.when(
                            [
                              AUTO_CONFIG_CONDITION.metric_name,
                              AUTO_CONFIG_CONDITION.compare_unit,
                            ],
                            {
                              is: (metric_name, compare_unit) =>
                                (metric_name === METRIC_NAME_TYPE.COST ||
                                  metric_name === METRIC_NAME_TYPE.BUDGET) &&
                                compare_unit === COMPARE_UNIT_TYPE.VND,
                              then: (schema) =>
                                // For COST and BUDGET with VND unit in METRIC mode: only require value >= 0
                                schema.min(
                                  0,
                                  "Vui lòng nhập một số lớn hơn hoặc bằng 0"
                                ),
                              otherwise: (schema) =>
                                schema.when(
                                  [
                                    AUTO_CONFIG_CONDITION.metric_name,
                                    AUTO_CONFIG_CONDITION.compare_unit,
                                  ],
                                  {
                                    is: (metric_name, compare_unit) =>
                                      (metric_name === METRIC_NAME_TYPE.COST ||
                                        metric_name ===
                                          METRIC_NAME_TYPE.BUDGET) &&
                                      compare_unit ===
                                        COMPARE_UNIT_TYPE.MULTIPLE,
                                    then: (schema) =>
                                      // For COST and BUDGET with MULTIPLE unit in METRIC mode: only require value >= 0
                                      schema.min(
                                        0,
                                        "Vui lòng nhập một số lớn hơn hoặc bằng 0"
                                      ),
                                    otherwise: (schema) =>
                                      schema.when(
                                        [
                                          AUTO_CONFIG_CONDITION.metric_name,
                                          AUTO_CONFIG_CONDITION.compare_unit,
                                        ],
                                        {
                                          is: (metric_name, compare_unit) =>
                                            (metric_name ===
                                              METRIC_NAME_TYPE.COST ||
                                              metric_name ===
                                                METRIC_NAME_TYPE.BUDGET) &&
                                            compare_unit ===
                                              COMPARE_UNIT_TYPE.PERCENT,
                                          then: (schema) =>
                                            // For COST and BUDGET with PERCENT unit in METRIC mode: only require value >= 0
                                            schema.min(
                                              0,
                                              "Vui lòng nhập một số lớn hơn hoặc bằng 0"
                                            ),
                                          otherwise: (schema) =>
                                            schema.when(
                                              [
                                                AUTO_CONFIG_CONDITION.metric_name,
                                                AUTO_CONFIG_CONDITION.compare_unit,
                                              ],
                                              {
                                                is: (
                                                  metric_name,
                                                  compare_unit
                                                ) =>
                                                  (metric_name ===
                                                    METRIC_NAME_TYPE.ROAS ||
                                                    metric_name ===
                                                      METRIC_NAME_TYPE.ROI) &&
                                                  compare_unit ===
                                                    COMPARE_UNIT_TYPE.MULTIPLE,
                                                then: (schema) =>
                                                  // For ROAS/ROI with MULTIPLE unit in METRIC mode: only require value >= 0
                                                  schema.min(
                                                    0,
                                                    "Vui lòng nhập một số lớn hơn hoặc bằng 0"
                                                  ),
                                                otherwise: (schema) =>
                                                  schema.when(
                                                    [
                                                      AUTO_CONFIG_CONDITION.metric_name,
                                                      AUTO_CONFIG_CONDITION.compare_unit,
                                                    ],
                                                    {
                                                      is: (
                                                        metric_name,
                                                        compare_unit
                                                      ) =>
                                                        (metric_name ===
                                                          METRIC_NAME_TYPE.ROAS ||
                                                          metric_name ===
                                                            METRIC_NAME_TYPE.ROI) &&
                                                        compare_unit ===
                                                          COMPARE_UNIT_TYPE.PERCENT,
                                                      then: (schema) =>
                                                        // For ROAS/ROI with PERCENT unit in METRIC mode: only require value >= 0
                                                        schema.min(
                                                          0,
                                                          "Vui lòng nhập một số lớn hơn hoặc bằng 0"
                                                        ),
                                                      otherwise: (schema) =>
                                                        schema.when(
                                                          [
                                                            AUTO_CONFIG_CONDITION.metric_name,
                                                            AUTO_CONFIG_CONDITION.compare_unit,
                                                          ],
                                                          {
                                                            is: (
                                                              metric_name,
                                                              compare_unit
                                                            ) =>
                                                              (metric_name ===
                                                                METRIC_NAME_TYPE.ROAS ||
                                                                metric_name ===
                                                                  METRIC_NAME_TYPE.ROI) &&
                                                              compare_unit ===
                                                                COMPARE_UNIT_TYPE.ROAS,
                                                            then: (schema) =>
                                                              // For ROAS/ROI with ROAS unit in METRIC mode: only require value >= 0
                                                              schema.min(
                                                                0,
                                                                "Vui lòng nhập một số lớn hơn hoặc bằng 0"
                                                              ),
                                                            otherwise: (
                                                              schema
                                                            ) => schema,
                                                          }
                                                        ),
                                                    }
                                                  ),
                                              }
                                            ),
                                        }
                                      ),
                                  }
                                ),
                            }
                          ),
                        otherwise: (schema) => schema,
                      }
                    )
                    .when(
                      [
                        AUTO_CONFIG_CONDITION.compare_type,
                        AUTO_CONFIG_CONDITION.metric_name,
                      ],
                      {
                        is: (compare_type, metric_name) =>
                          compare_type === COMPARE_TYPE.FIX && !!metric_name,
                        then: (schema) =>
                          schema.when([AUTO_CONFIG_CONDITION.metric_name], {
                            is: (metric_name) =>
                              metric_name === METRIC_NAME_TYPE.COST ||
                              metric_name === METRIC_NAME_TYPE.BUDGET,
                            then: (schema) =>
                              schema.when([AUTO_CONFIG_CONDITION.metric_name], {
                                is: (metric_name) =>
                                  metric_name === METRIC_NAME_TYPE.COST,
                                then: (schema) =>
                                  schema
                                    .min(
                                      0,
                                      "Vui lòng nhập một số trong khoảng từ 0 - 99999999900"
                                    )
                                    .max(
                                      MAX_BUDGET,
                                      "Vui lòng nhập một số trong khoảng từ 0 - 99999999900"
                                    ),
                                otherwise: (schema) =>
                                  schema
                                    .min(
                                      MIN_BUDGET,
                                      "Vui lòng nhập một số trong khoảng từ 100000 - 99999999900"
                                    )
                                    .max(
                                      MAX_BUDGET,
                                      "Vui lòng nhập một số trong khoảng từ 100000 - 99999999900"
                                    ),
                              }),
                            otherwise: (schema) =>
                              schema.when([AUTO_CONFIG_CONDITION.metric_name], {
                                is: (metric_name) =>
                                  metric_name === METRIC_NAME_TYPE.ROI,
                                then: (schema) =>
                                  schema
                                    .min(
                                      0.1,
                                      "Vui lòng nhập một số trong khoảng từ 0.1 - 1000"
                                    )
                                    .max(
                                      1000,
                                      "Vui lòng nhập một số trong khoảng từ 0.1 - 1000"
                                    ),
                                otherwise: (schema) =>
                                  schema.when([AUTO_CONFIG_CONDITION.metric_name], {
                                    is: (metric_name) =>
                                      metric_name === METRIC_NAME_TYPE.ROAS,
                                    then: (schema) =>
                                      schema
                                        .min(
                                          0.1,
                                          "Vui lòng nhập một số trong khoảng từ 0.1 - 20"
                                        )
                                        .max(
                                          20,
                                          "Vui lòng nhập một số trong khoảng từ 0.1 - 20"
                                        ),
                                    otherwise: (schema) => schema,
                                  }),
                              }),
                          }),
                        otherwise: (schema) => schema,
                      }
                    ),
                  [AUTO_CONFIG_CONDITION.metric_compare]: Yup.string()
                    .nullable()
                    .when([AUTO_CONFIG_CONDITION.compare_type], {
                      is: (compare_type) =>
                        compare_type === COMPARE_TYPE.METRIC,
                      then: (schema) =>
                        schema.required("Vui lòng chọn chỉ số 2"),
                      otherwise: (schema) => schema.nullable(),
                    }),
                  [AUTO_CONFIG_CONDITION.compare_unit]: Yup.string()
                    .nullable()
                    .when([AUTO_CONFIG_CONDITION.compare_type], {
                      is: (compare_type) =>
                        compare_type === COMPARE_TYPE.METRIC,
                      then: (schema) => schema.required("Vui lòng chọn đơn vị"),
                      otherwise: (schema) => schema.nullable(),
                    }),
                  [AUTO_CONFIG_CONDITION.first_compare_time]: Yup.string()
                    .nullable()
                    .when([AUTO_CONFIG_CONDITION.compare_type], {
                      is: (compare_type) =>
                        compare_type === COMPARE_TYPE.METRIC,
                      then: (schema) =>
                        schema.required("Vui lòng chọn khoảng thời gian"),
                      otherwise: (schema) => schema.nullable(),
                    }),
                  [AUTO_CONFIG_CONDITION.second_compare_time]: Yup.string()
                    .nullable()
                    .when([AUTO_CONFIG_CONDITION.compare_type], {
                      is: (compare_type) =>
                        compare_type === COMPARE_TYPE.METRIC,
                      then: (schema) =>
                        schema.required("Vui lòng chọn khoảng thời gian"),
                      otherwise: (schema) => schema.nullable(),
                    }),
                })
              ),
              [AUTO_CONFIG_ACTION.actions]: Yup.array().of(
                Yup.object().shape({
                  [AUTO_CONFIG_ACTION.enabled]: Yup.boolean(),
                  [AUTO_CONFIG_ACTION.adjustment_type]: Yup.string()
                    .nullable()
                    .when([AUTO_CONFIG_ACTION.target_metric_name], {
                      is: (target_metric_name) =>
                        !!target_metric_name &&
                        target_metric_name !==
                          TARGET_METRIC_NAME.CAMPAIGN_STATUS,
                      then: (schema) =>
                        schema.required("Vui lòng chọn loại điều chỉnh"),
                    }),
                  [AUTO_CONFIG_ACTION.adjustment_value]: Yup.number()
                    .nullable()
                    .when([AUTO_CONFIG_ACTION.target_metric_name], {
                      is: (target_metric_name) =>
                        target_metric_name ===
                        TARGET_METRIC_NAME.CAMPAIGN_STATUS,
                      then: (schema) =>
                        schema
                          .nullable(false)
                          .required("Vui lòng chọn trạng thái chiến dịch")
                          .typeError("Vui lòng chọn trạng thái chiến dịch"),
                      otherwise: (schema) =>
                        schema.when([AUTO_CONFIG_ACTION.target_metric_name], {
                          is: (target_metric_name) => !!target_metric_name,
                          then: (schema) =>
                            schema
                              .required("Vui lòng nhập giá trị điều chỉnh")
                              .typeError("Vui lòng nhập giá trị điều chỉnh")
                              .when(
                                [
                                  AUTO_CONFIG_ACTION.target_metric_name,
                                  AUTO_CONFIG_ACTION.adjustment_type,
                                  AUTO_CONFIG_ACTION.adjustment_unit,
                                ],
                                {
                                  is: (
                                    target_metric_name,
                                    adjustment_type,
                                    adjustment_unit
                                  ) =>
                                    target_metric_name ===
                                    TARGET_METRIC_NAME.BUDGET,
                                  then: (schema) =>
                                    schema.when(
                                      [
                                        AUTO_CONFIG_ACTION.adjustment_type,
                                        AUTO_CONFIG_ACTION.adjustment_unit,
                                      ],
                                      {
                                        is: (
                                          adjustment_type,
                                          adjustment_unit
                                        ) =>
                                          adjustment_type ===
                                          ADJUSTMENT_TYPE.SET,
                                        then: (schema) =>
                                          schema
                                            .min(
                                              MIN_BUDGET,
                                              "Vui lòng nhập một số trong khoảng từ 100000 - 99999999900"
                                            )
                                            .max(
                                              MAX_BUDGET,
                                              "Vui lòng nhập một số trong khoảng từ 100000 - 99999999900"
                                            ),
                                        otherwise: (schema) =>
                                          schema.when(
                                            [
                                              AUTO_CONFIG_ACTION.adjustment_unit,
                                            ],
                                            {
                                              is: (adjustment_unit) =>
                                                adjustment_unit ===
                                                ADJUSTMENT_UNIT.PERCENT,
                                              then: (schema) =>
                                                schema
                                                  .min(
                                                    0,
                                                    "Giá trị phần trăm phải từ 0 đến 100"
                                                  )
                                                  .max(
                                                    100,
                                                    "Giá trị phần trăm phải từ 0 đến 100"
                                                  ),
                                              otherwise: (schema) =>
                                                schema
                                                  .min(
                                                    0,
                                                    "Vui lòng nhập một số trong khoảng từ 0 - 99999999900"
                                                  )
                                                  .max(
                                                    MAX_BUDGET,
                                                    "Vui lòng nhập một số trong khoảng từ 0 - 99999999900"
                                                  ),
                                            }
                                          ),
                                      }
                                    ),
                                  otherwise: (schema) =>
                                    schema.when(
                                      [
                                        AUTO_CONFIG_ACTION.target_metric_name,
                                        AUTO_CONFIG_ACTION.adjustment_type,
                                        AUTO_CONFIG_ACTION.adjustment_unit,
                                      ],
                                      {
                                        is: (
                                          target_metric_name,
                                          adjustment_type,
                                          adjustment_unit
                                        ) =>
                                          target_metric_name ===
                                          TARGET_METRIC_NAME.ROAS,
                                        then: (schema) =>
                                          schema.when(
                                            [
                                              AUTO_CONFIG_ACTION.adjustment_type,
                                              AUTO_CONFIG_ACTION.adjustment_unit,
                                            ],
                                            {
                                              is: (
                                                adjustment_type,
                                                adjustment_unit
                                              ) =>
                                                adjustment_type ===
                                                ADJUSTMENT_TYPE.SET,
                                              then: (schema) =>
                                                schema
                                                  .min(
                                                    0.1,
                                                    "Giá trị ROI phải từ 0.1 đến 20"
                                                  )
                                                  .max(
                                                    20,
                                                    "Giá trị ROI phải từ 0.1 đến 20"
                                                  ),
                                              otherwise: (schema) =>
                                                schema.when(
                                                  [
                                                    AUTO_CONFIG_ACTION.adjustment_unit,
                                                  ],
                                                  {
                                                    is: (adjustment_unit) =>
                                                      adjustment_unit ===
                                                      ADJUSTMENT_UNIT.PERCENT,
                                                    then: (schema) =>
                                                      schema
                                                        .min(
                                                          0,
                                                          "Giá trị phần trăm phải từ 0 đến 100"
                                                        )
                                                        .max(
                                                          100,
                                                          "Giá trị phần trăm phải từ 0 đến 100"
                                                        ),
                                                    otherwise: (schema) =>
                                                      schema
                                                        .min(
                                                          0,
                                                          "Giá trị ROI phải từ 0 đến 20"
                                                        )
                                                        .max(
                                                          20,
                                                          "Giá trị ROI phải từ 0 đến 20"
                                                        ),
                                                  }
                                                ),
                                            }
                                          ),
                                        otherwise: (schema) =>
                                          schema.when(
                                            [
                                              AUTO_CONFIG_ACTION.adjustment_unit,
                                            ],
                                            {
                                              is: (adjustment_unit) =>
                                                adjustment_unit ===
                                                ADJUSTMENT_UNIT.PERCENT,
                                              then: (schema) =>
                                                schema
                                                  .min(
                                                    0,
                                                    "Giá trị phần trăm phải từ 0 đến 100"
                                                  )
                                                  .max(
                                                    100,
                                                    "Giá trị phần trăm phải từ 0 đến 100"
                                                  ),
                                              otherwise: (schema) =>
                                                schema.min(
                                                  0,
                                                  "Giá trị điều chỉnh không được nhỏ hơn 0"
                                                ),
                                            }
                                          ),
                                      }
                                    ),
                                }
                              ),
                          otherwise: (schema) => schema,
                        }),
                    }),
                  [AUTO_CONFIG_ACTION.adjustment_unit]: Yup.string()
                    .nullable()
                    .when(
                      [
                        AUTO_CONFIG_ACTION.target_metric_name,
                        AUTO_CONFIG_ACTION.adjustment_type,
                      ],
                      {
                        is: (target_metric_name, adjustment_type) =>
                          !!target_metric_name &&
                          target_metric_name !==
                            TARGET_METRIC_NAME.CAMPAIGN_STATUS &&
                          adjustment_type !== ADJUSTMENT_TYPE.SET,
                        then: (schema) =>
                          schema.required("Vui lòng chọn đơn vị"),
                      }
                    ),
                  [AUTO_CONFIG_ACTION.adjustment_min_value]: Yup.number()
                    .nullable()
                    .when(
                      [
                        AUTO_CONFIG_ACTION.target_metric_name,
                        AUTO_CONFIG_ACTION.adjustment_type,
                      ],
                      {
                        is: (target_metric_name, adjustment_type) =>
                          !!target_metric_name &&
                          target_metric_name !==
                            TARGET_METRIC_NAME.CAMPAIGN_STATUS &&
                          adjustment_type === ADJUSTMENT_TYPE.REDUCE,
                        then: (schema) =>
                          schema
                            .typeError("Vui lòng nhập một số")
                            .when([AUTO_CONFIG_ACTION.target_metric_name], {
                              is: (target_metric_name) =>
                                target_metric_name === TARGET_METRIC_NAME.ROAS,
                              then: (schema) =>
                                schema
                                  .test(
                                    "roi-min-range",
                                    "ROI tối thiểu phải từ 0.1 đến 20",
                                    (value) => {
                                      if (value == null || value === "") return true;
                                      return value >= 0.1 && value <= 20;
                                    }
                                  ),
                              otherwise: (schema) =>
                                schema.test(
                                  "budget-min-range",
                                  `Vui lòng nhập một số trong khoảng từ ${MIN_BUDGET} - ${MAX_BUDGET}`,
                                  (value) => {
                                    if (value == null || value === "") return true;
                                    return value >= MIN_BUDGET && value <= MAX_BUDGET;
                                  }
                                ),
                            }),
                        otherwise: (schema) => schema.nullable(),
                      }
                    ),
                  [AUTO_CONFIG_ACTION.adjustment_max_value]: Yup.number()
                    .nullable()
                    .when(
                      [
                        AUTO_CONFIG_ACTION.target_metric_name,
                        AUTO_CONFIG_ACTION.adjustment_type,
                      ],
                      {
                        is: (target_metric_name, adjustment_type) =>
                          !!target_metric_name &&
                          target_metric_name !==
                            TARGET_METRIC_NAME.CAMPAIGN_STATUS &&
                          adjustment_type === ADJUSTMENT_TYPE.INCREASE,
                        then: (schema) =>
                          schema
                            .typeError("Vui lòng nhập một số")
                            .when([AUTO_CONFIG_ACTION.target_metric_name], {
                              is: (target_metric_name) =>
                                target_metric_name === TARGET_METRIC_NAME.ROAS,
                              then: (schema) =>
                                schema.test(
                                  "roi-max-range",
                                  "ROI tối đa phải từ 0.1 đến 20",
                                  (value) => {
                                    if (value == null || value === "") return true;
                                    return value >= 0.1 && value <= 20;
                                  }
                                ),
                              otherwise: (schema) =>
                                schema.test(
                                  "budget-max-range",
                                  `Vui lòng nhập một số trong khoảng từ ${MIN_BUDGET} - ${MAX_BUDGET}`,
                                  (value) => {
                                    if (value == null || value === "") return true;
                                    return value >= MIN_BUDGET && value <= MAX_BUDGET;
                                  }
                                ),
                            }),
                        otherwise: (schema) => schema.nullable(),
                      }
                    ),
                  [AUTO_CONFIG_ACTION.auto_config_group_id]: Yup.number()
                    .nullable()
                    .integer("auto_config_group_id không hợp lệ"),
                  [AUTO_CONFIG_ACTION.auto_config_rule_id]: Yup.number()
                    .nullable()
                    .integer("auto_config_rule_id không hợp lệ"),
                  [AUTO_CONFIG_ACTION.id]: Yup.number()
                    .nullable()
                    .integer("id không hợp lệ"),
                  [AUTO_CONFIG_ACTION.target_metric_name]: Yup.string().nullable(),
                })
              ),
            })
          ),
        otherwise: (schema) => schema.notRequired().nullable(),
      }
    ),
  };
};

export const validationAdsRuleSchema = Yup.object().shape(AdsRuleSchema());
