let ctx, timer
let oscillators = []

// المتصفح يمنع الصوت قبل أول لمسة من المستخدم
export function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx ||= new AC()
  if (ctx.state === 'suspended') ctx.resume()
}

export function playChime() {
  unlockAudio()
  if (!ctx) return
  ;[659, 784, 988, 784, 988].forEach((freq, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.28
    o.frequency.value = freq
    g.gain.setValueAtTime(0.001, t)
    g.gain.exponentialRampToValueAtTime(0.4, t + 0.03)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.5)
    o.connect(g).connect(ctx.destination)
    o.start(t); o.stop(t + 0.55)
    oscillators.push(o)
    o.onended = () => (oscillators = oscillators.filter((x) => x !== o))
  })
}

window.speechSynthesis?.getVoices() // بدء تحميل الأصوات مبكراً

export function speakArabic(text) {
  const synth = window.speechSynthesis
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return playChime()
  const arabic = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith('ar'))
  if (!arabic.length) return playChime()
  try {
    synth.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.voice = arabic.find((v) => /ar[-_](SA|EG)/i.test(v.lang)) || arabic[0]
    u.lang = u.voice.lang
    u.rate = 0.85
    u.onerror = (e) => !['canceled', 'interrupted'].includes(e.error) && playChime()
    synth.speak(u)
  } catch { playChime() }
}

export function stopAll() {
  clearTimeout(timer)
  window.speechSynthesis?.cancel()
  oscillators.forEach((o) => o.stop())
  oscillators = []
}

export function chimeThenSpeak(text, voiceOn) {
  stopAll()
  playChime()
  if (voiceOn) timer = setTimeout(() => speakArabic(text), 1700)
}

export async function requestPermission() {
  if (!('Notification' in window)) return 'unsupported'
  return Notification.requestPermission()
}

export function notify(title, body, tag) {
  try {
    if (window.Notification?.permission === 'granted')
      new Notification(title, { body, tag, lang: 'ar', dir: 'rtl', requireInteraction: true })
  } catch { /* بعض متصفحات الهاتف لا تدعم هذه الطريقة */ }
}
