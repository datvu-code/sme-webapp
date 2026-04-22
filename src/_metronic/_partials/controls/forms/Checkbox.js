import React from "react";

export function Checkbox({ notAllow = null, isSelected, onChange, children, disabled, title, size = 'checkbox-lg', radio = false }) {
  return (
    <>
      <input type="checkbox" style={{ display: "none" }} />
      <label className={`checkbox checkbox-single ${size} ${notAllow ? 'notAllow' : ''}`}>
        <input type="checkbox" checked={isSelected} onChange={onChange} disabled={disabled} />
        {children}
        <span style={radio ? { borderRadius: "100px", border: "1px solid #ddd" } : {}}></span>
        &ensp;{title}
      </label>
    </>
  );
}

export function Checkbox3Status({ notAllow = null, isSelected, onChange, children, disabled, title, size = 'checkbox-lg', radio = false }) {
  return (
    <>
      <input type="checkbox" style={{ display: "none" }} />
      <label className={`checkbox ${isSelected == 1 ? "checkbox-pending" : ""} checkbox-single ${size} ${notAllow ? 'notAllow' : ''}`}>
        <input type="checkbox" checked={!!isSelected} onChange={onChange} disabled={disabled} />
        {children}
        <span style={radio ? { borderRadius: "100px", border: "1px solid #ddd" } : {}}></span>
        &ensp;{title}
      </label>
    </>
  );
}
