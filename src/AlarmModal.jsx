import { BellRing, Check, Volume2, Clock } from 'lucide-react'

export default function AlarmModal({ slot, onTake, onRepeat, onSnooze }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 grid place-items-center p-4 overflow-y-auto">
      <div role="alertdialog" aria-modal="true" aria-labelledby="alarm-title"
        className="alarm-dialog w-full max-w-lg rounded-3xl bg-white p-6 text-center space-y-4">
        <BellRing size={72} className="mx-auto text-amber-600 motion-safe:animate-bounce" />
        <h2 id="alarm-title" className="text-3xl font-extrabold">حان موعد الدواء</h2>
        <p className="text-4xl font-extrabold text-teal-800 break-words">{slot.med.name}</p>
        <p className="text-2xl">الجرعة: {slot.med.dose} حبة</p>
        <button autoFocus className="btn primary w-full text-2xl" onClick={onTake}><Check />أخذت الدواء الآن </button>
        {/* <button className="btn ghost w-full text-xl" onClick={onRepeat}><Volume2 />إعادة قراءة التنبيه 🔊</button> */}
        <button className="btn ghost w-full text-xl" onClick={onSnooze}><Clock />تأجيل 10 دقائق ⏰</button>
      </div>
    </div>
  )
}
