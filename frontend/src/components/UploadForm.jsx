import React, { useState } from 'react';
import { uploadPhoto, setToken } from '../services/api';

export default function UploadForm({ user, token }){
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState('');
  const [city, setCity] = useState('Kraków');
  const [model, setModel] = useState('');
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);

  if(token) setToken(token);

  async function submit(e){
    e.preventDefault();
    if(!file){ alert('Wybierz plik'); return; }
    const fd = new FormData();
    fd.append('photo', file);
    fd.append('caption', caption);
    fd.append('city', city);
    fd.append('model', model);
    setLoading(true);
    try{
      await uploadPhoto(fd, (evt)=> {
        setProgress(Math.round((evt.loaded/evt.total)*100));
      });
      alert('Wysłano — zdjęcie oczekuje na publikację.');
      setFile(null); setCaption(''); setModel(''); setProgress(0);
    }catch(err){
      alert(err.response?.data?.error || 'Błąd uploadu');
    }finally{ setLoading(false); }
  }

  return (
    <div className="max-w-md bg-white p-6 rounded shadow">
      <h3 className="font-bold mb-3">Dodaj zdjęcie</h3>
      <form onSubmit={submit} className="space-y-3">
        <input type="file" accept="image/*" onChange={e=>setFile(e.target.files[0])} />
        <input className="w-full border p-2 rounded" placeholder="Model (np. Solaris Urbino 12)" value={model} onChange={e=>setModel(e.target.value)} />
        <input className="w-full border p-2 rounded" placeholder="Podpis / opis" value={caption} onChange={e=>setCaption(e.target.value)} />
        <select className="w-full border p-2 rounded" value={city} onChange={e=>setCity(e.target.value)}>
          <option>Kraków</option>
          <option>Warszawa</option>
          <option>Gdańsk</option>
        </select>
        {progress>0 && <div className="text-sm">Postęp: {progress}%</div>}
        <div className="flex justify-end">
          <button className="px-4 py-2 bg-indigo-600 text-white rounded" disabled={loading}>{loading ? 'Wysyłanie...' : 'Wyślij'}</button>
        </div>
      </form>
    </div>
  );
}