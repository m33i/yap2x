const MIC = '<span class="x-button-slot"><svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></g></svg></span>';
let recorder, target;

function insert(ta, text) {
  if (!ta?.isConnected || !text) return;
  ta.focus();
  // execCommand fires a real input event, so X's React state (and the Post button) updates.
  document.execCommand('insertText', false, (/\S$/.test(ta.value.slice(0, ta.selectionStart)) ? ' ' : '') + text);
}

// Chrome records webm, which some APIs (Cohere) reject. 16 kHz mono WAV is accepted everywhere.
async function toWav(blob) {
  const rate = 16000;
  const decoded = await new OfflineAudioContext(1, 1, rate).decodeAudioData(await blob.arrayBuffer());
  const ctx = new OfflineAudioContext(1, Math.ceil(decoded.duration * rate), rate);
  const src = ctx.createBufferSource();
  src.buffer = decoded;
  src.connect(ctx.destination);
  src.start();
  const pcm = (await ctx.startRendering()).getChannelData(0);
  const view = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + pcm.length * 2, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true); // fmt chunk size
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  text(36, 'data');
  view.setUint32(40, pcm.length * 2, true);
  pcm.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 0x7fff, true));
  return new Blob([view], { type: 'audio/wav' });
}

const STALE = 'yap2x: the extension was updated, reload this page (F5).';

async function toggle(btn, ta) {
  if (btn.dataset.state === 'busy') return;
  if (recorder) return recorder.stop();
  if (!chrome.runtime?.id) return alert(STALE);
  target = ta;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    return alert(`yap2x: no microphone (${e.message})`);
  }
  const chunks = [];
  recorder = new MediaRecorder(stream);
  recorder.ondataavailable = (e) => chunks.push(e.data);
  recorder.onstop = async () => {
    stream.getTracks().forEach((t) => t.stop());
    recorder = undefined;
    btn.dataset.state = 'busy';
    try {
      const wav = await toWav(new Blob(chunks));
      const audio = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(wav);
      });
      const r = await chrome.runtime.sendMessage({ audio });
      if (r?.error) throw new Error(r.error);
      insert(target, r?.text);
    } catch (e) {
      // After an extension update the old script is orphaned: chrome.runtime is gone or its context is invalidated.
      const stale = !chrome.runtime?.id || /context invalidated/i.test(e.message);
      alert(stale ? STALE : `yap2x: ${e.message}`);
    } finally {
      btn.dataset.state = '';
    }
  };
  recorder.start();
  btn.dataset.state = 'recording';
}

// Same markup classes as X's own icon tooltips, so X's CSS gives it the identical look.
const TIP_LABELS = { '': 'Dictate', recording: 'Stop dictation', busy: 'Transcribing…' };
let tip, tipTimer;

function showTip(btn) {
  hideTip();
  tipTimer = setTimeout(() => {
    tip = document.createElement('div');
    tip.className = 'yap2x-tip rounded-[14px] bg-(--x-tooltip-bg) text-(--x-tooltip-fg) px-3 py-1.5 text-subtext2';
    tip.textContent = TIP_LABELS[btn.dataset.state ?? ''];
    document.body.append(tip);
    const b = btn.getBoundingClientRect();
    tip.style.left = `${b.left + b.width / 2 - tip.offsetWidth / 2 + scrollX}px`;
    tip.style.top = `${b.top - tip.offsetHeight - 8 + scrollY}px`;
  }, 500);
}

function hideTip() {
  clearTimeout(tipTimer);
  tip?.remove();
  tip = undefined;
}

// Every X composer (home, modal, quote, reply) is a [data-composer] with a <textarea>. Post/Reply is
// its last button with a text label (icon buttons have none). The mic goes right before it.
function addButtons() {
  for (const root of document.querySelectorAll('[data-composer]')) {
    const ta = root.querySelector('textarea');
    if (!ta || root.querySelector('.yap2x')) continue;
    const submit = [...root.querySelectorAll('button')].reverse().find((b) => b.textContent.trim());
    if (!submit) continue;
    const sample = root.querySelector('button[data-slot="xds-button"] svg')?.closest('button');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `${sample?.className ?? ''} yap2x`;
    btn.ariaLabel = 'Dictate';
    btn.innerHTML = MIC;
    btn.addEventListener('mousedown', (e) => e.preventDefault()); // keep the caret in the textarea
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      hideTip();
      toggle(btn, ta);
    });
    btn.addEventListener('mouseenter', () => showTip(btn));
    btn.addEventListener('mouseleave', hideTip);
    submit.before(btn);
  }
}

new MutationObserver(addButtons).observe(document.documentElement, { childList: true, subtree: true });
addButtons();
