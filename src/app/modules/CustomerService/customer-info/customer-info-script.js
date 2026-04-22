export const CUSTOMER_INFO_SCRIPT = {
  // section info identifier
  name: 'name', //Họ tên đầy đủ
  phone: 'phone', //Số điện thoại
  email: 'email', //Email
  personal_id_code: 'personal_id_code', // CCCD
  global_fb_id: 'global_fb_id', // Facebook
  tax_code: 'tax_code', // Mã số thuế
  // Số điện thoại phụ

  // section info customer
  sex: 'sex', //Giới tính
  birthday: 'birthday', //Ngày sinh
  marital_status: 'marital_status', // Tình trạng hôn nhân

  //section info address
  is_new: 'is_new', //Địa chỉ mới
  province_code: 'province_code', // Tỉnh/Thành phố
  district_code: 'district_code', // Quận/Huyện
  ward_code: 'ward_code', // Phường/Xã
  address: 'address', // Chi tiết

  // section other info
  is_blacklist: 'is_blacklist', // Danh sách đen  ???
  status: 'status', // Trạng thái khách hàng   ???
  assigned_staff: 'assigned_staff', // Nhân viên phụ trách
  note: 'note', // Ghi chú
  tags: 'tags', // Tag
  connector_channel_code: 'connector_channel_code', // Kênh bán
  list_store_id: 'list_store_id', // Gian hàng
  ref_customer_id: 'ref_customer_id', //Mã tham chiếu
  seller_username: 'seller_username', // Tên tài khoản

}

export class TemplateField {
  constructor(args) {
    this.required = !!args?.required ? args.required : false; //
    this.disable = !!args?.disable ? args.disable : false;
    this.checkDisable = !!args?.checkDisable ? args.checkDisable : null;
    this.label = args?.label || "";
    this.placeholder = args?.placeholder || "";
  }

  setName(name) {
    this.name = name;
  }
}

