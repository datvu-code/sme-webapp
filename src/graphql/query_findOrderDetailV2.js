import gql from "graphql-tag";

export default gql`
  query findOrderDetail($id: Int!, $context: String) {
    findOrderDetail(id: $id) {
      id
      connector_channel_code
      created_at
      updated_at
      update_time

      abnormal
      after_sale_type
      buyer_cancel_reason
      cancel_by
      cancel_reason
      logistic_fail
      sync_error

      sme_note
      source
      change_detail
      shipment_param_need_load
      shipment_param_payload {
        pickup {
          address_list {
            address_id
            address_flag
            address
            city
            district
            state
            time_slot_list {
              date
              time_text
              pickup_time_id
            }
          }
        }
      }

      is_auto_routing
      is_auto_gen_ref_id
      is_old_order
      is_paid
      is_kol

      loyalty_id
      loyalty_point
      loyalty_price
      loyalty_point_earn

      marketing_staff
      sales_person
      person_in_charge

      message_to_seller
      note

      utm
      currency_code

      order_at
      paid_at
      ship_expired_at
      tts_expired

      original_price
      paid_price
      total_discount

      payment_method
      payment_transaction_code

      paid_shipping_fee
      shipping_original_fee
      shipping_config_fee
      has_shipping_config_fee
      shipping_fee_gap
      shipping_fee_by
      shipping_discount_seller_fee
      shipping_discount_platform_fee
      shipping_fee_discount_from_3pl

      seller_discount_amount
      platform_discount
      promotion_platform_amount
      promotion_seller_amount
      seller_coin_cash_back

      related_order
      related_order_id

      ref_id
      ref_number
      ref_store_id

      store_id
      sme_id
      status

      attachments {
        source
        name
      }

      customer_id
      customer {
        id
        full_name
        phone
        phone_masked
        email
        birthdate
        sex
        is_new
        ref_id
        unified_id
        connector_channel_code
        created_at
        updated_at
        user_name
      }

      customerRecipientAddress {
        id
        full_name
        phone
        phone_masked
        full_address
        full_address_masked
        short_address
        city
        district
        district_code
        ward
        ward_code
        state
        state_code
        region
        town
        zip_code
        connector_channel_code
        created_at
        updated_at
        customer_id
        is_new
      }

      recipient_address_id
      p_delivery_method

      returnOrder {
        id
        ref_return_id
        buyer_videos
        images
        tracking_number
        return_reason
        return_reason_text
        return_type
        store_id
        order_id
        connector_channel_code
        refund_total

        returnWarehouseImport {
          import_images
          import_videos
          link_video
          import_note
          import_type
          reason_note
          sme_warehouse_id
          store_id
          type_return

          returnWarehouseImportItems {
            import_quantity
            return_quantity
            sme_variant_id
            sme_combo_variant_id
            return_item_id

            returnOrderItem {
              order_item_id
            }
          }
        }

        returnOrderItems {
          id
          order_id
          sme_variant_id
          return_quantity
          order_item_id

          orderItem {
            id
            product_name
            quantity_purchased
            variant_sku
            variant_name
            variant_image
            sc_product_id
            is_combo
            sme_variant_id

            comboItems {
              order_item_transaction_id
              purchased_quantity
              sme_variant_id
              order_item_id
            }
          }
        }
      }

      returnWarehouseImport {
        import_images
        import_videos
        link_video
        import_note
        import_type
        reason_note
        sme_warehouse_id
        store_id
        type_return

        returnWarehouseImportItems {
          import_quantity
          return_quantity
          sme_variant_id
          sme_combo_variant_id

          cancelOrderItem {
            id
          }

          returnOrderItem {
            order_item_id
          }
        }
      }

      orderItems {
        id
        order_item_transaction_id
        order_id
        created_at
        updated_at

        product_name
        variant_name
        variant_image
        variant_sku

        sc_product_id
        sc_variant_id
        sme_product_id
        sme_variant_id
        ref_product_id
        ref_variant_id

        ref_id
        original_price
        paid_price
        discount_seller_amount

        quantity_purchased
        is_gift
        is_combo

        show_link
        show_unlink
        show_remove_gift
        show_change_inventory_location

        gift_logic_source

        reason
        reason_detail

        warehouse_error_message
        warehouse_error_code
        warehouse_step

        list_expiry {
          date_expiry
          quantity
        }

        comboItems {
          id
          connector_channel_code
          order_item_id
          order_item_transaction_id
          purchased_quantity

          sme_id
          sme_variant_id
          store_id

          warehouse_error_code
          warehouse_error_message
          warehouse_last_action
          warehouse_step

          show_change_inventory_location

          list_expiry {
            date_expiry
            quantity
          }

          import_item {
            return_quantity
            import_quantity
          }
        }
      }

      orderPromotions {
        apply_to
        code
        discount_price
        discount_value
        end_date
        order_item_id
        promotion_id
        title
        type
      }

      logisticsPackages {
        id
        order_id

        system_package_number
        package_number
        pack_no

        pack_status
        pack_abnormal
        logistics_status

        has_logistic
        has_warehouse
        logo_logistic_provider
        logistic_provider_shop_id

        shipping_carrier
        shipping_service
        shipping_type

        package_weight
        package_length
        package_width
        package_height

        tracking_number

        sme_warehouse_id
        sc_warehouse_id

        need_create_outbound
        show_add_gift
        show_cancel_outbound
        show_auto_routing_sme_wh
        show_select_sme_wh

        shipping_rule_check
        logistic_provider_connected_id
        logistic_provider_error
        connector_channel_error

        provider_or_id
        provider_or_status
        provider_or_error
        fulfillment_provider_type
        fulfillment_provider_connected_id

        wh_export_code
        create_doc_status
        print_status
        wms_hold

        s3_document

        date_delivery_id
        date_delivery_shift
        date_pick_shift
        delivery_work_shift
        pick_shift_id
        pick_work_shift

        cod
        warehouse_bill_code
        packing_editable
        pending_editable
        station_id

        logisticProviderShop {
          shop_id
          created_at
        }

        logisticProviderLogs {
          id
          created_at
          sme_id
        }

        coShippingServiceAdds {
          price
          service
        }

        tags {
          id
          name
        }

        packHistory {
          id
          pack_name
          old_status
          pack_status
          created_at
          updated_at
        }

        logisticsTrackingInfo {
          id
          tracking_update_time
          description
          package_id
          created_at
          updated_at
        }
      }

      paymentTransactions {
        id
        amount
        bank_id
        bank_name
        created_at
        created_by_id
        created_by_name
        method_id
        method_name
        order_id
        payment_account_id
        payment_account_method_id
        payment_account_number
        payment_account_name
        payment_code
        payment_date
        payment_due_date
        payment_images
        payment_method
        payment_ref
        portal_code
        portal_id
        portal_name
        qr_code
        source
        status
        identifier
      }
    }
  }
`;