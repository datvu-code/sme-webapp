export const indexToAlphabet = (index) => {
    let str = '';
    while (index >= 0) {
        str = String.fromCharCode((index % 26) + 65) + str;
        index = Math.floor(index / 26) - 1;
    }
    return str;
};

export const parseFieldData = (rawData, isDynamic) => {
    if (!rawData) return { isComplex: false, value: "" };

    if (!isDynamic) {
        return { isComplex: false, value: rawData };
    }

    try {
        const parsed = JSON.parse(rawData);
        return {
            isComplex: true,
            default_value: parsed?.default_value || "",
            change_value: parsed?.change_value || "",
        };
    } catch {
        return { isComplex: false, value: "" };
    }
};