const db = require('../db');

exports.rateDeliverer = async (req, res) => {
  const { offerId, rating, feedback } = req.body;
  const userId = req.user.id;

  try {
    // Prevent double rating
    const [existing] = await db.query(`SELECT rating FROM offers WHERE id = ?`, [offerId]);
    if (existing[0]?.rating !== null)
      return res.status(400).json({ message: "Rating already submitted" });

    // Update rating + feedback
    await db.query(
      `UPDATE offers SET rating = ?, feedback = ? WHERE id = ?`,
      [rating, feedback, offerId]
    );

    // Get deliverer ID
    const [result] = await db.query(
      `SELECT user_id FROM offers WHERE id = ?`,
      [offerId]
    );
    const delivererId = result[0]?.user_id;
    if (!delivererId) return res.status(404).send('Deliverer not found');

    // Recalculate average trust score
    const [allRatings] = await db.query(
      `SELECT rating FROM offers WHERE user_id = ? AND rating IS NOT NULL`,
      [delivererId]
    );

    if (allRatings.length === 0) return res.status(400).send("No previous ratings");

    const total = allRatings.reduce((sum, row) => sum + row.rating, 0);
    const newTrust = Math.round(total / allRatings.length);

    // Update deliverer's profile
    await db.query(
      `UPDATE users SET trustScore = ?, totalCompleted = totalCompleted + 1 WHERE id = ?`,
      [newTrust, delivererId]
    );

    res.status(200).json({ message: 'Rating submitted!' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};
