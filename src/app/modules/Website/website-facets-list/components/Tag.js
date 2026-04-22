import React, { useState } from 'react';
import { getFacetColor } from '../helpers/facetColorHelper';

const Tag = ({
    text,
    backgroundColor,
    color = 'black',
    onClick,
    style = {}
}) => {
    const defaultStyle = {
        backgroundColor,
        color,
        padding: '6px 12px',
        borderRadius: '16px',
        fontSize: '14px',
        fontWeight: 500,
        ...(onClick && {
            cursor: 'pointer',
            userSelect: 'none'
        }),
        ...style
    };

    return (
        <span
            onClick={onClick}
            style={defaultStyle}
        >
            {text}
        </span>
    );
};

export const TagList = ({ values, itemId }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const facetColor = getFacetColor(itemId);
    const visibleTags = isExpanded ? values : values.slice(0, 3);
    const remainingCount = values.length - 3;

    const toggleExpand = () => {
        setIsExpanded(prev => !prev);
    };

    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            {visibleTags.map((tag, index) => (
                <Tag
                    key={tag.id || index}
                    text={tag.name || tag.code}
                    backgroundColor={facetColor}
                    color="white"
                />
            ))}
            {!isExpanded && remainingCount > 0 && (
                <Tag
                    text={`+ ${remainingCount}`}
                    backgroundColor="#E5E5EA"
                    color="#072835"
                    onClick={toggleExpand}
                />
            )}
            {isExpanded && remainingCount > 0 && (
                <Tag
                    text={<i className="fas fa-minus" style={{ fontSize: '8px', transform: 'scaleX(1.5)', color: '#000000' }}></i>}
                    backgroundColor="#E5E5EA"
                    color="#072835"
                    onClick={toggleExpand}
                />
            )}
        </div>
    );
};

export default Tag;
