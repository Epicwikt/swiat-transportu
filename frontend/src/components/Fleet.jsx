import React from 'react';
const sample = [
  { id:'solar_urbino_12_3', brand:'Solaris', model:'Urbino 12 III', type:'Autobus', city:'Kraków', length:'12 m', doors:3, engine:'MAN D2066', year:2008 },
  { id:'solaris_urbino_18_iv', brand:'Solaris', model:'Urbino 18 IV', type:'Autobus', city:'Kraków', length:'18 m', doors:4, engine:'elektryczny', year:2022 },
  { id:'lajkonik_ngt6', brand:'Newag', model:'Lajkonik NGT6', type:'Tramwaj', city:'Kraków', length:'30 m', doors:6, engine:'elektryczny', year:2013 }
];

export default function Fleet(){
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Tabor — przykładowo</h2>
      <div className="grid grid-cols-3 gap-4">
        {sample.map(s=>(
          <div key={s.id} className="bg-white p-4 rounded shadow">
            <div className="font-semibold">{s.brand} {s.model}</div>
            <div className="text-xs text-gray-500">{s.type} · {s.city}</div>
            <div className="mt-2 text-sm text-gray-700">Długość: {s.length} · Drzwi: {s.doors}</div>
          </div>
        ))}
      </div>
    </div>
  );
}