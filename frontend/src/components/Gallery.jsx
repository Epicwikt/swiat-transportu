import React, { useEffect, useState } from 'react';
import { getPhotos } from '../services/api';

export default function Gallery(){
  const [photos, setPhotos] = useState([]);
  useEffect(()=>{ getPhotos().then(setPhotos).catch(()=>{}); },[]);
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Galeria</h2>
      <div className="grid grid-cols-3 gap-4">
        {photos.map(p=>(
          <div key={p.id} className="bg-white p-2 rounded shadow">
            <img src={p.url} alt={p.caption} className="w-full h-48 object-cover rounded" loading="lazy" />
            <div className="mt-2 text-sm text-gray-600">{p.caption} <div className="text-xs text-gray-400">Dodane: {new Date(p.created_at).toLocaleString()}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}