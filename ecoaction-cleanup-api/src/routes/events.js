const router = require('express').Router();
const adminAuth = require('../middleware/auth');
const c = require('../controllers/events');

router.get('/leaderboard', c.getLeaderboard);
router.get('/', c.getEvents);
router.post('/', c.createEvent);
router.get('/:id', c.getEventById);
router.patch('/:id/status', c.updateEventStatus);
router.patch('/:id/feature', adminAuth, c.featureEvent);
router.delete('/:id', adminAuth, c.deleteEvent);
router.post('/:id/register', c.registerParticipant);
router.get('/:id/participants', c.getParticipants);
router.post('/:id/log-waste', c.logWaste);

module.exports = router;
