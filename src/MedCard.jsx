import { Volume2, Check, Pencil, Trash2, PackagePlus, Clock3, CalendarClock, Pill } from 'lucide-react'
import { time12, daysLeft, durationLeft } from './meds'

const styles = {
  taken: ['med-card-taken', 'تم أخذ الجرعة'],
  due: ['med-card-due', 'حان موعدها الآن'],
  upcoming: ['med-card-upcoming', 'موعد قادم'],
}

export default function MedCard({ med, slot, now, onListen, onTake, onEdit, onDelete, onRefill }) {
  const [style, label] = slot ? styles[slot.status] : ['med-card-cabinet']
  const days = daysLeft(med), left = durationLeft(med, now)
  return (
    <article className={`med-card ${style}`}>
      {slot && <p className="dose-status"><Clock3 size={21} />{time12(slot.time)} <span className="status-divider">·</span> {label}</p>}
      <div className="med-card-title"><span className="med-icon"><Pill size={24} /></span><h3>{med.name}</h3></div>
      <p className="dose-copy">الجرعة: <strong>{med.dose} حبة</strong></p>
      {!slot && <div className="med-details">
        <p><CalendarClock size={19} /><span>المواعيد: <strong>{med.times.map(time12).join('، ')}</strong></span></p>
        <p><Pill size={19} /><span>المتبقي: <strong>{med.pills} حبة</strong></span></p>
        <span className={`stock-badge ${days < 3 ? 'stock-low' : 'stock-ok'}`}>
          {days > 0 ? `تكفي لمدة ${days} ${days === 1 ? 'يوم' : 'أيام'}` : 'لا تكفي ليوم كامل'}
        </span>
        {left !== null && <p className="duration-note">{left ? `باقي من مدة العلاج: ${left} يوم` : 'انتهت مدة العلاج'}</p>}
      </div>}
      {!slot && days < 3 && left !== 0 && <p className="stock-warning" role="status">
        {med.pills > 0 ? 'تنبيه: الدواء قرب يخلص' : 'تنبيه: الدواء خلص، أعد تعبئة العلبة'}</p>}
      <div className="med-actions">
        {slot?.status === 'due' && <button className="btn primary" onClick={onTake}><Check />تم أخذ الجرعة</button>}
        {/* <button className="btn ghost" onClick={onListen}><Volume2 />استماع 🔊</button> */}
        {!slot && <>
          <button className="btn ghost" onClick={onRefill}><PackagePlus />إعادة تعبئة العلبة</button>
          <button className="btn ghost" onClick={onEdit}><Pencil />تعديل</button>
          <button className="btn danger" onClick={onDelete}><Trash2 />حذف</button>
        </>}
      </div>
    </article>
  )
}
