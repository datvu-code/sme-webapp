import dayjs from "dayjs"
import { CUSTOMER_INFO_SCRIPT } from "./customer-info-script"
import { GenderOptions, MaritalStatusOptions } from "./customer-info-helper"

export const get_init_section_info_identifier = (detail) => {
    return {
        [CUSTOMER_INFO_SCRIPT.name]: detail.name,
        [CUSTOMER_INFO_SCRIPT.phone]: detail?.phone,
        [CUSTOMER_INFO_SCRIPT.tax_code]: detail?.tax_code,
        [CUSTOMER_INFO_SCRIPT.email]: detail?.email,
        [CUSTOMER_INFO_SCRIPT.personal_id_code]: detail?.personal_id_code,
        [CUSTOMER_INFO_SCRIPT.global_fb_id]: detail?.global_fb_id
    }
}

export const get_init_section_info_customer = (detail) => {
    const gender = GenderOptions.find(item => item.value == detail?.sex)
    const maritalStatus = MaritalStatusOptions.find(item => item.value == detail?.marital_status)

    return {
        [CUSTOMER_INFO_SCRIPT.sex]: gender,
        [CUSTOMER_INFO_SCRIPT.birthday]: detail?.birthday ? dayjs(detail?.birthday).format("YYYY-MM-DD") : null,
        [CUSTOMER_INFO_SCRIPT.marital_status]: maritalStatus
    }
}

export const get_init_section_info_address = async (detail, getProvince, getDistrict, getWard) => {
    const { data: dataProvince } = await getProvince({ variables: { is_new: detail?.is_new } })
    const { data: dataDistrict } = await getDistrict()
    const { data: dataWard } = await getWard({ variables: { province_code: detail?.province_code, district_code: detail?.district_code, is_new: detail?.is_new } })

    const province = dataProvince?.crmGetProvince?.find(item => item?.code == detail?.province_code)
    const district = dataDistrict?.crmGetDistrict?.find(item => item?.code == detail?.district_code)
    const ward = dataWard?.crmGetWards?.find(item => item?.code == detail?.ward_code)

    const initProvince = province ? { value: province?.code, label: province?.name } : null
    const initDistrict = district ? { value: district?.code, label: district?.name, province_code: district?.province_code } : null
    const initWard = ward ? { value: ward?.code, label: ward?.name } : null

    return {
        [CUSTOMER_INFO_SCRIPT.is_new]: detail?.is_new ?? 0,
        [CUSTOMER_INFO_SCRIPT.province_code]: initProvince,
        [CUSTOMER_INFO_SCRIPT.district_code]: initDistrict,
        [CUSTOMER_INFO_SCRIPT.ward_code]: initWard,
        [CUSTOMER_INFO_SCRIPT.address]: detail?.address
    }
}

export const get_init_section_other_info = (detail, optionSubUsers = [], tags = []) => {
    const subUser = optionSubUsers.find(
        (item) =>
            item.value == detail?.assigned_staff ||
            item.label?.toLowerCase() === detail?.assigned_staff?.toLowerCase()
    );

    const tagValues = Array.isArray(detail?.crmTag)
        ? detail.crmTag.map((t) => ({
            value: t?.id,
            label: t?.title,
        }))
        : [];

    return {
        [CUSTOMER_INFO_SCRIPT.is_blacklist]: detail?.is_blacklist ?? false,
        [CUSTOMER_INFO_SCRIPT.status]: detail?.status ?? false,
        [CUSTOMER_INFO_SCRIPT.assigned_staff]: subUser,
        [CUSTOMER_INFO_SCRIPT.note]: detail?.note || '',
        [CUSTOMER_INFO_SCRIPT.tags]: tagValues,
        [CUSTOMER_INFO_SCRIPT.seller_username]: detail?.seller_username || '',
    };
};
