import React from 'react';

const ItemAction = ({ label, required = false, field, expandField, style }) => {
    return <div className="row pb-2m-0" style={style ? { minHeight: "66px" } : { marginBottom: 16 }}>
        <div className="col-2 d-flex align-items-center" style={style ? { paddingTop: "10px", height: "fit-content" } : {}}>
            {label}{!!required && <span className='text-danger' > *</span>}
        </div>
        <div className='col-4'>
            {field}
        </div>
        {!!expandField && <div className="col-2">{expandField}</div>}
    </div>
}

export default ItemAction