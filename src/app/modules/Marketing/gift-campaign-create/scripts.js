export const SCRIPT_GIFT_CAMPAIGN = {
    name: "name",  // Tên chương trình
    channel: "channel",  // Sàn
    store: "store",  // Gian hàng
    timeHappening: "timeHappening",  // Thời gian diễn ra
    minPrice: "minPrice", // Giá trị tối thiểu
    minProductQuantity: "minProductQuantity",  // Số lượng sản phẩm tối thiểu
    radio_single_1: "radio_single_1",  // Tặng quà theo đơn hàng: fixed - Tặng quà theo từng sản phẩm: multiple
    maxOfGift: "maxOfGift",  // Số lượng quà tặng tối đa
    gifts: "gifts",  // Quà tặng
    item_by_type: "item_by_type",  // Sản phẩm kho: 1 - Sản phẩm sàn: 2
    products: "products",  // list sản phẩm kho
    scProducts: "scProducts",  // list sản phẩm sàn
    check_product: "check_product",  // Chọn sản phẩm chính
    check_channel: "check_channel",  // Chọn sàn
    check_store: "check_store",  // Chọn cửa hàng
    check_timeHappening: "check_timeHappening",  // Chọn thời gian
    check_minPrice: "check_minPrice",  // Chọn giá trị tối thiểu
    check_minProductQuantity: "check_minProductQuantity",  // Chọn số lượng sản phẩm tối thiểu
    check_other: "check_other",  // Áp dụng đồng thời - ưu tiên
    check_1: "check_1",  // Tặng quà giống nhau - Tặng quà gấp bội
    check_crm_customer: "check_crm_customer",  // Chọn khách hàng
    crm_customer: "crm_customer",  // Khách hàng
}

export const fixed = 'fixed';
export const multiple2 = 'multiple2';
export const customer_tag = "_label";
export const type_crm = "type_crm";
export const ASSIGN = 'assign';
export const TAG = 'tag';

export class TemplateField {
    constructor(args) {
        this.required = !!args?.required ? args.required : false;
        this.disable = !!args?.disable ? args.disable : false;
        this.checkDisable = !!args?.checkDisable ? args.checkDisable : null;
        this.label = args?.label || '';
        this.placeholder = args?.placeholder || '';
    }

    setName(name) {
        this.name = name;
    }
}
