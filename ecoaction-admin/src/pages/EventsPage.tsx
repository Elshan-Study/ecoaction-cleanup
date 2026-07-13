import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

type Event = {
  id: string;
  title: string;
  city: string;
  date: string;
  status: string;
  isFeatured: boolean;
  participantsCount: number;
};

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    api.get<Event[]>('/events').then((res) => setEvents(res.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleFeature = async (id: string) => {
    await api.patch(`/events/${id}/feature`);
    load();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Удалить "${title}"? Это действие нельзя отменить.`)) return;
    await api.delete(`/events/${id}`);
    load();
  };

  return (
    <div className="min-h-screen bg-bg p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-primary-dark">Мероприятия</h1>
        <Link to="/" className="text-primary font-semibold hover:underline">
          ← Дашборд
        </Link>
      </div>

      {loading ? (
        <p className="text-text-muted">Загрузка...</p>
      ) : (
        <div className="bg-white border border-border-eco rounded-xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-primary-light">
              <tr>
                <th className="p-3 text-sm text-primary-dark">Название</th>
                <th className="p-3 text-sm text-primary-dark">Город</th>
                <th className="p-3 text-sm text-primary-dark">Дата</th>
                <th className="p-3 text-sm text-primary-dark">Статус</th>
                <th className="p-3 text-sm text-primary-dark">Участников</th>
                <th className="p-3 text-sm text-primary-dark">Действия</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id} className="border-t border-border-eco">
                  <td className="p-3">{e.title} {e.isFeatured && '⭐'}</td>
                  <td className="p-3">{e.city}</td>
                  <td className="p-3">{e.date}</td>
                  <td className="p-3">{e.status}</td>
                  <td className="p-3">{e.participantsCount}</td>
                  <td className="p-3 flex gap-3">
                    <button onClick={() => handleFeature(e.id)} className="text-primary font-semibold text-sm hover:underline">
                      {e.isFeatured ? 'Убрать из топа' : 'В топ'}
                    </button>
                    <button onClick={() => handleDelete(e.id, e.title)} className="text-red-500 font-semibold text-sm hover:underline">
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}