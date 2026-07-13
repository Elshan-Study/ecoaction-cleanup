const { readDB, writeDB } = require('../middleware/db');
const { v4: uuidv4 } = require('uuid');

function getPartners(req, res) {
  const { city, category } = req.query;
  const db = readDB();
  let partners = db.partners;
  if (city) partners = partners.filter((p) => p.city.toLowerCase() === city.toLowerCase());
  if (category) partners = partners.filter((p) => p.category === category);
  partners = [...partners].sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
  res.json(partners);
}

function createPartner(req, res) {
  const { name, city, category } = req.body;
  if (!name || !city) return res.status(400).json({ error: 'name and city are required' });

  const db = readDB();
  const partner = {
    id: uuidv4(),
    name,
    city,
    category: category || 'other',
    isFeatured: false,
    createdAt: new Date().toISOString(),
  };
  db.partners.push(partner);
  writeDB(db);
  res.status(201).json(partner);
}

function featurePartner(req, res) {
  const db = readDB();
  const index = db.partners.findIndex((p) => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Partner not found' });
  db.partners[index].isFeatured = !db.partners[index].isFeatured;
  writeDB(db);
  res.json(db.partners[index]);
}

function deletePartner(req, res) {
  const db = readDB();
  const index = db.partners.findIndex((p) => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Partner not found' });
  const id = req.params.id;
  db.partners.splice(index, 1);
  db.rewards = db.rewards.filter((r) => r.partnerId !== id);
  writeDB(db);
  res.json({ message: 'Partner deleted' });
}

function getRewards(req, res) {
  const { partnerId } = req.query;
  const db = readDB();
  let rewards = db.rewards;
  if (partnerId) rewards = rewards.filter((r) => r.partnerId === partnerId);
  res.json(rewards);
}

function createReward(req, res) {
  const { partnerId, title, description, pointsCost, stock } = req.body;
  if (!partnerId || !title || pointsCost === undefined) {
    return res.status(400).json({ error: 'partnerId, title, and pointsCost are required' });
  }

  const db = readDB();
  const partner = db.partners.find((p) => p.id === partnerId);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });

  const reward = {
    id: uuidv4(),
    partnerId,
    partnerName: partner.name,
    title,
    description: description || '',
    pointsCost: Number(pointsCost),
    stock: stock !== undefined ? Number(stock) : 100,
    createdAt: new Date().toISOString(),
  };
  db.rewards.push(reward);
  writeDB(db);
  res.status(201).json(reward);
}

function getUserPoints(email) {
  const db = readDB();
  const earned = db.participants.filter((p) => p.email === email).reduce((sum, p) => sum + p.points, 0);
  const spent = db.redemptions.filter((r) => r.userEmail === email).reduce((sum, r) => sum + r.pointsSpent, 0);
  return { earned, spent, balance: earned - spent };
}

function redeemReward(req, res) {
  const { userEmail } = req.body;
  if (!userEmail) return res.status(400).json({ error: 'userEmail is required' });

  const db = readDB();
  const rewardIndex = db.rewards.findIndex((r) => r.id === req.params.id);
  if (rewardIndex === -1) return res.status(404).json({ error: 'Reward not found' });
  const reward = db.rewards[rewardIndex];

  if (reward.stock <= 0) return res.status(400).json({ error: 'Reward out of stock' });

  const points = getUserPoints(userEmail);
  if (points.balance < reward.pointsCost) return res.status(400).json({ error: 'Not enough points' });

  const redemption = {
    id: uuidv4(),
    rewardId: reward.id,
    rewardTitle: reward.title,
    userEmail,
    pointsSpent: reward.pointsCost,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  db.redemptions.push(redemption);
  db.rewards[rewardIndex].stock -= 1;

  writeDB(db);
  res.status(201).json(redemption);
}

function getUserPointsRoute(req, res) {
  res.json(getUserPoints(req.params.email));
}

function getUserRedemptions(req, res) {
  const db = readDB();
  res.json(db.redemptions.filter((r) => r.userEmail === req.params.email));
}

module.exports = {
  getPartners, createPartner, featurePartner, deletePartner,
  getRewards, createReward, redeemReward, getUserPointsRoute, getUserRedemptions,
};
