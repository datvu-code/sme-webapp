import React, { useEffect, useRef } from "react";

export function TextArea2({
  type = "text",
  rows = 10,
  value,
}) {
  const _refArea = useRef(null)
  return (
    <div className="form-group row" style={{ position: 'relative' }} >
      <div className='w-100' style={{ position: 'relative' }}>
        <textarea
          className="form-control"
          ref={_refArea}
          rows={rows}
          disabled
          value={value || ''}
          style={{ background: '#fff', scrollbarGutter: 'stable', border: "none" }}
        />
      </div>
    </div >
  );
}
