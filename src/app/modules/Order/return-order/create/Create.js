import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { initializeOrderReturnedValues } from '../order/order-returned-helper';
import OrderReturned from '../order/OrderReturned';
import { useOrderReturnedContext } from '../order/OrderReturnedContext';
import { ORDER_RETURNED_SCRIPT } from '../order/order-returned-script';

const Create = () => {
    const user = useSelector(state => state.auth.user)
    const location = useLocation()
    const { onConfirmSelectOrder } = useOrderReturnedContext()
    const order_id = location.state?.order_id
    const [initValues, setInitValues] = useState({})
    useEffect(() => {
        const init = initializeOrderReturnedValues(user)
        if (order_id) {
            onConfirmSelectOrder(order_id, setInitValues, init, (key, value) => { })
        }
        else {
            setInitValues(init)
        }
    }, [user, order_id])

    return (
        <OrderReturned initValues={{...initValues, [ORDER_RETURNED_SCRIPT.recalculate_fee]: true}} />
    )
}

export default Create