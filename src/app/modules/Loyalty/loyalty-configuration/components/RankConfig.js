import { Field } from "formik";
import { RadioGroup } from "../../../../../ui/common";

const RankConfig = ({ values, errors, touched, formatMessage, setFieldValue, setFieldTouched }  ) => {
  return (
    <div className="mb-6">
      <div className="form-group mb-0 row align-items-start">
        <div className="col-3">
          <label
            className="col-form-label"
            style={{ fontWeight: 500 }}
            htmlFor="rankType"
          >
            {formatMessage({
              defaultMessage: "Thiết lập hạng thành viên",
            })}
          </label>
          
        </div>
        <div className="col-3">
          <Field
            name="rankType"
            component={RadioGroup}
            options={[
              { value: "spending", label: "Thiết lập theo mức chi tiêu" },
              { value: "point", label: "Thiết lập theo mức điểm" },
            ]}
            direction="column"            
          />
            {errors.rankType && touched.rankType && (
              <div className="text-danger mt-1">{errors.rankType}</div>
            )}
        </div>
      </div>
    </div>
  );
};

export default RankConfig;
