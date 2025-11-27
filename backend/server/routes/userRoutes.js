const express = require('express');
const { getUsers, createUser } = require('../controllers/userController');
const { body } = require('express-validator');

const router = express.Router();

// @route   GET /api/users
router.get('/', getUsers);

// @route   POST /api/users
router.post(
    '/',
    [
        body('name', 'Name is required').not().isEmpty().trim(),
        body('email', 'Please include a valid email').isEmail().normalizeEmail(),
    ],
    createUser
);

module.exports = router;
