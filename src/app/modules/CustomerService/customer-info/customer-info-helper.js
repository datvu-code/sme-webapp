import { CUSTOMER_INFO_SCRIPT } from "./customer-info-script";

export const NEW_ADDRESS = 1;
export const OLD_ADDRESS = 0;

export const SEX_OPTIONS = {
    SEX_MALE: 1,
    SEX_FEMALE: 2,
    SEX_UNKNOWN: 3
}
export const GenderOptions = [
    { label: 'Nam', value: SEX_OPTIONS.SEX_MALE },
    { label: 'Nữ', value: SEX_OPTIONS.SEX_FEMALE },
    { label: 'Không xác định', value: SEX_OPTIONS.SEX_UNKNOWN }
]

export const MARITAL_STATUS_OPTIONS = {
    MARITAL_STATUS_SINGLE: 'Single',
    MARITAL_STATUS_MARRIED: 'Married',
    MARITAL_STATUS_UNKNOWN: 'Other',
}

export const MaritalStatusOptions = [
    { label: 'Kết hôn', value: MARITAL_STATUS_OPTIONS.MARITAL_STATUS_MARRIED },
    { label: 'Độc thân', value: MARITAL_STATUS_OPTIONS.MARITAL_STATUS_SINGLE },
    { label: 'Không xác định', value: MARITAL_STATUS_OPTIONS.MARITAL_STATUS_UNKNOWN },
]

/** !!Hàm này dùng ở nhiều nơi */
export const formatFullAddress = (values) => {
    const parts = [];

    if (values?.address) parts.push(values?.address);
    if (values?.ward_code?.label) parts.push(values?.ward_code.label);

    if (values?.is_new == 0 && values?.district_code?.label) parts.push(values?.district_code.label);
    if (values?.province_code?.label) parts.push(values?.province_code.label);

    return parts.filter(Boolean).join(', ');
};


export const validateAddressSection = (values, addToast, isNew) => {
    const {
        province_code,
        district_code,
        ward_code,
        address,
    } = values || {};

    const isAllEmpty = !province_code && !district_code && !ward_code && !address;
    if (isAllEmpty) return true;

    const missingFields = [];

    if (!province_code) missingFields.push('Tỉnh/Thành phố');

    if (!isNew && !district_code) missingFields.push('Quận/Huyện');

    const skipWard = String(district_code?.value || district_code) === '755';

    if (!skipWard && !ward_code) {
        missingFields.push('Phường/Xã');
    }

    if (!address) missingFields.push('Địa chỉ cụ thể');

    if (missingFields.length > 0) {
        addToast(
            `Vui lòng nhập đầy đủ thông tin địa chỉ: ${missingFields.join(', ')}`,
            { appearance: 'warning' }
        );
        return false;
    }

    return true;
};

export const validateTime = (value, addToast) => {
    if (!value) return true;

    const selectedDate = new Date(value).getTime();
    const today = new Date();
    today.setHours(23, 59, 59, 99); //

    if (selectedDate > today.getTime()) {
        addToast('Ngày được chọn không được lớn hơn ngày hôm nay', {
            appearance: 'warning',
        });
        return false;
    }

    return true;
};

export const mapTagsToIdTitle = (tags = []) => {
    if (!Array.isArray(tags)) return [];
    return tags.map(({ value, label }) => ({
        id: value,
        title: label,
    }));
};

export const hasAddressChanged = (values, initialValues) => {
    // If no initial values were provided, treat as changed to be safe
    if (!initialValues) return true;

    const normalizeCode = (field) => {
        if (field == null) return null;
        if (typeof field === 'object') return field.value ?? field.code ?? null;
        return field;
    };

    const normalizeAddress = (addr) => {
        if (addr == null) return null;
        if (typeof addr === 'string') return addr.trim();
        if (typeof addr === 'object') return (addr.address || addr.value || '').trim() || null;
        return String(addr).trim();
    };

    const current = {
        is_new: values?.is_new ?? null,
        province_code: normalizeCode(values?.province_code),
        district_code: normalizeCode(values?.district_code),
        ward_code: normalizeCode(values?.ward_code),
        address: normalizeAddress(values?.address),
    };

    const initial = {
        is_new: initialValues[CUSTOMER_INFO_SCRIPT.is_new] ?? null,
        province_code: normalizeCode(initialValues[CUSTOMER_INFO_SCRIPT.province_code]),
        district_code: normalizeCode(initialValues[CUSTOMER_INFO_SCRIPT.district_code]),
        ward_code: normalizeCode(initialValues[CUSTOMER_INFO_SCRIPT.ward_code]),
        address: normalizeAddress(initialValues[CUSTOMER_INFO_SCRIPT.address]),
    };

    return (
        String(current.is_new) !== String(initial.is_new) ||
        String(current.province_code ?? '') !== String(initial.province_code ?? '') ||
        String(current.district_code ?? '') !== String(initial.district_code ?? '') ||
        String(current.ward_code ?? '') !== String(initial.ward_code ?? '') ||
        String(current.address ?? '') !== String(initial.address ?? '')
    );
};

export const trimString = (value) => {
    return value?.trim() ?? '';
}