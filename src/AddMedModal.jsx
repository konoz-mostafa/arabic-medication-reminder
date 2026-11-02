import { useState } from 'react'
import { Plus, Trash2, Save, X, Pill } from 'lucide-react'

export default function AddMedModal({ med, onSave, onClose }) {
  const [f, setF] = useState({
    name: med?.name ?? '', dose: med?.dose ?? 1, pills: med?.pills ?? 20,
    times: med?.times ?? ['08:00'], duration: med?.duration ?? '',
  })
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  function submit(e) {
    e.preventDefault()
    const times = [...new Set(f.times.filter(Boolean))].sort()
    const dose = Number(f.dose), pills = Number(f.pills), duration = f.duration ? Number(f.duration) : null
    if (!f.name.trim() || !times.length) return setError('اكتب اسم الدواء وحدد موعداً واحداً على الأقل.')
    if (!Number.isFinite(dose) || dose <= 0 || !Number.isFinite(pills) || pills < 0 || (duration !== null && duration < 1))
      return setError('تأكد من إدخال جرعة صحيحة وعدد حبات أو مدة علاج مناسبة.')
    onSave({ name: f.name.trim(), dose, pills, times, duration })
  }
  const input = (k, label, props) => (
    <label className="block font-extrabold">{label}
      <input className="field mt-1" value={f[k]} onChange={set(k)} {...props} />
    </label>
  )
  return (
    <div className="fixed inset-0 z-40 bg-slate-900/60 overflow-y-auto p-3">
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="med-form-title" className="med-form mx-auto max-w-lg rounded-3xl bg-white p-5 space-y-4">
        <div className="modal-heading"><span className="med-icon"><Pill size={25} /></span><div><span className="eyebrow">خزانة أدويتي</span><h2 id="med-form-title">{med ? 'تعديل الدواء' : 'إضافة دواء جديد'}</h2></div>
          <button type="button" className="icon-button" aria-label="إغلاق النافذة" onClick={onClose}><X />إغلاق</button>
        </div>
        {input('name', '١. اسم الدواء', { placeholder: 'مثال: بنادول', required: true })}
        {input('dose', '٢. الجرعة في المرة الواحدة (حبة)', { type: 'number', min: 0.25, step: 0.25, required: true })}
        {input('pills', med ? '٣. عدد الحبات المتبقية' : '٣. عدد الحبات في العلبة أو الشريط', { type: 'number', min: 0, step: 0.25, required: true })}
        <fieldset className="space-y-2">
          <legend className="font-extrabold">٤. مواعيد الدواء كل يوم</legend>
          {f.times.map((t, i) => (
            <div key={i} className="flex gap-2">
              <input type="time" required aria-label={`الموعد ${i + 1}`} className="field time-field" value={t}
                onChange={(e) => setF({ ...f, times: f.times.map((x, j) => (j === i ? e.target.value : x)) })} />
              {f.times.length > 1 && <button type="button" className="btn danger"
                onClick={() => setF({ ...f, times: f.times.filter((_, j) => j !== i) })}><Trash2 />حذف</button>}
            </div>
          ))}
          <button type="button" className="btn ghost" onClick={() => setF({ ...f, times: [...f.times, '20:00'] })}><Plus />إضافة موعد آخر</button>
        </fieldset>
        {input('duration', '٥. مدة العلاج بالأيام (اختياري)', { type: 'number', min: 1, step: 1, placeholder: 'اتركها فارغة للاستمرار' })}
        {error && <p role="alert" className="text-red-800 font-extrabold">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <button className="btn primary flex-1"><Save />حفظ الدواء</button>
          <button type="button" className="btn ghost" onClick={onClose}><X />إلغاء</button>
        </div>
      </form>
    </div>
  )
}
