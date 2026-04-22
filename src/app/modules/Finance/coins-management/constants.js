import { defineMessages } from "react-intl";
import React from "react";

const defineTextTime = defineMessages({
    transaction_time: {
        defaultMessage: 'Ngày phát sinh giao dịch',
    },
});

const optionsSearchByTimes = [
    {
        value: 'transaction_time',
        label: defineTextTime.transaction_time,
    },
];

const optionsTransactionType = [
    {
        value: 1,
        label: 'Nhận',
    },
    {
        value: 2,
        label: 'Chi',
    },
];

const optionsType = [
    {
        value: 1,
        label: "Xu của shop đã nạp",
    },
    {
        value: 2,
        label: "Xu từ Shopee",
    },
    {
        value: 3,
        label: "Phần thưởng từ nhiệm vụ người bán",
    },
    {
        value: 4,
        label: "Livestream",
    },
    {
        value: 5,
        label: "Giải thưởng của shop",
    },
    {
        value: 6,
        label: "Xu thưởng đánh giá",
    },
    {
        value: 7,
        label: "Video",
    },
];


export { optionsSearchByTimes, optionsType, optionsTransactionType};