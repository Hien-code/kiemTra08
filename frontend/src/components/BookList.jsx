import React, { useState, useEffect } from 'react';
import bookService from '../services/bookService';
import authService from '../services/authService';
import { useNavigate } from 'react-router-dom';

const BookList = () => {
  const [books, setBooks] = useState([]);
  const [searchTitle, setSearchTitle] = useState('');
  const [preferences, setPreferences] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const currentUser = authService.getCurrentUser();
  const navigate = useNavigate();

  useEffect(() => {
    retrieveBooks();
  }, []);

  const retrieveBooks = () => {
    bookService.getAllBooks()
      .then(response => {
        setBooks(response.data);
      })
      .catch(e => {
        console.log(e);
      });
  };

  const handleSearch = () => {
    bookService.getAllBooks(searchTitle)
      .then(response => {
        setBooks(response.data);
      })
      .catch(e => {
        console.log(e);
      });
  };

  const handleAIRecommend = () => {
    if (!preferences) return;
    setLoadingAI(true);
    setRecommendation('');
    bookService.getRecommendations(preferences)
      .then(response => {
        setRecommendation(response.data);
        setLoadingAI(false);
      })
      .catch(e => {
        setRecommendation("Không thể lấy gợi ý AI lúc này. Vui lòng thử lại sau.");
        setLoadingAI(false);
      });
  };

  const addToCart = (book) => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    // Logic thêm vào giỏ hàng (sử dụng localStorage tạm thời)
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingItem = cart.find(item => item.bookId === book.id);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ bookId: book.id, title: book.title, price: book.price, quantity: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    // Tạm thời dùng alert, sau này rảnh ông nên thay bằng Toast Message (như react-toastify) cho xịn
    alert(`Đã thêm "${book.title}" vào giỏ hàng!`);
  };

  return (
    <div className="container mx-auto p-4 max-w-7xl min-h-screen bg-gray-50/50">
      
      {/* 1. AI Recommendation Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl shadow-xl p-8 mb-10 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Background Decorative SVG */}
        <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
           <svg width="400" height="400" fill="none" viewBox="0 0 24 24" stroke="white"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        </div>

        <div className="w-full md:w-1/3 text-white z-10">
          <h2 className="text-3xl font-extrabold mb-2">Trợ lý AI Groq</h2>
          <p className="text-blue-100 text-sm">Không biết chọn sách gì? Để AI gợi ý cho bạn dựa trên sở thích cá nhân nhé.</p>
        </div>

        <div className="w-full md:w-2/3 z-10 flex flex-col gap-4">
          <div className="flex bg-white/10 p-2 rounded-2xl backdrop-blur-md border border-white/20 shadow-inner">
            <input
              type="text"
              className="flex-1 bg-transparent border-none px-4 py-2 text-white placeholder-blue-200 focus:outline-none focus:ring-0"
              placeholder="VD: khoa học viễn tưởng, lãng mạn, phát triển bản thân..."
              value={preferences}
              onChange={(e) => setPreferences(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAIRecommend()}
            />
            <button
              onClick={handleAIRecommend}
              disabled={loadingAI || !preferences}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold transition-all duration-300 ${
                loadingAI || !preferences 
                  ? 'bg-white/30 text-white/50 cursor-not-allowed' 
                  : 'bg-yellow-400 hover:bg-yellow-300 text-indigo-900 shadow-lg hover:shadow-yellow-400/50 transform hover:-translate-y-0.5'
              }`}
            >
              {loadingAI ? (
                <span className="animate-pulse">Đang suy nghĩ...</span>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.381z" clipRule="evenodd" /></svg>
                  Gợi ý ngay
                </>
              )}
            </button>
          </div>

          {/* AI Response Box */}
          {recommendation && (
            <div className="bg-white/95 backdrop-blur-xl text-gray-800 p-5 rounded-2xl shadow-2xl border border-white/50 transform transition-all duration-500 animate-fade-in-up">
              <div className="flex items-center gap-2 mb-2">
                <span className="flex h-3 w-3 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-purple-500"></span>
                </span>
                <span className="text-xs font-bold text-purple-600 uppercase tracking-wider">AI Trả lời</span>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">{recommendation}</p>
            </div>
          )}
        </div>
      </div>

      {/* 2. Header & Search Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">
          Khám phá <span className="text-blue-600">Thế giới Sách</span>
        </h2>
        
        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-20 py-3 border-gray-200 rounded-full shadow-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-white transition-all outline-none"
            placeholder="Tìm kiếm sách theo tên..."
            value={searchTitle}
            onChange={(e) => setSearchTitle(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button
            onClick={handleSearch}
            className="absolute inset-y-1 right-1 px-4 text-sm font-medium text-white bg-blue-600 rounded-full hover:bg-blue-700 transition-colors shadow-sm"
          >
            Tìm
          </button>
        </div>
      </div>

      {/* 3. Book Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {books.length > 0 ? (
          books.map((book) => (
            <div key={book.id} className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-xl border border-gray-100 transform hover:-translate-y-1 transition-all duration-300 flex flex-col h-full group relative">
              
              {/* Badge số lượng ít */}
              {book.quantity > 0 && book.quantity <= 5 && (
                <div className="absolute top-2 right-2 z-10 bg-orange-100 text-orange-600 text-xs font-bold px-2 py-1 rounded-full">
                  Sắp hết
                </div>
              )}

              {/* Hết hàng Overlay */}
              {book.quantity === 0 && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-2xl">
                  <div className="bg-red-500 text-white font-bold px-4 py-2 rounded-lg shadow-lg rotate-12 transform scale-110">
                    HẾT HÀNG
                  </div>
                </div>
              )}

              {/* Image Placeholder */}
              <div className="aspect-[3/4] w-full bg-gradient-to-tr from-gray-100 to-gray-200 rounded-xl mb-4 flex items-center justify-center overflow-hidden relative">
                {book.coverImage ? (
                   <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                   <span className="text-gray-400 font-medium z-10 group-hover:scale-110 transition-transform duration-300 flex flex-col items-center">
                     <svg className="w-8 h-8 mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                     Bìa sách
                   </span>
                )}
                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>

              {/* Book Info */}
              <div className="flex flex-col flex-grow">
                <h3 className="font-bold text-lg text-gray-800 line-clamp-2 mb-1 group-hover:text-blue-600 transition-colors">
                  {book.title}
                </h3>
                <p className="text-sm text-gray-500 mb-3">{book.author}</p>
                
                {/* Giá và Nút Thêm vào giỏ */}
                <div className="mt-auto pt-3 border-t border-gray-50 flex flex-col gap-3">
                  <div className="flex justify-between items-end">
                    <span className="font-bold text-xl text-blue-600">
                      {book.price?.toLocaleString('vi-VN')} đ
                    </span>
                    <span className="text-xs text-gray-400 font-medium">Kho: {book.quantity}</span>
                  </div>
                  
                  <button
                    onClick={() => addToCart(book)}
                    disabled={book.quantity === 0}
                    className={`w-full py-2.5 rounded-xl font-semibold flex justify-center items-center gap-2 transition-all duration-300 ${
                      book.quantity > 0 
                        ? 'bg-gray-50 text-blue-600 hover:bg-blue-600 hover:text-white border border-blue-100 hover:border-transparent hover:shadow-md' 
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                    }`}
                  >
                    {book.quantity > 0 ? (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                        Thêm vào giỏ
                      </>
                    ) : 'Tạm hết hàng'}
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-2xl border border-dashed border-gray-300">
             <svg className="mx-auto h-12 w-12 text-gray-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
             <p className="text-lg">Không tìm thấy cuốn sách nào phù hợp.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookList;