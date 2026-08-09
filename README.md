# AI Weapon Detection Taskboard App 🎯

A modern Kanban Project Management Board built with **React**, **Vite**, **Tailwind CSS**, and **Supabase Real-Time Backend**, specifically tailored for managing the **AI Weapon Detection (MQTT & Computer Vision)** project workflow between team members **First** and **Meen**.

---

## 🌟 Key Features

- **Interactive Kanban Columns**: Move tasks between **To-Do**, **In Process**, and **Finish** with drag-and-drop.
- **Task Detail & Edit Modal**: Click any card to open full details, edit title, description, progress notes, and assignees.
- **2-Person Assignee Tracking**:
  - 🔵 **First**: Computer Vision, AI Model Inference & Pitching Slides
  - 🟣 **Meen**: DIP Pre-processing, Hardware 3D Case Printing, MQTT & Technical Report
- **100% Automatic Real-Time Sync**: Auto-syncs to Supabase database via WebSockets so updates instantly reflect across all devices.
- **14-Step Chronological Pipeline**: Chronologically ordered tasks from Raw Frame Ingestion to 3D Case Printing, MQTT Alert, and Pitching slides.

---

## 🚀 System Architecture & Flowchart

1. **01. Raw Frame Ingestion** (RTSP Stream Capture)
2. **02. DIP Pre-processing** (CLAHE & Noise Reduction)
3. **03. 3D Model & Printing Case** (Hardware Housing Design)
4. **04. AI Model Inference** (YOLO Weapon Object Detection)
5. **05. Confidence Score Filter** (<60% Skip Frame)
6. **06. ROI Extraction & Shape Similarity** (Contour Vector Analysis)
7. **07. Weighted Scoring System** (>74% Pass Threshold)
8. **08. Frame Accumulation** (>3 Consecutive Frames Verification)
9. **09. MQTT Trigger & Hardware Alert** (ESP32 Buzzer & Relay Signal)
10. **10. Dashboard Check & Confirmation** (Web Dashboard Monitoring)
11. **11. System Integration & Latency Test** (End-to-End Benchmark)
12. **12. Technical Report** (Full Statistics & Accuracy Comparison)
13. **13. Pitching Slides** (Presentation & Product Positioning)
14. **14. Demo Video** (Live System Video Showcase)

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Lucide React Icons, Tailwind CSS v4
- **Backend & Database**: Supabase (PostgreSQL, Realtime Postgres Changes)
- **Vision & Hardware Tech**: OpenCV, Ultralytics YOLO, MQTT Protocol, ESP32

---

## ⚡ Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/Matsakonz/ToDo_List.git
cd ToDo_List
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up Environment Variables
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=https://your-supabase-url.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Create Database Table (Supabase SQL)
In your Supabase **SQL Editor**, run:
```sql
create table if not exists tasks (
  id text primary key,
  title text not null,
  description text,
  status text not null default 'todo',
  assignees text[] default '{}',
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

alter table tasks enable row level security;
create policy "Allow all public access" on tasks for all using (true) with check (true);
```

### 5. Run Local Development Server
```bash
npm run dev
```

---

## 👤 Team & Roles

- **First**: Computer Vision, AI Model Training, Scoring Algorithms, Pitching Slides.
- **Meen**: Image Pre-processing (DIP), Hardware 3D Printing, MQTT Communications, Technical Documentation.
