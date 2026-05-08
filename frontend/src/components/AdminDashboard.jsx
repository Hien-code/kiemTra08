import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import bookService from '../services/bookService';
import authService from '../services/authService';

const AdminDashboard = () => {
  const [books, setBooks] = useState([]);
  const [formData, setFormData] = useState({ title: '', author: '', price: 0, quantity: 0, coverImage: '' });
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser || currentUser.role !== 'ROLE_ADMIN') {
      navigate('/');
      return;
    }
    fetchBooks();
  }, [navigate]);

  const fetchBooks = () => {
    bookService.getAllBooks().then(res => setBooks(res.data)).catch(err => console.log(err));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      bookService.updateBook(editingId, formData).then(() => {
        fetchBooks();
        resetForm();
      }).catch(err => alert("Lỗi cập nhật sách: " + err.message));
    } else {
      bookService.createBook(formData).then(() => {
        fetchBooks();
        resetForm();
      }).catch(err => alert("Lỗi thêm sách: " + err.message));
    }
  };

  const handleEdit = (book) => {
    setEditingId(book.id);
    setFormData({ title: book.title, author: book.author, price: book.price, quantity: book.quantity, coverImage: book.coverImage || '' });
    // Scroll mượt lên top form khi bấm sửa
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa cuốn sách này khỏi hệ thống?')) {
      bookService.deleteBook(id).then(() => fetchBooks()).catch(err => alert("Lỗi xóa sách"));
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ title: '', author: '', price: 0, quantity: 0, coverImage: '' });
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl min-h-screen bg-gray-50">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200">
        <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">
          Quản trị <span className="text-blue-600">Sách</span>
        </h2>
        <span className="bg-blue-100 text-blue-800 text-sm font-semibold px-4 py-1 rounded-full">
          Admin Role
        </span>
      </div>
      
      {/* Form Card */}
      <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 mb-10 border border-gray-100">
        <div className="flex items-center mb-6">
          <div className={`p-2 rounded-lg mr-3 ${editingId ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {editingId ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              )}
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-800">
            {editingId ? 'Cập nhật thông tin sách' : 'Thêm sách mới'}
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="block text-sm font-semibold text-gray-700">Tên sách</label>
            <input type="text" name="title" value={formData.title} onChange={handleInputChange} required 
                   className="w-full rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all p-3 outline-none" 
                   placeholder="Nhập tên sách..." />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-semibold text-gray-700">Tác giả</label>
            <input type="text" name="author" value={formData.author} onChange={handleInputChange} required 
                   className="w-full rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all p-3 outline-none" 
                   placeholder="Nhập tên tác giả..." />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-semibold text-gray-700">Giá tiền (VNĐ)</label>
            <input type="number" name="price" value={formData.price} onChange={handleInputChange} required 
                   className="w-full rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all p-3 outline-none" 
                   placeholder="0" min="0" />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-semibold text-gray-700">Số lượng kho</label>
            <input type="number" name="quantity" value={formData.quantity} onChange={handleInputChange} required 
                   className="w-full rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all p-3 outline-none" 
                   placeholder="0" min="0" />
          </div>
          
          <div className="md:col-span-2 flex items-center mt-4 space-x-3">
            <button type="submit" className={`px-6 py-3 rounded-xl font-bold text-white shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all ${editingId ? 'bg-amber-500 hover:bg-amber-600' : 'bg-blue-600 hover:bg-blue-700'}`}>
              {editingId ? 'Lưu cập nhật' : 'Thêm vào kho'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="px-6 py-3 rounded-xl font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-all">
                Hủy bỏ
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Tên sách</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Tác giả</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Giá</th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Tồn kho</th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Thao tác</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {books.map((book) => (
                <tr key={book.id} className="hover:bg-gray-50/80 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 font-medium">#{book.id}</td>
                  <td className="px-6 py-4 text-sm font-bold text-gray-800">{book.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{book.author}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600">
                    {book.price?.toLocaleString('vi-VN')} đ
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${
                      book.quantity > 10 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {book.quantity}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                    <div className="flex items-center justify-center space-x-3 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(book)} className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-2 rounded-lg transition-colors" title="Sửa">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                      </button>
                      <button onClick={() => handleDelete(book.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors" title="Xóa">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {books.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-gray-500">
                    Kho sách đang trống. Hãy thêm một vài cuốn sách mới nhé!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;