import dayjs from "dayjs";

export const presetRanges = [
    {
        label: "Hôm nay",
        value: "today",
        range: [
            String(dayjs().startOf("day").unix()),    // Unix timestamp as string
            String(dayjs().endOf("day").unix()),      // Unix timestamp as string
        ],
    },
    {
        label: "Hôm qua",
        value: "yesterday",
        range: [
            String(dayjs().subtract(1, "day").startOf("day").unix()),
            String(dayjs().subtract(1, "day").endOf("day").unix()),
        ],
    },
    {
        label: "Tuần này",
        value: "this_week",
        range: [
            String(dayjs().startOf("week").unix()),
            String(dayjs().endOf("week").unix()),
        ]
    },
    {
        label: "Tuần trước",
        value: "last_week",
        range: [
            String(dayjs().subtract(1, "week").startOf("week").unix()),
            String(dayjs().subtract(1, "week").endOf("week").unix()),
        ]
    },
    {
        label: "Tháng này",
        value: "this_month",
        range: [
            String(dayjs().startOf("month").unix()),
            String(dayjs().endOf("month").unix()),
        ]
    },
    {
        label: "Tháng trước",
        value: "last_month",
        range: [
            String(dayjs().subtract(1, "month").startOf("month").unix()),
            String(dayjs().subtract(1, "month").endOf("month").unix()),
        ]
    },
];