const { useState, useEffect, useRef } = React;

const App = () => {
    const [page, setPage] = useState('landing');
    const [language, setLanguage] = useState('English');
    const [user, setUser] = useState(null);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [money, setMoney] = useState(0);
    const [health, setHealth] = useState(100);

    const playMusic = () => {
        const bgMusic = document.getElementById('bg-music');
        if (bgMusic && bgMusic.paused) {
            bgMusic.volume = 0.3;
            bgMusic.play().catch(e => console.log("Audio play prevented by browser"));
        }
    };

    const navigateTo = (newPage) => {
        setPage(newPage);
        if (newPage === 'game') {
            document.getElementById('game-canvas-container').classList.remove('hidden');
            if (window.initGame) window.initGame();
        } else {
            document.getElementById('game-canvas-container').classList.add('hidden');
            if (window.stopGame) window.stopGame();
        }
    };

    const startLoading = (targetPage) => {
        setPage('loading');
        setLoadingProgress(0);
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                setTimeout(() => navigateTo(targetPage), 500);
            }
            setLoadingProgress(progress);
        }, 300);
    };

    return (
        <div className={`w-full h-full relative ${page !== 'game' ? 'bg-cinematic' : ''}`}>
            <div className="ui-layer w-full h-full">
                {page === 'landing' && <Landing onStart={() => { playMusic(); navigateTo('login'); }} />}
                {page === 'login' && <Login onLogin={(u) => { setUser(u); startLoading('dashboard'); }} onGoRegister={() => navigateTo('register')} />}
                {page === 'register' && <Register onRegister={(u) => { setUser(u); startLoading('dashboard'); }} onGoLogin={() => navigateTo('login')} />}
                {page === 'dashboard' && <Dashboard user={user} language={language} setLanguage={setLanguage} onPlay={() => startLoading('game')} onProfile={() => navigateTo('profile')} onSettings={() => navigateTo('settings')} onLogout={() => navigateTo('landing')} />}
                {page === 'profile' && <Profile user={user} onBack={() => navigateTo('dashboard')} />}
                {page === 'settings' && <Settings onBack={() => navigateTo('dashboard')} />}
                {page === 'loading' && <Loading progress={loadingProgress} />}
                {page === 'game' && <GameUI health={health} money={money} onQuit={() => navigateTo('dashboard')} />}
            </div>
        </div>
    );
};

const Landing = ({ onStart }) => (
    <div className="flex flex-col items-center justify-center h-full fade-in cursor-pointer" onClick={onStart}>
        <img src="assets/logo.png" alt="Logo" className="w-96 mb-12 drop-shadow-[0_0_15px_rgba(0,243,255,0.5)]" />
        <p className="text-xl font-cinematic animate-pulse text-neon uppercase tracking-widest">Click Anywhere to Start</p>
    </div>
);

const Login = ({ onLogin, onGoRegister }) => {
    return (
        <div className="flex items-center justify-center h-full fade-in">
            <div className="glass-panel p-8 w-96 flex flex-col gap-4">
                <h2 className="text-2xl font-cinematic text-center text-neon mb-4">SOCIAL CLUB</h2>
                <input type="email" placeholder="Email" className="neon-input p-3 rounded w-full font-sans" />
                <input type="password" placeholder="Password" className="neon-input p-3 rounded w-full font-sans" />
                <div className="flex justify-between items-center text-sm text-gray-400">
                    <label className="flex items-center gap-2"><input type="checkbox" /> Remember Me</label>
                    <a href="#" className="hover:text-neon">Forgot Password?</a>
                </div>
                <button onClick={() => onLogin({ name: 'Player1' })} className="neon-btn p-3 rounded font-bold mt-2">Sign In</button>
                <p className="text-center text-sm text-gray-400 mt-4">
                    New user? <span onClick={onGoRegister} className="text-neon cursor-pointer hover:underline">Create Account</span>
                </p>
            </div>
        </div>
    );
};

const Register = ({ onRegister, onGoLogin }) => {
    return (
        <div className="flex items-center justify-center h-full fade-in">
            <div className="glass-panel p-8 w-96 flex flex-col gap-4">
                <h2 className="text-2xl font-cinematic text-center text-neon mb-4">REGISTER</h2>
                <input type="text" placeholder="Username" className="neon-input p-3 rounded w-full font-sans" />
                <input type="email" placeholder="Email" className="neon-input p-3 rounded w-full font-sans" />
                <input type="password" placeholder="Password" className="neon-input p-3 rounded w-full font-sans" />
                <button onClick={() => onRegister({ name: 'Player1' })} className="neon-btn p-3 rounded font-bold mt-2">Sign Up</button>
                <p className="text-center text-sm text-gray-400 mt-4">
                    Already have an account? <span onClick={onGoLogin} className="text-neon cursor-pointer hover:underline">Sign In</span>
                </p>
            </div>
        </div>
    );
};

const Dashboard = ({ user, language, setLanguage, onPlay, onProfile, onSettings, onLogout }) => (
    <div className="flex flex-col h-full p-12 fade-in">
        <div className="flex justify-between items-start">
            <img src="assets/logo.png" alt="Logo" className="w-64" />
            <div className="glass-panel p-4 rounded flex items-center gap-4">
                <img src="assets/avatar.png" className="w-12 h-12 rounded-full border border-neon" />
                <div>
                    <p className="font-bold">{user?.name || 'Player'}</p>
                    <p className="text-xs text-neon">Level 1 Crook</p>
                </div>
            </div>
        </div>
        
        <div className="mt-auto mb-12 flex flex-col gap-4 w-64">
            <button onClick={onPlay} className="text-left text-3xl font-cinematic hover:text-neon transition-colors tracking-wider">RESUME STORY</button>
            <button onClick={onProfile} className="text-left text-xl font-cinematic text-gray-400 hover:text-white transition-colors">PROFILE</button>
            <button onClick={onSettings} className="text-left text-xl font-cinematic text-gray-400 hover:text-white transition-colors">SETTINGS</button>
            <button onClick={onLogout} className="text-left text-xl font-cinematic text-red-400 hover:text-red-500 transition-colors mt-4">QUIT TO DESKTOP</button>
        </div>

        <div className="absolute bottom-12 right-12 glass-panel p-3 rounded">
            <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent text-white outline-none font-sans"
            >
                <option value="English" className="text-black">English</option>
                <option value="Malayalam" className="text-black">Malayalam</option>
                <option value="Hindi" className="text-black">Hindi</option>
                <option value="Tamil" className="text-black">Tamil</option>
            </select>
        </div>
    </div>
);

const Loading = ({ progress }) => (
    <div className="flex flex-col items-center justify-end h-full pb-24 px-24 fade-in">
        <h3 className="text-right w-full text-2xl font-cinematic mb-4">LOADING STORY MODE</h3>
        <div className="loading-bar-container">
            <div className="loading-bar" style={{ width: `${progress}%` }}></div>
        </div>
        <p className="w-full text-right mt-2 text-sm text-gray-400">Loading assets... {Math.round(progress)}%</p>
    </div>
);

const Profile = ({ user, onBack }) => (
    <div className="flex flex-col h-full p-12 fade-in">
        <button onClick={onBack} className="text-gray-400 hover:text-white self-start mb-8"><i className="fas fa-arrow-left mr-2"></i> Back</button>
        <div className="glass-panel p-8 w-1/2 mx-auto rounded flex gap-8 items-center">
            <img src="assets/avatar.png" className="w-48 h-48 rounded-lg border-2 border-neon" />
            <div>
                <h2 className="text-4xl font-cinematic text-neon mb-2">{user?.name || 'Player'}</h2>
                <p className="text-gray-300 mb-4">Rank: Street Hustler</p>
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-black/50 p-3 rounded"><p className="text-xs text-gray-400">Cash</p><p className="font-bold">$0</p></div>
                    <div className="bg-black/50 p-3 rounded"><p className="text-xs text-gray-400">Missions</p><p className="font-bold">0 / 10</p></div>
                    <div className="bg-black/50 p-3 rounded"><p className="text-xs text-gray-400">Play Time</p><p className="font-bold">0h 0m</p></div>
                </div>
            </div>
        </div>
    </div>
);

const Settings = ({ onBack }) => (
    <div className="flex flex-col h-full p-12 fade-in">
         <button onClick={onBack} className="text-gray-400 hover:text-white self-start mb-8"><i className="fas fa-arrow-left mr-2"></i> Back</button>
         <h2 className="text-4xl font-cinematic mb-8">SETTINGS</h2>
         <div className="glass-panel p-8 w-1/2 rounded flex flex-col gap-6">
            <div>
                <p className="mb-2">Graphics Quality</p>
                <select className="neon-input p-2 rounded w-full"><option>High</option><option>Medium</option><option>Low</option></select>
            </div>
            <div>
                <p className="mb-2">Master Volume</p>
                <input type="range" className="w-full" />
            </div>
            <div>
                <p className="mb-2">Controls</p>
                <div className="bg-black/50 p-4 rounded text-sm text-gray-300">
                    <p>W, A, S, D - Move / Drive</p>
                    <p>Mouse - Look around</p>
                    <p>Space - Jump / Handbrake</p>
                    <p>ESC - Pause Menu</p>
                </div>
            </div>
         </div>
    </div>
);

const GameUI = ({ health, money, onQuit }) => (
    <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between fade-in z-50">
        <div className="flex justify-between items-start">
            <div className="bg-black/60 p-2 px-4 rounded border border-gray-600 backdrop-blur pointer-events-auto">
                <p className="text-green-500 font-bold text-2xl font-cinematic">${money}</p>
            </div>
            <div className="bg-black/60 p-2 rounded border border-gray-600 flex gap-2 pointer-events-auto">
                <i className="fas fa-star text-white"></i>
                <i className="fas fa-star text-white"></i>
                <i className="fas fa-star text-gray-600"></i>
                <i className="fas fa-star text-gray-600"></i>
                <i className="fas fa-star text-gray-600"></i>
            </div>
        </div>

        <div className="flex justify-between items-end">
            <div className="w-48 h-48 bg-black/80 rounded-full border-4 border-gray-600 overflow-hidden relative pointer-events-auto shadow-[0_0_15px_rgba(0,0,0,0.8)]">
                {/* Mini map placeholder */}
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/grid-me.png')] opacity-30"></div>
                <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-white rotate-45 transform -translate-x-1/2 -translate-y-1/2"></div>
            </div>

            <div className="flex flex-col gap-2 items-end pointer-events-auto">
                <div className="flex items-center gap-3">
                    <div className="w-32 h-4 bg-gray-800 rounded overflow-hidden border border-gray-600"><div className="h-full bg-green-500" style={{width: `${health}%`}}></div></div>
                    <i className="fas fa-heart text-green-500"></i>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-32 h-4 bg-gray-800 rounded overflow-hidden border border-gray-600"><div className="h-full bg-blue-500" style={{width: '100%'}}></div></div>
                    <i className="fas fa-shield-alt text-blue-500"></i>
                </div>
                <div className="flex items-center gap-3 mt-4">
                    <div className="text-right">
                        <p className="font-bold text-xl">30 / 90</p>
                        <p className="text-xs text-gray-400">Assault Rifle</p>
                    </div>
                    <div className="w-16 h-12 bg-black/60 border border-gray-600 rounded flex items-center justify-center">
                        <i className="fas fa-crosshairs text-2xl"></i>
                    </div>
                </div>
            </div>
        </div>

        <button onClick={onQuit} className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-red-600/80 px-4 py-1 rounded text-sm pointer-events-auto hover:bg-red-500">Quit Game</button>
    </div>
);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
