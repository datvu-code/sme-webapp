import React, { Fragment, memo, useEffect, useMemo } from "react";
import { useQuery } from "@apollo/client";
import query_cfCountListFinanceOrder from "../../../../../graphql/query_cfCountListFinanceOrder";

const OrderCount = ({ whereCondition, status, childStatus }) => {
	const invoice_exported = useMemo(() => {
		// return !!status ? { invoice_status: +status } : {invoice_status: null}
		let inv_input_statuses = null;
		if(!status) return {invoice_statuses: [], invoice_status: null, inv_input_statuses: null, inv_reference_type: null}
		switch(+status) {
			case 1: 
				inv_input_statuses = [0];
                break;
			case 2:
				inv_input_statuses = [1, 3];
                break;
			case 3:
				inv_input_statuses = [2];
                break;
			case 4:
				inv_input_statuses = [4];
                break;
			case 5:
				inv_input_statuses = [1,2,3];
                break;
			case 7:
				inv_input_statuses = [1,2,3];
                break;
			case 8:
				inv_input_statuses = [5];
                break;
			default: 
				inv_input_statuses = null;
		}
		return {
			invoice_statuses: [],
			invoice_status: null,
			inv_input_statuses: inv_input_statuses,
			inv_reference_type: null
		};
	}, [status]);
	
	const inv_input_reference_type = useMemo(() => {
		if(!status || status == 4 ||  status == 8) {
			return {
				inv_input_reference_type: null
			}
		} else if(status == 7) {
			return {
				inv_input_reference_type: 1
			}
		} else if(status == 5) {
			return {
				inv_input_reference_type: 2
			}
		} else {
			return {
				inv_input_reference_type: 0
			}
		}
	}, [status])

	const sub_tab = useMemo(() => {
		if(childStatus == 'pending') {
			return {
				inv_input_statuses: [1],
				invoice_status: null
			}
		} else if(childStatus == 'approved') {
			return {
				inv_input_statuses: [2],
				invoice_status: null
			}
		}

		if (childStatus == 'normal') {
			return {
				refund: 0
			}
		} else if (childStatus == 'returned-input') {
            return {
                refund: 1,
				invoice_status: null,
                invoice_statuses: [1,2],
            }
        } else if (childStatus == 'returned') {
			return {
				refund: 1,
				invoice_status: null,
				invoice_statuses: [3],
				inv_reference_type: 0
			}
		}

		if (childStatus == 'not_has_vat') {
			return {
				has_vat: 0,
				has_invoice: null
			};
		} else if (childStatus == 'has_vat') {
			return {
				has_vat: 1,
				has_invoice: null
			};
		} else if(childStatus == 'need_update_info') {
			return {
				has_invoice: 1,
				has_vat: null,
			}
		} else if(childStatus == 'error') {
			return {
				inv_input_statuses: [3],
				invoice_status: null,
				has_invoice: null,
				has_vat: null,
			}
		} 

		if(childStatus == 'waiting') {
			return {
				inv_input_statuses: [1],
				invoice_status: null,
			}
		} 

		if(childStatus == 'new') {
			return {
				inv_input_reference_type: 0
			}
		} else if(childStatus == 'adjust') {
			return {
				inv_input_reference_type: 2
			}
		} if(childStatus == 'replacement') {
			return {
				inv_input_reference_type: 1
			}
		} 

		if(childStatus == 'cancelled') {
			return {
				inv_input_statuses: [4],
				invoice_status: null
			}
		}
		
		return {
			has_invoice: null,
			has_vat: null,
			refund: null,
			invoice_status: null
		}
	}, [childStatus])

	const { data: dataOrderAggregate, loading: loadingOrderAggregate, refetch } = useQuery(query_cfCountListFinanceOrder, {
		variables: {
			...whereCondition,
			...invoice_exported,
			...inv_input_reference_type,
            ...sub_tab
		},
		fetchPolicy: "cache-and-network",
	});

	useEffect(() => {
		refetch();
	}, [whereCondition]);
	const total = dataOrderAggregate?.cfCountListFinanceOrder?.total;
	return (
		<Fragment>
			{/* {refetch()} */}
			{`(${total || 0})`}
		</Fragment>
	);
};

export default memo(OrderCount);
