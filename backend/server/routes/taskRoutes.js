const express = require('express');
const {
    getTasks,
    createTask,
    getTaskById,
    updateTask,
    deleteTask,
} = require('../controllers/taskController');
const { body } = require('express-validator');

const router = express.Router();

// @route   GET /api/tasks
router.get('/', getTasks);

// @route   POST /api/tasks
router.post(
    '/',
    [
        body('title', 'Title is required').not().isEmpty().trim(),
    ],
    createTask
);

// @route   GET /api/tasks/:id
router.get('/:id', getTaskById);

// @route   PATCH /api/tasks/:id
router.patch('/:id', updateTask);

// @route   DELETE /api/tasks/:id
router.delete('/:id', deleteTask);

module.exports = router;
