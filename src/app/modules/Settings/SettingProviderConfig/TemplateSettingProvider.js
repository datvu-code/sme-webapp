const TEMPLATE_PROVIDER_INVOICE = {
    'hoadon30s': {
        'format_code': {
            label: 'Mẫu hóa đơn',
            tooltip: 'Mẫu hóa đơn trên hệ thống hoadon30s',
            placeholder: 'Nhập mẫu hóa đơn',
            required: 'Vui lòng nhập mẫu hóa đơn',
        }
    },
    'me_invoice': {
        'format_code': {
            label: 'Mẫu hóa đơn',
            tooltip: 'Mẫu hóa đơn trên hệ thống MeInvoice',
            placeholder: 'Nhập mẫu hóa đơn',
            required: 'Vui lòng nhập mẫu hóa đơn',
        }
    }
}

const INVOICE_CATEGORY = [
    {
        value: "vat_invoice",
        label: 'Hóa đơn GTGT'
    },
    {
        value: "vat_invoice_pos",
        label: 'Hóa đơn GTGT khởi tạo từ máy tính tiền'
    }
]

const INVOICE_CATEGORY_BKAV = [
    {
        value: 1,
        label: 'Hóa đơn Giá trị gia tăng'
    },
    {
        value: 2,
        label: 'Hóa đơn bán hàng'
    },
    {
        value: 4,
        label: 'Hóa đơn bán hàng (dành cho Tổ chức, Cá nhân trong khu PTQ)'
    },
    {
        value: 5,
        label: 'Phiếu xuất kho & vận chuyển nội bộ'
    },
    {
        value: 6,
        label: 'Phiếu xuất kho gửi bán hàng đại lý'
    },
    
]


const INVOICE_TYPE_30S = [
    {
        value: 'with_tax_code',
        label: 'Hóa đơn có mã CQT'
    }
]

const INVOICE_TYPE_MEINVOICE = [
    {
        value: 'with_tax_code',
        label: 'Hóa đơn có mã CQT'
    }
]

const INTERGRATED_TYPE_MEINVOICE = [
    {
        value: 'immediate_issuance',
        label: 'Tích hợp phát hành luôn'
    }
]

const INTERGRATED_TYPE_30S = [
    {
        value: 'export_import',
        label: 'Tích hợp xuất nháp'
    },
    {
        value: 'immediate_issuance',
        label: 'Tích hợp phát hành luôn'
    }
]

const DISCOUNT_DISPLAY_OPTIONS = [
    {
        value: 0,
        label: 'Chiết khấu cùng dòng với hàng bán'
    },
    {
        value: 1,
        label: 'Chiết khấu tách dòng với hàng bán'
    },
];

const SIGNATURE_TYPE_MEINVOICE = [
    {
        value: 'HSM',
        label: 'Chữ ký số HSM'
    },
    {
        value: 'no_signature',
        label: 'Không ký số'
    }
]
const SIGNATURE_TYPE_30S = [
    {
        value: 'USB_TOKEN',
        label: 'Ký số trực tiếp qua USB TOKEN'
    },
    {
        value: 'HSM',
        label: 'Chữ ký số HSM'
    },
]

export { INVOICE_CATEGORY_BKAV, TEMPLATE_PROVIDER_INVOICE, INVOICE_TYPE_30S, INVOICE_TYPE_MEINVOICE, INTERGRATED_TYPE_MEINVOICE, INTERGRATED_TYPE_30S, SIGNATURE_TYPE_MEINVOICE, SIGNATURE_TYPE_30S, INVOICE_CATEGORY, DISCOUNT_DISPLAY_OPTIONS };