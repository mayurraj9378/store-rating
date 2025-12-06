const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const { Rating, Store, User } = require('../models');

// Get user's ratings
router.get('/my', authenticate, async (req, res) => {
  try {
    const ratings = await Rating.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: Store,
          attributes: ['id', 'name', 'address']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    res.json({
      success: true,
      count: ratings.length,
      ratings: ratings.map(r => ({
        id: r.id,
        storeId: r.storeId,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
        store: {
          id: r.Store.id,
          name: r.Store.name,
          address: r.Store.address
        }
      }))
    });
  } catch (error) {
    console.error('Error fetching user ratings:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch ratings' 
    });
  }
});

// Submit or update rating
router.post('/', authenticate, async (req, res) => {
  try {
    const { storeId, rating, comment } = req.body;
    
    // Validate
    if (!storeId || rating === undefined) {
      return res.status(400).json({ 
        success: false, 
        error: 'Store ID and rating are required' 
      });
    }
    
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ 
        success: false, 
        error: 'Rating must be between 1 and 5' 
      });
    }
    
    // Check if store exists
    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ 
        success: false, 
        error: 'Store not found' 
      });
    }
    
    // Check if rating exists
    const existingRating = await Rating.findOne({
      where: { 
        userId: req.user.id, 
        storeId 
      }
    });
    
    let ratingRecord;
    let message;
    
    if (existingRating) {
      // Update existing rating
      existingRating.rating = rating;
      if (comment !== undefined) {
        existingRating.comment = comment;
      }
      await existingRating.save();
      ratingRecord = existingRating;
      message = 'Rating updated successfully';
    } else {
      // Create new rating
      ratingRecord = await Rating.create({
        userId: req.user.id,
        storeId,
        rating,
        comment: comment || null
      });
      message = 'Rating submitted successfully';
    }
    
    res.json({
      success: true,
      message,
      rating: {
        id: ratingRecord.id,
        userId: ratingRecord.userId,
        storeId: ratingRecord.storeId,
        rating: ratingRecord.rating,
        comment: ratingRecord.comment,
        createdAt: ratingRecord.createdAt
      }
    });
    
  } catch (error) {
    console.error('Error submitting rating:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to submit rating'
    });
  }
});

// Delete rating
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const rating = await Rating.findByPk(req.params.id);
    
    if (!rating) {
      return res.status(404).json({ 
        success: false, 
        error: 'Rating not found' 
      });
    }
    
    // Check ownership
    if (rating.userId !== req.user.id) {
      return res.status(403).json({ 
        success: false, 
        error: 'Not authorized to delete this rating' 
      });
    }
    
    await rating.destroy();
    
    res.json({ 
      success: true, 
      message: 'Rating deleted successfully' 
    });
    
  } catch (error) {
    console.error('Error deleting rating:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete rating' 
    });
  }
});

module.exports = router;