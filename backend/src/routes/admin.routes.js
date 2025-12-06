const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
const { User, Store, Rating } = require('../models');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/role');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

// Admin middleware
const isAdmin = authorize('admin');

// Admin dashboard statistics
router.get('/dashboard/stats', authenticate, isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();
    
    // Get average rating across all stores
    const avgRatingResult = await Rating.findOne({
      attributes: [
        [sequelize.fn('AVG', sequelize.col('rating')), 'average']
      ],
      raw: true
    });
    
    // Get users by role
    const usersByRole = await User.findAll({
      attributes: [
        'role',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['role'],
      raw: true
    });
    
    const usersByRoleObj = {};
    usersByRole.forEach(item => {
      usersByRoleObj[item.role] = parseInt(item.count);
    });
    
    res.json({
      success: true,
      stats: {
        totalUsers,
        totalStores,
        totalRatings,
        averageRating: parseFloat(avgRatingResult?.average || 0).toFixed(1),
        usersByRole: usersByRoleObj
      }
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch statistics' });
  }
});

// Get all users with filters
router.get('/users', authenticate, isAdmin, async (req, res) => {
  try {
    const { search, role, sortBy = 'createdAt', order = 'DESC' } = req.query;
    
    let whereClause = {};
    
    if (search) {
      whereClause = {
        [Op.or]: [
          { name: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } },
          { address: { [Op.like]: `%${search}%` } }
        ]
      };
    }
    
    if (role && role !== 'all') {
      whereClause.role = role;
    }
    
    const users = await User.findAll({
      where: whereClause,
      order: [[sortBy, order]],
      attributes: { exclude: ['password'] }
    });
    
    res.json({ success: true, users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch users' });
  }
});

// Create new user (admin only)
router.post('/users', authenticate, isAdmin, async (req, res) => {
  try {
    const { name, email, password, address, role = 'user' } = req.body;
    
    // Validations
    if (!name || !email || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name, email and password are required' 
      });
    }
    
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email already registered' 
      });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      address,
      role
    });
    
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
        createdAt: user.createdAt
      }
    });
    
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ success: false, error: 'Failed to create user' });
  }
});

// Delete user
router.delete('/users/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Prevent self-deletion
    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({ 
        success: false, 
        error: 'Cannot delete your own account' 
      });
    }
    
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }
    
    await user.destroy();
    
    res.json({ 
      success: true, 
      message: 'User deleted successfully' 
    });
    
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete user' });
  }
});

// Get all stores with filters (admin view)
router.get('/stores', authenticate, isAdmin, async (req, res) => {
  try {
    const { search, sortBy = 'createdAt', order = 'DESC' } = req.query;
    
    let whereClause = {};
    
    if (search) {
      whereClause = {
        [Op.or]: [
          { name: { [Op.like]: `%${search}%` } },
          { address: { [Op.like]: `%${search}%` } }
        ]
      };
    }
    
    const stores = await Store.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [[sortBy, order]]
    });
    
    res.json({ success: true, stores });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch stores' });
  }
});

module.exports = router;