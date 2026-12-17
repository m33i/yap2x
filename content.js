const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
let recorder, target;

function editorFor(bar) {
  for (let el = bar; el; el = el.parentElement) {
    const eds = [...el.querySelectorAll('[role="textbox"][contenteditable="true"]')];
    if (eds.length) return eds.find((e) => e.contains(document.activeElement)) ?? eds[0];
  }
}

function insert(ed, text) {
  if (!ed?.isConnected || !text) return;
  ed.focus();
  // execCommand goes through X's own editor, so its state (and the Post button) updates.
  document.execCommand('insertText', false, (/\S$/.test(ed.innerText) ? ' ' : '') + text);
}

async function toggle(btn, bar) {
  if (btn.dataset.state === 'busy') return;
  if (!recorder) {
    target = editorFor(bar);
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
      const audio = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(new Blob(chunks, { type: 'audio/webm' }));
      });
      const r = await chrome.runtime.sendMessage({ audio }).catch((e) => ({ error: e.message }));
      btn.dataset.state = '';
      if (r.error) return alert(`yap2x: ${r.error}`);
      insert(target, r.text);
    };
    recorder.start();
    btn.dataset.state = 'recording';
    return;
  }
  recorder.stop();
}

function addButtons() {
  for (const bar of document.querySelectorAll('[data-testid="toolBar"]')) {
    if (bar.querySelector('.yap2x')) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'yap2x';
    btn.title = 'Dictate';
    btn.innerHTML = MIC;
    btn.addEventListener('mousedown', (e) => e.preventDefault()); // keep the caret in the editor
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggle(btn, bar);
    });
    // Sit right before the Post button, the one element that is always visible.
    let anchor = bar.querySelector('[data-testid^="tweetButton"]');
    while (anchor && anchor.parentElement !== bar && anchor.parentElement.childElementCount === 1) anchor = anchor.parentElement;
    anchor ? anchor.before(btn) : bar.append(btn);
  }
}

new MutationObserver(addButtons).observe(document.documentElement, { childList: true, subtree: true });
addButtons();
