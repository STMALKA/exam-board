import React, { useState, useEffect, useMemo, useRef } from 'react';
import './App.css';

// הפעלת צליל נעים ונקי בעת סימון השלמת משימה (ללא צורך בקובצי אודיו חיצוניים)
function playTaskDoneSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [523.25, 659.25]; // C5 -> E5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);

      gain.gain.setValueAtTime(0.0001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.3);
    });
  } catch (e) {
    // במידה והדפדפן חוסם אודיו, מתעלמים בשקט
  }
}

// פופ-אפ הסבר ראשוני לגבי שמירה מקומית וייצוא/ייבוא
const WelcomeModal = ({ onClose }) => (
  <div className="modal-backdrop welcome-backdrop">
    <div className="welcome-modal-box">
      <div className="welcome-header">
        <span className="welcome-emoji">👋</span>
        <h2>ברוכים הבאים ללוח המבחנים תשפ"ז!</h2>
        <p className="welcome-subtitle">חשוב לקרוא לפני שמתחילים — 20 שניות וזהו:</p>
      </div>

      <div className="welcome-steps-list">
        <div className="welcome-step-card">
          <div className="welcome-step-icon">💾</div>
          <div>
            <strong>איפה המידע נשמר?</strong>
            <p>
              כל המבחנים והמשימות שאתם מוסיפים נשמרים <strong>באופן פרטי ומקומי על המחשב והדפדפן שלכם בלבד</strong> (`localStorage`). אף אחד אחר לא רואה את הלוח שלכם, ואם תפתחו את האתר ממחשב אחר או מדפדפן אחר — הלוח ייפתח ריק.
            </p>
          </div>
        </div>

        <div className="welcome-step-card">
          <div className="welcome-step-icon">📤</div>
          <div>
            <strong>רוצים להעביר את הלוח למחשב אחר או לשתף חברים?</strong>
            <p>
              לחצו בסרגל העליון על <strong>"📤 ייצוא גיבוי"</strong> — ירד לכם קובץ קטן למחשב (`exam-board-backup.json`). תוכלו לשלוח אותו לעצמכם או לחברים בוואטסאפ או במייל.
            </p>
          </div>
        </div>

        <div className="welcome-step-card">
          <div className="welcome-step-icon">📥</div>
          <div>
            <strong>איך טוענים לוח קיים?</strong>
            <p>
              במחשב החדש, לחצו בסרגל העליון על <strong>"📥 ייבוא לוח"</strong>, בחרו את הקובץ שקיבלתם — וכל המבחנים והמשימות יופיעו אצלכם אוטומטית!
            </p>
          </div>
        </div>
      </div>

      <button onClick={onClose} className="welcome-confirm-btn">
        קראתי והבנתי, בואו נתחיל! 🚀
      </button>
    </div>
  </div>
);

// רכיב חגיגת קונפטי מתפוצץ כשנכנסים ביום עם אירוע מיוחד (ללא קונפטי למידע כללי)
const CelebrationConfetti = ({ specials, onFinish }) => {
  const hasFireworks = specials.some((sp) => sp.type !== 'info');

  const pieces = useMemo(() => {
    if (!hasFireworks) return [];
    const colors = ['#4b6b58', '#d97706', '#e11d48', '#7c3aed', '#0284c7', '#16a34a', '#f59e0b'];
    return Array.from({ length: 85 }).map((_, i) => {
      const angle = (Math.PI * 2 * i) / 85 + (Math.random() - 0.5) * 0.35;
      const burstDist = 140 + Math.random() * 340;
      const bx = Math.cos(angle) * burstDist;
      const by = Math.sin(angle) * burstDist - 60;
      const fx = bx + (Math.random() - 0.5) * 180;
      const fy = by + 260 + Math.random() * 240;

      return {
        id: i,
        color: colors[i % colors.length],
        width: 8 + Math.random() * 8,
        height: 6 + Math.random() * 10,
        bx: `${Math.round(bx)}px`,
        by: `${Math.round(by)}px`,
        fx: `${Math.round(fx)}px`,
        fy: `${Math.round(fy)}px`,
        rot: `${Math.round((Math.random() - 0.5) * 720)}deg`,
        dur: `${(2.8 + Math.random() * 1.4).toFixed(2)}s`,
      };
    });
  }, [hasFireworks]);

  return (
    <div className="celebration-overlay" onClick={onFinish}>
      {hasFireworks &&
        pieces.map((p) => (
          <span
            key={p.id}
            className="confetti-piece"
            style={{
              backgroundColor: p.color,
              width: `${p.width}px`,
              height: `${p.height}px`,
              '--bx': p.bx,
              '--by': p.by,
              '--fx': p.fx,
              '--fy': p.fy,
              '--rot': p.rot,
              '--dur': p.dur,
            }}
          />
        ))}

      <div
        className={`celebration-banner ${!hasFireworks ? 'info-only-banner' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="celebration-emoji">{hasFireworks ? '🎉' : '📝'}</span>
        <div className="celebration-events-stack">
          {specials.map((sp) =>
            sp.type === 'exam' ? (
              <div key={sp.id}>
                <div className="celebration-exam-badge">עברת את המבחן! 🎓</div>
                <div className="celebration-main-title">{sp.title}</div>
              </div>
            ) : sp.type === 'info' ? (
              <div key={sp.id}>
                <div className="celebration-info-badge">הערה להיום</div>
                <div className="celebration-main-title">{sp.title}</div>
              </div>
            ) : (
              <div key={sp.id}>
                <div className="celebration-main-title">{sp.title}</div>
              </div>
            )
          )}
        </div>
        {!hasFireworks && (
          <button onClick={onFinish} className="info-banner-close-btn">
            סגירה
          </button>
        )}
      </div>
    </div>
  );
};

// וי ירוק עבה של טוש לימים שעברו
const GreenMarkerCheck = () => (
  <svg viewBox="0 0 200 160" className="green-check-svg" preserveAspectRatio="none">
    <defs>
      <filter id="green-marker-texture" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.5" />
      </filter>
    </defs>
    <path
      d="M 28 84 C 48 106, 65 126, 76 138 C 106 94, 142 52, 178 20"
      stroke="#16a34a"
      strokeWidth="15"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      opacity="0.88"
      filter="url(#green-marker-texture)"
    />
  </svg>
);

const ScrapbookDecorations = () => (
  <div className="decorations-layer">
    <svg className="doodle-coffee" viewBox="0 0 100 100" fill="none" stroke="#78350f" strokeWidth="2.5">
      <path d="M25 45 H65 V70 C65 80 55 85 45 85 C35 85 25 80 25 70 Z" fill="#fef3c7" />
      <path d="M65 50 H75 C80 50 82 55 82 60 C82 65 80 70 75 70 H65" />
      <path d="M35 32 Q32 22 38 15" strokeLinecap="round" />
      <path d="M47 30 Q44 20 50 13" strokeLinecap="round" />
      <path d="M58 33 Q55 23 61 16" strokeLinecap="round" />
    </svg>

    <svg className="doodle-laptop" viewBox="0 0 120 100" fill="none" stroke="#312e81" strokeWidth="2.5">
      <rect x="25" y="20" width="70" height="48" rx="6" fill="#e0e7ff" />
      <path d="M15 68 H105 L98 80 H22 Z" fill="#c7d2fe" />
      <path d="M48 40 L42 45 L48 50 M72 40 L78 45 L72 50 M63 37 L57 53" strokeLinecap="round" strokeLinejoin="round" />
    </svg>

    <svg className="doodle-books" viewBox="0 0 120 100" fill="none" stroke="#064e3b" strokeWidth="2.5">
      <rect x="20" y="62" width="80" height="16" rx="4" fill="#d1fae5" />
      <rect x="28" y="46" width="72" height="16" rx="4" fill="#fde68a" />
      <rect x="22" y="30" width="76" height="16" rx="4" fill="#fce7f3" />
    </svg>

    <svg className="doodle-stars" viewBox="0 0 100 100" fill="#f59e0b">
      <path d="M50 10 L56 35 L80 40 L56 46 L50 70 L44 46 L20 40 L44 35 Z" />
      <circle cx="22" cy="72" r="4" />
      <circle cx="78" cy="22" r="3" />
    </svg>
  </div>
);

const BrutalDecorations = () => (
  <div className="decorations-layer">
    <div className="brutal-shape bs-1">⚡</div>
    <div className="brutal-shape bs-2">💻</div>
    <div className="brutal-shape bs-3">📚</div>
    <div className="brutal-shape bs-4"><span>🎯</span></div>
  </div>
);

function toHebrewGematria(num) {
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
  const tens = ['', 'י', 'כ', 'ל'];
  if (num === 15) return 'ט"ו';
  if (num === 16) return 'ט"ז';
  const t = Math.floor(num / 10);
  const o = num % 10;
  const str = tens[t] + ones[o];
  return str.length === 1 ? `${str}'` : `${str[0]}"${str[1]}`;
}

function getExactHebrewDate(dateObj) {
  try {
    const parts = new Intl.DateTimeFormat('he-IL-u-ca-hebrew', {
      day: 'numeric',
      month: 'long',
    }).formatToParts(dateObj);
    const dayPart = parts.find((p) => p.type === 'day')?.value;
    const monthPart = parts.find((p) => p.type === 'month')?.value;
    if (dayPart && monthPart) {
      const dayNum = parseInt(dayPart, 10);
      return `${toHebrewGematria(dayNum)} ${monthPart}`;
    }
  } catch (e) {
    // Fallback
  }

  const start = new Date(2026, 11, 15);
  const diffDays = Math.round((dateObj - start) / (1000 * 60 * 60 * 24));
  if (diffDays < 25) {
    return `${toHebrewGematria(5 + diffDays)} טבת`;
  }
  return `${toHebrewGematria(diffDays - 24)} שבט`;
}

function generateExamPeriodDays() {
  const startDate = new Date(2026, 11, 15);
  const endDate = new Date(2027, 1, 7);
  const days = [];

  const startDayOfWeek = startDate.getDay();
  for (let i = 0; i < startDayOfWeek; i++) {
    days.push({ isEmpty: true, id: `empty-start-${i}` });
  }

  const current = new Date(startDate);
  while (current <= endDate) {
    const y = current.getFullYear();
    const m = String(current.getMonth() + 1).padStart(2, '0');
    const d = String(current.getDate()).padStart(2, '0');
    const dateKey = `${y}-${m}-${d}`;

    days.push({
      isEmpty: false,
      dateKey,
      dateObj: new Date(current),
      gregorianDisplay: `${current.getDate()}.${current.getMonth() + 1}`,
      hebrewDisplay: getExactHebrewDate(current),
      dayOfWeek: current.getDay(),
    });

    current.setDate(current.getDate() + 1);
  }

  const endDayOfWeek = endDate.getDay();
  for (let i = endDayOfWeek + 1; i < 7; i++) {
    days.push({ isEmpty: true, id: `empty-end-${i}` });
  }

  return days;
}

const DayDetailView = ({ day, dayData, onClose, onUpdateDay }) => {
  const [isEditMode, setIsEditMode] = useState(false);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDetails, setNewTaskDetails] = useState('');
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDetails, setEditDetails] = useState('');

  const [newSpecialTitle, setNewSpecialTitle] = useState('');
  const [newSpecialType, setNewSpecialType] = useState('exam');

  const weekDaysNames = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const tasks = dayData?.tasks || [];
  const specials = dayData?.specials || [];

  const handleToggleMode = () => {
    setIsEditMode((prev) => !prev);
    setEditingTaskId(null);
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const updatedTasks = [
      ...tasks,
      {
        id: Date.now(),
        title: newTaskTitle.trim(),
        details: newTaskDetails.trim(),
        done: false,
      },
    ];
    onUpdateDay(day.dateKey, { ...dayData, tasks: updatedTasks });
    setNewTaskTitle('');
    setNewTaskDetails('');
  };

  const toggleTaskDone = (taskId) => {
    const updatedTasks = tasks.map((t) => {
      if (t.id === taskId) {
        const nextDone = !t.done;
        if (nextDone) {
          playTaskDoneSound();
        }
        return { ...t, done: nextDone };
      }
      return t;
    });
    onUpdateDay(day.dateKey, { ...dayData, tasks: updatedTasks });
  };

  const deleteTask = (taskId) => {
    const updatedTasks = tasks.filter((t) => t.id !== taskId);
    onUpdateDay(day.dateKey, { ...dayData, tasks: updatedTasks });
  };

  const startEditingTask = (task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDetails(task.details || '');
  };

  const saveEditedTask = (taskId) => {
    if (!editTitle.trim()) return;
    const updatedTasks = tasks.map((t) =>
      t.id === taskId ? { ...t, title: editTitle.trim(), details: editDetails.trim() } : t
    );
    onUpdateDay(day.dateKey, { ...dayData, tasks: updatedTasks });
    setEditingTaskId(null);
  };

  const handleAddSpecial = (e) => {
    e.preventDefault();
    if (!newSpecialTitle.trim()) return;
    const updatedSpecials = [
      ...specials,
      { id: Date.now(), title: newSpecialTitle.trim(), type: newSpecialType },
    ];
    onUpdateDay(day.dateKey, { ...dayData, specials: updatedSpecials });
    setNewSpecialTitle('');
  };

  const deleteSpecial = (specialId) => {
    const updatedSpecials = specials.filter((s) => s.id !== specialId);
    onUpdateDay(day.dateKey, { ...dayData, specials: updatedSpecials });
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target.className === 'modal-backdrop' && onClose()}>
      <div className="day-modal-box">
        <div className="modal-top-bar">
          <div className="modal-date-badges">
            <span className="day-name-badge">יום {weekDaysNames[day.dayOfWeek]}</span>
            <h2>
              {day.gregorianDisplay}.202{day.dateKey.startsWith('2026') ? '6' : '7'}
            </h2>
            <span className="modal-heb-title">| {day.hebrewDisplay} תשפ"ז</span>
          </div>

          <div className="modal-header-actions">
            <button
              onClick={handleToggleMode}
              className={`mode-toggle-btn ${isEditMode ? 'is-editing' : ''}`}
            >
              {isEditMode ? '👁️ סיום עריכה (צפייה)' : '✏️ עריכת יום'}
            </button>

            <button onClick={onClose} className="back-btn">
              ← חזרה ללוח
            </button>
          </div>
        </div>

        {(specials.length > 0 || isEditMode) && (
          <div className="specials-section">
            <h3 className="section-heading">🌟 אירועים והערות ליום</h3>

            {specials.length > 0 && (
              <div className="active-specials-wrap">
                {specials.map((sp) => (
                  <div key={sp.id} className={`special-chip tag-${sp.type}`}>
                    <span>{sp.title}</span>
                    {isEditMode && <button onClick={() => deleteSpecial(sp.id)}>✕</button>}
                  </div>
                ))}
              </div>
            )}

            {isEditMode && (
              <form onSubmit={handleAddSpecial} className="inline-form">
                <select
                  value={newSpecialType}
                  onChange={(e) => setNewSpecialType(e.target.value)}
                  className="form-select"
                >
                  <option value="exam">🔥 מבחן</option>
                  <option value="bday">🎂 יום הולדת</option>
                  <option value="goal">⭐ יעד / אירוע מיוחד</option>
                  <option value="info">📝 מידע כללי / הערה</option>
                </select>
                <input
                  type="text"
                  value={newSpecialTitle}
                  onChange={(e) => setNewSpecialTitle(e.target.value)}
                  placeholder="שם המבחן / האירוע / ההערה..."
                  className="form-input"
                />
                <button type="submit" className="primary-action-btn">
                  + הוספה
                </button>
              </form>
            )}
          </div>
        )}

        <div>
          <h3 className="section-heading">
            📝 משימות ופירוט החומר ({tasks.filter((t) => t.done).length}/{tasks.length})
          </h3>

          {tasks.length === 0 && !isEditMode && (
            <div className="empty-day-message">
              אין משימות רשומות ליום זה. לחצי על <strong>"✏️ עריכת יום"</strong> למעלה כדי להוסיף.
            </div>
          )}

          {tasks.length > 0 && (
            <div className="detailed-tasks-list">
              {tasks.map((task) => (
                <div key={task.id} className={`detailed-task-card ${task.done ? 'is-done' : ''}`}>
                  {isEditMode && editingTaskId === task.id ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="form-input"
                        placeholder="כותרת המשימה"
                      />
                      <textarea
                        value={editDetails}
                        onChange={(e) => setEditDetails(e.target.value)}
                        rows="3"
                        className="form-textarea"
                        placeholder="פירוט החומר..."
                      />
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button onClick={() => setEditingTaskId(null)} className="icon-btn">
                          ביטול
                        </button>
                        <button onClick={() => saveEditedTask(task.id)} className="primary-action-btn">
                          שמירה
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="task-row-top">
                      <label className="task-checkbox-label">
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => toggleTaskDone(task.id)}
                        />
                        <div style={{ flex: 1 }}>
                          <div className="task-main-title">{task.title}</div>
                          {task.details && <div className="task-details-box">{task.details}</div>}
                        </div>
                      </label>

                      {isEditMode && (
                        <div className="task-icon-actions">
                          <button onClick={() => startEditingTask(task)} className="icon-btn">
                            ✏️
                          </button>
                          <button onClick={() => deleteTask(task.id)} className="icon-btn">
                            🗑️
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {isEditMode && (
            <form onSubmit={handleAddTask} className="new-task-box">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder='כותרת המשימה (למשל: "חומר 1 מערכות הפעלה")'
                className="form-input"
                required
              />
              <textarea
                value={newTaskDetails}
                onChange={(e) => setNewTaskDetails(e.target.value)}
                rows="2"
                placeholder="פירוט החומר (הרצאות, תרגילים, עמודים...)"
                className="form-textarea"
              />
              <button type="submit" className="primary-action-btn">
                + הוספת משימה
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('examTheme') || 'cozy');
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'week'
  const [selectedWeekIndex, setSelectedWeekIndex] = useState(0);
  const fileInputRef = useRef(null);

  // פופ-אפ הסבר ראשוני (מופיע עד שלוחצים "קראתי והבנתי")
  const [showWelcome, setShowWelcome] = useState(() => {
    return localStorage.getItem('examBoardWelcomeRead') !== 'true';
  });

  const handleCloseWelcome = () => {
    localStorage.setItem('examBoardWelcomeRead', 'true');
    setShowWelcome(false);
  };

  // מתחיל עם לוח ריק לחלוטין (ללא אירועים או משימות מובנים)
  const [schedule, setSchedule] = useState(() => {
    const saved = localStorage.getItem('examPlannerData_2027');
    return saved ? JSON.parse(saved) : {};
  });

  const [selectedDay, setSelectedDay] = useState(null);
  const [simulateDate, setSimulateDate] = useState('');
  const [celebrationSpecials, setCelebrationSpecials] = useState(null);

  useEffect(() => {
    localStorage.setItem('examTheme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('examPlannerData_2027', JSON.stringify(schedule));
  }, [schedule]);

  // ייצוא כל הלוח לקובץ JSON
  const handleExport = () => {
    const dataStr = JSON.stringify(schedule, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'exam-board-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // ייבוא לוח מקובץ JSON
  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          setSchedule(parsed);
          alert('הלוח יובא בהצלחה! 🎉');
        } else {
          alert('הקובץ אינו בפורמט תקין של הלוח.');
        }
      } catch (err) {
        alert('שגיאה בקריאת הקובץ. ודאי שבחרת קובץ גיבוי תקין (.json).');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const daysList = useMemo(() => generateExamPeriodDays(), []);

  const weeksList = useMemo(() => {
    const chunks = [];
    for (let i = 0; i < daysList.length; i += 7) {
      const weekSlice = daysList.slice(i, i + 7).filter((d) => !d.isEmpty);
      if (weekSlice.length > 0) {
        chunks.push({
          weekNumber: chunks.length + 1,
          label: `שבוע ${chunks.length + 1} (${weekSlice[0].gregorianDisplay}–${weekSlice[weekSlice.length - 1].gregorianDisplay})`,
          days: weekSlice,
        });
      }
    }
    return chunks;
  }, [daysList]);

  const todayObj = useMemo(() => {
    if (simulateDate) {
      const [y, m, d] = simulateDate.split('-').map(Number);
      return new Date(y, m - 1, d);
    }
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }, [simulateDate]);

  const todayKey = useMemo(() => {
    const y = todayObj.getFullYear();
    const m = String(todayObj.getMonth() + 1).padStart(2, '0');
    const d = String(todayObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, [todayObj]);

  // מסונכרן עם פופ-אפ ה-localStorage: יקפוץ רק אחרי שהמשתמש סגר את פופ-אפ ההסבר
  useEffect(() => {
    if (showWelcome) {
      setCelebrationSpecials(null);
      return;
    }

    const todayData = schedule[todayKey];
    if (todayData?.specials && todayData.specials.length > 0) {
      setCelebrationSpecials(todayData.specials);
      const hasFireworks = todayData.specials.some((sp) => sp.type !== 'info');
      const timer = setTimeout(() => {
        setCelebrationSpecials(null);
      }, hasFireworks ? 4500 : 6000);
      return () => clearTimeout(timer);
    } else {
      setCelebrationSpecials(null);
    }
  }, [todayKey, showWelcome]);

  const switchToWeekView = () => {
    const foundIdx = weeksList.findIndex((w) =>
      w.days.some((d) => d.dateObj.getTime() === todayObj.getTime())
    );
    if (foundIdx !== -1) {
      setSelectedWeekIndex(foundIdx);
    }
    setViewMode('week');
  };

  const handleUpdateDay = (dateKey, updatedDayData) => {
    setSchedule((prev) => ({
      ...prev,
      [dateKey]: updatedDayData,
    }));
  };

  const stats = useMemo(() => {
    let totalTasks = 0;
    let doneTasks = 0;
    let examsCount = 0;
    Object.values(schedule).forEach((day) => {
      (day.tasks || []).forEach((t) => {
        totalTasks++;
        if (t.done) doneTasks++;
      });
      (day.specials || []).forEach((s) => {
        if (s.type === 'exam') examsCount++;
      });
    });
    return { totalTasks, doneTasks, examsCount };
  }, [schedule]);

  const isCozy = theme === 'cozy';
  const weekDays = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const currentWeek = weeksList[selectedWeekIndex] || weeksList[0];

  return (
    <div className={`app-wrapper ${isCozy ? 'theme-cozy' : 'theme-brutal'}`}>
      {isCozy ? <ScrapbookDecorations /> : <BrutalDecorations />}

      {showWelcome && <WelcomeModal onClose={handleCloseWelcome} />}

      {!showWelcome && celebrationSpecials && (
        <CelebrationConfetti
          specials={celebrationSpecials}
          onFinish={() => setCelebrationSpecials(null)}
        />
      )}

      <div className="main-container">
        <header className="top-header">
          <div className="header-title-row">
            <span style={{ fontSize: '1.8rem' }}>🎓</span>
            <h1>מרתון תקופת מבחנים תשפ"ז</h1>
            <span className="date-range-pill">15.12.26 – 7.2.27 (ה' טבת – ל' שבט)</span>
          </div>

          <div className="header-controls">
            <div className="segmented-control">
              <button
                onClick={() => setViewMode('all')}
                className={`seg-btn ${
                  viewMode === 'all' ? (isCozy ? 'active-cozy-indigo' : 'active-brutal-cyan') : ''
                }`}
              >
                📅 כל התקופה
              </button>
              <button
                onClick={switchToWeekView}
                className={`seg-btn ${
                  viewMode === 'week' ? (isCozy ? 'active-cozy-indigo' : 'active-brutal-cyan') : ''
                }`}
              >
                📋 תצוגת שבוע
              </button>
            </div>

            <div className="segmented-control">
              <button
                onClick={() => setTheme('cozy')}
                className={`seg-btn ${isCozy ? 'active-cozy' : ''}`}
              >
                📒 מחברת פסטל
              </button>
              <button
                onClick={() => setTheme('brutal')}
                className={`seg-btn ${!isCozy ? 'active-brutal' : ''}`}
              >
                ⚡ פופ-ארט
              </button>
            </div>

            {/* כפתורי ייצוא, ייבוא ועזרה */}
            <div className="segmented-control">
              <button onClick={handleExport} className="seg-btn" title="הורדת קובץ גיבוי של הלוח">
                📤 ייצוא גיבוי
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="seg-btn"
                title="טעינת לוח מקובץ גיבוי"
              >
                📥 ייבוא לוח
              </button>
              <button
                onClick={() => setShowWelcome(true)}
                className="seg-btn"
                title="איך זה עובד?"
              >
                ❓ עזרה
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImport}
                style={{ display: 'none' }}
              />
            </div>

            <div className="stats-pill">
              <span>🔥 מבחנים: {stats.examsCount}</span>
              <span>|</span>
              <span>
                ✅ הושלמו: {stats.doneTasks}/{stats.totalTasks}
              </span>
            </div>

            <div className="sim-box">
              <span>✅ הדמיית "היום":</span>
              <input
                type="date"
                value={simulateDate}
                min="2026-12-15"
                max="2027-02-08"
                onChange={(e) => setSimulateDate(e.target.value)}
              />
              {simulateDate && (
                <button onClick={() => setSimulateDate('')} className="sim-reset">
                  איפוס
                </button>
              )}
            </div>
          </div>
        </header>

        {/* ================= מצב 1: תצוגת כל התקופה (גריד) ================= */}
        {viewMode === 'all' && (
          <div className="unified-calendar-grid">
            {weekDays.map((dayName, idx) => (
              <div key={dayName} className={`weekday-header-cell ${idx === 6 ? 'shabbat' : ''}`}>
                {dayName}
              </div>
            ))}

            {daysList.map((day) => {
              if (day.isEmpty) {
                return <div key={day.id} className="empty-card" />;
              }

              const dayData = schedule[day.dateKey] || { tasks: [], specials: [] };
              const isPast = day.dateObj < todayObj;
              const isToday = day.dateObj.getTime() === todayObj.getTime();
              const hasExam = dayData.specials?.some((s) => s.type === 'exam');

              const cardClasses = [
                'day-card',
                isCozy ? `sticky-${day.dayOfWeek}` : '',
                hasExam ? 'has-exam' : '',
                isToday ? 'is-today' : '',
                isPast ? 'is-past' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <div
                  key={day.dateKey}
                  onClick={() => {
                    if (!isPast) setSelectedDay(day);
                  }}
                  className={cardClasses}
                >
                  {isPast && <GreenMarkerCheck />}

                  <div className={isPast ? 'past-gray-content' : ''}>
                    {isCozy && <div className={`washi-tape washi-${day.dayOfWeek}`} />}

                    <div>
                      <div className="card-date-row">
                        <span className="greg-date">{day.gregorianDisplay}</span>
                        <span className="heb-date">{day.hebrewDisplay}</span>
                      </div>

                      <div className="special-tags-list">
                        {(dayData.specials || []).map((sp) => (
                          <div key={sp.id} className={`special-tag tag-${sp.type}`}>
                            {sp.title}
                          </div>
                        ))}
                      </div>

                      <ul className="card-tasks-list">
                        {(dayData.tasks || []).slice(0, 4).map((task) => (
                          <li key={task.id} className={task.done ? 'done' : ''}>
                            <span>{task.done ? '☑️' : '📌'}</span>
                            <span>{task.title}</span>
                          </li>
                        ))}
                        {(dayData.tasks || []).length > 4 && (
                          <li className="more-tasks-hint">
                            + עוד {dayData.tasks.length - 4} משימות...
                          </li>
                        )}
                      </ul>
                    </div>

                    {(dayData.tasks?.length || 0) > 0 && (
                      <div className="card-footer-count">
                        {dayData.tasks.filter((t) => t.done).length}/{dayData.tasks.length} הושלמו
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ================= מצב 2: תצוגת שבוע נבחר (מלבנים לרוחב כל המסך) ================= */}
        {viewMode === 'week' && currentWeek && (
          <div>
            <div className="week-selector-bar">
              <button
                className="week-nav-btn"
                disabled={selectedWeekIndex === 0}
                onClick={() => setSelectedWeekIndex((prev) => Math.max(0, prev - 1))}
              >
                → שבוע קודם
              </button>

              <div className="week-pills-list">
                {weeksList.map((w, idx) => (
                  <button
                    key={w.weekNumber}
                    onClick={() => setSelectedWeekIndex(idx)}
                    className={`week-pill-btn ${idx === selectedWeekIndex ? 'active' : ''}`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>

              <button
                className="week-nav-btn"
                disabled={selectedWeekIndex === weeksList.length - 1}
                onClick={() => setSelectedWeekIndex((prev) => Math.min(weeksList.length - 1, prev + 1))}
              >
                שבוע הבא ←
              </button>
            </div>

            <div className="weekly-rows-container">
              {currentWeek.days.map((day) => {
                const dayData = schedule[day.dateKey] || { tasks: [], specials: [] };
                const isPast = day.dateObj < todayObj;
                const isToday = day.dateObj.getTime() === todayObj.getTime();
                const hasExam = dayData.specials?.some((s) => s.type === 'exam');

                const rowClasses = [
                  'week-full-row-card',
                  isCozy ? `sticky-${day.dayOfWeek}` : '',
                  hasExam ? 'has-exam' : '',
                  isToday ? 'is-today' : '',
                  isPast ? 'is-past' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <div
                    key={day.dateKey}
                    onClick={() => {
                      if (!isPast) setSelectedDay(day);
                    }}
                    className={rowClasses}
                  >
                    {isPast && <GreenMarkerCheck />}

                    <div
                      className={isPast ? 'past-gray-content' : ''}
                      style={
                        !isPast
                          ? { display: 'flex', width: '100%', gap: '20px', flexWrap: 'wrap' }
                          : undefined
                      }
                    >
                      <div className="week-row-date-col">
                        <span className="week-row-day-name">יום {weekDays[day.dayOfWeek]}</span>
                        <div className="week-row-dates">
                          <span className="greg-date">{day.gregorianDisplay}</span>
                          <span className="heb-date">{day.hebrewDisplay}</span>
                        </div>
                      </div>

                      <div className="week-row-content-col">
                        {(dayData.specials || []).length > 0 && (
                          <div className="week-row-specials">
                            {dayData.specials.map((sp) => (
                              <div key={sp.id} className={`special-tag tag-${sp.type}`}>
                                {sp.title}
                              </div>
                            ))}
                          </div>
                        )}

                        {(dayData.tasks || []).length > 0 && (
                          <div className="week-row-tasks">
                            {dayData.tasks.map((task) => (
                              <div key={task.id} className={`week-task-item ${task.done ? 'done' : ''}`}>
                                <div style={{ fontWeight: 700 }}>
                                  {task.done ? '☑️' : '📌'} {task.title}
                                </div>
                                {task.details && (
                                  <div className="week-task-subdetails">{task.details}</div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {selectedDay && (
        <DayDetailView
          day={selectedDay}
          dayData={schedule[selectedDay.dateKey]}
          onClose={() => setSelectedDay(null)}
          onUpdateDay={handleUpdateDay}
        />
      )}
    </div>
  );
}