import React, { Fragment, memo, useEffect, useMemo } from 'react';
import { useQuery } from "@apollo/client";
import query_cfCountListFinanceOrder from '../../../../../graphql/query_cfCountListFinanceOrder';

const OrderCount = ({ whereCondition, status, childStatus }) => {
    const invoice_exported = useMemo(() => {
        // return !!status ? { invoice_status: +status } : {invoice_status: null}
        if(!status) return { invoice_statuses: []}
		if (status == 5 || status == 7) {
			return { invoice_statuses: [2,3,7]}
		} else if (status == 8) {
			return { invoice_statuses: [4]}
		} else if (status == 4) {
			return { invoice_statuses: [5, 6]}
		} else if (status == 1) {
			return { invoice_statuses: [1, 7]}
		} else if (status == 3) {
			return { invoice_statuses: [3, 8]}
		}
		return {invoice_statuses: [+status]}
    }, [status]);

    const need_export = useMemo(() => {
        if(status == 6) {
            return {
                inv_input_reference_type: 0,
                invoice_statuses: [1],
                inv_input_statuses: [2],
                inv_input_ref_status: null,
                inv_reference_type: null,

            };
        }
    }, [status])

    const need_adjust = useMemo(() => {
        if(status == 9) {
            return {
                invoice_statuses: [3],
                inv_input_statuses: [2],
                inv_input_reference_type: 2,
                inv_reference_type: 0
            };
        }
    }, [status])

    const need_replace = useMemo(() => {
        if(status == 10) {
            return {
                invoice_statuses: [3],
                inv_input_statuses: [2],
                inv_input_reference_type: 1,
                inv_reference_type: 0
            };
        }
    }, [status])

    const inv_input_status = useMemo(() => {
        try {
            return {
                inv_input_status: null,
                inv_input_ref_status: null,
                inv_input_statuses: null,
                inv_input_reference_type: null
            }
        } catch {
            return {
            }
        }
    }, [status])
    const inv_reference_type = useMemo(() => {
        if(!status || status == 4 || status == 8) {
            return {
                inv_reference_type: null
            }
        } else if(status == 7) {
            return {
                inv_reference_type: 1
            }
        } else if(status == 5) {
            return {
                inv_reference_type: 2
            }
        } else {
            return {
                inv_reference_type: 0
            }
        }
    }, [status])

    const sub_tab = useMemo(() => {
        if(childStatus == 'pending') {
            return {
                invoice_statuses: [2]
            }
        } else if(childStatus == 'approved') {
            return {
                invoice_statuses: [3]
            }
        } 

        if (childStatus == 'normal') {
            return {
                refund: 0
            }
        } else if (childStatus == 'returned') {
            return {
                refund: 1
            }
        } else if (childStatus == 'manual') {
            return {
                invoice_statuses: [8],
                refund: -1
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
				invoice_statuses: [7],
				has_invoice: null,
                has_vat: null,
			}
		} 

        if(childStatus == 'new') {
			return {
				inv_reference_type: 0
			}
		} else if(childStatus == 'adjust') {
			return {
				inv_reference_type: 2
			}
		} if(childStatus == 'replacement') {
			return {
				inv_reference_type: 1
			}
		} 

        if(childStatus == 'removed') {
			return {
				invoice_statuses: [6]
			}
		} else if(childStatus == 'cancelled') {
			return {
				invoice_statuses: [5]
			}
		}
        
        return {
            has_invoice: null,
            has_vat: null,
            refund: null,
        }
    }, [childStatus])
    
    const { data: dataOrderAggregate, loading: loadingOrderAggregate, refetch } = useQuery(query_cfCountListFinanceOrder, {
        variables: {
            ...whereCondition,
            ...invoice_exported,
            ...inv_input_status,
            ...inv_reference_type,
            ...sub_tab,
            ...need_replace,
            ...need_adjust,
            ...need_export
        },
        fetchPolicy: 'cache-and-network'
    });

    useEffect(() => {
        refetch()
    }, [whereCondition]);
    const total = dataOrderAggregate?.cfCountListFinanceOrder?.total
    return (
        <Fragment>
            {/* {refetch()} */}
            {`(${total || 0})`}
        </Fragment>
    )
};

export default memo(OrderCount);