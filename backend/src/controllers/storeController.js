const { Store, User, Rating } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

exports.getAllStores = async (req, res) => {
  try {
    const { search, sortBy = 'createdAt', order = 'DESC' } = req.query;
    
    let whereClause = {};
    
    // Add search functionality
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
      order: [[sortBy, order]],
      attributes: ['id', 'name', 'address', 'description', 'createdAt']
    });
    
    // Add ratings data
    const storesWithRatings = await Promise.all(stores.map(async (store) => {
      const ratingStats = await Rating.findOne({
        where: { storeId: store.id },
        attributes: [
          [sequelize.fn('AVG', sequelize.col('rating')), 'averageRating'],
          [sequelize.fn('COUNT', sequelize.col('id')), 'ratingCount']
        ],
        raw: true
      });
      
      return {
        id: store.id,
        name: store.name,
        address: store.address,
        description: store.description,
        createdAt: store.createdAt,
        averageRating: parseFloat(ratingStats?.averageRating || 0),
        ratingCount: parseInt(ratingStats?.ratingCount || 0)
      };
    }));
    
    res.json(storesWithRatings);
    
  } catch (error) {
    console.error('Error fetching stores:', error);
    res.status(500).json({ 
      error: 'Failed to fetch stores'
    });
  }
};

exports.getStoreById = async (req, res) => {
  res.json({ message: "Get store by ID endpoint" });
};

exports.createStore = async (req, res) => {
  try {
    const { name, address, description } = req.body;
    
    if (!name || !address) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name and address are required' 
      });
    }
    
    const store = await Store.create({
      name,
      address,
      description,
      ownerId: req.user.id
    });
    
    res.status(201).json({
      success: true,
      message: 'Store created successfully',
      store: {
        id: store.id,
        name: store.name,
        address: store.address,
        description: store.description,
        ownerId: store.ownerId
      }
    });
    
  } catch (error) {
    console.error('Error creating store:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create store' 
    });
  }
};

exports.updateStore = async (req, res) => {
  res.json({ message: "Update store endpoint" });
};

exports.deleteStore = async (req, res) => {
  res.json({ message: "Delete store endpoint" });
};

exports.getOwnerDashboard = async (req, res) => {
  try {
    // Get owner's stores
    const stores = await Store.findAll({
      where: { ownerId: req.user.id },
      include: [
        {
          model: Rating,
          include: [
            {
              model: User,
              attributes: ['id', 'name', 'email']
            }
          ]
        }
      ]
    });
    
    if (stores.length === 0) {
      return res.json({
        success: true,
        message: 'No stores found for this owner',
        stores: [],
        averageRating: 0,
        totalRatings: 0
      });
    }
    
    // For simplicity, get first store
    const store = stores[0];
    
    // Calculate stats
    const ratingStats = await Rating.findOne({
      where: { storeId: store.id },
      attributes: [
        [sequelize.fn('AVG', sequelize.col('rating')), 'averageRating'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'ratingCount']
      ],
      raw: true
    });
    
    // Format ratings
    const formattedRatings = store.Ratings ? store.Ratings.map(rating => ({
      id: rating.id,
      rating: rating.rating,
      comment: rating.comment,
      createdAt: rating.createdAt,
      user: {
        id: rating.User.id,
        name: rating.User.name,
        email: rating.User.email
      }
    })) : [];
    
    res.json({
      success: true,
      store: {
        id: store.id,
        name: store.name,
        address: store.address,
        description: store.description,
        averageRating: parseFloat(ratingStats?.averageRating || 0).toFixed(1),
        ratingCount: parseInt(ratingStats?.ratingCount || 0)
      },
      ratings: formattedRatings,
      totalRatings: formattedRatings.length
    });
    
  } catch (error) {
    console.error('Owner dashboard error:', error);
    res.status(500).json({ success: false, error: 'Failed to load dashboard' });
  }
};