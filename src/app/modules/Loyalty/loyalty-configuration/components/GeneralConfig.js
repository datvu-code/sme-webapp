import React from "react";
import { Field } from "formik";
import { Switch, RadioGroup } from "../../../../../ui/common";

const GeneralConfig = ({ values, errors, touched, formatMessage, setFieldValue, setFieldTouched }) => (
  <div className="mb-6">
    <div className="form-group mb-0 row align-items-start">
      <label
        className="col-3 col-form-label"
        style={{ fontWeight: 500 }}
        htmlFor="isActiveLoyalty"
      >
        Cấu hình loyalty
      </label>
      <div className="col-9">
        <Field name="isActiveLoyalty" component={Switch} />
        {errors.isActiveLoyalty && touched.isActiveLoyalty && (
          <div className="text-danger mt-1">{errors.isActiveLoyalty}</div>
        )}
      </div>
    </div>
    <div className="form-group mb-0 row align-items-start">
      <label
        className="col-3 col-form-label"
        style={{ fontWeight: 500 }}
        htmlFor="isInitCustomer"
      >
        Cấu hình khởi tạo khách hàng
      </label>
      <div className="col-9">
        <Field
          name="isInitCustomer"
          component={RadioGroup}
          options={[
            { value: "1", label: "Khởi tạo toàn bộ khách hàng" },
            { value: "2", label: "Chỉ khởi tạo khách hàng có SDT hoặc Email" },
          ]}
          direction="column"
        />
        {errors.isInitCustomer && touched.isInitCustomer && (
          <div className="text-danger mt-1">{errors.isInitCustomer}</div>
        )}
      </div>
    </div>
    <div className="form-group mb-0 row align-items-start">
      <label
        className="col-3 col-form-label"
        style={{ fontWeight: 500 }}
        htmlFor="isActiveCustomer"
      >
        Cấu hình kích hoạt khách hàng
      </label>
      <div className="col-9">
        <Field
          name="isActiveCustomer"
          component={RadioGroup}
          options={[
            { value: "1", label: "Kích hoạt tự động khi khởi tạo" },
            { value: "2", label: "Kích hoạt thủ công" },
          ]}
          direction="column"
        />
        {errors.isActiveCustomer && touched.isActiveCustomer && (
          <div className="text-danger mt-1">{errors.isActiveCustomer}</div>
        )}
      </div>
    </div>
  </div>
);

export default GeneralConfig;
