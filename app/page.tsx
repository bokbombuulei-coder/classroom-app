"use client";

import React, { useState, useEffect } from 'react';
import { 
  Megaphone, 
  CheckSquare, 
  MessageSquare, 
  Calendar, 
  Lock, 
  Unlock, 
  Plus, 
  Trash2, 
  Send,
  User,
  Clock,
  Loader2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Pencil,
  X,
  Save
} from 'lucide-react';

const SUPABASE_URL = "https://ubddeugpytbcrudacgsk.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_pCRW0E75hqj5SCdy1mUvlw_-8nLoFJv";

const supabaseApi = {
  async select(table: string, orderQuery: string = 'id.desc') {
    const url = `${SUPABASE_URL}/rest/v1/${table}?select=*&order=${orderQuery}`;
    const res = await fetch(url, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      }
    });
    if (!res.ok) throw new Error(`Fetch error for ${table}`);
    return await res.json();
  },

  async insert(table: string, payload: object[]) {
    const url = `${SUPABASE_URL}/rest/v1/${table}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`Insert error for ${table}`);
    return await res.json();
  },

  async update(table: string, id: number, payload: object) {
    const url = `${SUPABASE_URL}/rest/v1/${table}?id=eq.${id}`;
    const res = await fetch(url, {
      method: 'PATCH',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`Update error for ${table}`);
    return await res.json();
  },

  async delete(table: string, id: number) {
    const url = `${SUPABASE_URL}/rest/v1/${table}?id=eq.${id}`;
    const res = await fetch(url, {
      method: 'DELETE',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Prefer': 'return=representation'
      }
    });
    if (!res.ok) throw new Error(`Delete error for ${table}`);
    return await res.json();
  }
};

interface Announcement {
  id: number;
  title: string;
  content: string;
  date: string;
}

interface Task {
  id: number;
  title: string;
  deadline: string;
  status: string;
}

interface Feedback {
  id: number;
  name: string;
  text: string;
  created_at?: string;
}

interface Duty {
  id: number;
  day: string;
  name: string;
}

export default function ClassroomSystem() {
  const [activeTab, setActiveTab] = useState('info');
  const [isTeacher, setIsTeacher] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pinCode, setPinCode] = useState('');
  const [loginError, setLoginError] = useState('');

  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [duties, setDuties] = useState<Duty[]>([]);

  // Announcement Form State
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newDate, setNewDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Announcement Edit State
  const [editingAnn, setEditingAnn] = useState<Announcement | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editDate, setEditDate] = useState('');

  // Feedback & Task Forms
  const [studentName, setStudentName] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDeadline, setNewTaskDeadline] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [annData, taskData, fbData, dutyData] = await Promise.all([
        supabaseApi.select('announcements', 'id.desc').catch(() => []),
        supabaseApi.select('tasks', 'id.desc').catch(() => []),
        supabaseApi.select('feedbacks', 'id.desc').catch(() => []),
        supabaseApi.select('duties', 'id.asc').catch(() => [])
      ]);

      setAnnouncements(annData || []);
      setTasks(taskData || []);
      setFeedbacks(fbData || []);
      setDuties(dutyData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleTeacherLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinCode === '4321') {
      setIsTeacher(true);
      setShowLoginModal(false);
      setPinCode('');
      setLoginError('');
      showToast('Багшийн эрхээр амжилттай нэвтэрлээ.');
    } else {
      setLoginError('Нууц код буруу байна!');
    }
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent || !newDate) return;

    try {
      const data = await supabaseApi.insert('announcements', [{ 
        title: newTitle, 
        content: newContent, 
        date: newDate 
      }]);

      if (data && data.length > 0) {
        setAnnouncements([data[0], ...announcements]);
        setNewTitle('');
        setNewContent('');
        setNewDate(new Date().toISOString().split('T')[0]);
        showToast('Мэдээлэл амжилттай нийтлэгдлээ!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEditAnnouncement = (ann: Announcement) => {
    setEditingAnn(ann);
    setEditTitle(ann.title);
    setEditContent(ann.content);
    setEditDate(ann.date || new Date().toISOString().split('T')[0]);
  };

  const handleUpdateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAnn || !editTitle || !editContent || !editDate) return;

    try {
      const updated = await supabaseApi.update('announcements', editingAnn.id, {
        title: editTitle,
        content: editContent,
        date: editDate
      });

      if (updated) {
        setAnnouncements(announcements.map(a => 
          a.id === editingAnn.id ? { ...a, title: editTitle, content: editContent, date: editDate } : a
        ));
        setEditingAnn(null);
        showToast('Мэдээлэл амжилттай засагдлаа!');
      }
    } catch (err) {
      console.error("Update error:", err);
    }
  };

  const handleDeleteAnnouncement = async (id: number) => {
    try {
      await supabaseApi.delete('announcements', id);
      setAnnouncements(announcements.filter(a => a.id !== id));
      showToast('Мэдээлэл устгагдлаа.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle || !newTaskDeadline) return;

    try {
      const data = await supabaseApi.insert('tasks', [{ 
        title: newTaskTitle, 
        deadline: newTaskDeadline, 
        status: 'Шинэ' 
      }]);

      if (data && data.length > 0) {
        setTasks([data[0], ...tasks]);
        setNewTaskTitle('');
        setNewTaskDeadline('');
        showToast('Шинэ даалгавар нэмэгдлээ!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (id: number) => {
    try {
      await supabaseApi.delete('tasks', id);
      setTasks(tasks.filter(t => t.id !== id));
      showToast('Даалгавар устгагдлаа.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText) return;

    try {
      const nameToSend = studentName.trim() ? studentName : 'Нэргүй сурагч';
      const data = await supabaseApi.insert('feedbacks', [{ 
        name: nameToSend, 
        text: feedbackText 
      }]);

      if (data && data.length > 0) {
        setFeedbacks([data[0], ...feedbacks]);
        setStudentName('');
        setFeedbackText('');
        showToast('Таны санал багшид амжилттай хүрэглээ!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const renderInfoTab = () => (
    <div className="space-y-6">
      {isTeacher && (
        <form onSubmit={handleAddAnnouncement} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-4 text-slate-800 flex items-center gap-2">
            <Plus size={20} className="text-blue-500" /> Шинэ мэдээлэл нэмэх
          </h3>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input 
                type="text" 
                placeholder="Гарчиг" 
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
                className="md:col-span-2 p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-900"
              />
              <div className="flex flex-col justify-center">
                <label className="text-xs text-slate-500 mb-1 font-medium flex items-center gap-1">
                  <Calendar size={14} /> Мэдээллийн хугацаа / огноо:
                </label>
                <input 
                  type="date" 
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  required
                  className="p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-900"
                />
              </div>
            </div>
            <textarea 
              placeholder="Мэдээллийн дэлгэрэнгүй..." 
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              required
              className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px] transition-all text-slate-900"
            />
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors flex items-center gap-2">
              <Send size={18} /> Нийтлэх
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {announcements.map(ann => (
          <div key={ann.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative">
            <div className="flex justify-between items-start mb-2 pr-16">
              <h4 className="text-xl font-bold text-slate-800">{ann.title}</h4>
              <span className="text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full whitespace-nowrap flex items-center gap-1.5 font-medium">
                <Clock size={14} /> {ann.date}
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">{ann.content}</p>
            
            {isTeacher && (
              <div className="absolute top-4 right-4 flex items-center gap-1">
                <button 
                  onClick={() => startEditAnnouncement(ann)}
                  className="p-2 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all"
                  title="Засах"
                >
                  <Pencil size={18} />
                </button>
                <button 
                  onClick={() => handleDeleteAnnouncement(ann.id)}
                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                  title="Устгах"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            )}
          </div>
        ))}
        {announcements.length === 0 && !loading && (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-100 text-slate-400">
            Одоогоор нийтлэгдсэн мэдээлэл алга байна.
          </div>
        )}
      </div>

      {/* Announcement Edit Modal */}
      {editingAnn && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg p-6 relative">
            <button 
              onClick={() => setEditingAnn(null)} 
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              <X size={20} />
            </button>
            <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Pencil size={20} className="text-blue-600" /> Мэдээлэл засварлах
            </h3>
            <form onSubmit={handleUpdateAnnouncement} className="space-y-4">
              <div>
                <label className="text-xs text-slate-500 font-semibold mb-1 block">Гарчиг</label>
                <input 
                  type="text" 
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 font-semibold mb-1 block">Мэдээллийн хугацаа / огноо</label>
                <input 
                  type="date" 
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  required
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 font-semibold mb-1 block">Дэлгэрэнгүй агуулга</label>
                <textarea 
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  required
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px] text-slate-900"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setEditingAnn(null)}
                  className="px-5 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 font-medium transition-colors"
                >
                  Цуцлах
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium flex items-center gap-2 transition-colors"
                >
                  <Save size={18} /> Хадгалах
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  const renderTasksTab = () => (
    <div className="space-y-6">
      {isTeacher && (
        <form onSubmit={handleAddTask} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-4 text-slate-800 flex items-center gap-2">
            <Plus size={20} className="text-orange-500" /> Шинэ ажил / даалгавар оруулах
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              type="text" 
              placeholder="Даалгаврын нэр (жишээ: Математик хуудас 45)" 
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              required
              className="md:col-span-2 p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-900"
            />
            <input 
              type="date" 
              value={newTaskDeadline}
              onChange={(e) => setNewTaskDeadline(e.target.value)}
              required
              className="p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-900"
            />
          </div>
          <button type="submit" className="mt-4 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-xl font-medium transition-colors flex items-center gap-2">
            <Send size={18} /> Даалгавар нэмэх
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tasks.map(task => (
          <div key={task.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 border-l-4 border-l-orange-400 relative">
            <h4 className="font-semibold text-slate-800 mb-3 pr-6">{task.title}</h4>
            <div className="flex justify-between items-center text-sm text-slate-500">
              <span className="flex items-center gap-1.5"><Clock size={16}/> Эцсийн хугацаа: {task.deadline}</span>
              <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-semibold">{task.status}</span>
            </div>
            {isTeacher && (
              <button 
                onClick={() => handleDeleteTask(task.id)}
                className="absolute top-3 right-3 p-1.5 text-slate-300 hover:text-red-500 rounded-lg transition-colors"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        ))}
        {tasks.length === 0 && !loading && (
          <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-slate-100 text-slate-400">
            Идэвхтэй ажил / даалгавар байхгүй байна.
          </div>
        )}
      </div>
    </div>
  );

  const renderFeedbackTab = () => (
    <div className="space-y-6">
      {!isTeacher && (
        <form onSubmit={handleAddFeedback} className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl shadow-sm border border-blue-100">
          <h3 className="text-lg font-semibold mb-2 text-blue-900 flex items-center gap-2">
            <MessageSquare size={20} /> Санал хүсэлт илгээх
          </h3>
          <p className="text-sm text-blue-600/80 mb-4">Таны илгээсэн санал зөвхөн багшид харагдах тул нэрээ бичихгүй байж болно.</p>
          <div className="space-y-4">
            <input 
              type="text" 
              placeholder="Таны нэр (Заавал биш)" 
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full p-3 rounded-xl border border-white bg-white/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all text-slate-900"
            />
            <textarea 
              placeholder="Саналаа энд дэлгэрэнгүй бичнэ үү..." 
              required
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              className="w-full p-3 rounded-xl border border-white bg-white/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 min-h-[100px] transition-all text-slate-900"
            />
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-sm">
              Илгээх
            </button>
          </div>
        </form>
      )}

      {isTeacher ? (
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-700 text-lg">Ирсэн саналууд ({feedbacks.length})</h3>
          {feedbacks.map(fb => (
            <div key={fb.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex gap-4 items-start">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                <User size={20} />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <h4 className="font-semibold text-slate-800">{fb.name || 'Нэргүй сурагч'}</h4>
                  {fb.created_at && (
                    <span className="text-xs text-slate-400">
                      {new Date(fb.created_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <p className="text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">{fb.text}</p>
              </div>
            </div>
          ))}
          {feedbacks.length === 0 && !loading && (
            <p className="text-slate-400 text-center py-12 bg-white rounded-2xl border border-slate-100">
              Одоогоор ирсэн санал хүсэлт алга байна.
            </p>
          )}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-100">
          <div className="bg-green-100 text-green-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={32} />
          </div>
          <h4 className="font-bold text-slate-800 text-lg mb-1">Санал илгээх хэсэг</h4>
          <p className="text-slate-500 max-w-md mx-auto text-sm">
            Дээд талын формыг ашиглан хичээл болон ангийн үйл ажиллагаатай холбоотой саналаа шууд багшид хүргүүлээрэй.
          </p>
        </div>
      )}
    </div>
  );

  const renderDutyTab = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
        <h3 className="font-bold text-slate-800">Долоо хоногийн жижүүрийн хуваарь</h3>
      </div>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-100/50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase">
            <th className="p-4 w-1/3">Гараг</th>
            <th className="p-4">Жижүүр хийх сурагчид</th>
          </tr>
        </thead>
        <tbody>
          {duties.map((duty, idx) => (
            <tr key={duty.id} className={idx !== duties.length - 1 ? 'border-b border-slate-100 hover:bg-slate-50/50' : 'hover:bg-slate-50/50'}>
              <td className="p-4 text-slate-800 font-semibold">{duty.day}</td>
              <td className="p-4 text-slate-600 font-medium">{duty.name}</td>
            </tr>
          ))}
          {duties.length === 0 && !loading && (
            <tr>
              <td colSpan={2} className="text-center py-8 text-slate-400">Жижүүрийн хуваарь оруулаагүй байна.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  const navItems = [
    { id: 'info', label: 'Мэдээлэл', icon: <Megaphone size={18} /> },
    { id: 'tasks', label: 'Ажлууд', icon: <CheckSquare size={18} /> },
    { id: 'feedback', label: 'Саналууд', icon: <MessageSquare size={18} /> },
    { id: 'duty', label: 'Жижүүр', icon: <Calendar size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3">
          <CheckCircle2 size={20} className="text-green-400" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-sm shadow-blue-200">
              <Megaphone size={22} />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-700">
                Ангийн Удирдлага
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={fetchData} 
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              title="Шинэчлэх"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            </button>

            {isTeacher ? (
              <button 
                onClick={() => { setIsTeacher(false); showToast('Багшийн эрхээс гарлаа.'); }}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
              >
                <Unlock size={16} /> <span>Багшаас гарах</span>
              </button>
            ) : (
              <button 
                onClick={() => { setShowLoginModal(true); setLoginError(''); }}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                <Lock size={16} /> <span>Багш нэвтрэх</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex overflow-x-auto gap-2 mb-8 bg-slate-200/60 p-1.5 rounded-2xl w-fit">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all whitespace-nowrap text-sm
                ${activeTab === item.id 
                  ? 'bg-white text-blue-700 shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'}`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </div>

        {loading && announcements.length === 0 && tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
            <Loader2 size={36} className="animate-spin text-blue-600" />
            <p className="text-sm font-medium">Өгөгдөл уншиж байна...</p>
          </div>
        )}

        {!loading && (
          <div>
            {activeTab === 'info' && renderInfoTab()}
            {activeTab === 'tasks' && renderTasksTab()}
            {activeTab === 'feedback' && renderFeedbackTab()}
            {activeTab === 'duty' && renderDutyTab()}
          </div>
        )}
      </main>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md p-8">
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
              <Lock size={28} />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Багш нэвтрэх</h2>
            <p className="text-slate-500 mb-6 text-sm">
              Ангийн мэдээлэл болон даалгавар удирдахын тулд нууц кодоо оруулна уу.
            </p>

            {loginError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm flex items-center gap-2">
                <AlertCircle size={18} />
                <span>{loginError}</span>
              </div>
            )}
            
            <form onSubmit={handleTeacherLogin}>
              <input
                type="password"
                placeholder="PIN"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                className="w-full text-center tracking-[1em] text-2xl p-4 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all mb-6 font-mono text-slate-900"
                autoFocus
              />
              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowLoginModal(false)}
                  className="flex-1 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Болих
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 rounded-xl font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-200 transition-all"
                >
                  Нэвтрэх
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}