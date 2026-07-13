const router = require('express').Router();
const adminAuth = require('../middleware/auth');
const c = require('../controllers/partners');

router.get('/', c.getPartners);
router.post('/', c.createPartner);
router.patch('/:id/feature', adminAuth, c.featurePartner);
router.delete('/:id', adminAuth, c.deletePartner);

module.exports = router;
