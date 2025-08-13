import React from 'react'
import Nav from '../component/Nav'
import Sidebar from '../component/Sidebar'
import { useState } from 'react'
import { useContext } from 'react'
import { authDataContext } from '../context/AuthContext'
import axios from 'axios'
import { useEffect } from 'react'
import { SiEbox } from "react-icons/si";

function Orders() {

  const [orders, setOrders] = useState([])
  const [filterStatus, setFilterStatus] = useState('all') // New state for filtering
  const { serverUrl } = useContext(authDataContext)

  const fetchAllOrders = async () => {
    try {
      const result = await axios.post(serverUrl + '/api/order/list', {}, { withCredentials: true })
      setOrders(result.data.reverse())
    } catch (error) {
      console.log(error)
    }
  }

  const statusHandler = async (e, orderId) => {
    try {
      const result = await axios.post(serverUrl + '/api/order/status', { orderId, status: e.target.value }, { withCredentials: true })
      if (result.data) {
        await fetchAllOrders()
      }
    } catch (error) {
      console.log(error)
    }
  }

  // ADD THESE FILTER FUNCTIONS HERE:
  // Filter orders based on selected filter
  const getFilteredOrders = () => {
    switch (filterStatus) {
      case 'cancelled':
        return orders.filter(order => order.status === 'Cancelled')
      case 'returned':
        return orders.filter(order => order.status === 'Return Requested')
      case 'active':
        return orders.filter(order => !['Cancelled', 'Return Requested'].includes(order.status))
      default:
        return orders
    }
  }

  // Get counts for each category
  const cancelledOrders = orders.filter(order => order.status === 'Cancelled')
  const returnRequests = orders.filter(order => order.status === 'Return Requested')
  const activeOrders = orders.filter(order => !['Cancelled', 'Return Requested'].includes(order.status))

  // Handle return approval/rejection
  const handleReturnAction = async (orderId, action) => {
    try {
      const status = action === 'approve' ? 'Returned' : 'Delivered'
      await statusHandler({ target: { value: status } }, orderId)
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    fetchAllOrders()
  }, [])

  return (
    <div className='w-[99vw] min-h-[100vh] bg-gradient-to-l from-[#141414] to-[#0c2025] text-[white]'>
      <Nav />
      <div className='w-[100%] h-[100%] flex items-center lg:justify-start justify-center'>
        <Sidebar />
        <div className='lg:w-[85%] md:w-[70%] h-[100%] lg:ml-[310px] md:ml-[250px] mt-[70px] flex flex-col gap-[30px] overflow-x-hidden py-[50px] ml-[100px]'>
          
          {/* Header with Stats */}
          <div className='w-full'>
            <div className='w-[400px] h-[50px] text-[28px] md:text-[40px] mb-[20px] text-white'>All Orders List</div>
            
            {/* Stats Cards */}
            <div className='flex gap-4 mb-6 flex-wrap'>
              <div className='bg-blue-600 px-4 py-3 rounded-lg text-center min-w-[120px]'>
                <p className='text-2xl font-bold'>{orders.length}</p>
                <p className='text-sm'>Total Orders</p>
              </div>
              <div className='bg-green-600 px-4 py-3 rounded-lg text-center min-w-[120px]'>
                <p className='text-2xl font-bold'>{activeOrders.length}</p>
                <p className='text-sm'>Active Orders</p>
              </div>
              <div className='bg-red-600 px-4 py-3 rounded-lg text-center min-w-[120px]'>
                <p className='text-2xl font-bold'>{cancelledOrders.length}</p>
                <p className='text-sm'>Cancelled</p>
              </div>
              <div className='bg-yellow-600 px-4 py-3 rounded-lg text-center min-w-[120px]'>
                <p className='text-2xl font-bold'>{returnRequests.length}</p>
                <p className='text-sm'>Returns</p>
              </div>
            </div>

            {/* Filter Buttons */}
            <div className='flex gap-2 mb-6 flex-wrap'>
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterStatus === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                }`}
              >
                All Orders ({orders.length})
              </button>
              <button
                onClick={() => setFilterStatus('active')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterStatus === 'active' ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                }`}
              >
                Active ({activeOrders.length})
              </button>
              <button
                onClick={() => setFilterStatus('cancelled')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterStatus === 'cancelled' ? 'bg-red-600 text-white' : 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                }`}
              >
                Cancelled ({cancelledOrders.length})
              </button>
              <button
                onClick={() => setFilterStatus('returned')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterStatus === 'returned' ? 'bg-yellow-600 text-white' : 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                }`}
              >
                Return Requests ({returnRequests.length})
              </button>
            </div>
          </div>

          {/* Orders List - Now using filtered orders */}
          {
            getFilteredOrders().map((order, index) => (
              <div key={index} className='w-[90%] min-h-[40%] bg-slate-600 rounded-xl flex lg:items-center items-start justify-between flex-col lg:flex-row p-[10px] md:px-[20px] gap-[20px]'>
                <SiEbox className='w-[60px] h-[60px] text-[black] p-[5px] rounded-lg bg-[white]' />

                <div className='flex-1'>
                  <div className='flex items-start justify-center flex-col gap-[5px] text-[16px] text-[#56dbfc]'>
                    {
                      order.items.map((item, index) => {
                        if (index === order.items.length - 1) {
                          return <p key={index}>{item.name.toUpperCase()} * {item.quantity} <span>{item.size}</span></p>
                        } else {
                          return <p key={index}>{item.name.toUpperCase()} * {item.quantity} <span>{item.size}</span>,</p>
                        }
                      })
                    }
                  </div>

                  <div className='text-[15px] text-green-100'>
                    <p>{order.address.firstName + " " + order.address.lastName}</p>
                    <p>{order.address.street + ", "}</p>
                    <p>{order.address.city + ", " + order.address.state + ", " + order.address.country + ", " + order.address.pinCode}</p>
                    <p>{order.address.phone}</p>
                  </div>

                  {/* Show cancel reason if cancelled */}
                  {order.isCancelled && order.cancelReason && (
                    <div className='mt-2 p-2 bg-red-500/20 rounded border border-red-500'>
                      <p className='text-red-200 text-sm'><strong>Cancel Reason:</strong> {order.cancelReason}</p>
                      <p className='text-red-200 text-xs'>Cancelled: {new Date(order.updatedAt).toLocaleString()}</p>
                    </div>
                  )}

                  {/* Show return reason if returned */}
                  {order.isReturned && order.returnReason && (
                    <div className='mt-2 p-2 bg-yellow-500/20 rounded border border-yellow-500'>
                      <p className='text-yellow-200 text-sm'><strong>Return Reason:</strong> {order.returnReason}</p>
                      <p className='text-yellow-200 text-xs'>Return Requested: {new Date(order.updatedAt).toLocaleString()}</p>
                    </div>
                  )}
                </div>

                <div className='text-[15px] text-green-100'>
                  <p>Items : {order.items.length}</p>
                  <p>Method : {order.paymentMethod}</p>
                  <p>Payment : {order.payment ? 'Done' : 'Pending'}</p>
                  <p>Date : {new Date(order.date).toLocaleDateString()}</p>
                  <p className='text-[20px] text-[white]'> ₹ {order.amount}</p>
                </div>

                <div className='flex flex-col gap-2'>
                  {/* Status Badge */}
                  <div className={`px-3 py-1 rounded-lg text-center text-sm font-bold ${
                    order.status === 'Cancelled' ? 'bg-red-500 text-white' :
                    order.status === 'Return Requested' ? 'bg-yellow-500 text-black' :
                    order.status === 'Delivered' ? 'bg-green-500 text-white' :
                    'bg-blue-500 text-white'
                  }`}>
                    {order.status}
                  </div>

                  {/* Status Dropdown - Only show for active orders */}
                  {!['Cancelled', 'Return Requested', 'Returned'].includes(order.status) && (
                    <select
                      value={order.status}
                      className='px-[5px] py-[10px] bg-slate-500 rounded-lg border-[1px] border-[#96eef3]'
                      onChange={(e) => statusHandler(e, order._id)}
                    >
                      <option value="Order Placed">Order Placed</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  )}

                  {/* Return Request Actions */}
                  {order.status === 'Return Requested' && (
                    <div className='flex flex-col gap-1'>
                      <button
                        onClick={() => handleReturnAction(order._id, 'approve')}
                        className='px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700'
                      >
                        Approve Return
                      </button>
                      <button
                        onClick={() => handleReturnAction(order._id, 'reject')}
                        className='px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700'
                      >
                        Reject Return
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          }

          {/* No orders message */}
          {getFilteredOrders().length === 0 && (
            <div className='text-center py-10'>
              <p className='text-gray-400 text-lg'>
                {filterStatus === 'all' ? 'No orders found' :
                 filterStatus === 'cancelled' ? 'No cancelled orders' :
                 filterStatus === 'returned' ? 'No return requests' :
                 'No active orders'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Orders