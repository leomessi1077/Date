import express from 'express';
import axios from 'axios';
import { authenticateToken } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// Update user location
router.post('/update', authenticateToken, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    // Get address from coordinates using Google Geocoding API
    let address = '';
    try {
      const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
        params: {
          latlng: `${latitude},${longitude}`,
          key: process.env.GOOGLE_MAPS_API_KEY,
        },
      });

      if (response.data.results && response.data.results.length > 0) {
        address = response.data.results[0].formatted_address;
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      address = 'Address not available';
    }

    // Update user location
    const user = await User.findById(req.user._id);
    user.coordinates = { latitude, longitude };
    user.address = address;
    await user.save();

    res.json({
      message: 'Location updated successfully',
      location: {
        coordinates: { latitude, longitude },
        address: address,
      },
    });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ message: 'Failed to update location' });
  }
});

// Get user's current location
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    res.json({
      coordinates: user.coordinates,
      address: user.address,
    });
  } catch (error) {
    console.error('Get location error:', error);
    res.status(500).json({ message: 'Failed to get location' });
  }
});

// Get nearby users
router.get('/nearby', authenticateToken, async (req, res) => {
  try {
    const { latitude, longitude, radius = 5000 } = req.query; // radius in meters, default 5km

    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const user = await User.findById(req.user._id);

    // Find users within radius using geospatial query
    const nearbyUsers = await User.find({
      _id: { $ne: req.user._id }, // Exclude current user
      coordinates: {
        $exists: true,
      },
      profileCompleted: true,
    });

    // Calculate distance for each user and filter by radius
    const usersWithDistance = nearbyUsers
      .map((nearbyUser) => {
        if (!nearbyUser.coordinates.latitude || !nearbyUser.coordinates.longitude) {
          return null;
        }

        const distance = calculateDistance(
          parseFloat(latitude),
          parseFloat(longitude),
          nearbyUser.coordinates.latitude,
          nearbyUser.coordinates.longitude
        );

        return {
          ...nearbyUser.toObject(),
          distance: Math.round(distance), // in meters
        };
      })
      .filter((user) => user && user.distance <= radius)
      .sort((a, b) => a.distance - b.distance);

    res.json({ nearbyUsers: usersWithDistance });
  } catch (error) {
    console.error('Get nearby users error:', error);
    res.status(500).json({ message: 'Failed to get nearby users' });
  }
});

// Helper function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

export default router;

