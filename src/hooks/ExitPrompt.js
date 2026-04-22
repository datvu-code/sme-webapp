import { useState, useEffect } from 'react';

// const initBeforeUnLoad = (showExitPrompt) => {
//     window.onbeforeunload = (event) => {
//         if (showExitPrompt) {
//             const e = event || window.event;
//             e.preventDefault();
//             if (e) {
//                 e.returnValue = '';
//             }
//             return '';
//         }
//     };
// };
// https://dev.to/eons/detect-page-refresh-tab-close-and-route-change-with-react-router-v5-3pd
// Hook
export default function ExitPrompt() {
    // const [showExitPrompt, setShowExitPrompt] = useState(bool);
    useEffect(() => {
        const f = (e) => {
            e.preventDefault();
            e.returnValue = '';
        }
        window.addEventListener('beforeunload', f);

        return () => removeEventListener('beforeunload', f)
    }, []);

    return <></>
    // return [showExitPrompt, setShowExitPrompt];
}
