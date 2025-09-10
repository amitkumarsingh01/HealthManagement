import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Users, User, Calendar, TrendingUp, Activity, Clock, AlertTriangle, Hospital, CloudSun, Gift } from 'lucide-react';
import { featureAPI } from '../api/client';
import { useEffect, useState } from 'react';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [weather, setWeather] = useState<any>(null);
  const [announcements, setAnnouncements] = useState<any[]>([]);

  useEffect(() => {
    featureAPI.weather().then(setWeather).catch(() => {});
    featureAPI.announcements().then(setAnnouncements).catch(() => {});
  }, []);

  const stats = [
    {
      name: 'Total Users',
      value: '1,234',
      change: '+12%',
      changeType: 'positive',
      icon: Users,
    },
    {
      name: 'Active Sessions',
      value: '89',
      change: '+5%',
      changeType: 'positive',
      icon: Activity,
    },
    {
      name: 'New Signups',
      value: '23',
      change: '+18%',
      changeType: 'positive',
      icon: User,
    },
    {
      name: 'Page Views',
      value: '12.5K',
      change: '-2%',
      changeType: 'negative',
      icon: TrendingUp,
    },
  ];

  const recentActivity = [
    {
      id: 1,
      user: 'John Doe',
      action: 'signed up',
      time: '2 minutes ago',
      avatar: 'JD',
    },
    {
      id: 2,
      user: 'Jane Smith',
      action: 'updated profile',
      time: '5 minutes ago',
      avatar: 'JS',
    },
    {
      id: 3,
      user: 'Mike Johnson',
      action: 'logged in',
      time: '10 minutes ago',
      avatar: 'MJ',
    },
    {
      id: 4,
      user: 'Sarah Wilson',
      action: 'changed password',
      time: '15 minutes ago',
      avatar: 'SW',
    },
  ];

  const CitizenPanel = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="font-semibold mb-2">Health Records</h3>
        <CitizenHealthRecords />
      </div>
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="font-semibold mb-2">Awareness</h3>
        <div className="text-sm text-gray-600">Visit the Awareness tab for videos and guides.</div>
      </div>
    </div>
  );

  const DoctorPanel = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="font-semibold mb-2">Patient Reports</h3>
        <div className="text-sm text-gray-600">Incoming contamination and emergency reports appear here.</div>
      </div>
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="font-semibold mb-2">Nearest Hospitals & Lab</h3>
        <HospitalsMini />
      </div>
    </div>
  );

  const AdminPanel = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="font-semibold mb-2">Announcements Overview</h3>
        <AnnouncementsMini announcements={announcements} />
      </div>
      <div className="bg-white shadow rounded-lg p-4">
        <h3 className="font-semibold mb-2">Risk Analytics</h3>
        <AnalyticsMini />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome back, {user?.username}! Here's what's happening today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.name}
            className="relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden"
          >
            <dt>
              <div className="absolute bg-indigo-500 rounded-md p-3">
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <p className="ml-16 text-sm font-medium text-gray-500 truncate">
                {stat.name}
              </p>
            </dt>
            <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">
              <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
              <p
                className={`ml-2 flex items-baseline text-sm font-semibold ${
                  stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {stat.change}
              </p>
            </dd>
          </div>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Recent Activity
            </h3>
            <div className="flow-root">
              <ul className="-mb-8">
                {recentActivity.map((activity, activityIdx) => (
                  <li key={activity.id}>
                    <div className="relative pb-8">
                      {activityIdx !== recentActivity.length - 1 ? (
                        <span
                          className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                          aria-hidden="true"
                        />
                      ) : null}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className="h-8 w-8 rounded-full bg-indigo-500 flex items-center justify-center ring-8 ring-white">
                            <span className="text-xs font-medium text-white">
                              {activity.avatar}
                            </span>
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-500">
                              <span className="font-medium text-gray-900">
                                {activity.user}
                              </span>{' '}
                              {activity.action}
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500">
                            <time>{activity.time}</time>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Weather & Announcements */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Weather & Announcements</h3>
            {weather && (
              <div className="flex items-center justify-between p-3 rounded-md border mb-4">
                <div className="flex items-center space-x-2">
                  <CloudSun className="h-5 w-5 text-indigo-500" />
                  <span className="text-sm text-gray-700">{weather.location} · {weather.temp_c}°C · {weather.condition}</span>
                </div>
                {weather.alerts?.[0] && (
                  <span className="inline-flex items-center text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-800"><AlertTriangle className="h-4 w-4 mr-1"/> {weather.alerts[0]}</span>
                )}
              </div>
            )}
            <div className="space-y-2">
              {announcements.map(a => (
                <div key={a.id} className="p-3 rounded-md border flex items-center">
                  <AlertTriangle className="h-4 w-4 text-red-500 mr-2"/>
                  <span className="text-sm text-gray-800">{a.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Role-specific panels */}
      {user?.role === 'admin' ? <AdminPanel /> : user?.role === 'doctor' ? <DoctorPanel /> : <CitizenPanel />}
    </div>
  );
};

export default Dashboard;

const AnnouncementsMini: React.FC<{announcements:any[]}> = ({ announcements }) => (
  <ul className="space-y-2">
    {announcements.slice(0,4).map(a=> (
      <li key={a.id} className="text-sm text-gray-800 flex items-center">
        <AlertTriangle className="h-4 w-4 text-amber-500 mr-2"/> {a.title}
      </li>
    ))}
  </ul>
);

const HospitalsMini: React.FC = () => {
  const [hosp, setHosp] = useState<any[]>([]);
  useEffect(()=>{ featureAPI.hospitals().then(setHosp).catch(()=>{}); },[]);
  return (
    <ul className="space-y-2 text-sm">
      {hosp.slice(0,4).map(h => (<li key={h.id}>{h.name} · {h.phone}</li>))}
    </ul>
  );
};

const AnalyticsMini: React.FC = () => {
  const [data, setData] = useState<any>(null);
  useEffect(()=>{ featureAPI.analytics().then(setData).catch(()=>{}); },[]);
  if(!data) return <div className="text-sm text-gray-600">Loading...</div>;
  const bars = (data.predictedOutbreaks||[]).map((d:any)=>Math.round(d.risk*100));
  const max = Math.max(100, ...bars);
  return (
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
  );
};

const CitizenHealthRecords: React.FC = () => {
  const [recs, setRecs] = useState<any[]>([]);
  useEffect(()=>{ featureAPI.healthRecords().then(setRecs).catch(()=>{}); },[]);
  if(recs.length === 0) return <div className="text-sm text-gray-600">No records yet.</div>;
  return (
    <ul className="space-y-2 text-sm">
      {recs.map(r => (<li key={r.id} className="border rounded p-2"><b>{r.condition}</b> · Last visit: {r.last_visit}<div className="text-gray-600">{r.notes}</div></li>))}
    </ul>
  );
};
