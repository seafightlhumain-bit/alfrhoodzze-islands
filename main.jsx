
import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const CITIES = ['Thetford','Martlock','Bridgewatch','Lymhurst','Fort Sterling','Caerleon'];
const LEVEL_PLOTS = {'1/6':1,'2/6':3,'3/6':6,'4/6':9,'5/6':12,'6/6':16};

const RECIPES = {
  'Potion de Gigantisme T7': {'Molène ardente':72,'Digitaline furtive':36,'Œufs d’oie':18,'Gnôle de maïs':18},
  'Potion de Résistance T7': {'Molène ardente':72,'Digitaline furtive':36,'Chardon crénelé':36,'Lait de mouton':18,'Gnôle de maïs':18},
  'Potion Collante T7': {'Molène ardente':72,'Digitaline furtive':36,'Chardon crénelé':36,'Œufs d’oie':18,'Gnôle de maïs':18},
  'Potion de Soin T6': {'Digitaline furtive':72,'Œufs d’oie':18,'Gnôle de pomme de terre':18},
  'Potion d’Énergie T6': {'Digitaline furtive':72,'Lait de mouton':18,'Gnôle de pomme de terre':18},
};

const CITY_BONUSES = {
  'Thetford': ['Agaric','Choux','Molène ardente'],
  'Martlock': ['Blé','Patates','Digitaline furtive','Lait de vache'],
  'Bridgewatch': ['Haricot','Lait de chèvre','Cardère incendiaire','Maïs'],
  'Lymhurst': ['Carottes','Chardon crénelé','Œufs d’oie','Citrouilles'],
  'Fort Sterling': ['Œufs de poule','Navets','Lait de mouton','Mille-feuille morbide'],
  'Caerleon': ['Consoude brillante','Cardère incendiaire','Molène ardente'],
};

const YIELDS = {
  'Maïs':108,'Gnôle de maïs':108,'Molène ardente':135,'Digitaline furtive':135,
  'Œufs d’oie':207,'Choux':108,'Chardon crénelé':135,'Lait de mouton':90,
  'Gnôle de pomme de terre':108
};

function format(n){return Math.floor(Number(n||0)).toLocaleString('fr-FR')}

function AlfrLogo(){
  return (
    <div className="alfr-logo" aria-label="Logo Alfrhoodzze Island’s">
      <div className="alfr-mark">
        <svg viewBox="0 0 96 96" role="img" aria-hidden="true">
          <defs>
            <linearGradient id="sea" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
            <linearGradient id="sand" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
          <rect x="5" y="5" width="86" height="86" rx="24" fill="#081426" stroke="rgba(255,255,255,.20)" strokeWidth="2" />
          <path d="M18 70 C31 60, 63 60, 78 70 C62 78, 34 78, 18 70Z" fill="url(#sand)" />
          <path d="M16 76 C32 69, 62 69, 80 76" fill="none" stroke="url(#sea)" strokeWidth="7" strokeLinecap="round" />
          <path d="M48 65 C51 51, 51 39, 45 28" fill="none" stroke="#a16207" strokeWidth="7" strokeLinecap="round" />
          <path d="M47 31 C33 21, 23 25, 18 39 C31 39, 42 36, 47 31Z" fill="url(#leaf)" />
          <path d="M49 29 C53 15, 64 10, 78 17 C66 26, 58 31, 49 29Z" fill="url(#leaf)" />
          <path d="M50 34 C64 31, 75 38, 79 51 C64 50, 55 43, 50 34Z" fill="url(#leaf)" />
          <circle cx="46" cy="29" r="5" fill="#7c2d12" />
        </svg>
      </div>
      <div className="alfr-wordmark">
        <strong>Alfrhoodzze</strong>
        <span>Island’s</span>
      </div>
    </div>
  );
}

function generateCode(){return '#' + Math.floor(Math.random()*1000).toString().padStart(3,'0')}

function SteamLayout({children}) {
  return (
    <div className="steam-bg">
      <div className="gear"></div>
      <div className="gear gear2"></div>
      <div className="gear gear3"></div>
      <div className="float-island"></div>
      <div className="home-card">{children}</div>
    </div>
  );
}

function App(){
  const [screen,setScreen]=useState('home');
  const [project,setProject]=useState(null);
  const [projectName,setProjectName]=useState('');
  const [projectPass,setProjectPass]=useState('');
  const [createdCode,setCreatedCode]=useState('');
  const [loginCode,setLoginCode]=useState('');
  const [loginPass,setLoginPass]=useState('');
  const [tab,setTab]=useState('menu');

  const [optPotion,setOptPotion]=useState('Potion de Gigantisme T7');
  const [islands,setIslands]=useState([{id:1,city:'Thetford',level:'5/6'},{id:2,city:'Lymhurst',level:'4/6'}]);

  const [manualRows,setManualRows]=useState([
    {id:1,city:'Thetford',level:'5/6',resource:'Molène ardente'},
    {id:2,city:'Lymhurst',level:'4/6',resource:'Œufs d’oie'}
  ]);

  function createProject(){
    if(!projectName.trim()) return alert('Nom du projet obligatoire');
    if(!projectPass || projectPass.length>4) return alert('Mot de passe 4 caractères max');
    const p={name:projectName.trim(), code:generateCode(), pass:projectPass};
    localStorage.setItem('project_'+p.code, JSON.stringify(p));
    setCreatedCode(p.code);
    setProject(p);
    setScreen('created');
  }

  function loginProject(){
    const code = loginCode.startsWith('#') ? loginCode : '#'+loginCode;
    const raw=localStorage.getItem('project_'+code);
    if(!raw) return alert('Projet introuvable sur cet appareil');
    const p=JSON.parse(raw);
    if(p.pass!==loginPass) return alert('Mot de passe incorrect');
    setProject(p); setScreen('project'); setTab('menu');
  }

  function addIsland(){setIslands(v=>[...v,{id:Date.now(),city:'Thetford',level:'6/6'}])}
  function updateIsland(id,k,val){setIslands(v=>v.map(i=>i.id===id?{...i,[k]:val}:i))}
  function removeIsland(id){setIslands(v=>v.filter(i=>i.id!==id))}

  function addManual(){setManualRows(v=>[...v,{id:Date.now(),city:'Thetford',level:'6/6',resource:'Maïs'}])}
  function updateManual(id,k,val){setManualRows(v=>v.map(i=>i.id===id?{...i,[k]:val}:i))}

  const optimization = useMemo(()=>{
    const recipe=RECIPES[optPotion]||{};
    const resources=Object.keys(recipe).filter(r=>YIELDS[r]);
    const totalPlots=islands.reduce((s,i)=>s+LEVEL_PLOTS[i.level],0);
    if(!resources.length || !totalPlots) return {potions:0,plan:[],prod:{},limit:'-',totalPlots};

    const scoreTargets={};
    resources.forEach(r=>{
      const bestYield=Math.max(...islands.map(i=>(YIELDS[r]||1)*(CITY_BONUSES[i.city]?.includes(r)?1.1:1)));
      scoreTargets[r]=recipe[r]/bestYield;
    });
    const totalUnits=Object.values(scoreTargets).reduce((a,b)=>a+b,0);
    const target={};
    resources.forEach(r=>target[r]=scoreTargets[r]/totalUnits*totalPlots);

    const assigned=Object.fromEntries(resources.map(r=>[r,0]));
    const plan=islands.map((island,idx)=>{
      const allocations={};
      for(let p=0;p<LEVEL_PLOTS[island.level];p++){
        let best=resources[0], bestScore=-999;
        resources.forEach(r=>{
          const bonus=CITY_BONUSES[island.city]?.includes(r)?0.35:0;
          const score=(target[r]-assigned[r])+bonus;
          if(score>bestScore){bestScore=score;best=r}
        });
        allocations[best]=(allocations[best]||0)+1;
        assigned[best]+=1;
      }
      return {...island,name:`${island.city} île ${idx+1}`,allocations};
    });

    const prod={};
    plan.forEach(i=>{
      Object.entries(i.allocations).forEach(([r,plots])=>{
        const bonus=CITY_BONUSES[i.city]?.includes(r)?1.1:1;
        prod[r]=(prod[r]||0)+plots*(YIELDS[r]||0)*bonus;
      })
    });
    let potions=Infinity, limit='-';
    resources.forEach(r=>{
      const possible=Math.floor((prod[r]||0)/recipe[r]);
      if(possible<potions){potions=possible;limit=r}
    });
    return {potions:Number.isFinite(potions)?potions:0,plan,prod,limit,totalPlots};
  },[optPotion,islands]);

  if(screen==='home') return (
    <SteamLayout>
      <div className="logo">🏝️</div>
      <h1>Alfrhoodzze Island’s</h1>
      <p>Gestion d’îles, craft et optimisation Albion</p>
      <div className="actions">
        <div className="card">
          <h2>Création de projets</h2>
          <p>Crée un nouvel espace avec code et mot de passe.</p>
          <button className="big-button primary" onClick={()=>setScreen('create')}>Créer un projet</button>
        </div>
        <div className="card">
          <h2>Projet déjà existant</h2>
          <p>Connecte-toi avec ton code projet.</p>
          <button className="big-button yellow" onClick={()=>setScreen('login')}>Se connecter</button>
        </div>
      </div>
    </SteamLayout>
  );

  if(screen==='create') return (
    <SteamLayout>
      <button className="back" onClick={()=>setScreen('home')}>← Retour</button>
      <div className="logo">⚙️</div>
      <h1>Créer un projet</h1>
      <p>Le code projet sera généré automatiquement avec un # et 3 chiffres.</p>
      <label>Nom du projet</label>
      <input value={projectName} onChange={e=>setProjectName(e.target.value)} placeholder="Ex : Îles Alfred & Hoodzze"/>
      <label>Mot de passe projet — 4 caractères max</label>
      <input maxLength={4} value={projectPass} onChange={e=>setProjectPass(e.target.value)} placeholder="1234"/>
      <button className="big-button primary" onClick={createProject}>Créer le projet</button>
    </SteamLayout>
  );

  if(screen==='created') return (
    <SteamLayout>
      <div className="logo">✅</div>
      <h1>Projet créé</h1>
      <p>Garde bien ce code, il sert à rejoindre ton projet.</p>
      <div className="project-code">{project.name} — {createdCode}</div>
      <div className="actions">
        <button className="big-button primary" onClick={()=>{setScreen('project');setTab('opti')}}>Optimisateur d’île</button>
        <button className="big-button yellow" onClick={()=>{setScreen('project');setTab('manual')}}>Gestion manuelle</button>
      </div>
    </SteamLayout>
  );

  if(screen==='login') return (
    <SteamLayout>
      <button className="back" onClick={()=>setScreen('home')}>← Retour</button>
      <div className="logo">🔐</div>
      <h1>Projet déjà existant</h1>
      <label>Code projet</label>
      <input value={loginCode} onChange={e=>setLoginCode(e.target.value)} placeholder="#123"/>
      <label>Mot de passe</label>
      <input maxLength={4} value={loginPass} onChange={e=>setLoginPass(e.target.value)} placeholder="1234"/>
      <button className="big-button yellow" onClick={loginProject}>Entrer dans le projet</button>
    </SteamLayout>
  );

  return (
    <div className="app">
      <div className="topbar">
        <div>
          <h2>{project.name}</h2>
          <div className="project-code">{project.code}</div>
        </div>
        <div className="tabs">
          <button className={tab==='menu'?'active':''} onClick={()=>setTab('menu')}>Accueil projet</button>
          <button className={tab==='opti'?'active':''} onClick={()=>setTab('opti')}>Optimisateur</button>
          <button className={tab==='manual'?'active':''} onClick={()=>setTab('manual')}>Gestion manuelle</button>
          <button className={tab==='v45'?'active':''} onClick={()=>setTab('v45')}>Site V4.5</button>
        </div>
      </div>

      {tab==='menu' && <div className="panel">
        <h1>Bienvenue sur ton projet</h1>
        <p>Choisis comment tu veux commencer.</p>
        <div className="menu-grid">
          <button className="big-button primary" onClick={()=>setTab('opti')}>🧠 Optimisateur d’île</button>
          <button className="big-button yellow" onClick={()=>setTab('manual')}>⚙️ Gestion manuelle</button>
          <button className="big-button secondary" onClick={()=>setTab('v45')}>➡️ Aller au site V4.5</button>
        </div>
      </div>}

      {tab==='opti' && <div className="panel">
        <h2>🧠 Optimisateur d’île</h2>
        <div className="grid">
          <div className="card">
            <h3>1. Potion</h3>
            <select value={optPotion} onChange={e=>setOptPotion(e.target.value)}>
              {Object.keys(RECIPES).map(p=><option key={p}>{p}</option>)}
            </select>
            <p className="hint">Recette utilisée :</p>
            {Object.entries(RECIPES[optPotion]).map(([r,q])=><p key={r}>{r} : <b>{q}</b>/u</p>)}
          </div>
          <div className="card">
            <h3>2. Îles</h3>
            {islands.map(i=><div className="grid row-card" key={i.id}>
              <select value={i.city} onChange={e=>updateIsland(i.id,'city',e.target.value)}>{CITIES.map(c=><option key={c}>{c}</option>)}</select>
              <select value={i.level} onChange={e=>updateIsland(i.id,'level',e.target.value)}>{Object.entries(LEVEL_PLOTS).map(([l,p])=><option key={l}>{l} — {p} plots</option>)}</select>
              <button className="back" onClick={()=>removeIsland(i.id)}>Supprimer</button>
            </div>)}
            <button className="big-button secondary" onClick={addIsland}>+ Ajouter une île</button>
          </div>
        </div>
        <div className="result"><b>Résultat :</b> {format(optimization.potions)} potions estimées — limitant : {optimization.limit}</div>
        <h3>Plan conseillé</h3>
        <div className="grid">{optimization.plan.map(i=><div className="card" key={i.id}><h3>{i.name}</h3><p>{i.level} — {LEVEL_PLOTS[i.level]} plots</p>{Object.entries(i.allocations).map(([r,p])=><p key={r}>{r} : <b>{p} plots</b></p>)}</div>)}</div>
        <h3>Production estimée</h3>
        <div className="resource-list">{Object.entries(optimization.prod).map(([r,q])=><div className="resource-tile" key={r}><span>{r}</span><strong>{format(q)}</strong></div>)}</div>
        <button className="big-button primary" onClick={()=>setTab('v45')}>Suivant → ouvrir le site de gestion</button>
      </div>}

      {tab==='v45' && <ManualV45Site project={project} onBack={() => setTab('menu')} />}

    {tab==='manual' && <div className="panel">
        <h2>⚙️ Gestion manuelle</h2>
        <p className="hint">Tu renseignes tes îles et ce que tu veux y faire pousser. Les récoltes / stocks / prix seront réintégrés ensuite depuis l’ancienne V4.</p>
        {manualRows.map(r=><div className="grid card row-card" key={r.id}>
          <select value={r.city} onChange={e=>updateManual(r.id,'city',e.target.value)}>{CITIES.map(c=><option key={c}>{c}</option>)}</select>
          <select value={r.level} onChange={e=>updateManual(r.id,'level',e.target.value)}>{Object.entries(LEVEL_PLOTS).map(([l,p])=><option key={l}>{l} — {p} plots</option>)}</select>
          <input value={r.resource} onChange={e=>updateManual(r.id,'resource',e.target.value)} placeholder="Ressource plantée"/>
        </div>)}
        <button className="big-button primary" onClick={addManual}>+ Ajouter une île manuelle</button>
      </div>}
    </div>
  );
}


function ManualV45Site({ project, onBack }) {
  const PLAYERS = ['Alfred', 'Hoodzze'];
  const POTIONS_PAR_CRAFT = 5;

  const ISLANDS = [
    { id: 'bridgewatch-1', city: 'Bridgewatch', name: 'Bridgewatch 1', resources: ['Maïs'] },
    { id: 'lymhurst-1', city: 'Lymhurst', name: 'Lymhurst 1', resources: ['Œufs d’oie', 'Choux'] },
    { id: 'thetford-1', city: 'Thetford', name: 'Thetford 1', resources: ['Molène ardente'] },
    { id: 'thetford-2', city: 'Thetford', name: 'Thetford 2', resources: ['Molène ardente'] },
    { id: 'thetford-3', city: 'Thetford', name: 'Thetford 3', resources: ['Molène ardente'] },
    { id: 'thetford-4', city: 'Thetford', name: 'Thetford 4', resources: ['Molène ardente'] },
    { id: 'bridgewatch-2', city: 'Bridgewatch', name: 'Bridgewatch 2', resources: ['Lait de mouton', 'Digitaline furtive'] },
  ];

  const RESOURCE_OPTIONS = [
    'Maïs',
    'Choux',
    'Molène ardente',
    'Digitaline furtive',
    'Chardon crénelé',
    'Œufs d’oie',
    'Lait de mouton',
  ];

  const ICONS = {
    'Maïs': '🌽',
    'Gnôle de maïs': '🍶',
    'Molène ardente': '🌿',
    'Digitaline furtive': '🌸',
    'Chardon crénelé': '🌵',
    'Lait de mouton': '🥛',
    'Œufs d’oie': '🥚',
    'Choux': '🥬',
  };


  const SEED_DATA = {
    'Maïs': { label: 'Graine de maïs', price: 26010 },
    'Choux': { label: 'Graine de choux', price: 11560 },
    'Molène ardente': { label: 'Graine de molène', price: 26010 },
    'Digitaline furtive': { label: 'Graine digitale', price: 17340 },
    'Chardon crénelé': { label: 'Graine de chardon', price: 17340 },
    'Œufs d’oie': { label: 'Oison', price: 11560 },
    'Lait de mouton': { label: 'Agneau', price: 17340 },
  };

  function seedInfo(resource) {
    return SEED_DATA[resource] || { label: `Graine ${resource}`, price: 0 };
  }

  const RECIPES = {
    'Potion de Résistance T7': {
      'Molène ardente': 72,
      'Digitaline furtive': 36,
      'Chardon crénelé': 36,
      'Lait de mouton': 18,
      'Gnôle de maïs': 18,
    },
    'Potion de Gigantisme T7': {
      'Molène ardente': 72,
      'Digitaline furtive': 36,
      'Œufs d’oie': 18,
      'Gnôle de maïs': 18,
    },
  };

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function number(v) {
    return Number(v || 0);
  }

  function format(n) {
    return Math.floor(number(n)).toLocaleString('fr-FR');
  }

  function effectiveCraft(base, ratePercent) {
    const rate = Math.max(0, Math.min(0.95, number(ratePercent) / 100));
    if (rate === 0) return Math.floor(base);
    return Math.floor(base / (1 - rate));
  }

  function possiblePotions(stock, recipe, returnRate) {
    const limits = Object.entries(recipe).map(([res, qty]) => {
      const available = number(stock[res]);
      return {
        res,
        possible: Math.floor(available / qty),
        available,
        needed: qty,
      };
    });
    const base = limits.length ? Math.min(...limits.map(l => l.possible)) : 0;
    const limiting = limits.find(l => l.possible === base)?.res || '-';
    const totalCrafts = effectiveCraft(base, returnRate);
    return {
      base,
      total: totalCrafts,
      basePotions: base * POTIONS_PAR_CRAFT,
      totalPotions: totalCrafts * POTIONS_PAR_CRAFT,
      limiting,
      limits
    };
  }

  const storageKey = `alfrhoodzze_v45_${project?.code || 'local'}`;
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || '{}'); } catch { return {}; }
  })();

  const [tab, setTab] = React.useState('Récoltes');
  const [theme, setTheme] = React.useState(() => localStorage.getItem('alfrhoodzze_theme') || 'dark');
  const [harvests, setHarvests] = React.useState(saved.harvests || []);
  const [crafts, setCrafts] = React.useState(saved.crafts || []);
  const [returnRate, setReturnRate] = React.useState(saved.returnRate ?? 23);
  const [saleTax, setSaleTax] = React.useState(saved.saleTax ?? 6.5);
  const [salePrice, setSalePrice] = React.useState(saved.salePrice ?? 8500);
  const [goalPotion, setGoalPotion] = React.useState('Potion de Gigantisme T7');
  const [selectedCraftPotion, setSelectedCraftPotion] = React.useState('Potion de Gigantisme T7');
  const [goalQty, setGoalQty] = React.useState(100);
  const [gigantismePercent, setGigantismePercent] = React.useState(80);
  const [status, setStatus] = React.useState('');
  const [rows, setRows] = React.useState(() => {
    const initial = {};
    ISLANDS.forEach(i => {
      const savedRow = saved.rows?.[i.id] || {};
      const baseResources = savedRow.selectedResources?.length
        ? [...savedRow.selectedResources]
        : [...i.resources];
      while (baseResources.length < 2) baseResources.push(i.resources[0] || 'Maïs');
      initial[i.id] = {
        checked: false,
        player: savedRow.player || 'Alfred',
        selectedResources: baseResources,
        quantities: Object.fromEntries(baseResources.map((_, index) => [index, ''])),
        lostSeeds: Object.fromEntries(baseResources.map((_, index) => [index, ''])),
      };
    });
    return initial;
  });

  React.useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify({ harvests, crafts, returnRate, saleTax, salePrice, rows }));
  }, [harvests, crafts, returnRate, saleTax, salePrice, rows]);

  React.useEffect(() => {
    localStorage.setItem('alfrhoodzze_theme', theme);
  }, [theme]);

  const latestResetDate = React.useMemo(() => {
    const resets = crafts.filter(c => c.potion_type === 'RESET_RESSOURCES');
    if (!resets.length) return null;
    return resets.map(r => new Date(r.created_at)).sort((a,b) => b - a)[0];
  }, [crafts]);

  const activeHarvests = React.useMemo(() => {
    if (!latestResetDate) return harvests;
    return harvests.filter(h => new Date(h.created_at) > latestResetDate);
  }, [harvests, latestResetDate]);

  const stock = React.useMemo(() => {
    const s = {};
    activeHarvests.forEach(h => {
      s[h.resource] = number(s[h.resource]) + number(h.quantity);
    });
    s['Gnôle de maïs'] = number(s['Gnôle de maïs']) + number(s['Maïs']);
    crafts.filter(c => c.potion_type !== 'RESET_RESSOURCES').forEach(c => {
      const recipe = RECIPES[c.potion_type] || {};
      Object.entries(recipe).forEach(([res, qty]) => {
        s[res] = number(s[res]) - (number(qty) * number(c.quantity));
      });
    });
    return s;
  }, [activeHarvests, crafts]);

  const weekHarvests = React.useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return harvests.filter(h => new Date(h.created_at) >= d);
  }, [harvests]);

  const dailyStats = React.useMemo(() => {
    const byDate = {};
    harvests.forEach(h => {
      if (!byDate[h.harvest_date]) byDate[h.harvest_date] = { total: 0, lostSeedCost: 0, resources: {}, players: {} };
      byDate[h.harvest_date].total += number(h.quantity);
      byDate[h.harvest_date].lostSeedCost += number(h.lost_seed_cost);
      byDate[h.harvest_date].resources[h.resource] = number(byDate[h.harvest_date].resources[h.resource]) + number(h.quantity);
      if (!byDate[h.harvest_date].players[h.player]) byDate[h.harvest_date].players[h.player] = {};
      byDate[h.harvest_date].players[h.player][h.resource] = number(byDate[h.harvest_date].players[h.player][h.resource]) + number(h.quantity);
    });
    return Object.entries(byDate)
      .sort(([a],[b]) => new Date(a) - new Date(b))
      .map(([date, data], index) => ({ day: index + 1, date, ...data }));
  }, [harvests]);

  const playerStats = React.useMemo(() => {
    const stats = Object.fromEntries(PLAYERS.map(p => [p, { islands: 0, lostSeedCost: 0, resources: {} }]));
    weekHarvests.forEach(h => {
      if (!stats[h.player]) stats[h.player] = { islands: 0, lostSeedCost: 0, resources: {} };
      stats[h.player].islands += 1;
      stats[h.player].lostSeedCost += number(h.lost_seed_cost);
      stats[h.player].resources[h.resource] = number(stats[h.player].resources[h.resource]) + number(h.quantity);
    });
    return stats;
  }, [weekHarvests]);

  function validateIsland(island) {
    const row = rows[island.id];
    if (!row.checked) return setStatus('Coche d’abord l’île à valider.');
    const selectedResources = row.selectedResources || island.resources;

    const payloads = selectedResources
      .map((_, index) => {
        const resource = selectedResources[index] || island.resources[index] || 'Maïs';
        const seed = seedInfo(resource);
        return {
          id: `${Date.now()}-${Math.random()}`,
          island_id: island.id,
          island_name: island.name,
          city: island.city,
          player: row.player,
          resource,
          quantity: number(row.quantities?.[index]),
          lost_seed_quantity: number(row.lostSeeds?.[index]),
          lost_seed_name: seed.label,
          lost_seed_price: seed.price,
          lost_seed_cost: number(row.lostSeeds?.[index]) * seed.price,
          harvest_date: todayISO(),
          created_at: new Date().toISOString()
        };
      })
      .filter(p => p.quantity > 0 || p.lost_seed_quantity > 0);

    if (!payloads.length) return setStatus('Indique au moins une quantité ou une graine perdue.');
    setHarvests(prev => [...payloads, ...prev]);
    setStatus(`${payloads.length} récolte(s) archivée(s) ✅`);
    setRows(prev => ({
      ...prev,
      [island.id]: {
        checked: false,
        player: row.player,
        selectedResources,
        quantities: Object.fromEntries(selectedResources.map((_, index) => [index, ''])),
        lostSeeds: Object.fromEntries(selectedResources.map((_, index) => [index, ''])),
      }
    }));
  }

  function validateAll() {
    ISLANDS.forEach(island => {
      const row = rows[island.id];
      const selectedResources = row.selectedResources || island.resources;
      const hasData = selectedResources.some((_, index) => number(row.quantities?.[index]) > 0 || number(row.lostSeeds?.[index]) > 0);
      if (row.checked && hasData) validateIsland(island);
    });
  }

  function addResourceToIsland(islandId) {
    setRows(prev => {
      const current = prev[islandId];
      const selectedResources = [...(current.selectedResources || []), 'Maïs'];
      return {
        ...prev,
        [islandId]: {
          ...current,
          selectedResources,
          quantities: { ...(current.quantities || {}), [selectedResources.length - 1]: '' },
          lostSeeds: { ...(current.lostSeeds || {}), [selectedResources.length - 1]: '' },
        }
      };
    });
  }

  function craftPotion(type, qty) {
    const { base } = possiblePotions(stock, RECIPES[type], returnRate);
    if (number(qty) > base) return setStatus(`Stock insuffisant. Base possible avant retour : ${base}.`);
    setCrafts(prev => [{ id: `${Date.now()}-${Math.random()}`, potion_type: type, quantity: number(qty), craft_date: todayISO(), created_at: new Date().toISOString() }, ...prev]);
    setStatus(`${qty} craft(s) ${type} validé(s) = ${format(number(qty) * POTIONS_PAR_CRAFT)} potions, ressources déduites ✅`);
  }

  function resetResources() {
    const ok = window.confirm('Remettre les ressources disponibles à 0 ? Les récoltes restent dans l’historique.');
    if (!ok) return;
    setCrafts(prev => [{ id: `${Date.now()}-${Math.random()}`, potion_type: 'RESET_RESSOURCES', quantity: 0, craft_date: todayISO(), created_at: new Date().toISOString() }, ...prev]);
    setStatus('Ressources remises à 0 ✅');
  }

  const craftCards = Object.entries(RECIPES).map(([name, recipe]) => ({
    name,
    ...possiblePotions(stock, recipe, returnRate)
  }));

  function calculateSplitCraft(gigPercentInput) {
    const gigPercent = Math.max(0, Math.min(100, number(gigPercentInput))) / 100;
    const resPercent = 1 - gigPercent;

    const gigRecipe = RECIPES['Potion de Gigantisme T7'];
    const resRecipe = RECIPES['Potion de Résistance T7'];

    let maxBatches = Infinity;
    const allResources = Array.from(new Set([...Object.keys(gigRecipe), ...Object.keys(resRecipe)]));

    allResources.forEach(resource => {
      const needPerBatch =
        number(gigRecipe[resource]) * gigPercent +
        number(resRecipe[resource]) * resPercent;

      if (needPerBatch > 0) {
        maxBatches = Math.min(maxBatches, Math.floor(number(stock[resource]) / needPerBatch));
      }
    });

    if (!Number.isFinite(maxBatches) || maxBatches < 0) maxBatches = 0;

    const baseGig = Math.floor(maxBatches * gigPercent);
    const baseRes = Math.floor(maxBatches * resPercent);

    return {
      baseGig,
      baseRes,
      totalGig: effectiveCraft(baseGig, returnRate),
      totalRes: effectiveCraft(baseRes, returnRate),
      totalBase: baseGig + baseRes,
      totalWithReturn: effectiveCraft(baseGig, returnRate) + effectiveCraft(baseRes, returnRate),
      resPercent: Math.round(resPercent * 100),
      gigPercent: Math.round(gigPercent * 100)
    };
  }

  const splitCraft = calculateSplitCraft(gigantismePercent);

  return (
    <div className={`app ${theme === 'dark' ? 'dark-mode' : 'light-mode'}`}>
      <header className="hero premium-hero">
        <div className="brand brand-with-real-logo">
          <AlfrLogo />
          <div className="brand-subtitle">
            <p>Récoltes Albion • Potions • Stocks • Rentabilité</p>
          </div>
        </div>
        <div className="hero-actions">
          <button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? '☀️ Mode clair' : '🌙 Mode sombre'}
          </button>
          <div className="project-code">Connecté Supabase ✅</div>
        </div>
      </header>

      <nav className="tabs">
        {['Récoltes','Qté ressources','Craft','Objectif','Vente','Historique','Jours','Dashboard'].map(t => (
          <button className={tab === t ? 'active' : ''} onClick={() => setTab(t)} key={t}>{t}</button>
        ))}
      </nav>

      {status && <div className="status">{status}</div>}

      {tab === 'Récoltes' && (
        <section className="panel harvest-panel">
          <div className="panel-title harvest-title">
            <div>
              <p className="eyebrow">Saisie rapide</p>
              <h2>🌾 Récoltes du jour</h2>
              <p className="hint">Coche une île, ajoute la quantité récoltée et les graines perdues à racheter.</p>
            </div>
            <button className="primary glow-button" onClick={validateAll}>Tout valider coché</button>
          </div>

          <div className="harvest-summary">
            <div className="summary-card"><span>🏝️</span><small>Îles suivies</small><strong>{ISLANDS.length}</strong></div>
            <div className="summary-card"><span>👤</span><small>Récolteurs</small><strong>{PLAYERS.join(' / ')}</strong></div>
            <div className="summary-card"><span>🌱</span><small>Graines perdues</small><strong>Coût auto</strong></div>
          </div>

          <div className="island-list">
            {ISLANDS.map(island => (
              <div className={`island-row ${rows[island.id].checked ? 'checked' : ''}`} key={island.id}>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={rows[island.id].checked}
                    onChange={e => setRows(prev => ({
                      ...prev,
                      [island.id]: { ...prev[island.id], checked: e.target.checked }
                    }))}
                  />
                  <span></span>
                </label>
                <div className="island-main">
                  <strong>{island.name}</strong>
                  <small className="city-pill">{island.city}</small>
                </div>
                <div className="harvest-entry">
                  <label className="player-field">
                    <span>Récolté par</span>
                    <select value={rows[island.id].player} onChange={e => setRows(prev => ({
                      ...prev,
                      [island.id]: { ...prev[island.id], player: e.target.value }
                    }))}>
                      {PLAYERS.map(p => <option key={p}>{p}</option>)}
                    </select>
                  </label>
                  <div className="resource-inputs">
                    {(rows[island.id].selectedResources || island.resources).map((defaultResource, index) => {
                      const selected = rows[island.id].selectedResources?.[index] || defaultResource || 'Maïs';
                      const seed = seedInfo(selected);
                      return (
                        <label key={`${island.id}-${index}`} className="resource-card">
                          <span>Ressource récoltée</span>
                          <select
                            className="resource-select"
                            value={selected}
                            onChange={e => setRows(prev => {
                              const current = prev[island.id];
                              const selectedResources = [...(current.selectedResources || island.resources)];
                              selectedResources[index] = e.target.value;
                              return {
                                ...prev,
                                [island.id]: { ...current, selectedResources }
                              };
                            })}
                          >
                            {RESOURCE_OPTIONS.map(resource => (
                              <option key={resource} value={resource}>{ICONS[resource]} {resource}</option>
                            ))}
                          </select>
                          <div className="double-input">
                            <input
                              type="number"
                              min="0"
                              placeholder="Qté récoltée"
                              value={rows[island.id].quantities?.[index] || ''}
                              onChange={e => setRows(prev => ({
                                ...prev,
                                [island.id]: {
                                  ...prev[island.id],
                                  quantities: { ...(prev[island.id].quantities || {}), [index]: e.target.value }
                                }
                              }))}
                            />
                            <input
                              type="number"
                              min="0"
                              placeholder={`Perdu ${seed.label}`}
                              value={rows[island.id].lostSeeds?.[index] || ''}
                              onChange={e => setRows(prev => ({
                                ...prev,
                                [island.id]: {
                                  ...prev[island.id],
                                  lostSeeds: { ...(prev[island.id].lostSeeds || {}), [index]: e.target.value }
                                }
                              }))}
                            />
                          </div>
                          <small>{seed.label} : {format(seed.price)} silver/u</small>
                        </label>
                      );
                    })}
                    <button className="add-resource-btn" type="button" onClick={() => addResourceToIsland(island.id)}>
                      ➕ Ajouter une ressource
                    </button>
                  </div>
                </div>
                <button className="validate harvest-validate" onClick={() => validateIsland(island)}>
                  Valider ✅
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'Qté ressources' && (
        <section className="panel">
          <div className="panel-title">
            <div>
              <h2>📦 Qté ressources disponibles</h2>
              <p className="hint">Les récoltes s’additionnent ici tant qu’un craft n’est pas validé.</p>
              {latestResetDate && <p className="hint">Stock calculé depuis le dernier reset : {latestResetDate.toLocaleString('fr-FR')}</p>}
            </div>
            <button className="danger" onClick={resetResources}>Reset ressources à 0</button>
          </div>
          <div className="grid">
            {Object.keys(ICONS).filter(r => number(stock[r]) !== 0).map(r => (
              <div className="card resource-card" key={r}>
                <span className="bigicon">{ICONS[r]}</span>
                <div>
                  <small>{r}</small>
                  <strong>{format(stock[r])}</strong>
                </div>
              </div>
            ))}
            {Object.keys(ICONS).every(r => number(stock[r]) === 0) && <div className="card">Aucune ressource disponible.</div>}
          </div>
        </section>
      )}

      {tab === 'Craft' && (
        <section className="panel craft-premium-clean">
          <div className="panel-title">
            <div>
              <p className="eyebrow">Atelier potion</p>
              <h2>🧪 Craft potions</h2>
              <p className="hint">Simple : tu choisis une potion, la recette affichée correspond à <b>1 craft</b>, donc <b>5 potions</b>.</p>
            </div>
          </div>

          <div className="craft-simple-layout">
            <div className="card craft-picker-card">
              <h3>Choisir la potion</h3>
              <select value={selectedCraftPotion} onChange={e=>setSelectedCraftPotion(e.target.value)}>
                {Object.keys(RECIPES).map(p => <option key={p}>{p}</option>)}
              </select>
              <div className="craft-badge">1 craft = 5 potions</div>
            </div>

            <div className="card craft-recipe-note">
              <h3>Recette affichée</h3>
              <p>Aucun calcul compliqué ici : les quantités ci-dessous sont les ressources à consommer pour lancer <b>1 craft</b>.</p>
            </div>
          </div>

          <h3 className="section-subtitle">Recette pour 1 craft = 5 potions</h3>
          <div className="recipe-grid-premium">
            {Object.entries(RECIPES[selectedCraftPotion]).map(([res, qty]) => (
              <div className="recipe-tile" key={res}>
                <span className="recipe-icon">{ICONS[res] || '▫️'}</span>
                <div>
                  <small>{res}</small>
                  <strong>{format(qty)}</strong>
                </div>
              </div>
            ))}
          </div>

          <div className="card craft-card craft-validation-card">
            <h3>Valider un craft réalisé</h3>
            <p className="hint">Indique le nombre de crafts réalisés. Exemple : 20 crafts = 100 potions.</p>
            <CraftButton onCraft={(qty) => craftPotion(selectedCraftPotion, qty)} potionsPerCraft={POTIONS_PAR_CRAFT} />
          </div>
        </section>
      )}

      {tab === 'Objectif' && (
        <section className="panel">
          <h2>🎯 Objectif craft</h2>
          <p className="hint">Tu indiques un objectif en <b>potions finales</b>. Le calcul convertit automatiquement : <b>1 craft = 5 potions</b>.</p>
          <div className="form-row">
            <select value={goalPotion} onChange={e=>setGoalPotion(e.target.value)}>
              {Object.keys(RECIPES).map(r => <option key={r}>{r}</option>)}
            </select>
            <input type="number" value={goalQty} onChange={e=>setGoalQty(e.target.value)} placeholder="Nombre de potions voulues" />
          </div>
          {(() => {
            const craftsNeeded = Math.ceil(number(goalQty) / POTIONS_PAR_CRAFT);
            return (
              <>
                <div className="result"><b>Objectif :</b> {format(goalQty)} potions = {format(craftsNeeded)} craft(s)</div>
                <div className="grid">
                  {Object.entries(RECIPES[goalPotion]).map(([res, qty]) => (
                    <div className="card resource-card" key={res}>
                      <span className="bigicon">{ICONS[res] || '▫️'}</span>
                      <div>
                        <small>{res}</small>
                        <strong>{format(qty * craftsNeeded)}</strong>
                        <p className="hint">{format(qty)} par craft × {format(craftsNeeded)} craft(s)</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            );
          })()}
        </section>
      )}

      {tab === 'Vente' && (
        <section className="panel">
          <h2>💰 Vente</h2>
          <div className="form-row">
            <label>Prix unitaire <input type="number" value={salePrice} onChange={e=>setSalePrice(e.target.value)} /></label>
            <label>Taxe % <input type="number" value={saleTax} onChange={e=>setSaleTax(e.target.value)} /></label>
          </div>
          <div className="craft-grid">
            {craftCards.map(c => {
              const brut = c.totalPotions * number(salePrice);
              const tax = brut * number(saleTax) / 100;
              const net = brut - tax;
              return (
                <div className="card craft-card" key={c.name}>
                  <h3>{c.name}</h3>
                  <div className="metric"><span>Potions vendables</span><strong>{format(c.totalPotions)}</strong></div>
                  <div className="metric"><span>Brut</span><strong>{format(brut)}</strong></div>
                  <div className="metric"><span>Taxe</span><strong>{format(tax)}</strong></div>
                  <div className="metric yellow"><span>Net</span><strong>{format(net)} silver</strong></div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {tab === 'Historique' && (
        <section className="panel">
          <h2>📅 Historique des récoltes</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Joueur</th><th>Île</th><th>Ressource</th><th>Quantité</th><th>Graines perdues</th><th>Coût rachat</th></tr></thead>
              <tbody>
                {harvests.map(h => (
                  <tr key={h.id}>
                    <td>{h.harvest_date}</td>
                    <td>{h.player}</td>
                    <td>{h.island_name}</td>
                    <td>{ICONS[h.resource]} {h.resource}</td>
                    <td>{format(h.quantity)}</td>
                    <td>{number(h.lost_seed_quantity) > 0 ? `${format(h.lost_seed_quantity)} ${h.lost_seed_name}` : '-'}</td>
                    <td>{number(h.lost_seed_cost) > 0 ? `${format(h.lost_seed_cost)} silver` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'Jours' && (
        <section className="panel">
          <h2>📆 Suivi par jour</h2>
          <p className="hint">Vue Jour 1, Jour 2, etc. pour voir ce qui a été récolté chaque jour.</p>
          <div className="craft-grid">
            {dailyStats.map(day => (
              <div className="card craft-card" key={day.date}>
                <h3>Jour {day.day} — {day.date}</h3>
                <div className="metric yellow"><span>Total récolté</span><strong>{format(day.total)}</strong></div>
                <div className="metric"><span>Coût graines perdues</span><strong>{format(day.lostSeedCost)} silver</strong></div>
                <details open>
                  <summary>Ressources du jour</summary>
                  {Object.entries(day.resources).map(([r,q]) => <p key={r}>{ICONS[r]} {r} : <b>{format(q)}</b></p>)}
                </details>
                <details>
                  <summary>Détail par joueur</summary>
                  {Object.entries(day.players).map(([player, resources]) => (
                    <div className="player-day" key={player}>
                      <b>{player}</b>
                      {Object.entries(resources).map(([r,q]) => <p key={player+r}>{ICONS[r]} {r} : <b>{format(q)}</b></p>)}
                    </div>
                  ))}
                </details>
              </div>
            ))}
            {!dailyStats.length && <div className="card">Aucune récolte archivée pour le moment.</div>}
          </div>
        </section>
      )}

      {tab === 'Dashboard' && (
        <section className="panel">
          <h2>📊 Dashboard semaine</h2>
          <div className="craft-grid">
            {Object.entries(playerStats).map(([p, s]) => (
              <div className="card craft-card" key={p}>
                <h3>👤 {p}</h3>
                <div className="metric yellow"><span>Récoltes archivées</span><strong>{s.islands}</strong></div>
                <div className="metric"><span>Coût graines perdues</span><strong>{format(s.lostSeedCost)} silver</strong></div>
                {Object.entries(s.resources).map(([r,q]) => <p key={r}>{ICONS[r]} {r} : <b>{format(q)}</b></p>)}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function CraftButton({ onCraft, potionsPerCraft = 5 }) {
  const [qty, setQty] = React.useState('');
  const crafts = Number(qty || 0);
  return (
    <div className="craft-action">
      <input type="number" min="0" placeholder="Nombre de crafts" value={qty} onChange={e=>setQty(e.target.value)} />
      <button onClick={() => qty && onCraft(qty)}>Valider craft</button>
      {crafts > 0 && <small>{crafts.toLocaleString('fr-FR')} craft(s) = {(crafts * potionsPerCraft).toLocaleString('fr-FR')} potions</small>}
    </div>
  )
}


createRoot(document.getElementById('root')).render(<ManualV45Site project={{ name: "Alfrhoodzze Island’s", code: "LOCAL" }} onBack={() => {}} />);
