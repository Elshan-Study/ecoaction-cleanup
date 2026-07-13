import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

type Stats = {
  totalEvents: number;
  totalWasteCollectedKg: number;
  totalVolunteers: number;
  co2SavedKg: number;
  totalPartners: number;
  totalRedemptions: number;
};

export default function DashboardPage() {
  const { logout } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.get<Stats>('/stats').then((res) => setStats(res.data));
  }, []);

  const cards = stats
    ? [
        { label: 'Мероприятий', value: stats.totalEvents },
        { label: 'Собрано мусора, кг', value: stats.totalWasteCollectedKg },
        { label: 'Волонтёров', value: stats.totalVolunteers },
        { label: 'CO₂ сэкономлено, кг', value: stats.co2SavedKg },
        { label: 'Партнёров', value: stats.totalPartners },
        { label: 'Обменов наград', value: stats.totalRedemptions },
      ]
    : [];

  return (
    <div className="min-h-screen bg-bg p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-primary-dark">Дашборд</h1>
        <div className="flex gap-6 items-center">
          <Link to="/events" className="text-primary font-semibold hover:underline">
            Мероприятия
          </Link>
          <Link to="/partners" className="text-primary font-semibold hover:underline">
            Партнёры
          </Link>
          <button onClick={logout} className="text-sm text-red-500 font-semibold">
            Выйти
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white border border-border-eco rounded-xl p-6">
            <p className="text-text-muted text-sm mb-1">{c.label}</p>
            <p className="text-3xl font-bold text-primary-dark">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}