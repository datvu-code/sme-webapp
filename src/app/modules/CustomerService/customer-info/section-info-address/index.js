import React, { useMemo } from "react";
import { useIntl } from "react-intl";
import { Field, useFormikContext } from "formik";
import { Card, CardBody, InputVertical } from "../../../../../_metronic/_partials/controls";
import { RadioGroup } from "../../../../../_metronic/_partials/controls/forms/RadioGroup";
import { ReSelectVertical } from "../../../../../_metronic/_partials/controls/forms/ReSelectVertical";
import { useCustomerInfoContext } from "../CustomerInfoContext";
import { useCustomerInfoScript } from "../CustomerInfoScript";
import { CUSTOMER_INFO_SCRIPT } from "../customer-info-script";
import { NEW_ADDRESS } from "../customer-info-helper";

const DEFAULT_HEIGHT = 95;

const SectionInfoAddress = () => {
  const { formatMessage } = useIntl();
  const { scripts } = useCustomerInfoScript();
  const { values, setFieldValue } = useFormikContext();

  const {
    OPTION_TYPE_ADDRESS,
    provinces,
    districts,
    wards,
    loadingProvince,
    loadingDistrict,
    loadingWard,
    getProvince,
    getDistrict,
    getWard,
  } = useCustomerInfoContext();

  const [
    script_is_new,
    script_province_code,
    script_district_code,
    script_ward_code,
    script_address,
  ] = useMemo(() => {
    return [
      scripts[CUSTOMER_INFO_SCRIPT.is_new],
      scripts[CUSTOMER_INFO_SCRIPT.province_code],
      scripts[CUSTOMER_INFO_SCRIPT.district_code],
      scripts[CUSTOMER_INFO_SCRIPT.ward_code],
      scripts[CUSTOMER_INFO_SCRIPT.address],
    ];
  }, [scripts]);

  return (
    <Card>
      <CardBody className="row">
        <div className="col-12 mb-3">
          <h5>{formatMessage({ defaultMessage: "Thông tin địa chỉ" })}</h5>
        </div>

        <div
          className="col-12 mb-3"
          style={{ background: "#fff", height: "70px", transform: "translateY(25px)" }}
        >
          <Field
            style={{ display: "flex", alignItems: "center" }}
            name={script_is_new?.name}
            component={RadioGroup}
            options={OPTION_TYPE_ADDRESS}
            onChangeOption={async (data) => {
              setFieldValue(script_is_new?.name, Number(data));
              setFieldValue(script_province_code.name, undefined);
              setFieldValue(script_district_code.name, undefined);
              setFieldValue(script_ward_code.name, undefined);
              setFieldValue(script_address.name, "");
              getProvince({ variables: { is_new: Number(data) } });
            }}
          />
        </div>

        <div className="col-4 mb-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
          <Field
            name={script_province_code?.name}
            label={script_province_code?.label}
            placeholder={script_province_code?.placeholder}
            component={ReSelectVertical}
            options={provinces}
            isLoading={loadingProvince}
            onChanged={(data) => {
              setFieldValue(script_district_code.name, undefined);
              setFieldValue(script_ward_code.name, undefined);
              setFieldValue(script_address.name, "");
              if (values[script_is_new.name] == 1) {
                getWard({ variables: { province_code: data?.value, is_new: NEW_ADDRESS } });
              } else {
                getDistrict({ variables: { province_code: data?.value } });
              }
            }}
            controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
          />
        </div>

        {values[script_is_new.name] == 0 && (
          <div className="col-4 mb-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
            <Field
              name={script_district_code?.name}
              label={script_district_code?.label}
              component={ReSelectVertical}
              options={!!values[script_province_code.name]
                ? districts[values[script_province_code.name]?.value]
                : []}
              isLoading={loadingDistrict}
              isDisabled={!values[script_province_code.name]}
              onChanged={(data) => {
                setFieldValue(script_ward_code.name, undefined);
                setFieldValue(script_address.name, "");
                getWard({ variables: { district_code: data?.value } });
              }}
              controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
            />
          </div>
        )}

        <div className="col-4 mb-3" style={{ background: "#fff", height: DEFAULT_HEIGHT }}>
          <Field
            name={script_ward_code?.name}
            label={script_ward_code?.label}
            component={ReSelectVertical}
            options={wards}
            isDisabled={
              (values[script_is_new.name] == 0 && !values[script_district_code.name]) ||
              (values[script_is_new.name] == 1 && !values[script_province_code.name])
            }
            isLoading={loadingWard}
            onChanged={() => setFieldValue(script_address?.name, "")}
            controlStyle={{ border: "1px solid #e4e6ef", background: "#fff" }}
          />
        </div>

        <div className="col-12 pt-3" style={{ background: "#fff", height: "90px" }}>
          <Field
            name={script_address?.name}
            component={InputVertical}
            label={script_address?.label}
            placeholder={script_address?.placeholder}
            customFeedbackLabel={" "}
            style={{ background: "#fff" }}
            maxChar={225}
            maxLength={225}
          />
        </div>
      </CardBody>
    </Card>
  );
};

export default SectionInfoAddress;
