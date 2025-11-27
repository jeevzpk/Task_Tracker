const Task = require('../models/Task');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Public
const getTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find().populate('assigneeId', 'name email');

        res.status(200).json({
            success: true,
            message: 'Tasks retrieved successfully',
            data: tasks,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Public
const createTask = async (req, res, next) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                data: errors.array(),
            });
        }

        // Validate that assigneeId exists
        const user = await User.findById(req.body.assigneeId);
        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid assigneeId: User does not exist',
                data: null,
            });
        }

        const task = await Task.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: task,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get task by ID
// @route   GET /api/tasks/:id
// @access  Public
const getTaskById = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id).populate('assigneeId', 'name email');

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found',
                data: null,
            });
        }

        res.status(200).json({
            success: true,
            message: 'Task retrieved successfully',
            data: task,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update task
// @route   PATCH /api/tasks/:id
// @access  Public
const updateTask = async (req, res, next) => {
    try {
        const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        }).populate('assigneeId', 'name email');

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found',
                data: null,
            });
        }

        res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            data: task,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Public
const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id).lean();

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found',
                data: null,
            });
        }

        res.status(200).json({
            success: true,
            message: 'Task deleted successfully',
            data: null,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getTasks,
    createTask,
    getTaskById,
    updateTask,
    deleteTask,
};
