const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const { protect, adminOnly } = require('../middleware/auth.middleware');

// @route   GET /api/books
// @desc    Get all books with search/filter
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { search, category, available } = req.query;
        const query = { isActive: true };

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { author: { $regex: search, $options: 'i' } },
                { isbn: { $regex: search, $options: 'i' } }
            ];
        }

        if (category) {
            query.category = category;
        }

        if (available === 'true') {
            query.availableCopies = { $gt: 0 };
        }

        const books = await Book.find(query).sort('title');
        res.json({ success: true, count: books.length, data: books });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/books/categories
// @desc    Get all unique categories
// @access  Private
router.get('/categories', protect, async (req, res) => {
    try {
        const categories = await Book.distinct('category', { isActive: true });
        res.json({ success: true, data: categories });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/books/:id
// @desc    Get single book
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }
        res.json({ success: true, data: book });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/books
// @desc    Create a book
// @access  Private/Admin
router.post('/', protect, adminOnly, async (req, res) => {
    try {
        const { title, author, category, isbn, description, coverImage, totalCopies } = req.body;

        const book = await Book.create({
            title,
            author,
            category,
            isbn,
            description,
            coverImage,
            totalCopies,
            availableCopies: totalCopies
        });

        res.status(201).json({ success: true, data: book });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/books/:id
// @desc    Update a book
// @access  Private/Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        const { title, author, category, isbn, description, coverImage, totalCopies, isActive } = req.body;

        // Adjust available copies if total copies changed
        if (totalCopies !== undefined) {
            const diff = totalCopies - book.totalCopies;
            book.availableCopies = Math.max(0, book.availableCopies + diff);
            book.totalCopies = totalCopies;
        }

        if (title) book.title = title;
        if (author) book.author = author;
        if (category) book.category = category;
        if (isbn !== undefined) book.isbn = isbn;
        if (description !== undefined) book.description = description;
        if (coverImage !== undefined) book.coverImage = coverImage;
        if (isActive !== undefined) book.isActive = isActive;

        await book.save();
        res.json({ success: true, data: book });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/books/:id
// @desc    Delete a book
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
    try {
        const book = await Book.findByIdAndDelete(req.params.id);
        if (!book) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }
        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
