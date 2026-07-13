import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/admin/login', { password });
      login(res.data.token);
      navigate('/');
    } catch {
      setError('Неверный пароль');
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl border border-border-eco w-80">
        <h1 className="text-xl font-bold text-primary-dark mb-6">EcoAction Admin</h1>
        <input
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-border-eco rounded-lg px-3 py-2 mb-4 outline-none focus:border-primary"
        />
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        <button
          type="submit"
          className="w-full bg-primary text-white font-semibold py-2 rounded-lg hover:bg-primary-dark transition"
        >
          Войти
        </button>
      </form>
    </div>
  );
}