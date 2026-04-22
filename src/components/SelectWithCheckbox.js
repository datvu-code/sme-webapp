import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useIntl } from 'react-intl';

/**
 * only multi-select
 * @param {*} options: array {label, value,...etc} 
 * @param {*} value: {label, value,...etc} 
 * @param {*} label: string
 * @param {*} placeholder: string
 * @param {*} onChange: (values) => {}
 * @param {*} styles: {menu, controller, label}
 * @param {*} actionSelecAll: boolean: has option All or not
 * @param {*} renderOptionMenu: boolean: (optionm index) => Element
 * @param {*} clearable: boolean
 * @returns 
 */
const SelectWithCheckbox = ({
    options = demo,
    values = demo,
    name,
    label = '',
    placeholder = '',
    onChange = (values) => { },
    styles = {},
    actionSelecAll = true,
    renderOptionMenu = (option, index) => { },
    clearable = true
}) => {
    const [openMenu, setOpenMenu] = useState(false)
    const { formatMessage } = useIntl();
    const [search, setSearch] = useState('')
    const refController = useRef(null);
    const refMenu = useRef(null);
    const _options = useMemo(() => {
        return options
    }, [options])

    const _onChange = (values) => {
        onChange([...values])
    }

    useEffect(() => {
        const clickEvent = (e) => {
            if (e.target && !!refMenu?.current && !!refController.current) {
                if (!refMenu.current?.contains(e.target) && !refController.current?.contains(e.target)) {
                    refController.current.style.border = "1px solid #e4e6ef"
                    refController.current.style.boxShadow = "0 0 0 0 transparent"
                    refController.current.style.borderRadius = "0"
                    setOpenMenu(false);
                    setSearch("")
                }
            }
        };
        window.addEventListener("mousedown", clickEvent);
        return () => {
            window.removeEventListener("mousedown", clickEvent);
        };
    }, [refMenu, refController]);

    const isSelectedAll = useMemo(() => {
        if (!options?.length) return false;
        if (options?.length != values.length) return false;
        return options.every(o => !!values.some(_ => o?.value == _?.value))
    }, [values, options])

    const renderOption = useCallback((option, index) => {
        return renderOptionMenu(option, index) || option?.label
    }, [renderOptionMenu])

    return (
        <div>
            <div className='d-flex' style={{ width: "100%" }}>
                {label && <label style={{ ...(!!styles?.label ? styles?.label : {}) }}>{label}</label>}
                <div style={{ position: "relative", width: "100%" }}>
                    <div style={{
                        border: "1px solid #e4e6ef", display: "flex", alignItems: "center", width: "100%", cursor: 'pointer',
                        ...(!!styles?.controller ? styles?.controller : {})
                    }}
                        onClick={() => { setOpenMenu(true) }}
                        onFocus={(e) => {
                            e.currentTarget.style.border = "1px solid #2684FF"
                            e.currentTarget.style.boxShadow = "0 0 0 1px #2684FF"
                            e.currentTarget.style.borderRadius = "4px"
                        }}
                        // onBlur={(e) => {
                        //     e.currentTarget.style.border = "1px solid #e4e6ef"
                        //     e.currentTarget.style.boxShadow = "0 0 0 0 transparent"
                        //     e.currentTarget.style.borderRadius = "0"
                        // }}
                        className='controllerSelectWithCheckbox'
                        ref={refController}
                    >
                        <div style={{ display: "flex", width: "100%", padding: "4px 8px", flexWrap: "wrap", gap: "4px" }}>
                            {values?.map((value, idx) => {
                                return <div key={idx} style={{ flex: "none", color: "#fff", borderRadius: "6px", display: "flex", alignItems: "center", height: "28px" }} className='bg-primary py-1 px-2'>
                                    {value?.label}
                                    <div style={{ width: "32px", height: "20px", paddingLeft: "8px", flex: "none", display: "flex", alignItems: "center", justifyContent: "center" }}
                                        onClick={(e) => { e.stopPropagation(); e.preventDefault(); _onChange(values?.filter(v => v?.value != value?.value)) }}>
                                        <Xs />
                                    </div>
                                </div>
                            })}
                            {(values?.length && openMenu || !values?.length) &&
                                <input placeholder={values?.length ? "" : placeholder}
                                    value={search}
                                    style={{ border: "0px", outline: 0, background: 'transparent' }}
                                    onChange={(e) => { setSearch(e.currentTarget.value) }} />}
                        </div>
                        {!openMenu && !!values?.length &&
                            <div style={{ width: "36px", height: "36px", padding: "8px", flex: "none" }} onClick={(e) => { e.preventDefault(); e.stopPropagation(); _onChange([]) }}>
                                <X />
                            </div>}
                        <div style={{ width: "1px", background: "#e4e6ef", height: "20px", flex: "none" }} />
                        <div style={{ width: "36px", height: "36px", padding: "8px", flex: "none" }}>
                            <V />
                        </div>
                    </div>
                    {openMenu &&
                        <div className='selectWithCheckBox-menu'
                            ref={refMenu}
                            style={{
                                position: "absolute",
                                top: "100%",
                                width: "100%",
                                padding: actionSelecAll ? "0 0 8px 0" : "8px 0",
                                zIndex: 20,
                                background: "#fff",
                                boxShadow: "0 0 0 1px hsla(0,0%,0%,0.1),0 4px 11px hsla(0,0%,0%,0.1)",
                                margin: "8px 0",
                                borderRadius: "4px",
                                ...(!!styles?.menu ? styles?.menu : {})
                            }}
                        >
                            {actionSelecAll &&
                                <div style={{ padding: "8px", cursor: "pointer", borderBottom: "1px solid #e4e6ef" }}>
                                    <label className="checkbox checkbox-primary">
                                        <input
                                            type="checkbox"
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                if (e.currentTarget.checked) {
                                                    _onChange([...options])
                                                }
                                                else _onChange([])
                                            }}
                                            checked={isSelectedAll}
                                        />
                                        <span></span>
                                        &ensp;{formatMessage({ defaultMessage: "Tất cả" })}
                                    </label>
                                </div>}
                            <div style={{
                                maxHeight: "175px",
                                overflow: 'auto',
                            }}>
                                {_options?.filter(_ => {
                                    if (!search) return true;
                                    return !!_?.label?.toLowerCase()?.includes(search.toLowerCase())
                                })?.map((option, idx) => {
                                    return <div key={idx} style={{ padding: "8px 10px", cursor: "pointer" }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = "#f3f3f3"
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = "#fff"
                                        }}
                                    >
                                        <label className="checkbox checkbox-primary">
                                            <input
                                                type="checkbox"
                                                onChange={(e) => {
                                                    e.stopPropagation();
                                                    if (e.currentTarget.checked) {
                                                        _onChange([...values, option])
                                                    }
                                                    else {
                                                        _onChange(values.filter(_ => _?.value != option?.value))
                                                    }
                                                }}
                                                checked={values.some(_ => _?.value == option?.value)}
                                            />
                                            <span></span>
                                            &ensp;{renderOption(option, idx)}
                                        </label>
                                    </div>
                                })}
                            </div>
                        </div>}
                </div>
            </div>
        </div>
    )
}

const Xs = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-x" viewBox="0 0 16 16">
    <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
</svg>
const X = () => <svg height="20" width="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false" class="css-6q0nyr-Svg"><path d="M14.348 14.849c-0.469 0.469-1.229 0.469-1.697 0l-2.651-3.030-2.651 3.029c-0.469 0.469-1.229 0.469-1.697 0-0.469-0.469-0.469-1.229 0-1.697l2.758-3.15-2.759-3.152c-0.469-0.469-0.469-1.228 0-1.697s1.228-0.469 1.697 0l2.652 3.031 2.651-3.031c0.469-0.469 1.228-0.469 1.697 0s0.469 1.229 0 1.697l-2.758 3.152 2.758 3.15c0.469 0.469 0.469 1.229 0 1.698z"></path></svg>
const V = () => <svg height="20" width="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
    <path d="M4.516 7.548c0.436-0.446 1.043-0.481 1.576 0l3.908 3.747 3.908-3.747c0.533-0.481 1.141-0.446 1.574 0 0.436 0.445 0.408 1.197 0 1.615-0.406 0.418-4.695 4.502-4.695 4.502-0.217 0.223-0.502 0.335-0.787 0.335s-0.57-0.112-0.789-0.335c0 0-4.287-4.084-4.695-4.502s-0.436-1.17 0-1.615z"></path>
</svg>
const demo = [
    {
        "value": 698,
        "label": "Kho 4 Hà Nam"
    },
    {
        "value": 622,
        "label": "Kho mặc định"
    },
    {
        "value": 625,
        "label": "Kho 2 Hoàng Mai"
    },
    {
        "value": 773,
        "label": "Nguyễn Khánh Thiện"
    },
    {
        "value": 721,
        "label": "Kho Quảng Test"
    },
    {
        "value": 686,
        "label": "Kho 3 Thành phố HCM"
    }
]
export default SelectWithCheckbox