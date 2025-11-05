import React, { useState } from 'react';
import { register } from '../services/api';

export default function Register({ onRegister, onSuccess }){
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e){
    e.preventDefault();
    setLoading(true);
    try{
      const data = await register({ name, email, password: pass });
      localStorage.setItem('stw_token', data.token);
      localStorage.setItem('stw_user', JSON.stringify(data.user));
      onRegister(data);
      onSuccess && onSuccess();
    }catch(err){
      alert(err.response?.data?.error || 'Błąd rejestracji');
    }finally{ setLoading(false); }
  }

  return (
    <div className="max-w-md bg-white p-6 rounded shadow">
      <h3 className="font-bold mb-2">Zarejestruj się</h3>
      <form onSubmit={submit} className="space-y-3">
        <input className="w-full border p-2 rounded" placeholder="Imię" value={name} onChange={e=>setName(e.target.value)} />
        <input className="w-full border p-2 rounded" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="w-full border p-2 rounded" placeholder="Hasło" type="password" value={pass} onChange={e=>setPass(e.target.value)} />
        <div className="flex justify-end">
          <button className="px-4 py-2 bg-green-600 text-white rounded" disabled={loading}>{loading?'...' : 'Zarejestruj'}</button>
        </div>
      </form>
    </div>
  );
}