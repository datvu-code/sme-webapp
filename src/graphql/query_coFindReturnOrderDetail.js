import gql from "graphql-tag";
// đã check
export default gql`
  query coFindReturnOrderDetail($id: Int!) {
    coFindReturnOrderDetail(id: $id) { 
        # accepted_at
        buyer_videos
        connector_channel_code
        count_variant
        #created_at
        created_staff
        customer {
          birthdate
          connector_channel_code
          email
          full_name
          id
          is_new
          phone
          ref_id
          sex
          unified_id
        }
        customerRecipientAddress {
          created_at
          district
          district_code
          full_address
          full_name
          id
          is_new
          phone
          state
          state_code
          ward
          ward_code
        }
        customer_id
        #document_image
        height
        id
        images
        is_auto_gen_ref_id
        is_return_partial
        length
        logistic_status       
        # loyalty_point
        message_to_seller
        order {
          id
          ref_id
          paid_price
        }
        # order_at
        order_id
        p_delivery_method
        paid_shipping_fee
        # payment_account
        # payment_at
        # payment_method
        # platform_status
        # platform_status_text
        # process_sla
        process_status
        # processed_warehouse
        # processing_time
        recipient_address_id
        ref_return_id
        refund_status
        refund_total
        returnOrderItems {
          connector_channel_code
          # created_at
          id
          # importedItems: [ReturnWarehouseImportItem]
          item_price
          orderItem {
            id
            is_gift
          }
          # order_at
          order_id
          order_item_id
          original_price
          quantity
          ref_product_id
          ref_variant_id
          return_order_id
          return_quantity
          sc_variant_id
          sme_variant_id
          sme_variant_sku
        }
        # return_reason
        # return_reason_text
        return_type
        reverse_request_time
        s3_document
        # sales_person
        # send_back
        # sf_received_id
        shipping_carrier
        shipping_chosen_by
        shipping_discount_seller_fee
        # shipping_fee_by
        shipping_note
        shipping_original_fee
        shipping_fee_gap
        shipping_rule_check
        # shipping_tracking_number
        sme_note
        sme_reason_text
        sme_reason_type
        # sme_reason_updated_at
        sme_warehouse_id
        source
        status
        store_id
        tracking_number
        # transaction_code
        # updated_at
        utm
        # warehouse_import_note
        weight
        width
        logisticProvider{
          cod
          connector_channel_code
          created_at
          date_delivery_id
          date_delivery_shift
          date_pick_shift
          delivery_work_shift
          id
          logisticShippingServiceAdds {
            price
            service
          }
          logistic_provider_connected_id
          logistic_provider_error
          logistic_provider_shop_id
          logistic_provider_status
          logistics_status
          logistics_system
          p_delivery_method
          package_height
          package_length
          package_weight
          package_width
          pick_shift_id
          pick_work_shift
          ref_source_id
          s3_document
          shipping_carrier
          shipping_rule_check
          shipping_service
          shipping_type
          sme_id
          source_id
          source_type
          store_id
          tracking_number
          updated_at
          logisticProviderShop {
            active_authorization_id
            created_at
            id
            name
            providers_connected_id
            shop_id
            sme_id
            status
            updated_at
            weight
            
          }
          has_logistic
          logo_logistic_provider
        }
    }        
  }
`;