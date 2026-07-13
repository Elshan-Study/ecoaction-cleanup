const router = require('express').Router();
const c = require('../controllers/partners');

router.get('/:email/points', c.getUserPointsRoute);
router.get('/:email/redemptions', c.getUserRedemptions);

module.exports = router;
