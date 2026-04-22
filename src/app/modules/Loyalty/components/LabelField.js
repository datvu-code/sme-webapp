import React from 'react';

const LabelField = ({ children, required = false, className = '', noBottom = false, fontSize = 14, ...props }) => {
    return (
        <label
            className={`d-block ${noBottom ? 'mb-0' : 'mb-2'} ${className}`}
            style={{ fontSize: `${fontSize}px` }}
            {...props}
        >
            {children}
            <span style={{ color: 'red', fontSize: '16px', marginLeft: '4px', visibility: `${required ? 'visible' : 'hidden'}` }}>*</span>
        </label>
    );
};

export default LabelField;
