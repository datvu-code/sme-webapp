import gql from 'graphql-tag';

export default gql`
query warehouse_bills($where_items: warehouse_bill_items_bool_exp, $limit: Int = 10, $offset: Int = 0, $where: warehouse_bills_bool_exp = {}, $order_by: [warehouse_bills_order_by!] = { updated_at: desc, code: asc }) {
    warehouse_bills(limit: $limit, offset: $offset, where: $where, order_by: $order_by) {
        code
        created_at
        created_by
        fee_items {
            id
            title
            value
            warehouse_bill_id
        }        
        created_by_email
        created_by_name
        completed_by_name
        canceled_by_name
        sme_purchase_order_id
        sme_warehouse_transfer_id
        processed_at
        approved_by_name
        id
        note
        order_code
        order_id
        protocol
        shipping_code
        sme_id
        sme_warehouse_id
        status
        type
        updated_at
        printed_date
        vat
        store_id
        total_quantity
        total_quantity_plan
        related_warehouse_bill_id
        warehouse {
            id
            is_default
            name
            sme_id
        }
        sme_brand {
            id
            is_default
            name
            sme_id
        }
        bill_items {
            id
            price
            quantity
            quantity_plan
            sme_id
            product_id
            discount_value
            discount_type
            variant_id
        }
        bill_items_aggregate (distinct_on: variant_id) {
          aggregate {
            count
          }
        }
    }
  warehouse_bills_aggregate(where: $where) {
    aggregate {
      count
    }
  }


  sc_stores (context: "order") {
    connector_channel_code
    name
    id
    status
  }
  op_connector_channels {
    code
    id
    logo_asset_id
    logo_asset_url
    name
  }
}



`;
