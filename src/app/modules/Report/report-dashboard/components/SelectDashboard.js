import React from "react";
import { Card, CardBody } from "../../../../../_metronic/_partials/controls";
import { useHistory } from 'react-router-dom'

const SelectDashboard = ({ currentDashboard }) => {
    const history = useHistory()
    return (
        <>
            <div className="row">
                <div className="col-3">
                    <Card>
                        <CardBody >
                            <div style={{ marginTop: 16, flexDirection: 'column', gap: 10 }} className="d-flex">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 234 142"
                                    fill="none"
                                    style={{ width: "100%", height: "auto", maxWidth: 320 }}
                                >
                                    <rect width="234" height="142" rx="8" fill="#F3F4F6" />
                                    <g clipPath="url(#clip0_10545_389746)">
                                        <rect x="16" y="12" width="32" height="7" rx="2" fill="white" />
                                        <rect x="16" y="25.875" width="32" height="7" rx="2" fill="white" />
                                        <rect x="16" y="39.75" width="32" height="7" rx="2" fill="white" />
                                        <rect x="16" y="53.625" width="32" height="7" rx="2" fill="white" />
                                        <rect x="16" y="67.5" width="32" height="7" rx="2" fill="white" />
                                        <rect x="16" y="109.125" width="32" height="7" rx="2" fill="white" />
                                        <rect x="16" y="123" width="32" height="7" rx="2" fill="white" />
                                    </g>

                                    <rect
                                        x="64.5784"
                                        y="75.5784"
                                        width="71.8431"
                                        height="53.8431"
                                        rx="1.7353"
                                        stroke="#1D4FD7"
                                        strokeWidth="1.15687"
                                        strokeLinecap="round"
                                        strokeDasharray="9.25 9.25"
                                    />
                                    <rect
                                        x="145.578"
                                        y="75.5784"
                                        width="71.8431"
                                        height="53.8431"
                                        rx="1.7353"
                                        stroke="#1D4FD7"
                                        strokeWidth="1.15687"
                                        strokeLinecap="round"
                                        strokeDasharray="9.25 9.25"
                                    />

                                    <path
                                        d="M64 16C64 13.7909 65.7909 12 68 12H133C135.209 12 137 13.7909 137 16V63C137 65.2091 135.209 67 133 67H68C65.7909 67 64 65.2091 64 63V16Z"
                                        fill="white"
                                    />
                                    <path
                                        d="M67.436 17.1553C67.436 16.206 68.2055 15.4365 69.1548 15.4365H103.53C104.479 15.4365 105.249 16.206 105.249 17.1553C105.249 18.1045 104.479 18.874 103.53 18.874H69.1548C68.2055 18.874 67.436 18.1045 67.436 17.1553Z"
                                        fill="#F3F4F6"
                                    />
                                    <rect x="67.436" y="22.3125" width="24.0625" height="6.875" rx="1.71875" fill="#F3F4F6" />

                                    <g clipPath="url(#clip1_10545_389746)">
                                        <path
                                            d="M70.9632 53.2811L69.8956 52.1535C69.0098 51.2181 67.436 51.845 67.436 53.1332V59.5585C67.436 60.3455 68.074 60.9834 68.8609 60.9834H134.761C135.548 60.9834 136.186 60.3455 136.186 59.5585V55.5214C136.186 56.2084 135.664 56.8041 134.987 56.9241C100.026 63.1249 110.065 49.3417 105.069 48.9951C104.403 48.9489 101.335 55.0944 100.237 53.2015L97.1955 45.9843C96.9976 45.5147 96.5376 45.2093 96.028 45.2093C95.4812 45.2093 94.9961 45.5602 94.8248 46.0795L93.4831 50.1477C93.0959 51.3217 91.4999 51.4795 90.8903 50.404L83.1612 36.7681C82.5879 35.7567 81.1099 35.8206 80.6259 36.8777L73.2935 52.8945C72.8732 53.8126 71.6575 54.0143 70.9632 53.2811Z"
                                            fill="url(#paint0_linear_10545_389746)"
                                        />
                                        <path
                                            d="M67.436 49.4179L71.2476 53.4271C71.7947 54.0025 72.7499 53.8438 73.0816 53.1223L80.7996 36.3309C81.1816 35.5 82.3434 35.4497 82.7957 36.2445L91.0964 50.8298C91.578 51.6762 92.835 51.5501 93.139 50.6249L94.7932 45.5899C95.1223 44.5883 96.5255 44.5514 96.9068 45.5343L99.6664 52.6483C99.9925 53.4891 101.127 53.6217 101.638 52.8787L104.091 49.3137C104.54 48.6624 105.502 48.6646 105.951 49.3153C108.211 52.5922 111.784 57.5459 112.745 57.5459C118.718 57.5459 129.718 57.5459 135.327 57.5459"
                                            stroke="#1D4FD7"
                                            strokeWidth="1.4249"
                                            strokeLinecap="round"
                                        />
                                    </g>

                                    <path
                                        d="M145 16C145 13.7909 146.791 12 149 12H214C216.209 12 218 13.7909 218 16V63C218 65.2091 216.209 67 214 67H149C146.791 67 145 65.2091 145 63V16Z"
                                        fill="white"
                                    />
                                    <path
                                        d="M148.439 17.1562C148.439 16.207 149.208 15.4375 150.158 15.4375H184.533C185.482 15.4375 186.251 16.207 186.251 17.1562C186.251 18.1055 185.482 18.875 184.533 18.875H150.158C149.208 18.875 148.439 18.1055 148.439 17.1562Z"
                                        fill="#F3F4F6"
                                    />

                                    <rect x="154.313" y="24.0312" width="6.89953" height="38.6374" rx="1.37991" fill="#1D4FD7" />
                                    <rect x="166.338" y="27.3447" width="6.89953" height="35.324" rx="1.37991" fill="#1D4FD7" />
                                    <rect x="178.364" y="27.3447" width="6.89953" height="35.324" rx="1.37991" fill="#1D4FD7" />
                                    <rect x="190.389" y="33.8857" width="6.89953" height="28.7825" rx="1.37991" fill="#1D4FD7" />
                                    <rect x="202.414" y="39.1191" width="6.89953" height="23.5493" rx="1.37991" fill="#1D4FD7" />

                                    {/* Small white rectangle (bottom left) */}
                                    <rect x="16" y="81" width="64" height="20" rx="4" fill="white" />

                                    {/* --- ADDED: blue circular background for the plus button (was missing) --- */}
                                    <circle cx="66" cy="90" r="12" fill="#1D4FD7" />

                                    {/* Plus icon (kept original path but changed fill to white so it sits on the blue circle) */}
                                    <path
                                        d="M65.9997 84.333C62.3197 84.333 59.333 87.3197 59.333 90.9997C59.333 94.6797 62.3197 97.6663 65.9997 97.6663C69.6797 97.6663 72.6663 94.6797 72.6663 90.9997C72.6663 87.3197 69.6797 84.333 65.9997 84.333ZM69.333 91.6663H66.6663V94.333H65.333V91.6663H62.6663V90.333H65.333V87.6663H66.6663V90.333H69.333V91.6663Z"
                                        fill="white"
                                    />

                                    <defs>
                                        <linearGradient
                                            id="paint0_linear_10545_389746"
                                            x1="105.289"
                                            y1="59.8617"
                                            x2="105.289"
                                            y2="27.0517"
                                            gradientUnits="userSpaceOnUse"
                                        >
                                            <stop stopColor="white" stopOpacity="0" />
                                            <stop offset="1" stopColor="#3C83F6" stopOpacity="0.5" />
                                        </linearGradient>
                                        <clipPath id="clip0_10545_389746">
                                            <rect width="31.7648" height="118" fill="white" transform="translate(16 12)" />
                                        </clipPath>
                                        <clipPath id="clip1_10545_389746">
                                            <rect width="68.75" height="28.5095" fill="white" transform="translate(67.436 34.3428)" />
                                        </clipPath>
                                    </defs>
                                </svg>
                                <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 4 }}>
                                    Tùy chỉnh bảng
                                </div>
                                <div style={{ color: "#555", fontSize: 12 }}>
                                    Bạn có thể tự tạo bảng riêng theo nhu cầu của mình, lựa chọn biểu đồ
                                    và chỉ số phù hợp mục tiêu.
                                </div>
                                <div className="d-flex justify-content-end">
                                    <button
                                        type="button"
                                        className="btn btn-outline-primary btn-elevate mr-2 d-flex align-items-center px-4 tw-text-xs"
                                        onClick={() => {
                                            history.push({
                                                pathname: '/report/dashboard/edit',
                                                state: {
                                                    currentDashboard: currentDashboard
                                                }
                                            })
                                        }}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-gear" viewBox="0 0 16 16">
                                            <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0" />
                                            <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z" />
                                        </svg>
                                        <span className="ml-2">Tuỳ chỉnh</span>
                                    </button>
                                </div>
                            </div>
                        </CardBody>
                    </Card>
                </div>
            </div>
        </>
    );
};

export default SelectDashboard;
