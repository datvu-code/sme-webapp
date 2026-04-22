import gql from 'graphql-tag';

export default gql`
query mktListPromotion($search: SearchPromotion, $page: Int!, $per_page: Int!) {
  mktListPromotion(search: $search, page: $page, per_page: $per_page) {
    id
    name
    type
    text_status
    color_status
    start_date
    cond_store_ids
    end_date
    code
    act_type_apply
    apply_mode
    status
    priority
    created_at
    updated_at
  }
}
`;
