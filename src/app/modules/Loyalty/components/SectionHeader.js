import React from 'react';
import { Divider } from '@material-ui/core';

const SectionHeading = ({
    title,
    uppercase = false,
    showDivider = true,
    className = "",
    style = {},
    fontSize = 16,
    dividerStyle = {}
}) => {
    const headingStyle = {
        color: '#252525',
        fontSize: `${fontSize}px`,
        fontWeight: 500,
        ...style
    };

    const headingClassName = `${uppercase ? 'uppercase' : ''} ${className}`.trim();

    return (
        <>
            <h2 className={headingClassName} style={headingStyle}>
                {title}
            </h2>
            {showDivider && <Divider style={dividerStyle} />}
        </>
    );
};

export default SectionHeading;