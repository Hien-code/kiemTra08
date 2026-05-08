import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from '../services/authService';
import orderService from '../services/orderService';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    const items = JSON.parse(localStorage.getItem('cart')) || [];
    setCartItems(items);
  }, [navigate]);

  const currentUser = authService.getCurrentUser();

  const removeFromCart = (bookId) => {
    const updatedCart = cartItems.filter(item => item.bookId !== bookId);
    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  // Tính năng mới: Tăng giảm số lượng trực tiếp trong giỏ
  const updateQuantity = (bookId, delta) => {
    const updatedCart = cartItems.map(item => {
      if (item.bookId === bookId) {
        const newQuantity = item.quantity + delta;
        return { ...item, quantity: newQuantity > 0 ? newQuantity : 1 }; // Không cho giảm xuống dưới 1
      }
      return item;
    });
    setCartItems(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      alert("Giỏ hàng trống!");
      return;
    }
    setLoading(true);

    const orderRequest = {
      userId: currentUser?.id,
      items: cartItems.map(item => ({
        bookId: item.bookId,
        quantity: item.quantity
      }))
    };

    try {
      await orderService.createOrder(orderRequest);
      alert("🎉 Đặt hàng thành công! Cảm ơn bạn đã mua sắm.");
      localStorage.removeItem('cart');
      setCartItems([]);
      navigate('/');
    } catch (error) {
      const resMessage = error.response?.data || error.message || "Lỗi đặt hàng!";
      alert("❌ " + resMessage);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  return (
    <div className="container mx-auto p-4 md:p-6 max-w-6xl min-h-screen bg-gray-50/50">
      <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-200">
        <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
        <h2 className="text-3xl font-extrabold text-gray-800">Giỏ hàng của bạn</h2>
        <span className="bg-blue-100 text-blue-800 text-sm font-bold px-3 py-1 rounded-full ml-2">
          {cartItems.length} sản phẩm
        </span>
      </div>
      
      {cartItems.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl shadow-sm border border-gray-100">
          <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
          </div>
          <p className="text-xl text-gray-600 mb-6 font-medium">Giỏ hàng của bạn đang trống.</p>
          <button onClick={() => navigate('/books')} className="bg-blue-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-blue-700 hover:shadow-lg transform hover:-translate-y-0.5 transition-all">
            Khám phá sách ngay
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Cột trái: Danh sách sản phẩm */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item, index) => (
              <div key={index} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center gap-4 hover:shadow-md transition-shadow">
                {/* Ảnh Placeholder */}
                <div className="w-24 h-32 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                </div>

                {/* Thông tin sách */}
                <div className="flex-1 w-full text-center sm:text-left">
                  <Link to={`/books/${item.bookId}`} className="text-lg font-bold text-gray-800 hover:text-blue-600 transition-colors line-clamp-2">
                    {item.title}
                  </Link>
                  <div className="text-blue-600 font-bold mt-2">
                    {item.price?.toLocaleString('vi-VN')} đ
                  </div>
                </div>

                {/* Khối Actions: Số lượng + Xóa */}
                <div className="flex sm:flex-col items-center justify-between w-full sm:w-auto gap-4 sm:gap-2">
                  <div className="flex items-center bg-gray-50 rounded-lg border border-gray-200 p-1">
                    <button onClick={() => updateQuantity(item.bookId, -1)} className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" /></svg>
                    </button>
                    <span className="w-10 text-center font-semibold text-gray-700">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.bookId, 1)} className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                    </button>
                  </div>
                  
                  <button onClick={() => removeFromCart(item.bookId)} className="text-sm text-red-500 hover:text-red-700 font-medium flex items-center gap-1 p-2 rounded-lg hover:bg-red-50 transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Cột phải: Box thanh toán */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-24">
              <h3 className="text-xl font-bold text-gray-800 mb-6 pb-4 border-b border-gray-100">Tổng quan đơn hàng</h3>
              
              <div className="space-y-3 mb-6 text-gray-600">
                <div className="flex justify-between">
                  <span>Tạm tính ({cartItems.length} SP)</span>
                  <span className="font-medium">{calculateTotal().toLocaleString('vi-VN')} đ</span>
                </div>
                <div className="flex justify-between">
                  <span>Phí vận chuyển</span>
                  <span className="font-medium text-green-600">Miễn phí</span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-800">Tổng cộng</span>
                  <span className="text-2xl font-extrabold text-red-600">
                    {calculateTotal().toLocaleString('vi-VN')} đ
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-1 text-right">(Đã bao gồm VAT nếu có)</p>
              </div>

              <button
                onClick={handleCheckout}
                disabled={loading}
                className={`w-full py-4 rounded-xl font-bold text-lg flex justify-center items-center gap-2 transition-all duration-300 ${
                  loading 
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                  : 'bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-green-600/30 transform hover:-translate-y-0.5'
                }`}
              >
                {loading ? (
                  <span className="animate-pulse">Đang xử lý...</span>
                ) : (
                  <>
                    Thanh toán ngay
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </>
                )}
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default Cart;