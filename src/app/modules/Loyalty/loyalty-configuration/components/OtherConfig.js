import React from "react";
import { Field } from "formik";
import { Switch } from "../../../../../ui/common";

const OtherConfig = ({ values, errors, touched, formatMessage, setFieldValue, setFieldTouched }) => (
  <div className="mb-6">
    <div className="form-group mb-0 row align-items-start">
      <div className="col-3">
        <label
          className="col-form-label"
          style={{ fontWeight: 500 }}
          htmlFor="isActiveEarnAll"
        >
          {formatMessage({ defaultMessage: "Áp dụng đồng thời các chương trình tích điểm " })}
        </label>
        <div className="pr-8">
          {formatMessage({
            defaultMessage:
              "Khi bật tùy chọn này, hệ thống sẽ cho phép khách hàng được cộng điểm từ nhiều chương trình loyalty cùng lúc, nếu thỏa mãn điều kiện của từng chương trình.",
          })}
        </div>
      </div>
      <div className="col-3">
        <Field name="isActiveEarnAll" component={Switch} />
      </div>
    </div>
  </div>
);

export default OtherConfig;
