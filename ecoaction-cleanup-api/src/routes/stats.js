const router = require('express').Router();
const { readDB } = require('../middleware/db');

router.get('/', (req, res) => {
  const db = readDB();
  const totalWasteCollectedKg = Number(db.events.reduce((sum, e) => sum + e.totalWasteKg, 0).toFixed(2));
  const uniqueVolunteers = new Set(db.participants.map((p) => p.email));
  res.json({
    totalEvents: db.events.length,
    totalWasteCollectedKg,
    totalVolunteers: uniqueVolunteers.size,
    co2SavedKg: Number((totalWasteCollectedKg * 0.5).toFixed(1)),
    totalPartners: db.partners.length,
    totalRedemptions: db.redemptions.length,
  });
});

module.exports = router;
