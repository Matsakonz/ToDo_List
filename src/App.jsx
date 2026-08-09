import React, { useState, useEffect } from 'react';
import {
  GripVertical,
  Plus,
  Activity,
  LayoutDashboard,
  CheckCircle2,
  Clock,
  X,
  User,
  Users,
  Trash2,
  Edit3,
  Check,
  Sparkles,
  Database,
  RefreshCw,
  Copy,
  ExternalLink,
  Zap
} from 'lucide-react';
import './App.css';
import { supabase, getSupabaseConfig, saveCustomSupabaseUrl } from './supabaseClient';

const INITIAL_TASKS = [
  {
    id: 'f1',
    title: '01. Raw Frame Ingestion (ขั้นที่ 1)',
    description: 'เชื่อมต่อ RTSP / IP Camera stream และดึงวิดีโอสดเข้าสู่ระบบแบบ Frame-by-Frame',
    status: 'todo',
    assignees: [],
    notes: 'ขั้นตอนแรกสุด: ตั้งค่าการดึงสตรีมภาพสดจากกล้อง IP Camera หรือมือถือ'
  },
  {
    id: 'f2',
    title: '02. DIP Pre-processing (ขั้นที่ 2)',
    description: 'ทำ Digital Image Processing (Noise Reduction, Resizing, CLAHE Adjust, RGB to BGR Conversion)',
    status: 'todo',
    assignees: [],
    notes: 'ปรับสมดุลแสงและความคมชัดของภาพก่อนส่งเข้าโมเดล AI'
  },
  {
    id: 'f3',
    title: '03. ออกแบบ 3D Model และพิมพ์เคส (ขั้นที่ 3)',
    description: 'ออกแบบโครง 3D Model สำหรับกล้อง IP Camera, ESP32, Buzzer/Relay และสั่งพิมพ์ชิ้นงานด้วย 3D Printer',
    status: 'todo',
    assignees: [],
    notes: 'เตรียมกล่องบรรจุฮาร์ดแวร์เพื่อใช้ติดตั้งกล้องและชุดแจ้งเตือน'
  },
  {
    id: 'f4',
    title: '04. AI Model Inference (ขั้นที่ 4)',
    description: 'ส่งเฟรมที่ผ่านการ Pre-processing เข้าโมเดล AI (YOLO) เพื่อตรวจจับวัตถุต้องสงสัย (ปืน/มีด)',
    status: 'todo',
    assignees: [],
    notes: 'คำนวณตำแหน่ง Bounding Box และ Confidence Score'
  },
  {
    id: 'f5',
    title: '05. Confidence Score Filter (ขั้นที่ 5)',
    description: 'คัดกรองผลตรวจจับ: ถ้า Confidence Score < 60% ให้ข้ามเฟรม (Skip Frame) เพื่อประหยัด CPU/GPU',
    status: 'todo',
    assignees: [],
    notes: 'ถ้าข้ามเฟรม ระบบจะวนลูปกลับไปดึง Raw Frame ใหม่'
  },
  {
    id: 'f6',
    title: '06. ROI Extraction & Shape Similarity (ขั้นที่ 6)',
    description: 'เมื่อ Conf อยู่ในช่วง 60%-90%: ครอบตัดพื้นที่วัตถุ (ROI) แล้ววิเคราะห์รูปทรงด้วย Contour / Shape Analysis',
    status: 'todo',
    assignees: [],
    notes: 'สกัดกั้นวัตถุหลอกด้วยการวิเคราะห์เวกเตอร์รูปทรง'
  },
  {
    id: 'f7',
    title: '07. Weighted Scoring System (ขั้นที่ 7)',
    description: 'คำนวณคะแนนถ่วงน้ำหนักระหว่าง AI Score และ Shape Similarity Score (เกณฑ์ผ่าน > 74%)',
    status: 'todo',
    assignees: [],
    notes: 'หากคะแนนรวม < 75% ให้ Skip Frame, หาก > 74% ส่งต่อไปสะสมเฟรม'
  },
  {
    id: 'f8',
    title: '08. Frame Accumulation (ขั้นที่ 8)',
    description: 'สะสมเฟรมที่ผ่านเกณฑ์ตรวจจับต่อเนื่องกัน ต้องตรวจพบเกิน 3 เฟรม (>3 Frames) ถึงจะนับว่าเป็นภัยคุกคามจริง',
    status: 'todo',
    assignees: [],
    notes: 'ยับยั้งปัญหา False Alarm จากแสงหรือการเคลื่อนไหวฉับพลัน'
  },
  {
    id: 'f9',
    title: '09. MQTT Trigger & Hardware Alert (ขั้นที่ 9)',
    description: 'ส่งข้อความแจ้งเตือนผ่าน MQTT Protocol ไปยัง Broker และสั่งงาน ESP32 ให้เปิดเสียง Buzzer / Relay',
    status: 'todo',
    assignees: [],
    notes: 'Topic: alert/weapon, Payload: "1" ส่งถึงอุปกรณ์ทันที'
  },
  {
    id: 'f10',
    title: '10. Dashboard Check & Confirmation (ขั้นที่ 10)',
    description: 'ตรวจสอบสถานะของ Dashboard ยืนยันการแจ้งเตือนและการทำงานของระบบ',
    status: 'todo',
    assignees: [],
    notes: 'แสดงสถานะการแจ้งเตือนสดบน Web Dashboard'
  },
  {
    id: 'f11',
    title: '11. ทดสอบรวมระบบ Integration & Latency (ขั้นที่ 11)',
    description: 'ทดสอบรันระบบทั้งหมดพร้อมกันตั้งแต่กล้อง AI DIP MQTT จนถึง ESP32 Buzzer และจับเวลา Latency รวม',
    status: 'todo',
    assignees: [],
    notes: 'วัดค่าดีเลย์รวม End-to-End และ Benchmark ระบบ'
  },
  {
    id: 'f12',
    title: '12. จัดทำรายงานสรุปผลการทดลอง (ขั้นที่ 12)',
    description: 'จัดทำรายงานเชิงเทคนิคฉบับเต็ม รวมสถิติผลการทดลอง (Precision, Recall, Latency), Block Diagram, และขั้นตอนการพัฒนา',
    status: 'todo',
    assignees: [],
    notes: 'รวบรวมข้อมูลสถิติเพื่อเขียนเล่มรายงานฉบับสมบูรณ์'
  },
  {
    id: 'f13',
    title: '13. จัดทำสไลด์ Pitching นำเสนอ (ขั้นที่ 13)',
    description: 'จัดทำสไลด์ Pitching นำเสนอจุดเด่นของระบบ AI Weapon Detection, Business Model/Value Proposition, และเคสการใช้งานจริง',
    status: 'todo',
    assignees: [],
    notes: 'เตรียมสไลด์สำหรับ Pitching นำเสนออาจารย์'
  },
  {
    id: 'f14',
    title: '14. อัดคลิปวิดีโอสาธิตการทำงานจริง (ขั้นสุดท้าย)',
    description: 'ถ่ายคลิปสาธิตการทำงานของระบบ การตรวจจับอาวุธ และการส่งสัญญาณเตือนไปยัง ESP32 Buzzer',
    status: 'todo',
    assignees: [],
    notes: 'ถ่ายคลิปสาธิตฉากการทำงานจริงเพื่อส่งงานและใช้พรีเซนต์'
  }
];

const SQL_SCRIPT = `-- สร้างตาราง tasks ใน Supabase SQL Editor
create table if not exists tasks (
  id text primary key,
  title text not null,
  description text,
  status text not null default 'todo',
  assignees text[] default '{}',
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- เปิด Row Level Security สำหรับการอ่านเขียนสาธารณะ
alter table tasks enable row level security;
create policy "Allow all public access" on tasks for all using (true) with check (true);
`;

export default function App() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskAssignees, setNewTaskAssignees] = useState([]);

  // Selected task for Detail Modal
  const [activeTaskModal, setActiveTaskModal] = useState(null);

  // Member filter state ('all', 'First', 'Meen')
  const [filterMember, setFilterMember] = useState('all');

  // Supabase states
  const [dbConfig, setDbConfig] = useState(getSupabaseConfig());
  const [isSyncing, setIsSyncing] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [inputUrl, setInputUrl] = useState('');
  const [copiedSql, setCopiedSql] = useState(false);
  const [supabaseConnected, setSupabaseConnected] = useState(false);

  // Load tasks from Supabase
  const loadTasksFromSupabase = async () => {
    if (!supabase) return;
    setIsSyncing(true);
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Supabase fetch notice:', error.message);
        setSupabaseConnected(false);
      } else if (data) {
        setTasks(data);
        setSupabaseConnected(true);
      }
    } catch (err) {
      console.error('Error fetching from Supabase:', err);
      setSupabaseConnected(false);
    } finally {
      setIsSyncing(false);
    }
  };

  // Clear all tasks
  const handleClearAllTasks = async () => {
    if (!window.confirm('คุณต้องการลบงานทั้งหมดใช่หรือไม่? (Clear all tasks)')) return;
    setTasks([]);
    if (supabase) {
      const { error } = await supabase.from('tasks').delete().neq('id', '');
      if (error) {
        console.error('Error clearing tasks from Supabase:', error);
      }
    }
  };

  // Subscribe to real-time changes & auto-resync on focus
  useEffect(() => {
    loadTasksFromSupabase();

    if (!supabase) return;

    // Realtime Postgres Changes
    const channel = supabase
      .channel('tasks-realtime-channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setTasks((prev) => [payload.new, ...prev.filter((t) => t.id !== payload.new.id)]);
          } else if (payload.eventType === 'UPDATE') {
            setTasks((prev) => prev.map((t) => (t.id === payload.new.id ? payload.new : t)));
          } else if (payload.eventType === 'DELETE') {
            setTasks((prev) => prev.filter((t) => t.id !== payload.old.id));
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setSupabaseConnected(true);
        }
      });

    // Auto-resync when user returns to window tab
    const handleWindowFocus = () => {
      loadTasksFromSupabase();
    };
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      if (supabase) {
        supabase.removeChannel(channel);
      }
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [dbConfig.url]);

  // Save Supabase URL
  const handleSaveUrl = (e) => {
    e.preventDefault();
    if (inputUrl) {
      saveCustomSupabaseUrl(inputUrl);
      setDbConfig(getSupabaseConfig());
      setShowConfigModal(false);
      window.location.reload();
    }
  };

  // Drag & Drop Logic
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
    e.target.style.opacity = '0.5';
  };

  const handleDragEnd = (e) => {
    e.target.style.opacity = '1';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (!taskId) return;

    // Optimistic local update
    setTasks(prevTasks => {
      return prevTasks.map(task => {
        if (task.id === taskId) {
          return { ...task, status: targetStatus };
        }
        return task;
      });
    });

    // Auto sync to Supabase
    if (supabase) {
      await supabase.from('tasks').update({ status: targetStatus }).eq('id', taskId);
    }
  };

  // Add New Task
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask = {
      id: `task_${Date.now()}`,
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim(),
      status: 'todo',
      assignees: newTaskAssignees
    };

    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
    setNewTaskDesc('');

    // Auto sync to Supabase
    if (supabase) {
      const { error } = await supabase.from('tasks').insert([newTask]);
      if (error) {
        console.error('Supabase Insert Error:', error);
      }
    }
  };

  const toggleNewTaskAssignee = (memberId) => {
    if (newTaskAssignees.includes(memberId)) {
      setNewTaskAssignees(newTaskAssignees.filter(m => m !== memberId));
    } else {
      setNewTaskAssignees([...newTaskAssignees, memberId]);
    }
  };

  // Update existing task details
  const handleUpdateTask = async (updatedTask) => {
    setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t));
    setActiveTaskModal(updatedTask);

    if (supabase) {
      const { error } = await supabase
        .from('tasks')
        .update({
          title: updatedTask.title,
          description: updatedTask.description,
          status: updatedTask.status,
          assignees: updatedTask.assignees,
          notes: updatedTask.notes
        })
        .eq('id', updatedTask.id);

      if (error) {
        console.error('Supabase Update Error:', error);
      }
    }
  };

  // Delete task
  const handleDeleteTask = async (taskId) => {
    setTasks(tasks.filter(t => t.id !== taskId));
    setActiveTaskModal(null);

    if (supabase) {
      const { error } = await supabase.from('tasks').delete().eq('id', taskId);
      if (error) {
        console.error('Supabase Delete Error:', error);
      }
    }
  };

  // Open modal on card click
  const handleCardClick = (task) => {
    setActiveTaskModal(task);
  };

  // Filter tasks based on member selection
  const filteredTasks = tasks.filter(task => {
    if (filterMember === 'all') return true;
    return task.assignees && task.assignees.includes(filterMember);
  });

  const getTasksByStatus = (status) => filteredTasks.filter(t => t.status === status);

  // Counts per member
  const firstTaskCount = tasks.filter(t => t.assignees?.includes('First')).length;
  const meenTaskCount = tasks.filter(t => t.assignees?.includes('Meen')).length;

  const copySqlToClipboard = () => {
    navigator.clipboard.writeText(SQL_SCRIPT);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans">
      {/* Header */}
      <div className="max-w-7xl mx-auto bg-slate-900 rounded-2xl shadow-xl overflow-hidden mb-6">
        <div className="p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
                <Activity className="text-cyan-400 w-8 h-8 animate-pulse" />
                AI Weapon Detection
              </h1>
              {/* Supabase Status Pill */}
              <button
                onClick={() => setShowConfigModal(true)}
                className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border transition-all ${supabaseConnected
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60 hover:bg-emerald-900'
                  : 'bg-amber-950/80 text-amber-300 border-amber-700/60 hover:bg-amber-900'
                  }`}
                title="คลิกเพื่อตั้งค่า Supabase Connection"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{supabaseConnected ? 'Supabase Syncing 🟢' : 'Supabase Setup ⚙️'}</span>
              </button>
            </div>
            <p className="text-slate-400 mt-2 text-sm md:text-base">
              Project Management Board (MQTT & Computer Vision) — Realtime Sync for First & Meen
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Team Breakdown */}
            <div className="flex items-center gap-2 bg-slate-800/80 px-4 py-2.5 rounded-xl border border-slate-700">
              <span className="text-xs font-semibold uppercase text-slate-400 mr-1 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> Team:
              </span>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-950/60 border border-cyan-800/50 text-cyan-300 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                First: {firstTaskCount}
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-950/60 border border-purple-800/50 text-purple-300 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                Meen: {meenTaskCount}
              </div>
            </div>

            {/* Column Counters */}
            <div className="flex items-center gap-4 bg-slate-800 px-5 py-2.5 rounded-xl border border-slate-700">
              <div className="text-center">
                <div className="text-xl font-bold text-cyan-400">{getTasksByStatus('todo').length}</div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">To Do</div>
              </div>
              <div className="w-px h-8 bg-slate-700"></div>
              <div className="text-center">
                <div className="text-xl font-bold text-amber-400">{getTasksByStatus('process').length}</div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Process</div>
              </div>
              <div className="w-px h-8 bg-slate-700"></div>
              <div className="text-center">
                <div className="text-xl font-bold text-emerald-400">{getTasksByStatus('finish').length}</div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Finish</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Supabase Notice Banner if not configured */}
      {!dbConfig.isConfigured && (
        <div className="max-w-7xl mx-auto mb-6 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 p-4 rounded-xl shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500 text-white rounded-lg">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-amber-900 text-sm">เชื่อมต่อ Supabase URL เพื่อเปิดใช้งาน Realtime Sync ⚡</h3>
              <p className="text-xs text-amber-700">ใส่ Supabase URL ของคุณ เพื่อให้ First และ Meen อัปเดตงานแบบ Realtime พร้อมกันได้ทันที</p>
            </div>
          </div>
          <button
            onClick={() => setShowConfigModal(true)}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Zap className="w-4 h-4" /> ตั้งค่า Supabase URL
          </button>
        </div>
      )}

      {/* Control Bar: Filter & Add Form */}
      <div className="max-w-7xl mx-auto mb-8 space-y-4">
        {/* Member Filter Tabs */}
        <div className="flex items-center justify-between bg-white p-3 rounded-xl shadow-sm border border-slate-200 flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 pl-2">Filter Member:</span>
            <button
              onClick={() => setFilterMember('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filterMember === 'all'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              All ({tasks.length})
            </button>
            <button
              onClick={() => setFilterMember('First')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${filterMember === 'First'
                ? 'bg-cyan-600 text-white shadow-sm ring-2 ring-cyan-300'
                : 'bg-cyan-50 text-cyan-800 hover:bg-cyan-100 border border-cyan-200'
                }`}
            >
              <span className="w-5 h-5 rounded-full bg-cyan-500 text-white flex items-center justify-center text-[10px] font-black">F</span>
              First ({firstTaskCount})
            </button>
            <button
              onClick={() => setFilterMember('Meen')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${filterMember === 'Meen'
                ? 'bg-purple-600 text-white shadow-sm ring-2 ring-purple-300'
                : 'bg-purple-50 text-purple-800 hover:bg-purple-100 border border-purple-200'
                }`}
            >
              <span className="w-5 h-5 rounded-full bg-purple-500 text-white flex items-center justify-center text-[10px] font-black">M</span>
              Meen ({meenTaskCount})
            </button>
          </div>

          <div className="flex items-center gap-2">
            {tasks.length > 0 && (
              <button
                onClick={handleClearAllTasks}
                className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold rounded-lg border border-red-200 flex items-center gap-1.5 transition-all"
                title="ลบงานทั้งหมดออกจากกระดาน"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
                ลบงานทั้งหมด ({tasks.length})
              </button>
            )}
            <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 hidden sm:inline-block">
              💡 คลิกการ์ดเพื่อดูรายละเอียดและแก้ไข
            </span>
          </div>
        </div>

        {/* Add Task Form */}
        <form onSubmit={handleAddTask} className="flex flex-col md:flex-row gap-3 bg-white p-4 rounded-xl shadow-sm border border-slate-200 items-center">
          <input
            type="text"
            placeholder="หัวข้องานใหม่ (เช่น ทดสอบเชื่อมเน็ต ESP32)..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            className="w-full md:flex-[3] px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
            required
          />
          <input
            type="text"
            placeholder="รายละเอียดเพิ่มเติม (Optional)..."
            value={newTaskDesc}
            onChange={(e) => setNewTaskDesc(e.target.value)}
            className="w-full md:flex-[3] px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
          />

          {/* Assignee selection */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <span className="text-[11px] font-bold uppercase text-slate-500 px-2">Assign:</span>
            <button
              type="button"
              onClick={() => toggleNewTaskAssignee('First')}
              className={`px-2.5 py-1 rounded text-xs font-bold transition-all ${newTaskAssignees.includes('First')
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-200'
                }`}
            >
              First
            </button>
            <button
              type="button"
              onClick={() => toggleNewTaskAssignee('Meen')}
              className={`px-2.5 py-1 rounded text-xs font-bold transition-all ${newTaskAssignees.includes('Meen')
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-200'
                }`}
            >
              Meen
            </button>
          </div>

          <button
            type="submit"
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors"
          >
            <Plus className="w-4 h-4 text-cyan-400" /> เพิ่มงาน
          </button>
        </form>
      </div>

      {/* Kanban Board */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* TO-DO Column */}
        <div
          className="bg-slate-200/60 rounded-2xl p-5 flex flex-col h-[700px] border border-slate-300 shadow-inner"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'todo')}
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-300">
            <div className="flex items-center gap-2">
              <LayoutDashboard className="w-5 h-5 text-slate-600" />
              <h2 className="font-bold text-slate-700 uppercase tracking-wider text-sm">To-Do (รอเริ่มต้น)</h2>
            </div>
            <span className="bg-slate-300 text-slate-700 font-extrabold text-xs px-2.5 py-1 rounded-full">
              {getTasksByStatus('todo').length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
            {getTasksByStatus('todo').map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onClick={() => handleCardClick(task)}
              />
            ))}
          </div>
        </div>

        {/* PROCESS Column */}
        <div
          className="bg-amber-500/10 rounded-2xl p-5 flex flex-col h-[700px] border border-amber-300/60 shadow-inner"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'process')}
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-amber-200">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-600" />
              <h2 className="font-bold text-amber-800 uppercase tracking-wider text-sm">In Process (กำลังทำ)</h2>
            </div>
            <span className="bg-amber-200 text-amber-800 font-extrabold text-xs px-2.5 py-1 rounded-full">
              {getTasksByStatus('process').length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
            {getTasksByStatus('process').map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onClick={() => handleCardClick(task)}
                isProcess
              />
            ))}
          </div>
        </div>

        {/* FINISH Column */}
        <div
          className="bg-emerald-500/10 rounded-2xl p-5 flex flex-col h-[700px] border border-emerald-300/60 shadow-inner"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'finish')}
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h2 className="font-bold text-emerald-800 uppercase tracking-wider text-sm">Finish (เสร็จสิ้น)</h2>
            </div>
            <span className="bg-emerald-200 text-emerald-800 font-extrabold text-xs px-2.5 py-1 rounded-full">
              {getTasksByStatus('finish').length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
            {getTasksByStatus('finish').map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onClick={() => handleCardClick(task)}
                isFinished
              />
            ))}
          </div>
        </div>

      </div>

      {/* Task Detail Modal */}
      {activeTaskModal && (
        <TaskDetailModal
          task={activeTaskModal}
          onClose={() => setActiveTaskModal(null)}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
        />
      )}

      {/* Supabase Connection & SQL Setup Modal */}
      {showConfigModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowConfigModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-cyan-400" />
                <h2 className="font-bold text-lg">ตั้งค่า Supabase Connection & Table</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {/* Form to enter URL */}
              <form onSubmit={handleSaveUrl} className="space-y-3">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                  1. ใส่ Supabase Project URL
                </label>
                <p className="text-xs text-slate-500">
                  หา URL ได้จาก Supabase Dashboard -&gt; Project Settings -&gt; API
                </p>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://xxxx.supabase.co"
                    value={inputUrl}
                    onChange={(e) => setInputUrl(e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-cyan-500"
                    required
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    บันทึก URL
                  </button>
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  Key ปัจจุบัน: <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-700">{dbConfig.key || 'ยังไม่ได้ตั้งค่า'}</code>
                </div>
              </form>

              {/* SQL Script Guide */}
              <div className="space-y-2 pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                    2. สร้างตาราง SQL ใน Supabase
                  </label>
                  <button
                    type="button"
                    onClick={copySqlToClipboard}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedSql ? 'คัดลอกแล้ว! ✓' : 'คัดลอก SQL'}
                  </button>
                </div>
                <p className="text-xs text-slate-500">
                  เปิดเมนู <b>SQL Editor</b> ใน Supabase แล้ววางคำสั่งด้านล่างนี้แล้วกด <b>Run</b>:
                </p>
                <pre className="p-3 bg-slate-900 text-cyan-300 text-xs rounded-xl overflow-x-auto font-mono max-h-48 scrollbar-thin">
                  {SQL_SCRIPT}
                </pre>
              </div>

              <div className="pt-2 text-right">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="px-5 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-300"
                >
                  ปิดหน้าต่าง
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Component สำหรับการ์ดงานแต่ละชิ้น
function TaskCard({ task, onDragStart, onDragEnd, onClick, isProcess, isFinished }) {
  let cardStyle = "bg-white border-slate-200 text-slate-800 hover:border-cyan-500 hover:shadow-md";
  let titleStyle = "text-slate-800";

  if (isProcess) {
    cardStyle = "bg-white border-amber-400 shadow-md hover:border-amber-500 ring-2 ring-amber-100";
    titleStyle = "text-amber-950 font-bold";
  } else if (isFinished) {
    cardStyle = "bg-emerald-50/80 border-emerald-300 opacity-85 hover:opacity-100";
    titleStyle = "text-emerald-900 line-through decoration-emerald-500/50";
  }

  const assignees = task.assignees || [];

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className={`group relative p-4 rounded-xl border-2 transition-all cursor-pointer ${cardStyle}`}
    >
      <div className="flex items-start gap-2.5">
        <div className="mt-1 text-slate-300 group-hover:text-slate-500 cursor-grab active:cursor-grabbing">
          <GripVertical className="w-4 h-4" />
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-bold text-sm leading-snug flex-1 ${titleStyle}`}>
              {task.title}
            </h3>
            {/* Direct Edit / Detail Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClick();
              }}
              className="opacity-60 group-hover:opacity-100 p-1 rounded-md hover:bg-slate-100 text-slate-500 hover:text-cyan-600 transition-all flex items-center gap-1 text-[11px] font-semibold border border-transparent hover:border-slate-200"
              title="ดูรายละเอียดและแก้ไข"
            >
              <Edit3 className="w-3.5 h-3.5 text-cyan-600" />
              <span>แก้ไข</span>
            </button>
          </div>

          {task.description && (
            <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}

          {/* Process Notes summary if present */}
          {task.notes && (
            <div className="mt-2 text-[11px] bg-amber-50/80 border border-amber-200/80 text-amber-800 px-2 py-1 rounded-md flex items-center gap-1">
              <span className="font-semibold">Note:</span> {task.notes}
            </div>
          )}

          {/* Footer inside card: Assignees & Process Status */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
            {/* Assignee Avatar Badges */}
            <div className="flex items-center gap-1.5">
              {assignees.includes('First') && (
                <span className="inline-flex items-center gap-1 bg-cyan-50 border border-cyan-200 text-cyan-700 px-2 py-0.5 rounded-full text-[11px] font-bold shadow-2xs">
                  <span className="w-3.5 h-3.5 rounded-full bg-cyan-500 text-white flex items-center justify-center text-[9px] font-black">F</span>
                  First
                </span>
              )}
              {assignees.includes('Meen') && (
                <span className="inline-flex items-center gap-1 bg-purple-50 border border-purple-200 text-purple-700 px-2 py-0.5 rounded-full text-[11px] font-bold shadow-2xs">
                  <span className="w-3.5 h-3.5 rounded-full bg-purple-500 text-white flex items-center justify-center text-[9px] font-black">M</span>
                  Meen
                </span>
              )}
              {assignees.length === 0 && (
                <span className="text-[10px] text-slate-400 italic">Unassigned</span>
              )}
            </div>

            {/* Status Badges */}
            {isFinished && (
              <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-bold tracking-wide">
                COMPLETED
              </span>
            )}
            {isProcess && (
              <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded-full font-bold tracking-wide animate-pulse border border-amber-300">
                ⚡ IN PROCESS
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Modal รายละเอียดงานและประมวลผลสำหรับ 2 คน (First & Meen)
function TaskDetailModal({ task, onClose, onUpdate, onDelete }) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [status, setStatus] = useState(task.status);
  const [assignees, setAssignees] = useState(task.assignees || []);
  const [notes, setNotes] = useState(task.notes || '');

  const toggleAssignee = (memberId) => {
    if (assignees.includes(memberId)) {
      setAssignees(assignees.filter(m => m !== memberId));
    } else {
      setAssignees([...assignees, memberId]);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    onUpdate({
      ...task,
      title,
      description,
      status,
      assignees,
      notes
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >

        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <h2 className="font-bold text-lg">รายละเอียดงาน (Task Details)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-5 flex-1">

          {/* Status selector bar */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              สถานะงาน (Status)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setStatus('todo')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${status === 'todo'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                  }`}
              >
                <LayoutDashboard className="w-4 h-4" /> To-Do
              </button>
              <button
                type="button"
                onClick={() => setStatus('process')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${status === 'process'
                  ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                  }`}
              >
                <Clock className="w-4 h-4" /> In Process
              </button>
              <button
                type="button"
                onClick={() => setStatus('finish')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${status === 'finish'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  }`}
              >
                <CheckCircle2 className="w-4 h-4" /> Finish
              </button>
            </div>
          </div>

          {/* 2-Person Assignee Selection */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-cyan-600" />
              ผู้รับผิดชอบงาน (Assigned Persons - First & Meen)
            </label>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <button
                type="button"
                onClick={() => toggleAssignee('First')}
                className={`p-3 rounded-xl border flex items-center gap-3 text-left transition-all ${assignees.includes('First')
                  ? 'bg-cyan-500 text-white border-cyan-600 shadow-sm ring-2 ring-cyan-200'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-sm ${assignees.includes('First') ? 'bg-white text-cyan-700' : 'bg-cyan-100 text-cyan-700'
                  }`}>
                  F
                </div>
                <div>
                  <div className="font-bold text-sm">First (เฟิร์ส)</div>
                  <div className={`text-[11px] ${assignees.includes('First') ? 'text-cyan-100' : 'text-slate-400'}`}>
                    {assignees.includes('First') ? '✓ กำลังรับผิดชอบ' : 'คลิกเพื่อมอบหมาย'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => toggleAssignee('Meen')}
                className={`p-3 rounded-xl border flex items-center gap-3 text-left transition-all ${assignees.includes('Meen')
                  ? 'bg-purple-600 text-white border-purple-700 shadow-sm ring-2 ring-purple-200'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-sm ${assignees.includes('Meen') ? 'bg-white text-purple-700' : 'bg-purple-100 text-purple-700'
                  }`}>
                  M
                </div>
                <div>
                  <div className="font-bold text-sm">Meen (มีน)</div>
                  <div className={`text-[11px] ${assignees.includes('Meen') ? 'text-purple-100' : 'text-slate-400'}`}>
                    {assignees.includes('Meen') ? '✓ กำลังรับผิดชอบ' : 'คลิกเพื่อมอบหมาย'}
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Title input */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              หัวข้องาน (Title)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
              required
            />
          </div>

          {/* Description input */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              รายละเอียดงาน (Description)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm leading-relaxed focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
              placeholder="ใส่คำอธิบายการทำงาน การทดสอบ หรือผลลัพธ์..."
            />
          </div>

          {/* Process Notes / Logs */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              บันทึกความคืบหน้า (Process Notes / Activity)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm leading-relaxed focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 bg-amber-50/40"
              placeholder="เช่น First กำลังต่อฮาร์ดแวร์ / Meen เขียน MQTT subscriber เสร็จแล้ว..."
            />
          </div>

          {/* Footer Controls */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 text-xs font-bold transition-colors"
            >
              <Trash2 className="w-4 h-4" /> ลบงาน
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-slate-600 bg-slate-100 hover:bg-slate-200 text-xs font-bold transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-white bg-cyan-600 hover:bg-cyan-700 text-xs font-bold transition-colors shadow-sm"
              >
                <Check className="w-4 h-4" /> บันทึกการเปลี่ยนแปลง
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}