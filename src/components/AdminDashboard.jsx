
import { useEffect, useState } from 'react'
import './AdminDashboard.css'

function AdminDashboard({ onLogout }) {
  const [orders, setOrders] = useState([])
  const [enquiries, setEnquiries] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [enquiryError, setEnquiryError] = useState('')

  const [selectedOrder, setSelectedOrder] = useState(null)
  const [selectedEnquiry, setSelectedEnquiry] = useState(null)

  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [updatingEnquiryStatus, setUpdatingEnquiryStatus] = useState(false)

  const [statusError, setStatusError] = useState('')
  const [enquiryStatusError, setEnquiryStatusError] = useState('')

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [enquirySearchTerm, setEnquirySearchTerm] = useState('')
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState('All')

  // Fetch customer orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch(
          'http://localhost:5000/api/orders',
          {
            method: 'GET',
            credentials: 'include'
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || `Server error: ${response.status}`)
        }

        setOrders(data.orders || [])
        setError('')
      } catch (err) {
        console.error('Orders request failed:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  // Fetch customer enquiries
  useEffect(() => {
    const fetchEnquiries = async () => {
      try {
        const response = await fetch(
          'http://localhost:5000/api/enquiries',
          {
            method: 'GET',
            credentials: 'include'
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Could not retrieve enquiries.')
        }

        setEnquiries(data.enquiries || [])
        setEnquiryError('')
      } catch (err) {
        console.error('Enquiries request failed:', err)
        setEnquiryError(err.message)
      }
    }

    fetchEnquiries()
  }, [])

  // Order statistics
  const pendingOrders = orders.filter(
    order => order.status === 'Pending'
  ).length

  const paidOrders = orders.filter(
    order => order.status === 'Paid'
  ).length

  const completedOrders = orders.filter(
    order => order.status === 'Completed'
  ).length

  // Enquiry statistics
  const newEnquiries = enquiries.filter(
    enquiry => enquiry.status === 'New'
  ).length

  const inProgressEnquiries = enquiries.filter(
    enquiry => enquiry.status === 'In Progress'
  ).length

  const completedEnquiries = enquiries.filter(
    enquiry => enquiry.status === 'Completed'
  ).length

  // Filter customer orders
  const filteredOrders = orders.filter(order => {
    const search = searchTerm.toLowerCase()

    const matchesSearch =
      `STB-${order.id}`.toLowerCase().includes(search) ||
      (order.customer_name || '').toLowerCase().includes(search) ||
      (order.design_title || '').toLowerCase().includes(search)

    const matchesStatus =
      statusFilter === 'All' || order.status === statusFilter

    return matchesSearch && matchesStatus
  })

  // Filter customer enquiries
  const filteredEnquiries = enquiries.filter(enquiry => {
    const search = enquirySearchTerm.toLowerCase()

    const matchesSearch =
      `ENQ-${enquiry.id}`.toLowerCase().includes(search) ||
      (enquiry.customer_name || '').toLowerCase().includes(search) ||
      (enquiry.service || '').toLowerCase().includes(search) ||
      (enquiry.business_name || '').toLowerCase().includes(search)

    const matchesStatus =
      enquiryStatusFilter === 'All' ||
      enquiry.status === enquiryStatusFilter

    return matchesSearch && matchesStatus
  })

  // Update customer order status
  const handleStatusChange = async (newStatus) => {
    if (!selectedOrder) return

    setUpdatingStatus(true)
    setStatusError('')

    try {
      const response = await fetch(
        `http://localhost:5000/api/orders/${selectedOrder.id}/status`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not update order status.')
      }

      const updatedOrder = {
        ...selectedOrder,
        status: data.status
      }

      setOrders(previousOrders =>
        previousOrders.map(order =>
          order.id === updatedOrder.id ? updatedOrder : order
        )
      )

      setSelectedOrder(updatedOrder)
    } catch (err) {
      setStatusError(err.message)
    } finally {
      setUpdatingStatus(false)
    }
  }

  // Update customer enquiry status
  const handleEnquiryStatusChange = async (newStatus) => {
    if (!selectedEnquiry) return

    setUpdatingEnquiryStatus(true)
    setEnquiryStatusError('')

    try {
      const response = await fetch(
        `http://localhost:5000/api/enquiries/${selectedEnquiry.id}/status`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not update enquiry status.')
      }

      setEnquiries(previousEnquiries =>
        previousEnquiries.map(enquiry =>
          enquiry.id === selectedEnquiry.id
            ? { ...enquiry, status: data.status }
            : enquiry
        )
      )

      setSelectedEnquiry(previousEnquiry => ({
        ...previousEnquiry,
        status: data.status
      }))
    } catch (err) {
      setEnquiryStatusError(err.message)
    } finally {
      setUpdatingEnquiryStatus(false)
    }
  }

  return (
    <section className="admin-dashboard">

      {/* Dashboard Header */}
      <div className="admin-header">
        <div>
          <p className="admin-label">STHABLYM MANAGEMENT</p>
          <h1>Admin Dashboard</h1>
          <p>Manage your customer orders and business activity.</p>
                </div>

        <div className="admin-header-actions">
          <button
            className="workspace-access-button"
            onClick={() => {
              window.location.href = '/workspace'
            }}
          >
            My Design Workspace ↗
          </button>

          <button
            className="admin-logout-button"
            onClick={onLogout}
          >
            Log out ↗
          </button>
        </div>
      </div>

      {loading && <p>Loading orders...</p>}

      {error && <p className="admin-error">{error}</p>}

      {!loading && !error && (
        <>

          {/* ORDER STATISTICS */}
          <div className="admin-stats">

            <div className="stat-card">
              <p>Total Orders</p>
              <h2>{orders.length}</h2>
            </div>

            <div className="stat-card">
              <p>Pending Orders</p>
              <h2>{pendingOrders}</h2>
            </div>

            <div className="stat-card">
              <p>Paid Orders</p>
              <h2>{paidOrders}</h2>
            </div>

            <div className="stat-card">
              <p>Completed Orders</p>
              <h2>{completedOrders}</h2>
            </div>

          </div>

          {/* CUSTOMER ORDERS */}
          <div className="orders-section">

            <h2>Customer Orders</h2>

            <div className="order-filters">

              <input
                type="text"
                placeholder="Search orders, customers or designs..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="order-search-input"
              />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="order-filter-select"
              >
                <option value="All">All Orders</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>

            </div>

            {filteredOrders.length === 0 ? (
              <p>No matching orders found.</p>
            ) : (
              <div className="orders-table-wrapper">

                <table className="orders-table">

                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>Design</th>
                      <th>Purchase Type</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th>Attachments</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredOrders.map(order => (
                      <tr
                        key={order.id}
                        onClick={() => {
                          setSelectedOrder(order)
                          setStatusError('')
                        }}
                        className="clickable-order"
                      >
                        <td>STB-{order.id}</td>
                        <td>{order.customer_name}</td>
                        <td>{order.design_title}</td>
                        <td>{order.purchase_type}</td>
                        <td>R{Number(order.price).toFixed(2)}</td>
                        <td>
                          <span className="order-status">
                            {order.status}
                          </span>
                        </td>
                        <td>{order.attachments?.length || 0}</td>
                      </tr>
                    ))}
                  </tbody>

                </table>

              </div>
            )}

          </div>

          {/* CUSTOMER ENQUIRIES */}
          <div className="orders-section">

            <div className="section-header">
              <div>
                <h2>Customer Enquiries</h2>
                <p>Manage enquiries from potential customers.</p>
              </div>
            </div>

            {/* ENQUIRY STATISTICS */}
            <div className="order-stats">

              <div className="stat-card">
                <h3>Total Enquiries</h3>
                <p>{enquiries.length}</p>
              </div>

              <div className="stat-card">
                <h3>New</h3>
                <p>{newEnquiries}</p>
              </div>

              <div className="stat-card">
                <h3>In Progress</h3>
                <p>{inProgressEnquiries}</p>
              </div>

              <div className="stat-card">
                <h3>Completed</h3>
                <p>{completedEnquiries}</p>
              </div>

            </div>

            {enquiryError && (
              <p className="error-message">{enquiryError}</p>
            )}

            {/* ENQUIRY SEARCH AND FILTER */}
            <div className="order-filters">

              <input
                type="text"
                placeholder="Search enquiries..."
                value={enquirySearchTerm}
                onChange={(event) => setEnquirySearchTerm(event.target.value)}
              />

              <select
                value={enquiryStatusFilter}
                onChange={(event) => setEnquiryStatusFilter(event.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

            </div>

            {/* ENQUIRY TABLE */}
            <div className="orders-table-container">

              <table className="orders-table">

                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Customer</th>
                    <th>Service</th>
                    <th>Budget</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEnquiries.map(enquiry => (
                    <tr
                      key={enquiry.id}
                      onClick={() => {
                        setSelectedEnquiry(enquiry)
                        setEnquiryStatusError('')
                      }}
                    >
                      <td>ENQ-{enquiry.id}</td>
                      <td>{enquiry.customer_name}</td>
                      <td>{enquiry.service}</td>
                      <td>{enquiry.budget || 'Not specified'}</td>
                      <td>{enquiry.status}</td>
                    </tr>
                  ))}

                  {filteredEnquiries.length === 0 && (
                    <tr>
                      <td colSpan="5">No enquiries found.</td>
                    </tr>
                  )}
                </tbody>

              </table>

            </div>

          </div>

          {/* ENQUIRY DETAILS */}
          {selectedEnquiry && (
            <div className="order-details">

              <div className="details-header">
                <div>
                  <p className="admin-label">ENQUIRY INFORMATION</p>
                  <h2>ENQ-{selectedEnquiry.id}</h2>
                </div>

                <button
                  className="close-details"
                  onClick={() => setSelectedEnquiry(null)}
                >
                  Close ×
                </button>
              </div>

              {enquiryStatusError && (
                <p className="error-message">{enquiryStatusError}</p>
              )}

              <div className="details-grid">

                <div className="detail-item">
                  <span>Customer name</span>
                  <strong>{selectedEnquiry.customer_name}</strong>
                </div>

                <div className="detail-item">
                  <span>Email address</span>
                  <strong>{selectedEnquiry.email}</strong>
                </div>

                <div className="detail-item">
                  <span>Phone number</span>
                  <strong>{selectedEnquiry.phone || 'Not provided'}</strong>
                </div>

                <div className="detail-item">
                  <span>Business name</span>
                  <strong>{selectedEnquiry.business_name || 'Not provided'}</strong>
                </div>

                <div className="detail-item">
                  <span>Service requested</span>
                  <strong>{selectedEnquiry.service}</strong>
                </div>

                <div className="detail-item">
                  <span>Budget</span>
                  <strong>{selectedEnquiry.budget || 'Not specified'}</strong>
                </div>

                <div className="detail-item">
                  <span>Date received</span>
                  <strong>
                    {selectedEnquiry.created_at
                      ? new Date(selectedEnquiry.created_at).toLocaleString()
                      : 'Not available'}
                  </strong>
                </div>

                <div className="detail-item">
                  <span>Enquiry status</span>

                  <select
                    value={selectedEnquiry.status}
                    onChange={(event) =>
                      handleEnquiryStatusChange(event.target.value)
                    }
                    disabled={updatingEnquiryStatus}
                    className="order-status-select"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  {updatingEnquiryStatus && (
                    <small>Updating status...</small>
                  )}
                </div>

              </div>

              <div className="detail-description">
                <h3>Customer Requirements</h3>
                <p>{selectedEnquiry.message}</p>
              </div>

              {/* ENQUIRY IMAGE PREVIEWS */}
              <div className="detail-description">
                <h3>Uploaded reference images</h3>

                {selectedEnquiry.attachments?.length > 0 ? (
                  <div className="enquiry-image-previews">

                    {selectedEnquiry.attachments.map(file => (
                      <div
                        className="enquiry-image-preview"
                        key={file.id}
                      >

                        <img
                          src={`http://localhost:5000/api/admin/enquiry-attachments/${file.id}/preview`}
                          alt={file.original_filename}
                          loading="lazy"
                        />

                        <p>{file.original_filename}</p>

                        <a
                          href={`http://localhost:5000/api/admin/enquiry-attachments/${file.id}`}
                          className="attachment-download"
                        >
                          Download
                        </a>

                      </div>
                    ))}

                  </div>
                ) : (
                  <p>No reference images uploaded for this enquiry.</p>
                )}
              </div>

            </div>
          )}

          {/* ORDER DETAILS */}
          {selectedOrder && (
            <div className="order-details">

              <div className="details-header">
                <div>
                  <p className="admin-label">ORDER INFORMATION</p>
                  <h2>STB-{selectedOrder.id}</h2>
                </div>

                <button
                  className="close-details"
                  onClick={() => setSelectedOrder(null)}
                >
                  Close ×
                </button>
              </div>

              <div className="details-grid">

                <div className="detail-item">
                  <span>Customer name</span>
                  <strong>{selectedOrder.customer_name}</strong>
                </div>

                <div className="detail-item">
                  <span>Email address</span>
                  <strong>{selectedOrder.email}</strong>
                </div>

                <div className="detail-item">
                  <span>Phone number</span>
                  <strong>{selectedOrder.phone}</strong>
                </div>

                <div className="detail-item">
                  <span>Business name</span>
                  <strong>{selectedOrder.business_name || 'Not provided'}</strong>
                </div>

                <div className="detail-item">
                  <span>Design selected</span>
                  <strong>{selectedOrder.design_title}</strong>
                </div>

                <div className="detail-item">
                  <span>Category</span>
                  <strong>{selectedOrder.category || 'Not applicable'}</strong>
                </div>

                <div className="detail-item">
                  <span>Purchase type</span>
                  <strong>{selectedOrder.purchase_type}</strong>
                </div>

                <div className="detail-item">
                  <span>Price</span>
                  <strong>R{Number(selectedOrder.price).toFixed(2)}</strong>
                </div>

                <div className="detail-item">
                  <span>Order status</span>

                  <select
                    value={selectedOrder.status}
                    onChange={(event) => handleStatusChange(event.target.value)}
                    disabled={updatingStatus}
                    className="order-status-select"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>

                  {updatingStatus && <small>Updating status...</small>}

                  {statusError && (
                    <small className="admin-error">{statusError}</small>
                  )}
                </div>

                <div className="detail-item">
                  <span>Order date</span>
                  <strong>{selectedOrder.created_at}</strong>
                </div>

              </div>

              <div className="detail-description">
                <h3>Preferred colours</h3>
                <p>{selectedOrder.colours || 'No colours specified.'}</p>
              </div>

              <div className="detail-description">
                <h3>Uploaded reference files</h3>

                {selectedOrder.attachments?.length > 0 ? (
                  <ul className="attachment-list">

                    {selectedOrder.attachments.map(file => (
                      <li key={file.id}>
                        <span>{file.original_filename}</span>

                        <a
                          href={`http://localhost:5000/api/admin/attachments/${file.id}`}
                          className="attachment-download"
                        >
                          Download
                        </a>
                      </li>
                    ))}

                  </ul>
                ) : (
                  <p>No files uploaded for this order.</p>
                )}

              </div>

            </div>
          )}

        </>
      )}

    </section>
  )
}

export default AdminDashboard
