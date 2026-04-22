import React from 'react';
import { useIntl } from 'react-intl';
import { useHistory } from 'react-router-dom';
import { Button } from 'react-bootstrap';

const ContentPageTitle = () => {
    const { formatMessage } = useIntl();
    const history = useHistory();

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 24px',
            backgroundColor: 'transparent',
            borderBottom: 'none'
        }}>
            <h3 style={{
                margin: 0,
                fontSize: '18px',
                fontWeight: 600,
                color: '#072835'
            }}>
                {formatMessage({ defaultMessage: "Trang nội dung" })}
            </h3>
            <Button
                variant="primary"
                size="sm"
                onClick={() => history.push('/website/content-page/create')}
                className="d-flex justify-content-center align-items-center"
                style={{ gap: '8px', cursor: 'pointer' }}
            >
                {formatMessage({ defaultMessage: "Tạo trang" })}
            </Button>
        </div>
    );
};

export default ContentPageTitle;
