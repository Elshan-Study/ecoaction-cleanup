const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const cities = ['Baku', 'Ganja', 'Sumgait'];
const wasteTypes = ['plastic', 'glass', 'metal', 'paper', 'organic'];
const names = ['Aysel', 'Kamran', 'Nigar', 'Elvin', 'Leyla', 'Tural', 'Gunel', 'Rashad', 'Sabina', 'Farid'];

function randChoice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randDate(daysBack) {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysBack));
  return d.toISOString();
}

const events = [];
for (let i = 0; i < 6; i++) {
  events.push({
    id: uuidv4(),
    title: `Beach & Park Cleanup #${i + 1}`,
    description: 'Join us to clean up litter and sort recyclables.',
    city: randChoice(cities),
    location: 'Seaside Boulevard',
    date: new Date(Date.now() + (i - 2) * 5 * 86400000).toISOString().slice(0, 10),
    status: i < 2 ? 'completed' : i === 2 ? 'ongoing' : 'upcoming',
    organizerName: 'EcoAction Team',
    totalWasteKg: 0,
    participantsCount: 0,
    isFeatured: i === 0,
    createdAt: randDate(60),
  });
}

const participants = [];
events.forEach((event) => {
  const count = 3 + Math.floor(Math.random() * 6);
  for (let i = 0; i < count; i++) {
    participants.push({
      id: uuidv4(),
      eventId: event.id,
      name: `${randChoice(names)} ${i}`,
      email: `volunteer${Math.floor(Math.random() * 20)}@example.com`,
      phone: '',
      points: 0,
      createdAt: randDate(50),
    });
  }
  event.participantsCount = count;
});

const wasteLogs = [];
events.filter((e) => e.status !== 'upcoming').forEach((event) => {
  const eventParticipants = participants.filter((p) => p.eventId === event.id);
  eventParticipants.forEach((p) => {
    const kg = Number((0.5 + Math.random() * 4).toFixed(1));
    wasteLogs.push({
      id: uuidv4(),
      eventId: event.id,
      type: randChoice(wasteTypes),
      kg,
      loggedBy: p.email,
      createdAt: randDate(40),
    });
    p.points += Math.round(kg * 10);
    event.totalWasteKg = Number((event.totalWasteKg + kg).toFixed(2));
  });
});

const partners = [
  { id: uuidv4(), name: 'Green Cafe', city: 'Baku', category: 'food', isFeatured: true, createdAt: randDate(100) },
  { id: uuidv4(), name: 'EcoStore', city: 'Baku', category: 'retail', isFeatured: false, createdAt: randDate(80) },
  { id: uuidv4(), name: 'Ganja Cinema', city: 'Ganja', category: 'entertainment', isFeatured: false, createdAt: randDate(50) },
];

const rewards = [
  { id: uuidv4(), partnerId: partners[0].id, partnerName: partners[0].name, title: '10% off any drink', description: '', pointsCost: 50, stock: 40, createdAt: randDate(30) },
  { id: uuidv4(), partnerId: partners[1].id, partnerName: partners[1].name, title: 'Free reusable tote bag', description: '', pointsCost: 100, stock: 20, createdAt: randDate(30) },
  { id: uuidv4(), partnerId: partners[2].id, partnerName: partners[2].name, title: 'Free movie ticket', description: '', pointsCost: 300, stock: 10, createdAt: randDate(30) },
];

const redemptions = [
  { id: uuidv4(), rewardId: rewards[0].id, rewardTitle: rewards[0].title, userEmail: 'volunteer1@example.com', pointsSpent: 50, status: 'fulfilled', createdAt: randDate(15) },
];

const db = { events, participants, wasteLogs, partners, rewards, redemptions };
fs.writeFileSync(path.join(__dirname, 'db.json'), JSON.stringify(db, null, 2), 'utf-8');
console.log(`Seeded: ${events.length} events, ${participants.length} participants, ${wasteLogs.length} wasteLogs, ${partners.length} partners, ${rewards.length} rewards`);
