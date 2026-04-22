import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import { Field, Formik } from "formik";
import { groupBy } from "lodash";
import React, { useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useToasts } from "react-toast-notifications";
import * as Yup from "yup";
import { InputVertical } from "../../../../../../_metronic/_partials/controls";
import { ReSelectVertical } from "../../../../../../_metronic/_partials/controls/forms/ReSelectVertical";
import mutate_crmUpdateCustomer2 from "../../../../../../graphql/mutate_crmUpdateCustomer2";
import query_crmGetDistrict from "../../../../../../graphql/query_crmGetDistrict";
import query_crmGetProvince from "../../../../../../graphql/query_crmGetProvince";
import query_crmGetWards from "../../../../../../graphql/query_crmGetWards";
import useOrderV2 from "../../useOrderV2";
import { RadioGroup } from "../../../../../../_metronic/_partials/controls/forms/RadioGroup";
import { customer_recipient_address } from "../../scripts";
import { NEW_ADDRESS, OLD_ADDRESS } from "../../helpers";

export const DEFAULT_HEIGHT = 110;

const DetailAddress = ({
    listInfoDetails = [],
    detail,
    districts,
    // provinces,
    setDistricts,
    // setProvinces,
    onCancel,
    customerId,
}) => {
    const [initValues, setInitValues] = useState({});
    const [isChangeTypeAddress, setIsChangeTypeAddress] = useState(false);
    const { addToast } = useToasts();
    const { formatMessage } = useIntl();
    const [changeAddr, setChangeAddr] = useState(false)
    const [updateCrmCustomer, { loading: loadingCreate }] = useMutation(
        mutate_crmUpdateCustomer2
    );
    const { OPTION_TYPE_ADDRESS, addressBaseSchema: schema } = useOrderV2();

    const [queryCrmGetProvince, { data: dataCrmGetProvince, loading: loadingProvince }] = useLazyQuery(query_crmGetProvince);

    const provinces = useMemo(() => {
        return (dataCrmGetProvince?.crmGetProvince || [])?.map(province => ({
            value: province?.code,
            label: province?.name
        }))
    }, [dataCrmGetProvince]);
    const { data: dataCrmGetDistrict, loading: loadingDistrict } = useQuery(
        query_crmGetDistrict,
        {
            fetchPolicy: "cache-and-network",
            skip: !!Object.keys(districts).length,
        }
    );
    const [
        queryGetWards,
        { data: dataCrmGetWard, loading: loadingWard },
    ] = useLazyQuery(query_crmGetWards);

    useEffect(() => {
        queryCrmGetProvince({ variables: { is_new: detail?.is_new ?? OLD_ADDRESS } });
    }, [detail]);

    useEffect(() => {
        if (
            !!dataCrmGetDistrict?.crmGetDistrict?.length &&
            !Object.keys(districts).length
        ) {
            const opsParse = dataCrmGetDistrict?.crmGetDistrict?.map((district) => ({
                value: district?.code,
                label: district?.full_name,
                province_code: district?.province_code,
            }));
            setDistricts(groupBy(opsParse, "province_code"));
        }
    }, [dataCrmGetDistrict, districts]);

    const optionsWard = useMemo(() => {
        return (dataCrmGetWard?.crmGetWards || [])?.map((ward) => ({
            value: ward?.code,
            label: ward?.full_name,
        }));
    }, [dataCrmGetWard]);

    const init = async (detail, listInfoDetails, districts, provinces) => {
        const _init = {};
        const province = provinces.find((p) => p?.value == detail?.province_code);

        const district = (districts[detail?.province_code] || [])?.find(
            (d) => d?.value == detail?.district_code
        );
        let ward = null;
        if (!!district?.value || (detail?.is_new && !!province?.value)) {
            const { data: dataWards } = await queryGetWards({
                variables: { district_code: district?.value, province_code: province?.value, is_new: detail?.is_new },
            });
            ward = (dataWards?.crmGetWards || []).find(
                (w) => w?.code == detail?.ward_code
            );
        }
        _init["is_new_address"] = detail?.is_new ?? OLD_ADDRESS;
        listInfoDetails.forEach((unit) => {
            const key = unit.type;
            _init[key] = detail?.[unit.type];
            if (unit.type == "province_code") {
                _init[key] = province;
            }
            if (unit.type == "district_code") {
                _init[key] = district;
            }
            if (unit.type == 'ward_code') {
                _init[key] = ward ? {
                    value: ward?.code,
                    label: ward?.full_name
                } : undefined
            }
        })
        if (!isChangeTypeAddress) {
            setInitValues(_init)
        }
    }

    const detailId = detail?.id;
    const isCreate = !detailId;

    useEffect(() => {
        init(detail, listInfoDetails, districts, provinces);
    }, [detail, listInfoDetails, districts, provinces]);

    return (
        <Formik
            initialValues={initValues}
            validationSchema={Yup.object().shape(schema)}
            enableReinitialize
        >
            {({ values, setFieldValue, validateForm, handleSubmit }) => {
                return (
                    <div className="row m-0">
                        <div
                            className="col-6 pt-3"
                            style={{
                                background: isCreate ? "#fff" : " #F9F9F9",
                                height: DEFAULT_HEIGHT,
                            }}
                        >
                            <Field
                                name={"name"}
                                component={InputVertical}
                                placeholder={"Họ và tên"}
                                label={"Họ và tên"}
                                customFeedbackLabel={" "}
                                maxChar={120}
                                maxLength={120}
                                required
                                style={{
                                    background: "#fff",
                                }}
                            />
                        </div>
                        <div
                            className="col-6 pt-3"
                            style={{
                                background: isCreate ? "#fff" : " #F9F9F9",
                                height: DEFAULT_HEIGHT,
                            }}
                        >
                            <Field
                                name={"phone"}
                                component={InputVertical}
                                required={true}
                                placeholder={"Số điện thoại"}
                                label={"Số điện thoại"}
                                customFeedbackLabel={" "}
                                style={{
                                    background: "#fff",
                                }}
                            />
                        </div>
                        <div
                            className="col-12 pt-3"
                            style={{ background: isCreate ? "#fff" : " #F9F9F9" }}
                        >
                            <Field
                                name={"is_new_address"}
                                component={RadioGroup}
                                options={OPTION_TYPE_ADDRESS}
                                onChangeOption={async (data) => {
                                    setFieldValue(`is_new_address`, Number(data))
                                    setFieldValue(`province_code`, undefined)
                                    setFieldValue(`district_code`, undefined)
                                    setFieldValue(`ward_code`, undefined)
                                    setFieldValue(`address`, '')
                                    setChangeAddr(false);
                                    if (!!data)
                                        setIsChangeTypeAddress(true)
                                    queryCrmGetProvince({ variables: { is_new: Number(data) } })
                                }}
                            />
                        </div>
                        <div
                            className="col pt-3"
                            style={{
                                background: isCreate ? "#fff" : " #F9F9F9",
                                height: DEFAULT_HEIGHT,
                            }}
                        >
                            <Field
                                name={"province_code"}
                                placeholder={formatMessage({ defaultMessage: "Tỉnh/Thành phố" })}
                                label={formatMessage({ defaultMessage: "Tỉnh/Thành phố" })}
                                component={ReSelectVertical}
                                isLoading={loadingProvince}
                                style={{ marginBottom: 0 }}
                                onChanged={(data) => {
                                    setFieldValue(`district_code`, undefined);
                                    setFieldValue(`ward_code`, undefined);
                                    setFieldValue(`address`, "");
                                    setChangeAddr(true)
                                    if (values["is_new_address"] == 1) {
                                        queryGetWards({
                                            variables: { province_code: data?.value, is_new: NEW_ADDRESS },
                                        });
                                    }
                                }}
                                required
                                customFeedbackLabel={" "}
                                options={provinces}
                                controlStyle={
                                    isCreate
                                        ? { border: "1px solid #e4e6ef" }
                                        : { background: "#fff" }
                                }
                            />
                        </div>
                        {values["is_new_address"] == 0 && (
                            <div
                                className="col pt-3"
                                style={{
                                    background: isCreate ? "#fff" : " #F9F9F9",
                                    height: DEFAULT_HEIGHT,
                                }}
                            >
                                <Field
                                    name={"district_code"}
                                    placeholder={formatMessage({ defaultMessage: "Quận/Huyện" })}
                                    label={formatMessage({ defaultMessage: "Quận/Huyện" })}
                                    component={ReSelectVertical}
                                    style={{ marginBottom: 0 }}
                                    isDisabled={!values[`province_code`]}
                                    onChanged={async (data) => {
                                        setFieldValue(`address`, "");
                                        setFieldValue(`ward_code`, undefined);
                                        setChangeAddr(true)
                                        if (!!data)
                                            queryGetWards({
                                                variables: { district_code: data?.value },
                                            });
                                    }}
                                    options={
                                        !!values[`province_code`]
                                            ? districts[values[`province_code`]?.value]
                                            : []
                                    }
                                    customFeedbackLabel={" "}
                                    required
                                    controlStyle={
                                        isCreate
                                            ? { border: "1px solid #e4e6ef" }
                                            : { background: "#fff" }
                                    }
                                    isLoading={loadingDistrict}
                                />
                            </div>
                        )}
                        <div
                            className="col pt-3"
                            style={{
                                background: isCreate ? "#fff" : " #F9F9F9",
                                height: DEFAULT_HEIGHT,
                            }}
                        >
                            <Field
                                name={"ward_code"}
                                placeholder={formatMessage({ defaultMessage: "Phường/Xã" })}
                                label={formatMessage({ defaultMessage: "Phường/Xã" })}
                                component={ReSelectVertical}
                                style={{ marginBottom: 0 }}
                                onChanged={() => {
                                    setChangeAddr(true)
                                    setFieldValue(`address`, "");
                                }}
                                isDisabled={
                                    (values["is_new_address"] == 0 && !values["district_code"]) ||
                                    (values["is_new_address"] == 1 && !values["province_code"])
                                }
                                options={
                                    (values["is_new_address"] == 0 && !!values["district_code"]) ||
                                        (values["is_new_address"] == 1 && !!values["province_code"])
                                        ? optionsWard
                                        : []
                                }
                                customFeedbackLabel={" "}
                                required
                                controlStyle={
                                    isCreate
                                        ? { border: "1px solid #e4e6ef" }
                                        : { background: "#fff" }
                                }
                                isLoading={loadingWard}
                            />
                        </div>
                        <div
                            className="col-12 pt-3"
                            style={{
                                background: isCreate ? "#fff" : " #F9F9F9",
                                height: DEFAULT_HEIGHT,
                            }}
                        >
                            <Field
                                name={"address"}
                                placeholder={"Địa chỉ chi tiết"}
                                label={"Địa chỉ chi tiết"}
                                component={InputVertical}
                                required={true}
                                customFeedbackLabel={" "}
                                maxChar={225}
                                maxLength={225}
                                style={{
                                    background: "#fff",
                                }}
                            />
                        </div>
                        <div className="d-flex justify-content-end p-4 w-100">
                            <div
                                className="btn btn-secondary"
                                style={{ width: "120px" }}
                                onClick={() => {
                                    onCancel();
                                }}
                            >
                                {!isCreate
                                    ? formatMessage({ defaultMessage: "Huỷ" })
                                    : formatMessage({ defaultMessage: "Quay lại" })}
                            </div>
                            <div
                                className="btn btn-primary ml-2"
                                style={{ width: "120px" }}
                                onClick={async () => {
                                    if (loadingCreate) return;
                                    const errors = await validateForm();
                                    console.log(errors)
                                    if (!!Object.keys(errors).length) {
                                        handleSubmit();
                                        return;
                                    }
                                    const is_new_address = values[`is_new_address`];

                                    const full_address = changeAddr ? (is_new_address ?
                                        [
                                            values[`address`],
                                            values[`ward_code`]?.label,
                                            values[`province_code`]?.label,
                                        ].join(", ") :
                                        [
                                            values[`address`],
                                            values[`ward_code`]?.label,
                                            values[`district_code`]?.label,
                                            values[`province_code`]?.label,
                                        ].join(", ")) : values['address'];
                                    const phone = values[`phone`];
                                    const name = values[`name`];
                                    const district_code = values[`district_code`]?.value;
                                    const province_code = values[`province_code`]?.value;
                                    const ward_code = values[`ward_code`]?.value;
                                    updateCrmCustomer({
                                        variables: {
                                            id: customerId,
                                            addresses_info: {
                                                phone,
                                                full_name: name,
                                                full_address,
                                                district_code,
                                                province_code,
                                                ward_code,
                                                is_new: is_new_address,
                                                ...(!isCreate ? { id: detailId } : {}),
                                            },
                                        },
                                    })
                                        .then(({ data }) => {
                                            if (data?.crmUpdateCustomer?.success == 1) {
                                                onCancel({
                                                    key: customer_recipient_address,
                                                    value:
                                                        data?.crmUpdateCustomer?.customer_address_upsert,
                                                });
                                            } else {
                                                addToast(
                                                    data?.crmUpdateCustomer?.message ||
                                                    formatMessage({
                                                        defaultMessage: "Cập nhật địa chỉ thất bại",
                                                    }),
                                                    { appearance: "error" }
                                                );
                                            }
                                        })
                                        .catch((e) => {
                                            addToast(
                                                formatMessage({
                                                    defaultMessage: "Cập nhật địa chỉ thất bại!",
                                                }),
                                                { appearance: "error" }
                                            );
                                        });
                                }}
                            >
                                {formatMessage({ defaultMessage: "Lưu lại" })}
                            </div>
                        </div>
                    </div>
                );
            }}
        </Formik>
    );
};

export default DetailAddress;
