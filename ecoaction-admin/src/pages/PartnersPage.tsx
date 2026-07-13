import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

type Partner = {
  id: string;
  name: string;
  city: string;
  category: string;
  isFeatured: boolean;
};

export default function PartnersPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    api.get<Partner[]>('/partners').then((res) => setPartners(res.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleFeature = async (id: string) => {
    await api.patch(`/partners/${id}/feature`);
    load();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Удалить "${name}"? Все его награды тоже удалятся.`)) return;
    await api.delete(`/partners/${id}`);
    load();
  };

  return (
    <div className="min-h-screen bg-bg p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-primary-dark">Партнёры</h1>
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
                <th className="p-3 text-sm text-primary-dark">Категория</th>
                <th className="p-3 text-sm text-primary-dark">Действия</th>
              </tr>
            </thead>
            <tbody>
              {partners.map((p) => (
                <tr key={p.id} className="border-t border-border-eco">
                  <td className="p-3">{p.name} {p.isFeatured && '⭐'}</td>
                  <td className="p-3">{p.city}</td>
                  <td className="p-3">{p.category}</td>
                  <td className="p-3 flex gap-3">
                    <button onClick={() => handleFeature(p.id)} className="text-primary font-semibold text-sm hover:underline">
                      {p.isFeatured ? 'Убрать из топа' : 'В топ'}
                    </button>
                    <button onClick={() => handleDelete(p.id, p.name)} className="text-red-500 font-semibold text-sm hover:underline">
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