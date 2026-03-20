// src/pages/Dashboard.js
import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { generateQuotationPDF } from '../utils/pdfGenerator';
import { Link } from 'react-router-dom';

const STATUS_COLORS = {
  pending: 'warning',
  confirmed: 'success',
  completed: 'info',
  cancelled: 'danger'
};

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    if (!currentUser) return;
    const fetchOrders = async () => {
      try {
        const q = query(collection(db, 'orders'), where('userId', '==', currentUser.uid));
        const snap = await getDocs(q);
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setOrders(data);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    fetchOrders();
  }, [currentUser]);

  if (loading) return <div style={{ paddingTop: 120, textAlign: 'center' }}><div className="spinner" /></div>;

  return (
    <div style={{ paddingTop: 100, minHeight: '100vh' }}>
      <div className="page-header">
        <h1>My <span>Dashboard</span></h1>
        <p style={{ color: '#888', marginTop: 8, fontSize: 13, letterSpacing: 2 }}>MANAGE YOUR CATERING ORDERS</p>
      </div>

      <div className="container" style={{ padding: '40px 20px' }}>
        {/* Welcome Card */}
        <div className="welcome-card">
          <div className="welcome-avatar">{currentUser?.displayName?.[0] || 'U'}</div>
          <div>
            <h3>Welcome back, {currentUser?.displayName}!</h3>
            <p>{currentUser?.email}</p>
          </div>
          <Link to="/customize" className="btn btn-gold btn-sm" style={{ marginLeft: 'auto' }}>
            + New Order
          </Link>
        </div>

        {/* Stats */}
        <div className="dash-stats">
          <div className="dash-stat">
            <div className="ds-val">{orders.length}</div>
            <div className="ds-label">Total Orders</div>
          </div>
          <div className="dash-stat">
            <div className="ds-val">{orders.filter(o => o.status === 'confirmed').length}</div>
            <div className="ds-label">Confirmed</div>
          </div>
          <div className="dash-stat">
            <div className="ds-val">{orders.filter(o => o.status === 'pending').length}</div>
            <div className="ds-label">Pending</div>
          </div>
          <div className="dash-stat">
            <div className="ds-val">LKR {orders.reduce((s, o) => s + (o.totalAmount || 0), 0).toLocaleString()}</div>
            <div className="ds-label">Total Value</div>
          </div>
        </div>

        {/* Orders */}
        <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '1.8rem', marginBottom: 20 }}>My Orders</h3>

        {orders.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: 60 }}><i className="bi bi-cup-hot" style={{color:'#D4AF37'}}/></div>
            <h3>No orders yet</h3>
            <p>Start customizing your menu for your next event!</p>
            <Link to="/customize" className="btn btn-gold" style={{ marginTop: 16 }}>Customize Menu</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div>
                    <div className="order-id">{order.orderId}</div>
                    <div className="order-event">{order.eventType}</div>
                  </div>
                  <div className="order-status">
                    <span className={`badge badge-${STATUS_COLORS[order.status] || 'warning'}`}>
                      {order.status?.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="order-body">
                  <div className="order-info">
                    <span><i className="bi bi-calendar-event me-1"/>{order.eventDate}</span>
                    <span><i className="bi bi-people-fill me-1"/>{order.guestCount} guests</span>
                    <span><i className="bi bi-geo-alt-fill me-1"/>{order.venue || 'TBC'}</span>
                    <span><i className="bi bi-list-ul me-1"/>{order.items?.length || 0} items</span>
                  </div>
                  <div className="order-amounts">
                    <div className="order-total">
                      <span>Total</span>
                      <strong>LKR {order.totalAmount?.toLocaleString()}</strong>
                    </div>
                    <div className="order-advance">
                      <span>Advance Paid</span>
                      <strong style={{ color: '#4CAF50' }}>LKR {order.advancePaid?.toLocaleString() || 0}</strong>
                    </div>
                    <div className="order-balance">
                      <span>Balance</span>
                      <strong style={{ color: '#E53935' }}>LKR {((order.totalAmount || 0) - (order.advancePaid || 0)).toLocaleString()}</strong>
                    </div>
                  </div>
                </div>
                <div className="order-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => setSelectedOrder(order)}>
                    <><i className="bi bi-eye-fill me-1"/>View Details</>
                  </button>
                  <button className="btn btn-dark btn-sm" onClick={() => generateQuotationPDF(order, { name: currentUser?.displayName })}>
                    <><i className="bi bi-file-earmark-pdf-fill me-1"/>Download Quote</>
                  </button>
                  {order.status === 'pending' && order.advancePaid === 0 && (
                    <button className="btn btn-gold btn-sm"><><i className="bi bi-credit-card-fill me-1"/>Pay Advance</></button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Order Details – {selectedOrder.orderId}</h3>
              <button onClick={() => setSelectedOrder(null)}><i className="bi bi-x-lg"/></button>
            </div>
            <div className="modal-body">
              <div className="detail-section">
                <h4>Event Information</h4>
                <div className="detail-row"><span>Event Type</span><strong>{selectedOrder.eventType}</strong></div>
                <div className="detail-row"><span>Date</span><strong>{selectedOrder.eventDate}</strong></div>
                <div className="detail-row"><span>Guests</span><strong>{selectedOrder.guestCount}</strong></div>
                <div className="detail-row"><span>Venue</span><strong>{selectedOrder.venue || 'TBC'}</strong></div>
                <div className="detail-row"><span>Status</span>
                  <span className={`badge badge-${STATUS_COLORS[selectedOrder.status]}`}>{selectedOrder.status?.toUpperCase()}</span>
                </div>
              </div>
              <div className="detail-section">
                <h4>Menu Items</h4>
                {selectedOrder.items?.map((item, i) => (
                  <div key={i} className="detail-row">
                    <span>{item.name}</span>
                    <strong>LKR {(item.price * selectedOrder.guestCount).toLocaleString()}</strong>
                  </div>
                ))}
                <div className="detail-row" style={{ borderTop: '2px solid var(--gold)', marginTop: 10, paddingTop: 10 }}>
                  <strong>Total Amount</strong>
                  <strong style={{ color: 'var(--gold)' }}>LKR {selectedOrder.totalAmount?.toLocaleString()}</strong>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-gold" onClick={() => generateQuotationPDF(selectedOrder, { name: currentUser?.displayName })}>
                <><i className="bi bi-file-earmark-pdf-fill" style={{marginRight:6}}/>Download PDF</>
              </button>
              <button className="btn btn-outline" onClick={() => setSelectedOrder(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .welcome-card {
          background: white;
          border-radius: 12px;
          padding: 24px;
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.07);
        }
        .welcome-avatar {
          width: 52px; height: 52px;
          background: var(--gold);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 22px; font-weight: 700; color: var(--dark);
        }
        .welcome-card h3 { font-family: 'Cormorant Garamond', serif; font-size: 1.3rem; }
        .welcome-card p { font-size: 13px; color: #888; }
        .dash-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px; }
        .dash-stat { background: white; border-radius: 12px; padding: 20px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .ds-val { font-family: 'Cormorant Garamond', serif; font-size: 2rem; color: var(--gold); font-weight: 600; }
        .ds-label { font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 1px; }
        .empty-state { text-align: center; padding: 60px 0; }
        .empty-state h3 { font-family: 'Cormorant Garamond', serif; font-size: 1.8rem; margin: 16px 0 8px; }
        .empty-state p { color: #888; }
        .orders-list { display: flex; flex-direction: column; gap: 16px; }
        .order-card { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.07); border-left: 4px solid var(--gold); }
        .order-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
        .order-id { font-size: 12px; color: #888; font-weight: 600; letter-spacing: 1px; }
        .order-event { font-family: 'Cormorant Garamond', serif; font-size: 1.3rem; margin-top: 2px; }
        .order-body { display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; }
        .order-info { display: flex; gap: 20px; font-size: 13px; color: #666; flex-wrap: wrap; }
        .order-amounts { display: flex; gap: 20px; }
        .order-total, .order-advance, .order-balance { text-align: center; }
        .order-total span, .order-advance span, .order-balance span { display: block; font-size: 11px; color: #aaa; margin-bottom: 2px; }
        .order-total strong, .order-advance strong, .order-balance strong { font-size: 15px; display: block; }
        .order-actions { display: flex; gap: 10px; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--cream-dark); flex-wrap: wrap; }
        /* Modal */
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal-box { background: white; border-radius: 16px; width: 100%; max-width: 560px; max-height: 80vh; overflow-y: auto; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 2px solid var(--cream-dark); }
        .modal-header h3 { font-family: 'Cormorant Garamond', serif; font-size: 1.3rem; }
        .modal-header button { background: none; border: none; font-size: 20px; cursor: pointer; color: #888; }
        .modal-body { padding: 24px; }
        .detail-section { margin-bottom: 20px; }
        .detail-section h4 { font-family: 'Cormorant Garamond', serif; font-size: 1.1rem; color: var(--gold); margin-bottom: 10px; }
        .detail-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--cream); font-size: 14px; }
        .detail-row span { color: #888; }
        .modal-footer { padding: 16px 24px; border-top: 1px solid var(--cream-dark); display: flex; gap: 10px; justify-content: flex-end; }
        @media (max-width: 768px) {
          .dash-stats { grid-template-columns: repeat(2, 1fr); }
          .order-body { flex-direction: column; }
        }
      `}</style>
    </div>
  );
}