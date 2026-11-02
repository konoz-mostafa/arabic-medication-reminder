import { useEffect, useState } from 'react'
import { Bell, Volume2, VolumeX, Plus, PlayCircle, HeartPulse, CalendarDays, Pill, CalendarCheck2, ClipboardList, PackagePlus, Trash2, X } from 'lucide-react'
import MedCard from './MedCard'
import AlarmModal from './AlarmModal'
import AddMedModal from './AddMedModal'
import * as audio from './audioUtils'
import { todaySlots } from './meds'

function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* التخزين ممتلئ أو محظور */ }
  }, [key, value])
  return [value, setValue]
}

const sample = (id, name, dose, pills, times) => ({ id, name, dose, pills, times, total: pills, duration: null, start: Date.now(), createdAt: 0 })
const samples = [sample('s1', 'كونكور', 1, 20, ['08:00']), sample('s2', 'بنادول', 2, 10, ['14:00', '22:00'])]
const message = (m) => `حان الآن موعد أخذ دواء ${m.name}، الجرعة ${m.dose} حبة`

export default function App() {
  const [meds, setMeds] = useStored('med.list', samples)
  const [logs, setLogs] = useStored('med.logs', {})
  const [snooze, setSnooze] = useStored('med.snooze', {})
  const [voiceOn, setVoiceOn] = useStored('med.voice', true)
  const [now, setNow] = useState(Date.now())
  const [editing, setEditing] = useState(null) // null | 'new' | med
  const [activeTab, setActiveTab] = useState('today')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [refillTarget, setRefillTarget] = useState(null)
  const [refillCount, setRefillCount] = useState('')
  const [refillError, setRefillError] = useState('')
  const [permission, setPermission] = useState(window.Notification?.permission ?? 'unsupported')

  useEffect(() => {
    const tick = () => setNow(Date.now())
    const id = setInterval(tick, 15000)
    document.addEventListener('visibilitychange', tick)
    window.addEventListener('pointerdown', audio.unlockAudio)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
      window.removeEventListener('pointerdown', audio.unlockAudio)
    }
  }, [])

  const slots = todaySlots(meds, logs, now)
  const sortedSlots = [...slots].sort((a, b) => {
    if (a.status === 'taken' && b.status !== 'taken') return 1
    if (a.status !== 'taken' && b.status === 'taken') return -1
    return a.at - b.at
  })
  // يبقى التنبيه متاحاً لمدة ساعة من الموعد، أو يعاود الظهور بعد انتهاء التأجيل.
  const alarm = slots.find((s) => s.status === 'due' &&
    (snooze[s.key] ? now >= snooze[s.key] : now - s.at < 3600000))
  const alarmId = alarm && `${alarm.key}|${snooze[alarm.key] ?? ''}`

  useEffect(() => {
    if (!alarm) return
    const m = alarm.med
    audio.notify('منبه الأدوية', `حان الآن موعد دواء ${m.name} - الجرعة: ${m.dose} حبة. نتمنى لك دوام الصحة والعافية ❤️`, alarm.key)
    audio.chimeThenSpeak(`تنبيه موعد الدواء.. ${message(m)}`, voiceOn)
    return audio.stopAll
  }, [alarmId])

  function take(slot) {
    audio.stopAll()
    if (logs[slot.key]) return
    setLogs({ ...logs, [slot.key]: { at: Date.now(), name: slot.med.name, dose: slot.med.dose } })
    setMeds(meds.map((m) => m.id === slot.med.id ? { ...m, pills: Math.max(0, m.pills - m.dose) } : m))
    setNow(Date.now())
  }
  function save(data) {
    if (editing === 'new') setMeds([...meds, { ...data, id: String(Date.now()), total: data.pills, start: Date.now(), createdAt: Date.now() - 60000 }])
    else setMeds(meds.map((m) => m.id === editing.id ? { ...m, ...data } : m))
    setEditing(null)
    setNow(Date.now())
  }
  function openRefill(med) {
    setRefillTarget(med)
    setRefillCount(String(med.total || 20))
    setRefillError('')
  }
  function refill(e) {
    e.preventDefault()
    const count = Number(refillCount)
    if (!Number.isFinite(count) || count <= 0) {
      setRefillError('أدخل عدد الحبات في العلبة الجديدة، ويجب أن يكون أكبر من صفر.')
      return
    }
    setMeds(meds.map((m) => m.id === refillTarget.id ? { ...m, pills: m.pills + count, total: count } : m))
    setRefillTarget(null)
    setRefillCount('')
    setRefillError('')
  }
  function remove() {
    if (!deleteTarget) return
    setMeds(meds.filter((m) => m.id !== deleteTarget.id))
    setDeleteTarget(null)
  }
  const listen = (m) => { audio.stopAll(); audio.speakArabic(`دواء ${m.name}، الجرعة ${m.dose} حبة`) }
  function test() {
    audio.notify('تجربة التنبيه', 'التنبيهات تعمل. نتمنى لك دوام الصحة ❤️', 'test')
    audio.chimeThenSpeak('هذه تجربة للتنبيه الصوتي. نتمنى لك دوام الصحة والعافية', voiceOn)
  }
  const status = {
    granted: 'تنبيهات المتصفح مفعّلة ✅',
    denied: 'التنبيهات محظورة. اسمح بها من إعدادات المتصفح.',
    unsupported: 'هذا المتصفح لا يدعم التنبيهات. أبقِ الصفحة مفتوحة.',
    default: 'التنبيهات غير مفعّلة بعد',
  }[permission]

  return (
    <div className="max-w-5xl mx-auto p-4 pb-28 space-y-6">
      <header className="hero">
        <div className="hero-topline"><span className="brand-mark"><HeartPulse size={27} /></span><span>رفيق يومك الصحي</span></div>
        <div className="hero-copy">
          <div>
            <h1>رفيقك لمواعيد الدواء</h1>
            <p className="hero-date"><CalendarDays size={21} />{new Date(now).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          <div className="hero-pill" aria-hidden="true"><Pill size={54} /></div>
        </div>
        {/* <div className="hero-actions">
          <button className="btn ghost" onClick={async () => setPermission(await audio.requestPermission())}><Bell />تفعيل تنبيهات الأدوية</button>
          <button className="btn ghost" role="switch" aria-checked={voiceOn} onClick={() => { audio.stopAll(); setVoiceOn(!voiceOn) }}>
            {voiceOn ? <Volume2 /> : <VolumeX />}التنبيه الصوتي الناطق: {voiceOn ? 'مفعّل' : 'متوقف'}
          </button>
          <button className="btn ghost" onClick={test}><PlayCircle />تجربة التنبيه الصوتي</button>
        </div> */}
        {/* <p className="permission-status" role="status"><span className={`status-dot ${permission === 'granted' ? 'is-on' : ''}`} />{status}</p> */}
      </header>
      <main className="dashboard-content">
        <div className="tab-list" role="tablist" aria-label="أقسام الأدوية">
          <button id="today-tab" className={`tab-button ${activeTab === 'today' ? 'active' : ''}`} role="tab"
            aria-selected={activeTab === 'today'} aria-controls="today-panel" onClick={() => setActiveTab('today')}>
            <CalendarCheck2 />أدوية اليوم<span className="tab-count">{slots.length}</span>
          </button>
          <button id="cabinet-tab" className={`tab-button ${activeTab === 'cabinet' ? 'active' : ''}`} role="tab"
            aria-selected={activeTab === 'cabinet'} aria-controls="cabinet-panel" onClick={() => setActiveTab('cabinet')}>
            <ClipboardList />جدول أدويتي<span className="tab-count">{meds.length}</span>
          </button>
        </div>
        {activeTab === 'today' ? (
          <section id="today-panel" className="section-panel" role="tabpanel" aria-labelledby="today-tab">
            <div className="section-heading"><div><span className="eyebrow">مواعيدك اليومية</span><h2>أدوية اليوم</h2></div><span className="count-badge">{slots.length} جرعة</span></div>
            {!slots.length && <p className="empty-state">لا توجد جرعات مسجلة اليوم. أضف دواءً لتبدأ بتنظيم مواعيدك.</p>}
            {sortedSlots.map((s) => <MedCard key={s.key} med={s.med} slot={s} now={now} onTake={() => take(s)} onListen={() => listen(s.med)} />)}
          </section>
        ) : (
          <section id="cabinet-panel" className="section-panel" role="tabpanel" aria-labelledby="cabinet-tab">
            <div className="section-heading"><div><span className="eyebrow">كل أدويتك في مكان واحد</span><h2>جدول أدويتي</h2></div><span className="count-badge">{meds.length} دواء</span></div>
            {!meds.length && <p className="empty-state">الخزانة فارغة. أضف دواءك الأول للبدء.</p>}
            {meds.map((m) => <MedCard key={m.id} med={m} now={now} onListen={() => listen(m)}
              onEdit={() => setEditing(m)} onDelete={() => setDeleteTarget(m)} onRefill={() => openRefill(m)} />)}
          </section>
        )}
      </main>
      <button className="btn primary add-button" onClick={() => setEditing('new')}><Plus />إضافة دواء جديد</button>
      {editing && <AddMedModal med={editing === 'new' ? null : editing} onSave={save} onClose={() => setEditing(null)} />}
      {deleteTarget && <div className="dialog-backdrop">
        <section className="action-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-title" aria-describedby="delete-description">
          <div className="dialog-icon delete-icon"><Trash2 size={28} /></div>
          <h2 id="delete-title">تأكيد حذف الدواء</h2>
          <p id="delete-description">هل أنت متأكد من حذف دواء <strong>{deleteTarget.name}</strong>؟ لا يمكن التراجع عن هذا الإجراء.</p>
          <div className="dialog-actions">
            <button className="btn confirm-danger" onClick={remove}><Trash2 />نعم، احذف الدواء</button>
            <button className="btn ghost" onClick={() => setDeleteTarget(null)}><X />إلغاء</button>
          </div>
        </section>
      </div>}
      {refillTarget && <div className="dialog-backdrop">
        <form className="action-dialog refill-dialog" onSubmit={refill} role="dialog" aria-modal="true" aria-labelledby="refill-title">
          <div className="dialog-heading">
            <div className="dialog-icon refill-icon"><PackagePlus size={28} /></div>
            <div><span className="eyebrow">تحديث كمية الدواء</span><h2 id="refill-title">إعادة تعبئة {refillTarget.name}</h2></div>
          </div>
          <p className="dialog-description">اكتب عدد الحبات الموجود في العلبة الجديدة. ستُضاف الكمية إلى الحبات المتبقية حالياً ({refillTarget.pills} حبة).</p>
          <label className="refill-label" htmlFor="refill-count">عدد الحبات في العلبة الجديدة</label>
          <div className="refill-input-wrap"><input id="refill-count" className="field" type="number" min="0.25" step="0.25" inputMode="decimal"
            value={refillCount} onChange={(e) => { setRefillCount(e.target.value); setRefillError('') }} autoFocus required /><span>حبة</span></div>
          {refillError && <p className="refill-error" role="alert">{refillError}</p>}
          <div className="dialog-actions">
            <button className="btn primary" type="submit"><PackagePlus />حفظ وإضافة الحبات</button>
            <button className="btn ghost" type="button" onClick={() => setRefillTarget(null)}><X />إلغاء</button>
          </div>
        </form>
      </div>}
      {alarm && <AlarmModal slot={alarm} onTake={() => take(alarm)}
        onRepeat={() => { audio.stopAll(); audio.speakArabic(message(alarm.med)) }}
        onSnooze={() => { audio.stopAll(); setSnooze({ ...snooze, [alarm.key]: Date.now() + 600000 }) }} />}
    </div>
  )
}
