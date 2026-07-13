const { readDB, writeDB } = require('../middleware/db');
const { v4: uuidv4 } = require('uuid');

const STATUSES = ['upcoming', 'ongoing', 'completed', 'cancelled'];
const WASTE_TYPES = ['plastic', 'glass', 'metal', 'paper', 'organic', 'other'];
const POINTS_PER_KG = 10;

function getEvents(req, res) {
  const { city, status, dateFrom, dateTo } = req.query;
  const db = readDB();
  let events = db.events;

  if (city) events = events.filter((e) => e.city.toLowerCase() === city.toLowerCase());
  if (status) events = events.filter((e) => e.status === status);
  if (dateFrom) events = events.filter((e) => e.date >= dateFrom);
  if (dateTo) events = events.filter((e) => e.date <= dateTo);

  events = [...events].sort((a, b) => a.date.localeCompare(b.date));
  res.json(events);
}

function getEventById(req, res) {
  const db = readDB();
  const event = db.events.find((e) => e.id === req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  res.json(event);
}

function createEvent(req, res) {
  const { title, description, city, location, date, organizerName } = req.body;
  if (!title || !city || !date) return res.status(400).json({ error: 'title, city, and date are required' });

  const db = readDB();
  const event = {
    id: uuidv4(),
    title,
    description: description || '',
    city,
    location: location || '',
    date,
    status: 'upcoming',
    organizerName: organizerName || '',
    totalWasteKg: 0,
    participantsCount: 0,
    isFeatured: false,
    createdAt: new Date().toISOString(),
  };
  db.events.push(event);
  writeDB(db);
  res.status(201).json(event);
}

function updateEventStatus(req, res) {
  const { status } = req.body;
  if (!STATUSES.includes(status)) return res.status(400).json({ error: `status must be one of: ${STATUSES.join(', ')}` });

  const db = readDB();
  const index = db.events.findIndex((e) => e.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Event not found' });
  db.events[index].status = status;
  writeDB(db);
  res.json(db.events[index]);
}

function featureEvent(req, res) {
  const db = readDB();
  const index = db.events.findIndex((e) => e.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Event not found' });
  db.events[index].isFeatured = !db.events[index].isFeatured;
  writeDB(db);
  res.json(db.events[index]);
}

function deleteEvent(req, res) {
  const db = readDB();
  const index = db.events.findIndex((e) => e.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Event not found' });
  const id = req.params.id;
  db.events.splice(index, 1);
  db.participants = db.participants.filter((p) => p.eventId !== id);
  db.wasteLogs = db.wasteLogs.filter((w) => w.eventId !== id);
  writeDB(db);
  res.json({ message: 'Event deleted' });
}

function registerParticipant(req, res) {
  const { name, email, phone } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'name and email are required' });

  const db = readDB();
  const eventIndex = db.events.findIndex((e) => e.id === req.params.id);
  if (eventIndex === -1) return res.status(404).json({ error: 'Event not found' });

  const existing = db.participants.find((p) => p.eventId === req.params.id && p.email === email);
  if (existing) return res.status(400).json({ error: 'Already registered for this event' });

  const participant = {
    id: uuidv4(),
    eventId: req.params.id,
    name,
    email,
    phone: phone || '',
    points: 0,
    createdAt: new Date().toISOString(),
  };
  db.participants.push(participant);
  db.events[eventIndex].participantsCount += 1;

  writeDB(db);
  res.status(201).json(participant);
}

function getParticipants(req, res) {
  const db = readDB();
  res.json(db.participants.filter((p) => p.eventId === req.params.id));
}

function logWaste(req, res) {
  const { type, kg, loggedBy } = req.body;
  if (!type || !kg || !loggedBy) return res.status(400).json({ error: 'type, kg, and loggedBy (email) are required' });
  if (!WASTE_TYPES.includes(type)) return res.status(400).json({ error: `type must be one of: ${WASTE_TYPES.join(', ')}` });

  const db = readDB();
  const eventIndex = db.events.findIndex((e) => e.id === req.params.id);
  if (eventIndex === -1) return res.status(404).json({ error: 'Event not found' });

  const participantIndex = db.participants.findIndex((p) => p.eventId === req.params.id && p.email === loggedBy);
  if (participantIndex === -1) return res.status(404).json({ error: 'Participant not registered for this event' });

  const kgNum = Number(kg);
  const log = {
    id: uuidv4(),
    eventId: req.params.id,
    type,
    kg: kgNum,
    loggedBy,
    createdAt: new Date().toISOString(),
  };
  db.wasteLogs.push(log);

  db.events[eventIndex].totalWasteKg = Number((db.events[eventIndex].totalWasteKg + kgNum).toFixed(2));
  db.participants[participantIndex].points += Math.round(kgNum * POINTS_PER_KG);

  writeDB(db);
  res.status(201).json({ log, participant: db.participants[participantIndex] });
}

function getLeaderboard(req, res) {
  const db = readDB();
  const totals = {};
  for (const p of db.participants) {
    if (!totals[p.email]) totals[p.email] = { email: p.email, name: p.name, points: 0 };
    totals[p.email].points += p.points;
  }
  const leaderboard = Object.values(totals).sort((a, b) => b.points - a.points);
  res.json(leaderboard);
}

module.exports = {
  getEvents, getEventById, createEvent, updateEventStatus, featureEvent, deleteEvent,
  registerParticipant, getParticipants, logWaste, getLeaderboard, STATUSES, WASTE_TYPES,
};
