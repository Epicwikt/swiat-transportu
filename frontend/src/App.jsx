import React, { useEffect, useState } from 'react';
import { setToken, getPhotos, myUploads, getAnnouncements } from './services/api';
import Login from './components/Login';
import Register from './components/Register';
import UploadForm from './components/UploadForm';
import Gallery from './components/Gallery';
import Announcements from './components/Announcements';
import Fleet from './components/Fleet';

function App(){
  const [route, setRoute] = useState('home');
  const [user, setUser] = useState(()=> JSON.parse(localStorage.getItem('stw_user')) || null);
  const [token, setTok] = useState(()=> localStorage.getItem('stw_token') || null);

  useEffect(()=> {
    setToken(token);
    if(token && user) localStorage.setItem('stw_user', JSON.stringify(user));
    if(token) localStorage.setItem('stw_token', token);
    if(!token){ localStorage.removeItem('stw_user'); localStorage.removeItem('stw_token'); }
  }, [token]);

  function handleLogin(data){
    setUser(data.user);
    setTok(data.token);
    setRoute('announcements');
  }
  function handleLogout(){
    setUser(null); setTok(null);
  }

  return (
    <div>
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto p-4 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={()=>setRoute('home')}>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-red-500 text-white font-bold flex items-center justify-center">ST</div>
            <div>
              <div className="font-bold">Świat Transportu</div>
              <div className="text-xs text-gray-500">w obiektywie</div>
            </div>
          </div>
          <nav className="flex gap-2 items-center">
            <button className={`px-3 py-1 rounded ${route==='home'?'bg-gray-100':''}`} onClick={()=>setRoute('home')}>Home</button>
            <button className={`px-3 py-1 rounded ${route==='gallery'?'bg-gray-100':''}`} onClick={()=>setRoute('gallery')}>Galeria</button>
            <button className={`px-3 py-1 rounded ${route==='fleet'?'bg-gray-100':''}`} onClick={()=>setRoute('fleet')}>Tabor</button>
            <button className={`px-3 py-1 rounded ${route==='announcements'?'bg-gray-100':''}`} onClick={()=>setRoute('announcements')}>Zapowiedzi</button>
            {user ? (
              <div className="flex items-center gap-2">
                <div className="text-sm">{user.name}</div>
                <button className="px-3 py-1 border rounded" onClick={handleLogout}>Wyloguj</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button className="px-3 py-1 border rounded" onClick={()=>setRoute('login')}>Zaloguj</button>
                <button className="px-3 py-1 border rounded" onClick={()=>setRoute('register')}>Rejestracja</button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        {route==='home' && (
          <section>
            <div className="bg-cover rounded-lg p-8 text-white" style={{backgroundImage: "url('https://images.unsplash.com/photo-1519197924295-7f6b6b5a1a5a?auto=format&fit=crop&w=1400&q=60')"}}>
              <h1 className="text-3xl font-bold">Świat Transportu w Obiektywie</h1>
              <p className="mt-2 text-gray-200">Strona o taborze i komunikacji miejskiej. Zaloguj się, żeby dodawać zdjęcia i zapowiedzi.</p>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="p-4 bg-white rounded shadow">Aktualności</div>
              <div className="p-4 bg-white rounded shadow">Tabor</div>
              <div className="p-4 bg-white rounded shadow">Galeria</div>
            </div>
          </section>
        )}

        {route==='login' && <Login onLogin={handleLogin} onSuccess={()=>setRoute('announcements')} /> }
        {route==='register' && <Register onRegister={handleLogin} onSuccess={()=>setRoute('announcements')} /> }

        {route==='gallery' && <Gallery /> }
        {route==='fleet' && <Fleet /> }

        {route==='announcements' && <Announcements user={user} token={token} /> }

        <div className="mt-6">
          {user ? <UploadForm user={user} token={token} /> : <div className="text-sm text-gray-600">Zaloguj się, aby dodawać zdjęcia.</div>}
        </div>
      </main>

      <footer className="text-center p-6 text-sm text-gray-500">© {new Date().getFullYear()} Świat Transportu w Obiektywie</footer>
    </div>
  );
}

export default App;