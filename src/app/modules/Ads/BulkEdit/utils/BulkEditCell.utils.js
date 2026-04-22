export const createOnChangeHandler = (onChange, fieldKey, allowString = false) => {
  return (e) => {
    let val = e.target.value;
    if (val === "" || val === null || val === undefined) {
      onChange(fieldKey, "");
      return;
    }

    // Bỏ số 0 ở đầu, nhưng giữ "0", "0.", "0.xxx" (số thập phân)
    if (val.length > 1 && val.startsWith("0") && val[1] !== ".") {
      val = val.replace(/^0+/, "") || "0";
    }

    if (allowString) {
      onChange(fieldKey, val);
    } else {
      const numVal = Number(val);
      if (!isNaN(numVal)) {
        onChange(fieldKey, numVal);
      }
    }
  };
};

export const createOnBlurHandler = (onChange, fieldKey, options = {}) => {
  const {
    min,
    max,
    allowEmpty = false,
    emptyValue = null, // null = giữ empty, number = set về giá trị đó
    roundToDecimal = null, // null = không làm tròn, number = số chữ số sau dấu phẩy
    unitBasedValidation = null, // function(unit) => { min, max }
    currentUnit = null, // cho unit-based validation
    onValidate = null, // callback(errorMessage) để set error, optional
  } = options;

  return (e) => {
    // Parse bỏ dấu phẩy nếu có (từ NumberFormat)
    const inputVal = e.target.value ? e.target.value.replace(/,/g, "") : "";
    
    // Xử lý empty
    if (inputVal === "" || inputVal === null || inputVal === undefined) {
      if (allowEmpty) {
        if (emptyValue !== null) {
          onChange(fieldKey, emptyValue);
        }
        if (onValidate) {
          onValidate(null); // Clear error
        }
        return;
      } else {
        // Không allowEmpty: validate và set error nếu có onValidate
        if (onValidate) {
          onValidate(`Giá trị không được để trống`);
        }
        return;
      }
    }


    const val = Number(inputVal);
    if (isNaN(val)) {
      if (onValidate) {
        onValidate(`Giá trị không hợp lệ`);
      }
      return;
    }

    // Làm tròn nếu cần
    let finalVal = val;
    if (roundToDecimal !== null) {
      finalVal = Math.round(val * Math.pow(10, roundToDecimal)) / Math.pow(10, roundToDecimal);
    }

    // Validate theo unit hoặc min/max cố định
    let finalMin = min;
    let finalMax = max;
    if (unitBasedValidation && currentUnit) {
      const unitValidation = unitBasedValidation(currentUnit);
      finalMin = unitValidation.min;
      finalMax = unitValidation.max;
    }

    // Validate và xử lý
    let errorMessage = null;
    
    // Helper function để format số: số lớn dùng toLocaleString, số nhỏ format bình thường
    const formatNumber = (num) => {
      return num >= 1000 ? num.toLocaleString('vi-VN') : num.toString();
    };
    
    if (finalVal < finalMin) {
      errorMessage = `Giá trị phải từ ${formatNumber(finalMin)} đến ${formatNumber(finalMax)}`;
    } else if (finalVal > finalMax) {
      errorMessage = `Giá trị không được vượt quá ${formatNumber(finalMax)}`;
    }

    // Luôn update giá trị đã làm tròn (nếu có)
    onChange(fieldKey, finalVal);
    
    // Set error nếu có onValidate callback
    if (onValidate) {
      onValidate(errorMessage); // errorMessage hoặc null
    }
  };
};

