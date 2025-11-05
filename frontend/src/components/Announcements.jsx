import React, { useEffect, useState } from 'react';
import { getAnnouncements, postAnnouncement, setToken } from '../services/api';

export default function Announcements({ user, token }){
  const [list, setList] = useState([]);
  const [title, setTitle] = useState(''); const [desc, setDesc] = useState(''); const [eta, setEta] = useState('');
  useEffect(()=>{ getAnnouncements().then(setList).catch(()=>{}); }, []);
  if(token) setToken(token);

  async function add(e){
    e.preventDefault();
    if(!user || user.role !== 'admin'){ alert('Tylko admin może dodawać zapowiedzi'); return; }
    try{
      await postAnnouncement({ title, description: desc, eta });
      alert('Dodano');
      setTitle(''); setDesc(''); setEta('');
      const updated = await getAnnouncements(); setList(updated);
    }catch(err){ alert('Błąd'); }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Zapowiedzi</h2>
      {user && user.role === 'admin' && (
        <form onSubmit={add} className="bg-white p-4 rounded mb-4">
          <input className="w-full border p-2 rounded mb-2" placeholder="Tytuł" value={title} onChange={e=>setTitle(e.target.value)} />
          <input className="w-full border p-2 rounded mb-2" placeholder="ETA (YYYY-MM)" value={eta} onChange={e=>setEta(e.target.value)} />
          <textarea className="w-full border p-2 rounded mb-2" placeholder="Opis" value={desc} onChange={e=>setDesc(e.target.value)} />
          <div className="flex justify-end"><button className="px-4 py-2 bg-green-600 text-white rounded">Dodaj zapowiedź</button></div>
        </form>
      )}

      <div className="space-y-3">
        {list.map(a=>(
          <div key={a.id} className="bg-white p-3 rounded shadow">
            <div className="font-semibold">{a.title}</div>
            <div className="text-xs text-gray-500">Planowane: {a.eta}</div>
            <div className="text-sm text-gray-700 mt-1">{a.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
}