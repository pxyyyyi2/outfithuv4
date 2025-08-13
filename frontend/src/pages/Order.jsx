import React, { useContext, useEffect, useState } from 'react'
import Title from '../component/Title'
import { shopDataContext } from '../context/ShopContext'
import { authDataContext } from '../context/authContext'
import axios from 'axios'
import { toast } from 'react-toastify'

function Order() {
    const [orderData, setOrderData] = useState([])
    const [trackingData, setTrackingData] = useState(null)
    const [showTracking, setShowTracking] = useState(false)
    const [showCancelModal, setShowCancelModal] = useState(false)
    const [showReturnModal, setShowReturnModal] = useState(false)
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [cancelReason, setCancelReason] = useState('')
    const [returnReason, setReturnReason] = useState('')
    
    const { currency } = useContext(shopDataContext)
    const { serverUrl } = useContext(authDataContext)

    const loadOrderData = async () => {
        try {
            const result = await axios.post(serverUrl + '/api/order/userorder', {}, { withCredentials: true })
            if (result.data) {
                setOrderData(result.data.reverse())
            }
        } catch (error) {
            console.log(error)
            toast.error("Failed to load orders")
        }
    }

    const handleTrackOrder = async (orderId) => {
        try {
            const result = await axios.post(serverUrl + '/api/order/track', { orderId }, { withCredentials: true })
            if (result.data) {
                setTrackingData(result.data)
                setShowTracking(true)
            }
        } catch (error) {
            console.log(error)
            toast.error("Failed to track order")
        }
    }

    const handleCancelOrder = async () => {
        try {
            const result = await axios.post(
                serverUrl + '/api/order/cancel',
                { orderId: selectedOrder._id, reason: cancelReason },
                { withCredentials: true }
            )
            if (result.data) {
                toast.success(result.data.message)
                setShowCancelModal(false)
                setCancelReason('')
                loadOrderData() // Reload orders
            }
        } catch (error) {
            console.log(error)
            toast.error(error.response?.data?.message || "Failed to cancel order")
        }
    }

    const handleReturnOrder = async () => {
        try {
            const result = await axios.post(
                serverUrl + '/api/order/return',
                { orderId: selectedOrder._id, reason: returnReason },
                { withCredentials: true }
            )
            if (result.data) {
                toast.success(result.data.message)
                setShowReturnModal(false)
                setReturnReason('')
                loadOrderData() // Reload orders
            }
        } catch (error) {
            console.log(error)
            toast.error(error.response?.data?.message || "Failed to return order")
        }
    }

    const canCancelOrder = (order) => {
        return order.status === "Order Placed" || order.status === "Processing"
    }

    const canReturnOrder = (order) => {
        return order.status === "Delivered"
    }

    useEffect(() => {
        loadOrderData()
    }, [])

    return (
        <div className='w-[99vw] min-h-[100vh] p-[20px] pb-[150px] overflow-hidden bg-gradient-to-l from-[#141414] to-[#0c2025]'>
            <div className='h-[8%] w-[100%] text-center mt-[80px]'>
                <Title text1={'MY'} text2={'ORDER'} />
            </div>
            
            <div className='w-[100%] h-[92%] flex flex-col gap-[20px]'>
                {orderData.map((order, index) => (
                    <div key={index} className='w-[100%] border-t border-b'>
                        <div className='w-[100%] bg-[#51808048] py-[10px] px-[20px] rounded-2xl mb-4'>
                            <div className='flex justify-between items-center mb-4'>
                                <div>
                                    <p className='text-[#f3f9fc] text-lg'>Order ID: {order._id}</p>
                                    <p className='text-[#aaf4e7] text-sm'>Date: {new Date(order.date).toDateString()}</p>
                                </div>
                                <div className='flex items-center gap-2'>
                                    <p className='min-w-2 h-2 rounded-full bg-green-500'></p>
                                    <p className='text-[#f3f9fc]'>{order.status}</p>
                                </div>
                            </div>
                            
                            {/* Order Items */}
                            <div className='space-y-4 mb-4'>
                                {order.items.map((item, itemIndex) => (
                                    <div key={itemIndex} className='flex items-start gap-6'>
                                        <img src={item.image1} alt="" className='w-[80px] h-[80px] rounded-md' />
                                        <div className='flex-1'>
                                            <p className='text-[#f3f9fc] text-lg'>{item.name}</p>
                                            <div className='flex gap-4 text-[#aaf4e7] text-sm'>
                                                <p>{currency} {item.price}</p>
                                                <p>Qty: {item.quantity}</p>
                                                <p>Size: {item.size}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            
                            <div className='border-t pt-4'>
                                <div className='flex justify-between items-center mb-4'>
                                    <div>
                                        <p className='text-[#aaf4e7]'>Total Amount: <span className='text-[#f3f9fc]'>{currency} {order.amount}</span></p>
                                        <p className='text-[#aaf4e7]'>Payment Method: <span className='text-[#f3f9fc]'>{order.paymentMethod}</span></p>
                                    </div>
                                </div>
                                
                                {/* Action Buttons */}
                                <div className='flex gap-3 flex-wrap'>
                                    <button 
                                        className='px-4 py-2 rounded-md bg-[#101919] text-[#f3f9fc] text-sm hover:bg-[#1a2525] transition-colors'
                                        onClick={() => handleTrackOrder(order._id)}
                                    >
                                        Track Order
                                    </button>
                                    
                                    {canCancelOrder(order) && (
                                        <button 
                                            className='px-4 py-2 rounded-md bg-red-600 text-white text-sm hover:bg-red-700 transition-colors'
                                            onClick={() => {
                                                setSelectedOrder(order)
                                                setShowCancelModal(true)
                                            }}
                                        >
                                            Cancel Order
                                        </button>
                                    )}
                                    
                                    {canReturnOrder(order) && (
                                        <button 
                                            className='px-4 py-2 rounded-md bg-yellow-600 text-white text-sm hover:bg-yellow-700 transition-colors'
                                            onClick={() => {
                                                setSelectedOrder(order)
                                                setShowReturnModal(true)
                                            }}
                                        >
                                            Return Order
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Tracking Modal */}
            {showTracking && trackingData && (
                <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
                    <div className='bg-[#1a2525] p-6 rounded-lg max-w-md w-full mx-4 max-h-[80vh] overflow-y-auto'>
                        <div className='flex justify-between items-center mb-4'>
                            <h2 className='text-xl font-bold text-[#f3f9fc]'>Order Tracking</h2>
                            <button 
                                onClick={() => setShowTracking(false)}
                                className='text-[#f3f9fc] hover:text-red-400'
                            >
                                ✕
                            </button>
                        </div>
                        
                        <div className='mb-4'>
                            <p className='text-[#aaf4e7]'>Order ID: <span className='text-[#f3f9fc]'>{trackingData.orderId}</span></p>
                            <p className='text-[#aaf4e7]'>Current Status: <span className='text-[#f3f9fc]'>{trackingData.currentStatus}</span></p>
                            {trackingData.estimatedDelivery && (
                                <p className='text-[#aaf4e7]'>Est. Delivery: <span className='text-[#f3f9fc]'>{new Date(trackingData.estimatedDelivery).toDateString()}</span></p>
                            )}
                        </div>
                        
                        <div className='space-y-4'>
                            {trackingData.timeline.map((step, index) => (
                                <div key={index} className='flex items-center gap-3'>
                                    <div className={`w-4 h-4 rounded-full ${step.completed ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                                    <div className='flex-1'>
                                        <p className={`${step.completed ? 'text-[#f3f9fc]' : 'text-gray-400'}`}>{step.status}</p>
                                        <p className='text-sm text-[#aaf4e7]'>{step.description}</p>
                                        {step.date && (
                                            <p className='text-xs text-gray-400'>{new Date(step.date).toDateString()}</p>
                                        )}
                                        {step.reason && (
                                            <p className='text-xs text-yellow-400'>Reason: {step.reason}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Cancel Modal */}
            {showCancelModal && (
                <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
                    <div className='bg-[#1a2525] p-6 rounded-lg max-w-md w-full mx-4'>
                        <h2 className='text-xl font-bold text-[#f3f9fc] mb-4'>Cancel Order</h2>
                        <p className='text-[#aaf4e7] mb-4'>Are you sure you want to cancel this order?</p>
                        
                        <textarea
                            className='w-full p-3 rounded-md bg-[#101919] text-[#f3f9fc] border border-gray-600 mb-4'
                            placeholder='Reason for cancellation (optional)'
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            rows={3}
                        />
                        
                        <div className='flex gap-3'>
                            <button 
                                onClick={handleCancelOrder}
                                className='flex-1 py-2 bg-red-600 text-white rounded-md hover:bg-red-700'
                            >
                                Yes, Cancel Order
                            </button>
                            <button 
                                onClick={() => {
                                    setShowCancelModal(false)
                                    setCancelReason('')
                                }}
                                className='flex-1 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700'
                            >
                                No, Keep Order
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Return Modal */}
            {showReturnModal && (
                <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
                    <div className='bg-[#1a2525] p-6 rounded-lg max-w-md w-full mx-4'>
                        <h2 className='text-xl font-bold text-[#f3f9fc] mb-4'>Return Order</h2>
                        <p className='text-[#aaf4e7] mb-4'>Please provide a reason for the return:</p>
                        
                        <textarea
                            className='w-full p-3 rounded-md bg-[#101919] text-[#f3f9fc] border border-gray-600 mb-4'
                            placeholder='Reason for return (required)'
                            value={returnReason}
                            onChange={(e) => setReturnReason(e.target.value)}
                            rows={3}
                        />
                        
                        <div className='flex gap-3'>
                            <button 
                                onClick={handleReturnOrder}
                                disabled={!returnReason.trim()}
                                className='flex-1 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 disabled:bg-gray-600'
                            >
                                Submit Return Request
                            </button>
                            <button 
                                onClick={() => {
                                    setShowReturnModal(false)
                                    setReturnReason('')
                                }}
                                className='flex-1 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700'
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Order