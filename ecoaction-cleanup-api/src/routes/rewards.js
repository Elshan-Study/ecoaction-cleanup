const router = require('express').Router();
const c = require('../controllers/partners');

router.get('/', c.getRewards);
router.post('/', c.createReward);
router.post('/:id/redeem', c.redeemReward);

module.exports = router;
