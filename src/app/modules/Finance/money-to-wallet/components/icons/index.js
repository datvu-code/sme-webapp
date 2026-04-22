import React from 'react';

export const ReloadIcon = ({ onClick, style, className }) => {
    return (
        <svg onClick={onClick} style={style} className={className} width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15.02 5.86924C14.0441 4.89699 12.8022 4.23536 11.4508 3.9677C10.0995 3.70005 8.69918 3.83835 7.4263 4.36518C6.15343 4.89201 5.06496 5.78379 4.29804 6.92817C3.53113 8.07255 3.12008 9.41832 3.1167 10.7959" stroke="#727272" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" />
            <path d="M14.4583 2.29175L15.1517 5.10175C15.1836 5.2242 15.1904 5.35186 15.1716 5.47701C15.1527 5.60215 15.1087 5.72218 15.0422 5.82983C14.9757 5.93749 14.888 6.03053 14.7845 6.10333C14.681 6.17614 14.5638 6.2272 14.44 6.25342L11.63 6.95592" stroke="#727272" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M4.97998 14.131C5.9559 15.1035 7.19786 15.7654 8.54934 16.0332C9.90082 16.3011 11.3013 16.1628 12.5744 15.636C13.8474 15.1091 14.936 14.2172 15.703 13.0726C16.4699 11.9281 16.8809 10.5821 16.8841 9.20435" stroke="#727272" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" />
            <path d="M5.54174 17.7084L4.84841 14.8984C4.8166 14.7758 4.80996 14.6482 4.82888 14.523C4.8478 14.3979 4.89189 14.2779 4.95848 14.1702C5.02507 14.0626 5.11278 13.9696 5.21632 13.8968C5.31986 13.824 5.43708 13.7729 5.56091 13.7467L8.37007 13.0442" stroke="#727272" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
    )
}

export const AlertTriangleIcon = ({ onClick, style }) => {
    return (
        <svg onClick={onClick} style={style} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FF0000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" class="lucide lucide-alert-triangle"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>
    )
}