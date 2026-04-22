import React from 'react';
import { useIntl } from 'react-intl';
import { contentPageStatus } from '../helpers/contentPageStatus';

const StatusTag = ({ status }) => {
    const { formatMessage } = useIntl();
    const statusStyle = contentPageStatus.getStatusColor(status);
    const statusLabel = contentPageStatus.getStatusLabel(status, formatMessage);

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 12px',
            backgroundColor: statusStyle.backgroundColor,
            width: "fit-content",
            borderRadius: '6px'
        }}>
            <span
                style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: statusStyle.dotColor,
                    display: 'inline-block'
                }}
            />
            <span style={{ fontSize: '14px', color: statusStyle.color }}>
                {statusLabel}
            </span>
        </div>
    );
};

export default StatusTag;
