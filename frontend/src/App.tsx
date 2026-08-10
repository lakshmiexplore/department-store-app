import React, { useState, useEffect } from 'react';
import { ShoppingBag, ShoppingCart, Trash2, CheckCircle, AlertCircle, Plus, Minus, Receipt, Store } from 'lucide-react';
import type { Product, CartItem, Order } from './types';

const API_URL = 'http://127.0.0.1:8000';

export default function App() {
  const [activeTab, setActiveTab] = useState<'store' | 'orders'>('store');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch products from backend
  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/products`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    }
  };

  // Fetch orders from backend
  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/orders`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  const addToCart = (product: Product, qtyToAdd: number) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        const newQty = existing.quantity + qtyToAdd;
        if (newQty > product.stock_quantity) {
          alert(`Cannot exceed available stock of ${product.stock_quantity}`);
          return prevCart;
        }
        return prevCart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: newQty } : item
        );
      }
      return [...prevCart, { product, quantity: qtyToAdd }];
    });
  };

  const updateCartQty = (productId: number, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
    } else {
      setCart((prev) =>
        prev.map((item) =>
          item.product.id === productId ? { ...item, quantity: qty } : item
        )
      );
    }
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail || cart.length === 0) return;

    setLoading(true);
    setMessage(null);

    const payload = {
      customer_name: customerName,
      customer_email: customerEmail,
      items: cart.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
      })),
    };

    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setMessage({ type: 'success', text: 'Order placed successfully!' });
        setCart([]);
        setCustomerName('');
        setCustomerEmail('');
        fetchProducts();
        fetchOrders();
      } else {
        const errorData = await res.json();
        setMessage({ type: 'error', text: errorData.detail || 'Failed to place order.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error during checkout.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* HEADER WITH TABS */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 text-white rounded-xl">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Apex Department Store</h1>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('store')}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition ${
                activeTab === 'store' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Store className="w-4 h-4" /> Store
            </button>
            <button
              onClick={() => {
                setActiveTab('orders');
                fetchOrders();
              }}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition ${
                activeTab === 'orders' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Receipt className="w-4 h-4" /> Orders ({orders.length})
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* TAB 1: STORE FRONT */}
        {activeTab === 'store' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <section className="lg:col-span-2 space-y-6">
              <h2 className="text-lg font-bold text-slate-900">Store Inventory</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {products.map((product) => (
                  <div key={product.id} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between shadow-sm">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg">
                          {product.category}
                        </span>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                          product.stock_quantity > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {product.stock_quantity > 0 ? `${product.stock_quantity} in stock` : 'Out of stock'}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mb-1">{product.name}</h3>
                      <p className="text-sm text-slate-500 mb-4 line-clamp-2">{product.description}</p>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <span className="text-xl font-bold text-slate-900">${product.price.toFixed(2)}</span>
                      <button
                        onClick={() => addToCart(product, 1)}
                        disabled={product.stock_quantity === 0}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white font-medium rounded-xl text-sm transition flex items-center gap-2 shadow-sm"
                      >
                        <Plus className="w-4 h-4" /> Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* CART */}
            <section className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm sticky top-24">
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-indigo-600" /> Shopping Cart
                </h2>

                {message && (
                  <div className={`p-4 rounded-xl text-sm font-medium mb-4 flex items-center gap-2 ${
                    message.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                  }`}>
                    {message.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    {message.text}
                  </div>
                )}

                {cart.length === 0 ? (
                  <p className="text-sm text-slate-500 py-8 text-center">Your shopping cart is empty.</p>
                ) : (
                  <div className="space-y-4">
                    <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto pr-1">
                      {cart.map((item) => (
                        <div key={item.product.id} className="py-3 flex items-center justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-bold text-slate-900">{item.product.name}</h4>
                            <p className="text-xs text-slate-500">${item.product.price.toFixed(2)} each</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                              <button onClick={() => updateCartQty(item.product.id, item.quantity - 1)} className="p-1 hover:bg-slate-200 rounded-l-lg">
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2 text-xs font-semibold">{item.quantity}</span>
                              <button onClick={() => updateCartQty(item.product.id, item.quantity + 1)} className="p-1 hover:bg-slate-200 rounded-r-lg">
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <button onClick={() => updateCartQty(item.product.id, 0)} className="text-slate-400 hover:text-rose-600 p-1">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-600">Total Amount</span>
                      <span className="text-xl font-bold text-slate-900">${totalAmount.toFixed(2)}</span>
                    </div>

                    <form onSubmit={handleCheckout} className="space-y-3 pt-4 border-t border-slate-100">
                      <div>
                        <label className="text-xs font-semibold text-slate-600 mb-1 block">Full Name</label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Jane Doe"
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-600 mb-1 block">Email Address</label>
                        <input
                          type="email"
                          required
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="jane@example.com"
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-600"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm transition shadow-sm mt-2"
                      >
                        {loading ? 'Processing...' : 'Place Order'}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: ORDERS HISTORY PAGE */}
        {activeTab === 'orders' && (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Order Review & History</h2>
              <span className="text-sm font-medium text-slate-500">{orders.length} total orders</span>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
                No orders placed yet. Place your first order from the Store tab!
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {orders.map((order) => (
                  <div key={order.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row justify-between gap-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-sm font-bold text-slate-900">Order #{order.id}</span>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700">
                          {order.status}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(order.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-700">{order.customer_name} ({order.customer_email})</p>

                      <div className="mt-4 space-y-1">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ordered Items:</p>
                        {order.items && order.items.length > 0 ? (
                          order.items.map((item) => {
                            // Find product name from products state
                            const matchedProduct = products.find((p) => p.id === item.product_id);
                            const productName = item.product?.name || matchedProduct?.name || `Product ID #${item.product_id}`;

                            return (
                              <p key={item.id} className="text-sm text-slate-600">
                                • <span className="font-semibold text-slate-800">{productName}</span> —{' '}
                                <span className="font-medium">{item.quantity} units</span> @ ${item.unit_price.toFixed(2)} each
                              </p>
                            );
                          })
                        ) : (
                          <p className="text-xs text-slate-400 italic">No items recorded for this order.</p>
                        )}
                      </div>
                    </div>

                    <div className="flex md:flex-col items-end justify-between border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 min-w-[140px]">
                      <span className="text-xs text-slate-400">Total Amount</span>
                      <span className="text-2xl font-bold text-indigo-600">${order.total_amount.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

      </main>
    </div>
  );
}