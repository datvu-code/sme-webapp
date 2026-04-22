export const CONFIG_SHIPPING_SCRIPT = {
    id: 'id',
    list_store_id: 'list_store_id',
    shipping_config_fee: 'shipping_config_fee',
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