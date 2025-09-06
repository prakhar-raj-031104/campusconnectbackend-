const { getUserById } = require('../models/userModel');

const fetchUserProfile = (req, res) => {
  console.log("📥 [userController] fetchUserProfile called");
  console.log("👤 [userController] req.user received from middleware:", req.user);

  const userId = req.user?.id || req.session?.userId;
  if (!userId) {
    console.warn("⚠️ [userController] No userId found in req.user or session");
    return res.status(400).json({ error: "Invalid session or token" });
  }

  getUserById(userId, (err, user) => {
    if (err) {
      console.error("❌ [userController] Error fetching user from DB:", err.message);
      return res.status(500).json({ error: 'DB error' });
    }

    if (!user) {
      console.warn("⚠️ [userController] No user found in DB for ID:", userId);
      return res.status(404).json({ error: 'User not found' });
    }

    const payload = {
      userId:      user.id,
      initials:    user.name
                     .split(' ')
                     .map(n => n[0])
                     .join(''),
      displayName: user.name,
      email:       user.email,
      role:        user.role,
      memberSince: new Date(user.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      year:  'numeric'
                    }),
      preferredDestinations: user.preferredDestinations,
      pastTrips:             user.pastTrips || [],
      totalCompleted:        user.totalCompleted,
      trustScore:            user.trustScore      || 0,
      avgEarnings:           user.avgEarnings     || 0,
      avgTip:                user.avgTip          || 0,
      walletBalance:         user.walletBalance   || 0,
      totalEarned:           user.totalEarned     || 0,
      totalSpent:            user.totalSpent      || 0,
      pastRequests:          user.pastRequests    || []
    };

    console.log("✅ [userController] Sending profile response for user ID:", userId);
    res.json(payload);
  });
};

module.exports = { fetchUserProfile };
