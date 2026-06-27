import React, { useState, useEffect } from 'react';

const ADMIN_PASSWORD = '7orof2025';

const API = () => `http://${window.location.hostname}:8080/api/questions`;

const ALL_CATEGORIES = [
  { id: 'football',  label: 'كرة القدم',     emoji: '⚽' },
  { id: 'quran',     label: 'القرآن الكريم', emoji: '📖' },
  { id: 'general',   label: 'معلومات عامة',  emoji: '🌍' },
  { id: 'history',   label: 'تاريخ',          emoji: '🏛️' },
  { id: 'movies',    label: 'أفلام',           emoji: '🎬' },
  { id: 'science',   label: 'علوم',            emoji: '🔬' },
  { id: 'geography', label: 'جغرافيا',        emoji: '🗺️' },
  { id: 'sports',    label: 'رياضة',           emoji: '🏆' },
];

interface Question {
  id: number;
  category: string;
  letter: string;
  questionText: string;
  answer: string;
}

// ── Login Screen ──────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [pw, setPw] = useState('');
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw === ADMIN_PASSWORD) {
      onLogin();
    } else {
      setError(true);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#04060b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Cairo', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');
        @keyframes shake { 0%,100%{transform:translateX(0)} 20%,60%{transform:translateX(-8px)} 40%,80%{transform:translateX(8px)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        .admin-login-card { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
        .shake { animation: shake 0.4s ease both; }
      `}</style>

      <div className={`admin-login-card ${shake ? 'shake' : ''}`} style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 28,
        padding: '48px 40px',
        width: '100%',
        maxWidth: 420,
        backdropFilter: 'blur(24px)',
        boxShadow: '0 40px 80px rgba(0,0,0,0.6)',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🔒</div>
        <h1 style={{ color: '#fff', fontSize: 28, fontWeight: 900, margin: '0 0 8px' }}>لوحة الإدارة</h1>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, margin: '0 0 32px' }}>أدخل كلمة المرور للمتابعة</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <input
            type="password"
            value={pw}
            onChange={e => setPw(e.target.value)}
            placeholder="كلمة المرور"
            autoFocus
            dir="rtl"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: `1px solid ${error ? 'rgba(255,80,80,0.6)' : 'rgba(255,255,255,0.12)'}`,
              borderRadius: 14,
              padding: '14px 18px',
              color: '#fff',
              fontSize: 18,
              fontFamily: "'Cairo', sans-serif",
              outline: 'none',
              textAlign: 'center',
              letterSpacing: '0.2em',
              transition: 'border-color 0.2s',
            }}
          />
          {error && <p style={{ color: '#ff6b6b', fontSize: 13, margin: 0 }}>❌ كلمة المرور غير صحيحة</p>}
          <button type="submit" style={{
            background: 'linear-gradient(135deg, #ff8c00, #e63900)',
            border: 'none',
            borderRadius: 14,
            padding: '14px',
            color: '#fff',
            fontSize: 18,
            fontWeight: 900,
            cursor: 'pointer',
            fontFamily: "'Cairo', sans-serif",
            transition: 'transform 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.03)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
          >
            دخول
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Main Admin Panel ───────────────────────────────────────────────────────────
export default function AdminPanel() {
  const [authed, setAuthed] = useState(false);
  const [activeCat, setActiveCat] = useState(ALL_CATEGORIES[0].id);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newQ, setNewQ] = useState({ letter: 'أ', questionText: '', answer: '' });
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editQ, setEditQ] = useState<Question | null>(null);
  const [search, setSearch] = useState('');
  const [filterLetter, setFilterLetter] = useState('');

  const ALL_LETTERS = ["أ","ب","ت","ث","ج","ح","خ","د","ذ","ر","ز","س","ش","ص","ض","ط","ظ","ع","غ","ف","ق","ك","ل","م","ن","ه","و","ي"];

  const showToast = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API()}/category/${activeCat}`);
      if (!res.ok) throw new Error();
      const data: Question[] = await res.json();
      setQuestions(data);
    } catch {
      showToast('فشل تحميل الأسئلة — تأكد أن الباك إند يعمل', 'err');
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (authed) fetchQuestions(); }, [activeCat, authed]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQ.questionText.trim() || !newQ.answer.trim()) {
      showToast('يرجى ملء جميع الحقول', 'err');
      return;
    }
    try {
      const res = await fetch(API(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newQ, category: activeCat }),
      });
      if (!res.ok) throw new Error();
      showToast('✅ تم إضافة السؤال');
      setNewQ({ letter: 'أ', questionText: '', answer: '' });
      setShowAdd(false);
      fetchQuestions();
    } catch {
      showToast('❌ فشل إضافة السؤال', 'err');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`${API()}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      showToast('🗑️ تم حذف السؤال');
      setDeleteId(null);
      fetchQuestions();
    } catch {
      showToast('❌ فشل حذف السؤال', 'err');
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editQ) return;
    try {
      const res = await fetch(`${API()}/${editQ.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editQ),
      });
      if (!res.ok) throw new Error();
      showToast('✅ تم تعديل السؤال');
      setEditQ(null);
      fetchQuestions();
    } catch {
      showToast('❌ فشل تعديل السؤال', 'err');
    }
  };

  const filtered = questions.filter(q => {
    const matchSearch = !search || q.questionText.includes(search) || q.answer.includes(search);
    const matchLetter = !filterLetter || q.letter === filterLetter;
    return matchSearch && matchLetter;
  });

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />;

  return (
    <div style={{ minHeight: '100vh', background: '#04060b', color: '#fff', fontFamily: "'Cairo', sans-serif", direction: 'rtl' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: rgba(255,255,255,0.03); }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 3px; }
        @keyframes slideDown { from{opacity:0;transform:translateY(-12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        .admin-q-row { transition: background 0.15s; }
        .admin-q-row:hover { background: rgba(255,255,255,0.04); }
        .admin-cat-btn { transition: all 0.2s; }
        .admin-cat-btn:hover { background: rgba(255,255,255,0.08) !important; }
        .admin-input {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 12px;
          padding: 12px 16px;
          color: #fff;
          font-size: 15px;
          font-family: 'Cairo', sans-serif;
          outline: none;
          width: 100%;
          box-sizing: border-box;
          transition: border-color 0.2s;
        }
        .admin-input:focus { border-color: rgba(255,140,0,0.5); }
        .admin-btn-primary {
          background: linear-gradient(135deg, #ff8c00, #e63900);
          border: none; border-radius: 12px; padding: 12px 24px;
          color: #fff; font-size: 15px; font-weight: 900;
          font-family: 'Cairo', sans-serif; cursor: pointer;
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .admin-btn-primary:hover { transform: scale(1.04); box-shadow: 0 0 20px rgba(255,140,0,0.4); }
        .admin-btn-danger {
          background: rgba(255,60,60,0.12); border: 1px solid rgba(255,60,60,0.25);
          border-radius: 10px; padding: 8px 14px; color: #ff8080;
          font-size: 13px; font-weight: 700; cursor: pointer;
          font-family: 'Cairo', sans-serif; transition: all 0.15s;
        }
        .admin-btn-danger:hover { background: rgba(255,60,60,0.25); }
        .admin-btn-edit {
          background: rgba(99,102,241,0.12); border: 1px solid rgba(99,102,241,0.25);
          border-radius: 10px; padding: 8px 14px; color: #a5b4fc;
          font-size: 13px; font-weight: 700; cursor: pointer;
          font-family: 'Cairo', sans-serif; transition: all 0.15s;
        }
        .admin-btn-edit:hover { background: rgba(99,102,241,0.25); }
        .modal-bg { animation: fadeIn 0.2s ease both; background: rgba(4,6,11,0.92); backdrop-filter: blur(20px); }
        .modal-card { animation: slideDown 0.3s cubic-bezier(0.16,1,0.3,1) both; }
      `}</style>

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: 24, left: 24, zIndex: 9999,
          padding: '14px 24px', borderRadius: 14, fontWeight: 700, fontSize: 15,
          background: toast.type === 'ok' ? 'rgba(0,200,100,0.15)' : 'rgba(255,60,60,0.15)',
          border: `1px solid ${toast.type === 'ok' ? 'rgba(0,200,100,0.3)' : 'rgba(255,60,60,0.3)'}`,
          color: toast.type === 'ok' ? '#66ffaa' : '#ff8080',
          animation: 'toastIn 0.3s ease both',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '20px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, background: '#04060b', zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 28 }}>⚙️</span>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900, color: '#fff' }}>لوحة الإدارة</h1>
            <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>إدارة أسئلة لعبة حروف</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>{questions.length} سؤال</span>
          <button
            onClick={() => setShowAdd(true)}
            className="admin-btn-primary"
            style={{ padding: '10px 20px', fontSize: 14 }}
          >
            + إضافة سؤال
          </button>
          <button onClick={() => window.location.hash = '/'} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 16px', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: 13, fontFamily: "'Cairo',sans-serif" }}>
            ← العودة للعبة
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', minHeight: 'calc(100vh - 85px)' }}>
        {/* Sidebar — Categories */}
        <div style={{ width: 220, borderLeft: '1px solid rgba(255,255,255,0.07)', padding: '20px 12px', flexShrink: 0, overflowY: 'auto' }}>
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0 8px', marginBottom: 8 }}>الفئات</p>
          {ALL_CATEGORIES.map(cat => (
            <button
              key={cat.id}
              className="admin-cat-btn"
              onClick={() => { setActiveCat(cat.id); setFilterLetter(''); setSearch(''); }}
              style={{
                width: '100%', padding: '12px 14px', borderRadius: 12, border: 'none',
                background: activeCat === cat.id ? 'rgba(255,140,0,0.15)' : 'transparent',
                color: activeCat === cat.id ? '#ffb366' : 'rgba(255,255,255,0.6)',
                fontSize: 14, fontWeight: activeCat === cat.id ? 900 : 600,
                cursor: 'pointer', textAlign: 'right', fontFamily: "'Cairo',sans-serif",
                display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4,
                outline: activeCat === cat.id ? '1px solid rgba(255,140,0,0.3)' : 'none',
              }}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, padding: '24px 32px', overflowY: 'auto' }}>
          {/* Filters */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
            <input
              className="admin-input"
              style={{ maxWidth: 300 }}
              placeholder="🔍 بحث عن سؤال..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              dir="rtl"
            />
            <select
              className="admin-input"
              style={{ maxWidth: 140 }}
              value={filterLetter}
              onChange={e => setFilterLetter(e.target.value)}
            >
              <option value="">كل الحروف</option>
              {ALL_LETTERS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
            <button onClick={fetchQuestions} style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, padding: '12px 20px', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: 13, fontFamily: "'Cairo',sans-serif" }}>
              🔄 تحديث
            </button>
          </div>

          {/* Table */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(255,255,255,0.4)' }}>جاري التحميل...</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(255,255,255,0.3)' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
              <p>لا توجد أسئلة في هذه الفئة</p>
              <button className="admin-btn-primary" onClick={() => setShowAdd(true)} style={{ marginTop: 12 }}>+ أضف أول سؤال</button>
            </div>
          ) : (
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden' }}>
              {/* Table header */}
              <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr 180px 100px', gap: 0, padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>
                {['الحرف', 'السؤال', 'الجواب', 'إجراءات'].map(h => (
                  <span key={h} style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</span>
                ))}
              </div>
              {filtered.map((q, i) => (
                <div
                  key={q.id}
                  className="admin-q-row"
                  style={{ display: 'grid', gridTemplateColumns: '60px 1fr 180px 100px', gap: 0, padding: '14px 20px', borderBottom: i < filtered.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', alignItems: 'center' }}
                >
                  <div style={{ fontSize: 22, fontWeight: 900, color: '#ffb366' }}>{q.letter}</div>
                  <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)', paddingLeft: 12, lineHeight: 1.5 }}>{q.questionText}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#66ffaa' }}>{q.answer}</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="admin-btn-edit" onClick={() => setEditQ({ ...q })}>تعديل</button>
                    <button className="admin-btn-danger" onClick={() => setDeleteId(q.id)}>حذف</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Question Modal */}
      {showAdd && (
        <div className="modal-bg" style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div className="modal-card" style={{ background: '#0d1220', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 24, padding: 36, width: '100%', maxWidth: 520, boxShadow: '0 40px 80px rgba(0,0,0,0.7)' }}>
            <h2 style={{ margin: '0 0 24px', fontSize: 22, fontWeight: 900 }}>➕ إضافة سؤال جديد</h2>
            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: 6 }}>الحرف</label>
                <select className="admin-input" value={newQ.letter} onChange={e => setNewQ(p => ({ ...p, letter: e.target.value }))}>
                  {ALL_LETTERS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: 6 }}>السؤال</label>
                <textarea
                  className="admin-input"
                  rows={3}
                  placeholder="اكتب السؤال هنا..."
                  value={newQ.questionText}
                  onChange={e => setNewQ(p => ({ ...p, questionText: e.target.value }))}
                  dir="rtl"
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: 6 }}>الجواب</label>
                <input className="admin-input" placeholder="الجواب الصحيح" value={newQ.answer} onChange={e => setNewQ(p => ({ ...p, answer: e.target.value }))} dir="rtl" />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="submit" className="admin-btn-primary" style={{ flex: 1 }}>حفظ السؤال</button>
                <button type="button" onClick={() => setShowAdd(false)} style={{ flex: 1, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, padding: 12, color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontFamily: "'Cairo',sans-serif", fontSize: 15 }}>إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Question Modal */}
      {editQ && (
        <div className="modal-bg" style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div className="modal-card" style={{ background: '#0d1220', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 24, padding: 36, width: '100%', maxWidth: 520, boxShadow: '0 40px 80px rgba(0,0,0,0.7)' }}>
            <h2 style={{ margin: '0 0 24px', fontSize: 22, fontWeight: 900 }}>✏️ تعديل السؤال</h2>
            <form onSubmit={handleEdit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: 6 }}>الحرف</label>
                <select className="admin-input" value={editQ.letter} onChange={e => setEditQ(p => p ? { ...p, letter: e.target.value } : p)}>
                  {ALL_LETTERS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: 6 }}>السؤال</label>
                <textarea className="admin-input" rows={3} value={editQ.questionText} onChange={e => setEditQ(p => p ? { ...p, questionText: e.target.value } : p)} dir="rtl" style={{ resize: 'vertical' }} />
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: 6 }}>الجواب</label>
                <input className="admin-input" value={editQ.answer} onChange={e => setEditQ(p => p ? { ...p, answer: e.target.value } : p)} dir="rtl" />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="submit" className="admin-btn-primary" style={{ flex: 1 }}>حفظ التعديلات</button>
                <button type="button" onClick={() => setEditQ(null)} style={{ flex: 1, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, padding: 12, color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontFamily: "'Cairo',sans-serif", fontSize: 15 }}>إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId !== null && (
        <div className="modal-bg" style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div className="modal-card" style={{ background: '#0d1220', border: '1px solid rgba(255,60,60,0.2)', borderRadius: 24, padding: 36, width: '100%', maxWidth: 400, textAlign: 'center', boxShadow: '0 40px 80px rgba(0,0,0,0.7)' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🗑️</div>
            <h2 style={{ margin: '0 0 12px', fontSize: 20, fontWeight: 900 }}>تأكيد الحذف</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 28, fontSize: 14 }}>هل أنت متأكد من حذف هذا السؤال؟ لا يمكن التراجع.</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="admin-btn-danger" style={{ flex: 1, padding: 14, fontSize: 15 }} onClick={() => handleDelete(deleteId)}>نعم، احذف</button>
              <button onClick={() => setDeleteId(null)} style={{ flex: 1, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, padding: 14, color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontFamily: "'Cairo',sans-serif", fontSize: 15 }}>تراجع</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
