import React, { useEffect, useState } from 'react';
import { featureAPI } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { CloudSun, Thermometer, Wind, Droplets, Send, UploadCloud, Gift } from 'lucide-react';

export const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<{role:'user'|'assistant', content:string}[]>([
    { role: 'assistant', content: 'Hello! Ask me anything about water safety and health.' }
  ]);
  const [input, setInput] = useState('');
  const quickPrompts = [
    'Symptoms of water-borne diseases',
    'How to disinfect a well after flooding',
    'ORS preparation steps',
    'When should I visit a doctor?'
  ];
  return (
    <div className="bg-white shadow rounded-lg p-4">
      <div className="h-64 overflow-y-auto space-y-2 mb-3">
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
            <span className={`inline-block px-3 py-2 rounded-md ${m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-800'}`}>{m.content}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 mb-3">
        {quickPrompts.map((q)=> (
          <button key={q} onClick={()=>setInput(q)} className="text-xs px-2 py-1 border rounded-md hover:bg-gray-50">{q}</button>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); if(!input) return; setMessages([...messages, {role:'user', content: input}, {role:'assistant', content: 'Demo reply from Gemini-based bot (stub). Integrate Gemini API here.'}]); setInput(''); }} className="flex space-x-2">
        <input value={input} onChange={e=>setInput(e.target.value)} className="flex-1 border rounded-md px-3 py-2" placeholder="Type your health question..." />
        <button className="px-4 py-2 bg-indigo-600 text-white rounded-md inline-flex items-center"><Send className="h-4 w-4 mr-2"/>Send</button>
      </form>
      <p className="mt-2 text-xs text-gray-500">Note: This is a stub. Integrate Gemini API here.</p>
    </div>
  );
};

export const WeatherPage: React.FC = () => {
  const [data, setData] = useState<any>();
  useEffect(()=>{ featureAPI.weather().then(setData).catch(()=>{}); },[]);
  return (
    <div className="space-y-4">
      <div className="bg-white shadow rounded-lg p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <CloudSun className="h-8 w-8 text-indigo-500"/>
          <div>
            <div className="text-lg font-semibold">{data?.location || 'Your Village'}</div>
            <div className="text-sm text-gray-600">{data?.condition || 'Sunny'}</div>
          </div>
        </div>
        <div className="text-3xl font-bold">{data?.temp_c ?? 30}°C</div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white shadow rounded-lg p-4 flex items-center"><Thermometer className="h-5 w-5 text-gray-500 mr-2"/>Feels like {(data?.temp_c ?? 30)+1}°C</div>
        <div className="bg-white shadow rounded-lg p-4 flex items-center"><Wind className="h-5 w-5 text-gray-500 mr-2"/>Wind 8 km/h</div>
        <div className="bg-white shadow rounded-lg p-4 flex items-center"><Droplets className="h-5 w-5 text-gray-500 mr-2"/>Humidity 62%</div>
      </div>
      {data?.alerts?.length ? (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-md p-3 text-sm">Alert: {data.alerts[0]}</div>
      ) : null}
    </div>
  );
};

export const Awareness: React.FC = () => (
  <AwarenessContent />
);

const AwarenessContent: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  useEffect(()=>{ featureAPI.awareness().then(setItems).catch(()=>{}); },[]);
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {items.map(item => (
        <div key={item.id} className="bg-white shadow rounded-lg overflow-hidden">
          {item.image_url && <img src={item.image_url} className="w-full h-40 object-cover" />}
          <div className="p-4">
            <h3 className="font-semibold text-gray-900">{item.title}</h3>
            <p className="text-sm text-gray-600 mt-1">{item.summary}</p>
            {item.video_url && <a href={item.video_url} target="_blank" className="inline-block mt-3 text-indigo-600 text-sm">Watch Video</a>}
          </div>
        </div>
      ))}
    </div>
  );
};

export const Hospitals: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  useEffect(()=>{ featureAPI.hospitals().then(setData).catch(()=>{}); },[]);
  return (
    <div className="bg-white shadow rounded-lg p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.map((h:any)=> (
          <div key={h.id} className="border rounded-md p-3">
            <div className="font-medium text-gray-900">{h.name}</div>
            <div className="text-sm text-gray-600">{h.address}</div>
            <div className="text-sm text-gray-700 mt-1">Phone: {h.phone}</div>
            <div className="text-xs text-gray-500">Lat: {h.lat} · Lng: {h.lng}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const Donations: React.FC = () => {
  const [amount, setAmount] = useState('500');
  const [msg, setMsg] = useState('');
  return (
    <div className="bg-white shadow rounded-lg p-4 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Donation Amount (INR)</label>
        <input value={amount} onChange={e=>setAmount(e.target.value)} className="mt-1 block w-full border rounded-md px-3 py-2"/>
      </div>
      <button onClick={()=>setMsg(`Thank you! ₹${amount} allocated to water filters & medical camps (demo).`)} className="px-4 py-2 bg-indigo-600 text-white rounded-md">Donate</button>
      {msg && <div className="text-green-700 bg-green-50 border border-green-200 rounded-md p-2 text-sm">{msg}</div>}
      <div className="text-xs text-gray-500">Blockchain transparency: demo note—transaction would be recorded on-chain.</div>
    </div>
  );
};

export const WaterAI: React.FC = () => {
  const [result, setResult] = useState<any>();
  return (
    <div className="bg-white shadow rounded-lg p-4 space-y-3">
      <div>
        <label className="block text-sm font-medium text-gray-700">Upload water image (turbidity, color)</label>
        <input type="file" className="mt-1 block" />
      </div>
      <button onClick={async ()=>{ const r = await featureAPI.waterSafetyIndex({ source_id: 'demo' }); setResult(r); }} className="px-4 py-2 bg-indigo-600 text-white rounded-md inline-flex items-center"><UploadCloud className="h-4 w-4 mr-2"/>Compute Water Safety Index</button>
      {result && <pre className="text-sm">{JSON.stringify(result, null, 2)}</pre>}
    </div>
  );
};

export const Announcements: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  useEffect(()=>{ featureAPI.announcements().then(setData).catch(()=>{}); },[]);
  return (
    <div className="bg-white shadow rounded-lg p-4">
      {data.map(d=> (
        <div key={d.id} className="p-3 border rounded mb-2 flex items-start">
          <span className={`inline-flex px-2 py-1 rounded-full text-xs mr-2 ${d.priority==='high'?'bg-red-100 text-red-700':d.priority==='medium'?'bg-yellow-100 text-yellow-700':'bg-green-100 text-green-700'}`}>{d.priority}</span>
          <div className="text-sm text-gray-800">{d.title}</div>
        </div>
      ))}
    </div>
  );
};

export const Analytics: React.FC = () => {
  const [data, setData] = useState<any>();
  useEffect(()=>{ featureAPI.analytics().then(setData).catch(()=>{}); },[]);
  if(!data) return <div className="bg-white shadow rounded-lg p-4">Loading...</div>;
  const bars = (data.predictedOutbreaks||[]).map((d:any)=>Math.round(d.risk*100));
  const max = Math.max(100, ...bars);
  return (
    <div className="space-y-4">
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="font-semibold mb-2">Predicted Outbreak Risk</h3>
        <div className="space-y-2">
          {(data.predictedOutbreaks||[]).map((d:any, idx:number)=> (
            <div key={idx}>
              <div className="flex justify-between text-xs text-gray-600 mb-1"><span>{d.village}</span><span>{Math.round(d.risk*100)}%</span></div>
              <div className="h-2 bg-gray-200 rounded">
                <div className="h-2 bg-red-500 rounded" style={{ width: `${(Math.round(d.risk*100)/max)*100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="font-semibold mb-2">Heatmap Points (demo)</h3>
        <pre className="text-xs text-gray-700">{JSON.stringify(data.riskHeatmap, null, 2)}</pre>
      </div>
    </div>
  );
};

export const Offline: React.FC = () => (
  <div className="bg-white shadow rounded-lg p-4 space-y-3">
    <div>
      <h3 className="font-semibold">SMS Commands (demo)</h3>
      <ul className="list-disc pl-6 text-sm text-gray-700">
        <li>REPORT <i>WATER DIRTY</i> → +91-90000-00000</li>
        <li>HELP <i>FEVER</i> → +91-90000-00000</li>
      </ul>
    </div>
    <div>
      <h3 className="font-semibold">IVR Number</h3>
      <p className="text-sm text-gray-700">Call 1800-000-111 for emergency guidance (demo).</p>
    </div>
    <div className="text-xs text-gray-500">Offline sync notes for ASHA: collected reports upload when connectivity returns.</div>
  </div>
);

export const Schemes: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    {[{
      title: 'Ayushman Bharat',
      body: 'Health insurance coverage for secondary and tertiary care hospitalization for poor and vulnerable families.'
    },{
      title: 'Swachh Bharat',
      body: 'Sanitation and hygiene mission—household toilets, cleanliness drives, solid waste management.'
    },{
      title: 'Jal Jeevan Mission',
      body: 'Functional Household Tap Connection (FHTC) to every rural household; water quality monitoring.'
    }].map((s,i)=> (
      <div key={i} className="bg-white shadow rounded-lg p-4">
        <div className="font-semibold">{s.title}</div>
        <p className="text-sm text-gray-700 mt-1">{s.body}</p>
        <a className="text-indigo-600 text-sm inline-block mt-2" href="#" onClick={(e)=>e.preventDefault()}>Learn more</a>
      </div>
    ))}
  </div>
);

export const Rewards: React.FC = () => {
  const [data, setData] = useState<any>();
  useEffect(()=>{ featureAPI.rewards().then(setData).catch(()=>{}); },[]);
  return (
    <div className="space-y-4">
      <div className="bg-white shadow rounded-lg p-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Gift className="h-6 w-6 text-indigo-500"/>
          <div className="font-semibold">Your Points</div>
        </div>
        <div className="text-2xl font-bold">{data?.points ?? 0}</div>
      </div>
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="font-semibold mb-2">History</h3>
        <ul className="space-y-2 text-sm">
          {(data?.history||[]).map((h:any, idx:number)=> (
            <li key={idx} className="flex justify-between border rounded p-2">
              <span>{h.reason}</span>
              <span className="font-medium">+{h.points}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};


