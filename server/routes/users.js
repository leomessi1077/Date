import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import User from '../models/User.js';
import ConnectionRequest from '../models/ConnectionRequest.js';

const router = express.Router();

// Discover users
router.get('/discover', authenticateToken, async (req, res) => {
  try {
    const { filter } = req.query;
    const currentUser = req.user;

    // Get users who have sent or received requests from current user
    const requests = await ConnectionRequest.find({
      $or: [{ sender: currentUser._id }, { recipient: currentUser._id }],
    });

    const excludedUserIds = requests.map((r) =>
      r.sender.toString() === currentUser._id.toString() ? r.recipient : r.sender
    );
    excludedUserIds.push(currentUser._id);

    // Build query
    const query = {
      _id: { $nin: excludedUserIds },
      profileCompleted: true,
    };

    // Apply gender filter based on user's preference
    if (filter && filter !== 'all') {
      query.gender = filter;
    } else if (currentUser.lookingFor && currentUser.lookingFor !== 'both') {
      query.gender = currentUser.lookingFor;
    }

    // Fetch users (limit increased to allow for filtering)
    let users = await User.find(query)
      .select('-password -email -phone')
      .limit(100);

    // Location-based filtering (if user has location)
    if (currentUser.coordinates && currentUser.coordinates.latitude && currentUser.coordinates.longitude) {
      users = users.map(user => {
        if (user.coordinates && user.coordinates.latitude && user.coordinates.longitude) {
          const distance = calculateDistance(
            currentUser.coordinates.latitude,
            currentUser.coordinates.longitude,
            user.coordinates.latitude,
            user.coordinates.longitude
          );
          return { ...user.toObject(), distance };
        }
        return { ...user.toObject(), distance: null };
      });

      // Filter by distance (e.g., 50km) and sort
      users = users
        .filter(u => u.distance !== null && u.distance <= 50000) // 50km
        .sort((a, b) => a.distance - b.distance);
    } else {
      users = users.map(u => u.toObject ? u.toObject() : u);
    }

    // Smart Interest Filtering: Sort by shared interests
    if (currentUser.interests && currentUser.interests.length > 0) {
      users = users.sort((a, b) => {
        const aShared = a.interests ? a.interests.filter(i => currentUser.interests.includes(i)).length : 0;
        const bShared = b.interests ? b.interests.filter(i => currentUser.interests.includes(i)).length : 0;
        return bShared - aShared; // Descending order
      });
    }

    // Limit to 20 after sorting
    users = users.slice(0, 20);

    // Calculate age and shared interests count
    const usersWithAge = users.map((user) => {
      const age = user.dateOfBirth
        ? Math.floor((new Date() - new Date(user.dateOfBirth)) / 31557600000)
        : null;

      const sharedInterestsCount = user.interests
        ? user.interests.filter(i => currentUser.interests?.includes(i)).length
        : 0;

      return { ...user, age, sharedInterestsCount };
    });

    res.json(usersWithAge);
  } catch (error) {
    console.error('Discover users error:', error);
    res.status(500).json({ message: 'Failed to load users' });
  }
});

// Helper function to calculate distance (Haversine formula)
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
