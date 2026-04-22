import React from 'react';

export const SimplePagination = ({ page = 1, totalPage = 1, onPageChange = () => { } }) => {
    const canPrev = page > 1;
    const canNext = page < totalPage && totalPage > 0;

    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'end', padding: '16px 0' }}>
            <button className="btn btn-primary btn-sm mr-3" style={{ borderRadius: 6 }} disabled={!canPrev} onClick={() => onPageChange(1)}>
                &laquo;
            </button>

            <button className="btn btn-primary btn-sm mr-3" style={{ borderRadius: 6 }} disabled={!canPrev} onClick={() => onPageChange(page - 1)}>
                &lt;
            </button>

            <span className="mx-2 font-weight-bold">
                {page} / {Math.max(totalPage, 1)}
            </span>

            <button className="btn btn-primary btn-sm ml-3" style={{ borderRadius: 6 }} disabled={!canNext} onClick={() => onPageChange(page + 1)}>
                &gt;
            </button>

            <button className="btn btn-primary btn-sm ml-3" style={{ borderRadius: 6 }} disabled={!canNext} onClick={() => onPageChange(totalPage)}>
                &raquo;
            </button>
        </div>
    );
};
