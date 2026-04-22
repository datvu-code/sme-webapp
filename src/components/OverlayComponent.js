import { useEffect, useRef, useState } from "react";
import Overlay from "react-bootstrap/Overlay";

const OverlayComponent = ({ content, toggle, style }) => {
    const ref = useRef(null);
    const areaRef = useRef(null);
    const toggleRef = useRef(null);
    const [show, setShow] = useState(false);

    useEffect(() => {
        const clickEvent = (e) => {
            if (e.target) {
                if (!areaRef.current?.contains(e.target) && !toggleRef.current?.contains(e.target))
                    close();
            }
        };

        if (show)
            window.addEventListener("mousedown", clickEvent);
        return () => {
            window.removeEventListener("mousedown", clickEvent);
        };
    }, [show]);

    const handleClick = (event) => {
        if (!show) setShow(true)
        else close();
        event.stopPropagation()
        event.preventDefault()
    };

    const close = () => { // đóng popup không clear
        setShow(false)
    }

    return (
        <div ref={ref} className="d-flex">
            <div className="cursor-pointer mx-4"
                onClick={handleClick}
                ref={toggleRef}>
                {toggle}
            </div>
            <Overlay
                target={toggleRef.current}
                show={show}
                placement="bottom"
                container={ref}
                containerPadding={20}>
                {(props) => (
                    <div {...props}
                        ref={areaRef}
                        style={{ background: "#fff", position: "absolute", zIndex: 10, borderRadius: 4, boxShadow: "0px 0px 12px 0px rgba(82, 63, 105, 0.05)", marginTop: "32px", overflow: "hidden", ...style }}
                    >
                        {content}
                    </div>
                )}
            </Overlay>
        </div>)

}
export default OverlayComponent 
