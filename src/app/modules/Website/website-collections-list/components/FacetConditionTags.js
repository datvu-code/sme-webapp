import React from 'react';
import { TAG_COLORS } from '../../website-facets-list/helpers/facetColorHelper';

const getFacetColor = (facetId) => {
  // Convert string ID to number for color selection
  const numericId = facetId ? parseInt(facetId.replace(/\D/g, '')) || 0 : 0;
  return TAG_COLORS[numericId % TAG_COLORS.length];
};

const FacetConditionTags = ({ facetConditions = [] }) => {
  if (!facetConditions || facetConditions.length === 0) {
    return <span style={{ color: '#999' }}>/</span>;
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
      {facetConditions.map((condition, index) => {
        const facetColor = getFacetColor(condition.facetId);
        return condition.values.map((value, valueIndex) => (
          <span
            key={`${index}-${valueIndex}`}
            style={{
              backgroundColor: facetColor,
              color: 'white',
              padding: '8px 15px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 500,
              display: 'inline-block'
            }}
            title={`${condition.facetName}: ${value.name}`}
          >
            {condition.facetName} - {value.name}
          </span>
        ));
      })}
    </div>
  );
};

export default FacetConditionTags;
