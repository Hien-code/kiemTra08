import api from './api';

const getAllBooks = (title = '') => {
  return api.get(`/books${title ? `?title=${title}` : ''}`);
};

const getBookById = (id) => {
  return api.get(`/books/${id}`);
};

const createBook = (bookData) => {
  return api.post('/books', bookData);
};

const updateBook = (id, bookData) => {
  return api.put(`/books/${id}`, bookData);
};

const deleteBook = (id) => {
  return api.delete(`/books/${id}`);
};

const getRecommendations = (preferences) => {
  return api.get(`/books/recommend?preferences=${encodeURIComponent(preferences)}`);
};

const bookService = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getRecommendations,
};

export default bookService;
