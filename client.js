// Must equal the Loader row name in cordis.patch.yml (the package name): the
// browser module system only hands a row's factory to a registration with that id.
window.__ModuleLoader__.load({
  id: 'dsh-scan-reader',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useRef, useState } = React;

    const css = `
      .scan-reader-nav,.scan-reader__panel{--sr-bg:var(--dsw-alias-bg-base,Canvas);--sr-fg:var(--dsw-alias-label-primary,CanvasText);--sr-muted:var(--dsw-alias-label-secondary,GrayText);--sr-line:var(--dsw-alias-border-l2,#8895a866);--sr-hover:var(--dsw-alias-interactive-bg-hover,#8895a822);--sr-accent:var(--dsw-alias-state-business-primary,#2468cd);color:var(--sr-fg);font:inherit}
      .scan-reader__button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:30px;border:1px solid var(--sr-line);border-radius:8px;padding:4px 10px;background:transparent;color:inherit;font:inherit;font-size:13px;cursor:pointer}
      .scan-reader__button:hover,.scan-reader__button[aria-pressed=true]{background:var(--sr-hover)}
      .scan-reader__button:disabled{opacity:.55;cursor:default}
      .scan-reader__button:focus-visible,.scan-reader__chunk:focus-visible{outline:2px solid var(--sr-accent);outline-offset:2px}
      .scan-reader__panel{box-sizing:border-box;display:flex;flex-direction:column;width:100%;height:100%;min-height:0;max-height:calc(100dvh - 64px);background:var(--sr-bg);overflow:hidden}
      .scan-reader__head{display:grid;gap:5px;flex:none;padding:6px 8px;border-bottom:1px solid var(--sr-line)}
      .scan-reader__row{display:flex;align-items:center;gap:6px 8px;flex-wrap:wrap}.scan-reader__title{font-weight:650;font-size:14px;margin-inline-end:auto}
      .scan-reader__toolbar{display:flex;align-items:center;gap:4px 10px;flex-wrap:wrap;min-width:0}
      .scan-reader__toolbar .scan-reader__row,.scan-reader__head>.scan-reader__row{gap:4px}
      .scan-reader__head .scan-reader__button{min-height:27px;padding:2px 7px;font-size:12px}
      .scan-reader__page-number{font-size:12px;white-space:nowrap;font-variant-numeric:tabular-nums}
      .scan-reader__voices{min-width:0;max-width:100%;max-height:38dvh;overflow:auto;font-size:13px}.scan-reader__voices summary{cursor:pointer;overflow-wrap:anywhere;padding:4px 0}.scan-reader__voice-groups{padding-inline-start:10px}.scan-reader__voice-list{display:grid;gap:5px;padding:4px 1px 6px}.scan-reader__voice-list .scan-reader__button{justify-content:start;text-align:start;min-width:0;overflow-wrap:anywhere}
      .scan-reader__status{font-size:12px;line-height:1.5;color:var(--sr-muted);overflow-wrap:anywhere}.scan-reader__status[data-tone=error]{color:var(--dsw-alias-state-error-primary,#b42318)}
      .scan-reader__speech-row{display:grid;grid-template-columns:minmax(0,max-content) minmax(0,1fr);align-items:center;min-width:0}
      .scan-reader__speech-status{min-width:0;line-height:18px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:end}.scan-reader__speech-status:not(:empty){padding-inline-start:8px}
      .scan-reader__cache{min-width:0;max-width:100%;font-size:12px}.scan-reader__cache>summary{width:fit-content;max-width:100%;box-sizing:border-box;padding:3px 7px;border:1px solid var(--sr-line);border-radius:8px;cursor:pointer;overflow-wrap:anywhere}.scan-reader__cache>summary:hover,.scan-reader__cache[open]>summary{background:var(--sr-hover)}.scan-reader__cache-options{display:grid;gap:6px;padding:7px;margin-block-start:4px;border:1px solid var(--sr-line);border-radius:8px}.scan-reader__cache-count{color:var(--sr-muted);font-variant-numeric:tabular-nums}
      .scan-reader__body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:8px}
      .scan-reader__body[data-view=image]{padding:0}
      .scan-reader__empty{display:grid;justify-items:center;gap:8px;border:1px dashed var(--sr-line);border-radius:12px;padding:28px 12px;color:var(--sr-muted);text-align:center;font-size:12px}.scan-reader__empty strong{font-size:14px;color:var(--sr-fg)}
      .scan-reader__image-wrap{position:relative;width:100%;margin-inline:auto}.scan-reader__preview{display:block;width:100%;height:auto}
      .scan-reader__sentence{display:contents}
      .scan-reader__box{box-sizing:border-box;position:absolute;padding:0;border:1px solid #2e73df99;background:#3578e514;border-radius:4px;cursor:pointer}
      .scan-reader__image-wrap[data-marks=false] .scan-reader__box{border-color:transparent;background:transparent}
      .scan-reader__image-wrap .scan-reader__sentence:has(> .scan-reader__box:is(:hover,:focus-visible)) > .scan-reader__box,
      .scan-reader__image-wrap .scan-reader__box.active{border-color:#2e73df;background:#3578e540;outline:1px solid #2e73df;outline-offset:0}
      .scan-reader__text{display:grid;gap:6px}.scan-reader__chunk{border:1px solid var(--sr-line);border-radius:8px;padding:9px 10px;background:transparent;color:inherit;font:inherit;line-height:1.55;text-align:start;overflow-wrap:anywhere;cursor:pointer}.scan-reader__chunk:hover,.scan-reader__chunk.active{background:var(--sr-hover)}.scan-reader__chunk.active{border-color:var(--sr-accent)}
      .scan-reader__history{display:grid;gap:8px}.scan-reader__history-card{min-width:0;border:1px solid var(--sr-line);border-radius:10px;padding:10px;display:grid;gap:7px}.scan-reader__history-card strong{overflow-wrap:anywhere;font-size:14px}.scan-reader__history-meta{color:var(--sr-muted);font-size:12px}.scan-reader__history-card input{box-sizing:border-box;min-width:0;width:100%;padding:6px 8px;color:inherit;background:var(--sr-bg);border:1px solid var(--sr-line);border-radius:6px;font:inherit}
      .scan-reader__history-heading{display:flex;align-items:center;gap:10px;min-width:0}.scan-reader__history-info{min-width:0;display:grid;gap:3px}.scan-reader__thumbnail{box-sizing:border-box;flex:none;width:64px;height:72px;display:grid;place-items:center;padding:3px;border:1px solid var(--sr-line);border-radius:7px;background:var(--sr-hover);color:var(--sr-muted);font:inherit;font-size:11px;cursor:pointer;overflow:hidden}.scan-reader__thumbnail img{display:block;width:100%;height:100%;min-height:0;object-fit:contain}.scan-reader__thumbnail:focus-visible{outline:2px solid var(--sr-accent);outline-offset:2px}.scan-reader__thumbnail:disabled{cursor:default}
      .scan-reader__share{flex:1 1 100%;min-width:0;font-size:12px}.scan-reader__share>summary{width:fit-content;max-width:100%;box-sizing:border-box;padding:3px 7px;border:1px solid var(--sr-line);border-radius:8px;cursor:pointer}.scan-reader__share>summary:hover,.scan-reader__share[open]>summary{background:var(--sr-hover)}.scan-reader__share-options{display:grid;gap:6px;padding:7px;margin-block-start:4px;border:1px solid var(--sr-line);border-radius:8px}.scan-reader__share-options input{box-sizing:border-box;min-width:0;width:100%;padding:5px 8px;color:inherit;background:var(--sr-bg);border:1px solid var(--sr-line);border-radius:6px;font:inherit}.scan-reader__share-link{box-sizing:border-box;min-width:0;flex:1 1 160px;padding:5px 8px;color:inherit;background:var(--sr-bg);border:1px solid var(--sr-line);border-radius:6px;font:inherit;font-size:12px}
    `;

    function splitText(text) {
      return text.split(/(?<=[。！？；])|(?<=[.!?;])\s+|\r?\n/).map((part) => part.trim()).filter(Boolean);
    }

    function hasBox({ x, y, w, h }) {
      return [x, y, w, h].every(Number.isFinite) && x >= 0 && y >= 0 && x < 1 && y < 1 && w > 0 && h > 0;
    }

    function sentenceBoxes(item) {
      return (Array.isArray(item.boxes) ? item.boxes : [item]).filter((box) => box && hasBox(box));
    }

    const han = /\p{Script=Han}/u;
    function isMarkedPinyinLine(text) {
      const normalized = text.normalize('NFD');
      return /[\u0300\u0301\u0304\u030c]/u.test(normalized) && /^[a-z\u0300\u0301\u0304\u0308\u030c\s.,!?;:'’·，。！？；、-]+$/iu.test(normalized);
    }

    function spokenText({ text }) {
      return han.test(text) ? text.split(/\r?\n/).filter((line) => !isMarkedPinyinLine(line)).join('\n').trim() : text;
    }

    const TAB_ID = 'dsh-scan-reader/tab';
    const TAB_KIND = 'scan-reader';
    const VOICES = [
      { id: 'zh-CN-XiaoxiaoNeural', label: '晓晓 · 普通话女声' },
      { id: 'zh-CN-YunxiNeural', label: '云希 · 普通话男声' },
      { id: 'zh-CN-YunyangNeural', label: '云扬 · 普通话男声' },
      { id: 'en-US-JennyNeural', label: 'Jenny · 美式英语女声' },
      { id: 'local', label: '本机语音 · 自动匹配' }
    ];
    const VOICE_KEY = 'dsh-scan-reader.voice';
    const LOCAL_VOICE_PREFIX = 'local:';
    const RATE_KEY = 'dsh-scan-reader.rate';
    const AUTO_AUDIO_KEY = 'dsh-scan-reader.auto-audio';
    const AUDIO_BUDGET = 100 * 1024 * 1024;
    const AUDIO_CONCURRENCY_KEY = 'dsh-scan-reader.audio-concurrency';
    const AUDIO_CONCURRENCY_OPTIONS = Array.from({ length: 10 }, (_, i) => i + 1);
    const DEFAULT_AUDIO_CONCURRENCY = 3;
    const RATES = [0.5, 0.65, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];

    function localVoiceOptions(synthesis = window.speechSynthesis) {
      const options = new Map();
      for (const voice of synthesis?.getVoices() ?? []) {
        if (!voice.localService) continue;
        const id = LOCAL_VOICE_PREFIX + JSON.stringify([voice.voiceURI, voice.name, voice.lang]);
        options.set(id, { id, label: `${voice.name} · ${voice.lang}`, voice });
      }
      return [...options.values()];
    }

    function initialAudioConcurrency() {
      try {
        const saved = Number(window.localStorage.getItem(AUDIO_CONCURRENCY_KEY));
        if (AUDIO_CONCURRENCY_OPTIONS.includes(saved)) return saved;
      } catch {}
      return DEFAULT_AUDIO_CONCURRENCY;
    }

    function initialRate() {
      try {
        const saved = Number(window.localStorage.getItem(RATE_KEY));
        if (RATES.includes(saved)) return saved;
      } catch {}
      return 1;
    }

    function initialVoice() {
      try {
        const saved = window.localStorage.getItem(VOICE_KEY);
        if (saved?.startsWith(LOCAL_VOICE_PREFIX) || VOICES.some(({ id }) => id === saved)) return saved;
        if (saved?.startsWith('api:')) return 'local';
      } catch {}
      return VOICES[0].id;
    }

    async function historyRequest(mode, operation, storeName = 'pages') {
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open('dsh-scan-reader', 2);
        request.onupgradeneeded = (event) => {
          if (event.oldVersion < 1) request.result.createObjectStore('pages', { keyPath: 'id' });
          request.result.createObjectStore('audio', { keyPath: 'id' });
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      try {
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(storeName, mode);
          const request = operation(tx.objectStore(storeName));
          tx.oncomplete = () => resolve(request.result);
          tx.onabort = () => reject(tx.error || request.error || new Error('记录操作未完成'));
        });
      } finally { db.close(); }
    }

    const historyStore = {
      list: () => historyRequest('readonly', (store) => store.getAll()),
      save: (page) => historyRequest('readwrite', (store) => store.put(page)),
      remove: (id) => historyRequest('readwrite', (store) => {
        store.delete(id);
        return true;
      }),
    };

    const audioKey = (voice, text) => JSON.stringify(['edge', voice, text]);
    const cacheableTexts = (items) => [...new Set(items.filter((item) => item.kind !== 'pinyin').map(spokenText).filter((text) => /[\p{L}\p{N}]/u.test(text)))];
    const audioCacheListeners = new Set();
    let audioCacheRevision = 0;
    const subscribeAudioCache = (listener) => { audioCacheListeners.add(listener); return () => audioCacheListeners.delete(listener); };
    const getAudioCacheRevision = () => audioCacheRevision;

    async function countCachedAudio(voice, texts) {
      if (!texts.length) return 0;
      const requests = await historyRequest('readonly', (store) => ({ result: texts.map((text) => store.getKey(audioKey(voice, text))) }), 'audio');
      return requests.filter((request) => request.result !== undefined).length;
    }

    async function requestAudio(voice, text, signal) {
      const response = await fetch('/dsh-tts/preview', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ provider: 'edge', voice, text }),
        signal: AbortSignal.any([signal, AbortSignal.timeout(60000)])
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        const detail = String(payload?.error?.message || '');
        if (response.status === 429 || /\b429\b|rate.?limit|too many requests|限流/i.test(detail)) throw new Error('TTS 请求被限流，可降低并发后重试');
        if (/circuit open|cooldown/i.test(detail)) throw new Error('TTS 暂时处于冷却期，请稍后重试');
        if (/nothing to speak/i.test(detail)) throw new Error('TTS 清理后没有可朗读文字');
        if (/timeout|timed out/i.test(detail)) throw new Error('TTS 合成超时，可降低并发后重试');
        if (response.status === 401 || response.status === 403) throw new Error(`TTS 接口无访问权限（HTTP ${response.status}）`);
        if (/noaudio|no audio|no output file|empty audio/i.test(detail)) throw new Error('Edge TTS 没有生成音频');
        throw new Error(`TTS 接口失败（HTTP ${response.status}）`);
      }
      const result = await response.json();
      if (!result.ok || !/^audio\/(?:mpeg|wav|x-wav|ogg|mp4|aac|webm)$/i.test(result.mime) || !result.audioBase64) throw new Error('TTS 未返回可播放的音频');
      return new Blob([Uint8Array.from(atob(result.audioBase64), (char) => char.charCodeAt(0))], { type: result.mime });
    }

    async function cachedAudio(id) {
      try { return (await historyRequest('readonly', (store) => store.get(id), 'audio'))?.blob; }
      catch { return undefined; }
    }

    async function saveAudio(id, blob) {
      if (blob.size > AUDIO_BUDGET) throw new Error('Audio exceeds storage budget');
      await historyRequest('readwrite', (store) => {
        const request = store.getAll();
        request.onsuccess = () => {
          const rows = request.result.filter((row) => row.id !== id).sort((a, b) => a.savedAt - b.savedAt);
          let total = rows.reduce((size, row) => size + row.blob.size, blob.size);
          for (const row of rows) {
            if (total <= AUDIO_BUDGET) break;
            store.delete(row.id);
            total -= row.blob.size;
          }
          store.put({ id, blob, savedAt: Date.now() });
        };
        return request;
      }, 'audio');
      audioCacheRevision++;
      for (const listener of audioCacheListeners) listener();
    }

    const blobToDataUrl = (blob) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });

    // A shared page is one HTML file with the image, sentences and
    // pre-synthesized audio inlined, so it needs no DSH and opens in WeChat.
    const SHARE_CSS = `
      :root{color-scheme:light dark;--fg:#1b1f24;--bg:#fff;--muted:#667085;--line:#d0d5dd;--accent:#2468cd;--hover:#f2f4f7}
      @media (prefers-color-scheme:dark){:root{--fg:#e4e7ec;--bg:#111;--muted:#98a2b3;--line:#344054;--hover:#1d2939}}
      *{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
      body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue",Arial,sans-serif}
      header{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line);padding:8px 10px}
      h1{font-size:16px;margin:0 0 6px;overflow-wrap:anywhere}
      nav{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
      button,select{font:inherit;font-size:14px;color:inherit;background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:6px 10px;-webkit-tap-highlight-color:transparent;touch-action:manipulation;cursor:pointer}
      button[aria-pressed=true]{border-color:var(--accent)}button:disabled{opacity:.5}
      #sr-status{min-height:1.4em;font-size:13px;color:var(--muted);margin-top:6px;overflow-wrap:anywhere}
      main{padding:8px 10px 24px}
      #sr-image{position:relative;max-width:900px;margin:0 auto}#sr-image img{display:block;width:100%;height:auto}
      .sr-box{position:absolute;padding:0;border:1px solid #2e73df99;background:#3578e514;border-radius:4px}
      main[data-marks=false] .sr-box{border-color:transparent;background:transparent}
      .sr-box.sr-active,.sr-box:active{border-color:#2e73df;background:#3578e540}
      #sr-text{display:grid;gap:8px;max-width:900px;margin:0 auto}
      .sr-chunk{text-align:left;line-height:1.6;padding:10px 12px;overflow-wrap:anywhere}.sr-chunk.sr-active{border-color:var(--accent);background:var(--hover)}
      main[data-view=text] #sr-image{display:none}main[data-view=image] #sr-text{display:none}
      footer{max-width:900px;margin:16px auto 0;padding:0 10px;font-size:12px;color:var(--muted)}
    `;

    // Serialized with toString() into the shared page, so it must only use
    // its own locals and browser globals, never anything from this module.
    function shareRuntime() {
      const data = JSON.parse(document.getElementById('sr-data').textContent);
      const main = document.getElementById('sr-main');
      const status = document.getElementById('sr-status');
      const audio = new Audio();
      const urls = new Map();
      let active = -1;
      let job = 0;
      let sequence = null;
      const setStatus = (message) => { status.textContent = message; };
      const trackUrl = (text) => {
        if (!urls.has(text)) {
          const [head, base64] = data.audio[text].split(',');
          const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
          urls.set(text, URL.createObjectURL(new Blob([bytes], { type: /data:([^;,]+)/.exec(head)[1] })));
        }
        return urls.get(text);
      };
      const setActive = (index) => {
        active = index;
        for (const element of document.querySelectorAll('.sr-active')) element.classList.remove('sr-active');
        for (const element of document.querySelectorAll('[data-index="' + index + '"]')) element.classList.add('sr-active');
      };
      const stop = () => {
        job++;
        sequence = null;
        audio.pause();
        window.speechSynthesis?.cancel();
        document.getElementById('sr-auto').disabled = false;
        if (active >= 0) setActive(-1);
        setStatus('');
      };
      const speak = (index, current = null) => {
        if (!current) stop();
        const item = data.chunks[index];
        const ticket = ++job;
        const finish = (message = '') => {
          if (ticket !== job) return;
          if (current && sequence === current) {
            const next = current.items[current.position + 1];
            if (next !== undefined) { current.position++; speak(next, current); return; }
            message = message || '本页朗读完毕。';
          }
          stop();
          setStatus(message);
        };
        if (!item.speak) { finish('这一段暂不支持发音。'); return; }
        setActive(index);
        if (data.audio[item.speak]) {
          audio.src = trackUrl(item.speak);
          audio.onended = () => finish();
          audio.onerror = () => finish('音频播放失败，请再点一次。');
          audio.play().catch(() => finish('浏览器未能播放音频，请再点一次。'));
          return;
        }
        const synthesis = window.speechSynthesis;
        if (!synthesis) { finish('这句没有预置音频，当前浏览器也不支持本机语音。'); return; }
        const han = /\p{Script=Han}/u.test(item.speak);
        const utterance = new SpeechSynthesisUtterance(item.speak);
        utterance.voice = synthesis.getVoices().find((voice) => (han ? /^zh/i : /^en/i).test(voice.lang)) || null;
        utterance.lang = utterance.voice?.lang || (han ? 'zh-CN' : 'en-US');
        utterance.onend = () => finish();
        utterance.onerror = () => finish('本机语音未能朗读，请换一个浏览器打开。');
        setStatus('这句没有预置音频，改用本机语音。');
        try { synthesis.speak(utterance); } catch { finish('本机语音未能朗读。'); }
      };

      document.getElementById('sr-auto').onclick = () => {
        stop();
        const items = data.chunks.map((item, index) => item.speak ? index : -1).filter((index) => index >= 0);
        if (!items.length) { setStatus('本页没有可朗读的句子。'); return; }
        sequence = { items, position: 0 };
        document.getElementById('sr-auto').disabled = true;
        speak(items[0], sequence);
      };
      document.getElementById('sr-stop').onclick = stop;
      const view = (name) => {
        main.dataset.view = name;
        document.getElementById('sr-view-image').setAttribute('aria-pressed', String(name === 'image'));
        document.getElementById('sr-view-text').setAttribute('aria-pressed', String(name === 'text'));
      };
      document.getElementById('sr-view-image').onclick = () => view('image');
      document.getElementById('sr-view-text').onclick = () => view('text');
      const marksButton = document.getElementById('sr-marks');
      if (marksButton) marksButton.onclick = () => {
        const next = main.dataset.marks === 'false';
        main.dataset.marks = String(next);
        marksButton.setAttribute('aria-pressed', String(next));
      };

      const wrap = document.getElementById('sr-image');
      const list = document.getElementById('sr-text');
      data.chunks.forEach((item, index) => {
        for (const box of item.boxes) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'sr-box';
          button.dataset.index = index;
          button.title = item.text;
          button.setAttribute('aria-label', '朗读：' + item.text);
          button.style.left = box.x * 100 + '%';
          button.style.top = box.y * 100 + '%';
          button.style.width = Math.min(1 - box.x, box.w) * 100 + '%';
          button.style.height = Math.min(1 - box.y, box.h) * 100 + '%';
          button.onclick = () => speak(index);
          wrap.appendChild(button);
        }
        const chunk = document.createElement('button');
        chunk.type = 'button';
        chunk.className = 'sr-chunk';
        chunk.dataset.index = index;
        chunk.textContent = item.text;
        chunk.onclick = () => speak(index);
        list.appendChild(chunk);
      });
    }

    const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

    function sharePageHtml({ title, image, chunks, audio, voice, missing }) {
      const located = chunks.some((item) => item.boxes.length);
      const payload = JSON.stringify({ chunks, audio }).replace(/</g, '\\u003c');
      return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${escapeHtml(title)}</title>
<style>${SHARE_CSS}</style>
</head>
<body>
<header>
<h1>${escapeHtml(title)}</h1>
<nav>
<button type="button" id="sr-view-image" aria-pressed="${located}">原图</button>
<button type="button" id="sr-view-text" aria-pressed="${!located}">识别文字（${chunks.length}）</button>
${located ? '<button type="button" id="sr-marks" aria-pressed="true">定位框</button>' : ''}
<button type="button" id="sr-auto">自动朗读</button>
<button type="button" id="sr-stop">停止朗读</button>
</nav>
<div id="sr-status" role="status"></div>
</header>
<main id="sr-main" data-view="${located ? 'image' : 'text'}" data-marks="true">
<div id="sr-image"><img src="${image}" alt="点读页面"></div>
<div id="sr-text"></div>
</main>
<footer>点读学习助手导出 · 音色：${escapeHtml(voice)}${missing ? ` · ${missing} 句没有预置音频，改用本机语音` : ''}</footer>
<script type="application/json" id="sr-data">${payload}</script>
<script>(${shareRuntime.toString()})();</script>
</body>
</html>`;
    }

    // GitHub Pages publishing: the token, repo and branch live in localStorage
    // and are only ever sent to api.github.com.
    const SHARE_CONFIG_KEY = 'dsh-scan-reader.share';
    const SHARE_BRANCH = 'pages';
    function initialShareConfig() {
      try {
        const saved = JSON.parse(window.localStorage.getItem(SHARE_CONFIG_KEY) || 'null');
        return { token: typeof saved?.token === 'string' ? saved.token : '', repo: typeof saved?.repo === 'string' ? saved.repo : '', branch: typeof saved?.branch === 'string' && saved.branch ? saved.branch : SHARE_BRANCH };
      } catch { return { token: '', repo: '', branch: SHARE_BRANCH }; }
    }
    const saveShareConfig = (config) => {
      try { window.localStorage.setItem(SHARE_CONFIG_KEY, JSON.stringify(config)); } catch {}
    };
    const base64Utf8 = (text) => {
      const bytes = new TextEncoder().encode(text);
      let binary = '';
      for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return btoa(binary);
    };
    // owner/repo → https://owner.github.io/repo/ ; owner/user.github.io → https://user.github.io/
    function pagesUrl(repo, name) {
      const [owner, project] = repo.split('/').map((part) => part.trim());
      const base = project?.endsWith('.github.io') ? `https://${project}/` : `https://${owner}.github.io/${project}/`;
      return base + encodeURIComponent(name);
    }
    // The page runs under CSP connect-src 'self', so GitHub calls go through the
    // same-origin relay the host half registers at /scan-reader/github (owner
    // only, api.github.com paths only); the token is passed through per request.
    async function githubRequest(config, path, init = {}) {
      // No trailing slash: GitHub answers /repos/{owner}/{repo}/ with 404.
      const apiPath = path.startsWith('https://api.github.com') ? path.slice('https://api.github.com'.length)
        : path.startsWith('https://') ? path : `/repos/${config.repo}${path ? `/${path}` : ''}`;
      let response;
      try {
        response = await fetch('/scan-reader/github', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ token: config.token, method: init.method || 'GET', path: apiPath, body: init.body ?? null }),
          signal: AbortSignal.any([...(init.signal ? [init.signal] : []), AbortSignal.timeout(120000)])
        });
      } catch (error) {
        if (error?.name === 'TimeoutError') throw new Error('连接 GitHub 超时，请稍后重试');
        throw new Error(`无法访问点读助手的转发服务：${error?.message || error}`);
      }
      if (response.status === 204) return null;
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        const detail = String(payload?.message || payload?.error || '');
        if (/not accessible by (?:personal access token|integration)/i.test(detail)) throw new Error('Token 权限不足。请在 GitHub → Settings → Developer settings → Personal access tokens 中编辑该 Token：Repository access 包含这个仓库，且 Contents 为 Read and write');
        throw new Error(detail ? `GitHub：${detail}` : `GitHub 请求失败（HTTP ${response.status}）`);
      }
      return payload;
    }
    const notFound = (error) => /\b404\b|not found/i.test(error?.message || '');
    // Mirrors .github/workflows/pages.yml; written to repositories that do not
    // have it yet so any fresh repository can publish shared pages.
    const SHARE_WORKFLOW = `name: Publish share pages

# Publishes the reader pages shared from the plugin ("分享") so a link can be
# opened in WeChat. Any branch that receives a share/ file is published.
on:
  push:
    paths: ['share/**']
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
        with:
          ref: \${{ github.ref_name }}
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: share
      - id: deployment
        uses: actions/deploy-pages@v4
`;
    // The published branch only has to carry share/; create it from the
    // default branch on first use when it does not exist yet.
    async function ensureShareBranch(config, head) {
      try { await githubRequest(config, `branches/${config.branch}`); return; }
      catch (error) { if (!notFound(error)) throw error; }
      await githubRequest(config, 'git/refs', { method: 'POST', body: JSON.stringify({ ref: `refs/heads/${config.branch}`, sha: head }) });
    }
    // A brand-new repository has no commit yet; the Contents API cannot write
    // to it, so build the first commit (page + workflow) through the Git Data API.
    async function createInitialShareCommit(config, repo, path, name, html) {
      const blob = async (content, encoding) => (await githubRequest(config, 'git/blobs', { method: 'POST', body: JSON.stringify({ content, encoding }) })).sha;
      const files = [
        { path: 'share/.nojekyll', sha: await blob('', 'utf-8') },
        { path, sha: await blob(base64Utf8(html), 'base64') },
        { path: '.github/workflows/pages.yml', sha: await blob(SHARE_WORKFLOW, 'utf-8') }
      ];
      const tree = (await githubRequest(config, 'git/trees', { method: 'POST', body: JSON.stringify({ tree: files.map(({ path: file, sha }) => ({ path: file, mode: '100644', type: 'blob', sha })) }) })).sha;
      const commit = (await githubRequest(config, 'git/commits', { method: 'POST', body: JSON.stringify({ message: `Add shared reader page: ${name}`, tree, parents: [] }) })).sha;
      for (const branch of new Set([repo.default_branch, config.branch])) {
        await githubRequest(config, 'git/refs', { method: 'POST', body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: commit }) });
      }
    }
    // Distinguishes network, token and repository problems before a real upload.
    async function testShareConnection(config) {
      const tail = String(config.token || '').replace(/\s+/g, '').slice(-6);
      const user = await githubRequest(config, 'https://api.github.com/user');
      let repo;
      try { repo = await githubRequest(config, ''); }
      catch (error) {
        if (notFound(error)) throw new Error(`Token 有效（账号 ${user.login}），但看不到仓库 ${config.repo}。请清空输入框后重新粘贴完整 Token 再试；当前输入框里 Token 的尾号是 …${tail || '未知'}`);
        throw error;
      }
      return `已连接 GitHub，账号 ${user.login}；仓库 ${repo.full_name} 写入权限：${repo.permissions?.push ? '有' : '无（请把 Token 的 Contents 设为 Read and write，并确认仓库在 Token 的访问范围内）'}`;
    }
    async function uploadSharePage(config, name, html) {
      // Percent-encode the file name: the relay only accepts ASCII paths.
      const path = `share/${encodeURIComponent(name)}`;
      const repo = await githubRequest(config, '');
      let head;
      try { head = (await githubRequest(config, `git/ref/heads/${repo.default_branch}`)).object.sha; }
      catch (error) {
        if (!notFound(error)) throw error;
        await createInitialShareCommit(config, repo, path, name, html);
        return pagesUrl(config.repo, name);
      }
      await ensureShareBranch(config, head);
      // A fresh repository may lack the publishing workflow; add ours once.
      const workflow = '.github/workflows/pages.yml';
      try { await githubRequest(config, `contents/${workflow}?ref=${encodeURIComponent(config.branch)}`); }
      catch (error) {
        if (!notFound(error)) throw error;
        await githubRequest(config, `contents/${workflow}`, { method: 'PUT', body: JSON.stringify({ message: 'Add Pages workflow for shared reader pages', branch: config.branch, content: base64Utf8(SHARE_WORKFLOW) }) });
      }
      let sha;
      try { sha = (await githubRequest(config, `contents/${path}?ref=${encodeURIComponent(config.branch)}`)).sha; }
      catch (error) { if (!notFound(error)) throw error; }
      await githubRequest(config, `contents/${path}`, { method: 'PUT', body: JSON.stringify({
        message: `Add shared reader page: ${name}`,
        branch: config.branch,
        content: base64Utf8(html),
        ...(sha ? { sha } : {})
      }) });
      return pagesUrl(config.repo, name);
    }

    function HistoryThumbnail({ image, title, disabled, onOpen }) {
      const [src, setSrc] = useState(null);
      useEffect(() => {
        if (!(image instanceof Blob)) { setSrc(null); return; }
        const url = URL.createObjectURL(image);
        setSrc(url);
        return () => URL.revokeObjectURL(url);
      }, [image]);
      return h('button', { type: 'button', className: 'scan-reader__thumbnail', disabled, onClick: onOpen, 'aria-label': `继续点读：${title}` },
        src ? h('img', { src, alt: '', loading: 'lazy', decoding: 'async', onError: () => setSrc(null) }) : '原图'
      );
    }

    function History({ onOpen, button }) {
      const [pages, setPages] = useState(null);
      const [notice, setNotice] = useState('');
      const [edit, setEdit] = useState(null);
      const [pendingDelete, setPendingDelete] = useState(null);
      const [working, setWorking] = useState(false);
      useEffect(() => {
        let current = true;
        historyStore.list().then((items) => {
          if (current) setPages(items.sort((a, b) => b.createdAt - a.createdAt));
        }, (error) => {
          if (current) {
            setNotice(`无法读取本机记录（${error?.name || '存储读取失败'}）。这不表示记录已删除；请先检查浏览器的站点存储设置。`);
            setPages(null);
          }
        });
        return () => { current = false; };
      }, []);
      const update = async (operation, change, message) => {
        setWorking(true);
        setNotice('');
        try { await operation(); setPages(change); setEdit(null); setPendingDelete(null); setNotice(message); }
        catch { setNotice('未能修改本机记录，请重试。'); }
        finally { setWorking(false); }
      };
      return h('section', { className: 'scan-reader__history', 'aria-label': '学习记录' },
        h('div', { className: 'scan-reader__history-meta' }, '保存在当前浏览器；清除站点数据后将丢失。'),
        notice && h('div', { role: 'status' }, notice),
        pages === null ? h('div', { role: 'status' }, '正在加载记录…') : pages.length === 0
          ? h('div', { className: 'scan-reader__empty' }, '暂无学习记录。图片或 PDF 页面识别成功后会自动保存。')
          : pages.map((page) => h('article', { className: 'scan-reader__history-card', key: page.id },
            h('div', { className: 'scan-reader__history-heading' },
              h(HistoryThumbnail, { image: page.image, title: page.title, disabled: working, onOpen: () => onOpen(page) }),
              h('div', { className: 'scan-reader__history-info' },
                h('strong', null, page.title),
                h('div', { className: 'scan-reader__history-meta' }, page.kind === 'pdf'
                  ? `PDF · ${page.total} 页 · 已识别 ${page.recognized.length} 页 · 续读第 ${page.page} 页`
                  : `${new Date(page.createdAt).toLocaleString()} · ${page.chunks.length} 段`)
              )
            ),
            edit?.id === page.id ? h('form', { className: 'scan-reader__row', onSubmit: (event) => {
              event.preventDefault();
              const title = edit.title.trim();
              if (!title || working) return;
              const renamed = { ...page, title };
              update(() => historyStore.save(renamed), (items) => items.map((item) => item.id === page.id ? renamed : item), '已重命名。');
            } },
              h('input', { 'aria-label': '记录名称', value: edit.title, maxLength: 120, onChange: (event) => setEdit({ id: page.id, title: event.target.value }) }),
              button('保存名称', { type: 'submit', disabled: working || !edit.title.trim() }),
              button('取消', { disabled: working, onClick: () => setEdit(null) })
            ) : pendingDelete === page.id ? h('div', { className: 'scan-reader__row' },
              h('span', null, '删除这条记录？原始文件不受影响。'),
              button('确认删除', { disabled: working, onClick: () => update(() => historyStore.remove(page.id), (items) => items.filter((item) => item.id !== page.id), '已删除。') }),
              button('取消', { disabled: working, onClick: () => setPendingDelete(null) })
            ) : h('div', { className: 'scan-reader__row' },
              button('继续点读', { disabled: working, onClick: () => onOpen(page) }),
              button('重命名', { disabled: working, onClick: () => { setPendingDelete(null); setEdit({ id: page.id, title: page.title }); } }),
              button('删除', { disabled: working, onClick: () => { setEdit(null); setPendingDelete(page.id); } })
            )
          ))
      );
    }

    function ReaderIcon({ size = 16 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 36 36', xmlns: 'http://www.w3.org/2000/svg', 'aria-hidden': true },
        h('rect', { x: 5, y: 4, width: 20, height: 26, rx: 4, fill: '#eaf2ff', stroke: '#3578e5', strokeWidth: 2 }),
        h('path', { d: 'M10 11h10M10 16h10M10 21h7', stroke: '#3578e5', strokeWidth: 2, strokeLinecap: 'round' }),
        h('circle', { cx: 26, cy: 25, r: 7, fill: '#3578e5' }),
        h('path', { d: 'M23 25h6M26 22v6', stroke: '#fff', strokeWidth: 1.8, strokeLinecap: 'round' }));
    }

    // Selecting a global panel swaps the main column. This launcher returns the
    // main column to the conversation and then opens the reader tab in the right
    // sidebar, so the plugin-list entry behaves like the old footer one.
    function ReaderLauncher({ closeLauncher, openReaderWhenReady }) {
      React.useLayoutEffect(() => {
        closeLauncher();
        openReaderWhenReady();
      }, []);
      return null;
    }

    // DSH can unmount the panel when another global panel is selected. Keep the
    // current document in this page's memory, not in the mounted panel or history DB.
    let reading = {
      preview: null, chunks: [], status: '上传图片或扫描件开始识别', busy: false,
      error: false, view: 'image', marks: true, showHistory: false,
      storageNotice: '', pdf: null, imageRecord: null, focusReading: false, ocrTiming: null, ocrBench: null, textTest: false, historyNotice: ''
    };
    let readingScrollTop = 0;
    const readingListeners = new Set();
    const subscribeReading = (listener) => {
      readingListeners.add(listener);
      return () => readingListeners.delete(listener);
    };
    const getReading = () => reading;
    const changeReading = (key) => (value) => {
      const next = typeof value === 'function' ? value(reading[key]) : value;
      if (Object.is(next, reading[key])) return;
      reading = { ...reading, [key]: next };
      readingListeners.forEach((listener) => listener());
    };
    const setPreview = changeReading('preview');
    const setChunks = changeReading('chunks');
    const setStatus = changeReading('status');
    const setBusy = changeReading('busy');
    const setError = changeReading('error');
    const setView = changeReading('view');
    const setMarks = changeReading('marks');
    const setShowHistory = changeReading('showHistory');
    const setStorageNotice = changeReading('storageNotice');
    const setHistoryNotice = changeReading('historyNotice');
    const setPdf = changeReading('pdf');
    const setImageRecord = changeReading('imageRecord');
    const setFocusReading = changeReading('focusReading');
    const setOcrTiming = changeReading('ocrTiming');
    const setOcrBench = changeReading('ocrBench');
    const setTextTest = changeReading('textTest');
    const clearReading = (notice = '', scrollTop = 0) => {
      reading = {
        preview: null, chunks: [], status: '上传图片或扫描件开始识别', busy: false,
        error: false, view: 'image', marks: true, showHistory: false,
        storageNotice: notice, pdf: null, imageRecord: null, focusReading: false, ocrTiming: null, ocrBench: null, textTest: false, historyNotice: ''
      };
      readingScrollTop = scrollTop;
      readingListeners.forEach((listener) => listener());
    };
    const seconds = (ms) => (ms / 1000).toFixed(3);
    const timingLabels = {
      encode: '浏览器读取并编码图片', requestJson: '打包上传请求', request: '请求发出到收到响应头（含后端）',
      body: '后端接收请求体', validate: '后端解析和校验请求', attachment: '附件预处理', prepare: '准备模型调用',
      'first-text': '模型调用到首段文字', 'remaining-stream': '首段文字到输出结束',
      'stream-no-text': '模型调用（未返回文字）', result: '解析识别结果和坐标', serialize: '后端打包响应',
      interrupted: '失败前未完成的阶段', host: '后端合计', download: '接收响应体并解析 JSON',
      publish: '前端处理并提交点读区域', total: '开始识别到提交结果', history: '写入学习记录'
    };

    function ReaderPanel() {
      const { preview, chunks, status, busy, error, view, marks, showHistory, storageNotice, pdf, focusReading, ocrTiming, ocrBench, textTest, historyNotice } =
        React.useSyncExternalStore(subscribeReading, getReading);
      const [imageUrl, setImageUrl] = useState(null);
      const image = imageUrl?.preview === preview ? imageUrl?.url : null;
      const [active, setActive] = useState(-1);
      const [speaking, setSpeaking] = useState(false);
      const [autoReading, setAutoReading] = useState(false);
      const [speechNotice, setSpeechNotice] = useState('');
      const [voiceId, setVoiceId] = useState(initialVoice);
      const [localVoices, setLocalVoices] = useState(localVoiceOptions);
      const [rate, setRate] = useState(initialRate);
      const [audioConcurrency, setAudioConcurrency] = useState(initialAudioConcurrency);
      const [autoAudio, setAutoAudio] = useState(() => {
        try { return window.localStorage.getItem(AUTO_AUDIO_KEY) === 'true'; } catch { return false; }
      });
      const [cacheNotice, setCacheNotice] = useState('');
      const [cacheFailures, setCacheFailures] = useState([]);
      const [caching, setCaching] = useState(false);
      const [confirmClear, setConfirmClear] = useState(false);
      const [audioCount, setAudioCount] = useState(null);
      const [exportNotice, setExportNotice] = useState('');
      const [exporting, setExporting] = useState(false);
      const [shareOpen, setShareOpen] = useState(false);
      const [shareLink, setShareLink] = useState('');
      const [shareConfig, setShareConfig] = useState(initialShareConfig);
      const [lastShare, setLastShare] = useState(null);
      const [shareTest, setShareTest] = useState('');
      const [shareTesting, setShareTesting] = useState(false);
      // A share link and the cached build belong to one page; switching to
      // another page must not show the previous page's link or reuse its build.
      const sharePageRef = useRef(null);
      useEffect(() => {
        if (sharePageRef.current !== preview) {
          sharePageRef.current = preview;
          setShareLink('');
          setLastShare(null);
        }
      }, [preview]);
      const exportRef = useRef(null);
      const audioRevision = React.useSyncExternalStore(subscribeAudioCache, getAudioCacheRevision);
      const countableVoice = VOICES.some(({ id }) => id === voiceId && id !== 'local');
      const audioTotal = countableVoice ? cacheableTexts(chunks).length : 0;
      useEffect(() => {
        if (!countableVoice || !audioTotal || showHistory) return;
        let current = true;
        let lookup = 0;
        const refresh = async () => {
          const pending = ++lookup;
          let count;
          try { count = await countCachedAudio(voiceId, cacheableTexts(chunks)); }
          catch { count = -1; }
          if (current && pending === lookup) setAudioCount({ chunks, voiceId, count });
        };
        void refresh();
        window.addEventListener('focus', refresh);
        return () => { current = false; window.removeEventListener('focus', refresh); };
      }, [chunks, voiceId, countableVoice, audioTotal, showHistory, audioRevision]);
      const inputRef = useRef(null);
      const bodyRef = useRef(null);
      const playbackRef = useRef(null);
      const autoReadRef = useRef(null);
      const rateRef = useRef(rate);
      const cacheRef = useRef(null);
      const mountedRef = useRef(false);
      const restoreScroll = () => { if (bodyRef.current) bodyRef.current.scrollTop = readingScrollTop; };
      const resetScroll = () => { readingScrollTop = 0; restoreScroll(); };

      const releasePlayback = () => {
        const job = playbackRef.current;
        if (!job) return;
        playbackRef.current = null;
        job.controller.abort();
        if (job.audio) {
          job.audio.pause();
          job.audio.removeAttribute('src');
          job.audio.load();
        }
        if (job.url) URL.revokeObjectURL(job.url);
        if (job.utterance) window.speechSynthesis?.cancel();
      };
      useEffect(() => () => { autoReadRef.current = null; releasePlayback(); }, []);
      useEffect(() => {
        mountedRef.current = true;
        return () => { mountedRef.current = false; cacheRef.current?.abort(); cacheRef.current = null; exportRef.current?.abort(); exportRef.current = null; };
      }, []);
      useEffect(() => {
        if (!preview) { setImageUrl(null); return; }
        const url = URL.createObjectURL(preview);
        setImageUrl({ preview, url });
        return () => URL.revokeObjectURL(url);
      }, [preview]);
      React.useLayoutEffect(() => { if ((view === 'text' && !focusReading) || !preview || showHistory) restoreScroll(); }, [preview, view, showHistory, focusReading]);
      useEffect(() => {
        const synthesis = window.speechSynthesis;
        if (!synthesis) return;
        const refresh = () => setLocalVoices(localVoiceOptions(synthesis));
        synthesis.addEventListener('voiceschanged', refresh);
        window.addEventListener('focus', refresh);
        refresh();
        return () => {
          synthesis.removeEventListener('voiceschanged', refresh);
          window.removeEventListener('focus', refresh);
        };
      }, []);

      const speak = async (item, index, sequence = null) => {
        if (sequence && autoReadRef.current !== sequence) return;
        if (!sequence) stop();
        const text = spokenText(item);
        if (item.kind === 'pinyin') { setSpeechNotice('独立拼音暂不支持准确发音；有对应汉字的注音可直接点原图朗读'); return; }
        if (!text.trim()) return;
        const job = { controller: new AbortController() };
        playbackRef.current = job;
        setActive(index);
        setSpeaking(true);
        const selected = VOICES.find(({ id }) => id === voiceId) || VOICES[0];
        const specificLocal = voiceId.startsWith(LOCAL_VOICE_PREFIX);
        const local = specificLocal || voiceId === 'local';
        const name = selected.label.split(' · ')[0];
        const announce = (message) => setSpeechNotice(sequence ? `自动朗读 ${sequence.position + 1}/${sequence.items.length} · ${message}` : message);
        const finish = (message = '') => {
          if (playbackRef.current !== job) return;
          if (sequence && !message && autoReadRef.current === sequence) {
            const next = sequence.items[++sequence.position];
            if (next) {
              releasePlayback();
              void speak(next.item, next.index, sequence);
              return;
            }
            message = '本页朗读完毕。';
          }
          stop();
          setSpeechNotice(message);
        };
        if (!local) {
        announce(`正在准备 Edge TTS「${name}」音频…`);
        try {
          const cached = await cachedAudio(audioKey(selected.id, text));
          if (playbackRef.current !== job) return;
          const blob = cached || await requestAudio(selected.id, text, job.controller.signal);
          if (playbackRef.current !== job) return;
          job.url = URL.createObjectURL(blob);
          job.audio = new Audio(job.url);
          job.audio.defaultPlaybackRate = rateRef.current;
          job.audio.playbackRate = rateRef.current;
          job.audio.preservesPitch = true;
          job.audio.onended = () => finish();
          job.audio.onerror = () => finish(`「${name}」音频播放失败，请再点一次重试。`);
          await job.audio.play();
          if (playbackRef.current === job) announce(`正在朗读 · ${cached ? '已缓存' : 'Edge TTS'}「${name}」`);
          return;
        } catch (error) {
          if (playbackRef.current !== job) return;
          if (job.audio || error?.name === 'NotAllowedError') {
            finish(`浏览器未能播放「${name}」音频，请再点一次重试。`);
            return;
          }
        }
        }

        const synthesis = window.speechSynthesis;
        const language = han.test(text) ? /^(?:zh-(?:CN|Hans(?:-CN)?)|cmn(?:-Hans)?-CN)$/i : /^en(?:-|$)/i;
        const available = localVoiceOptions(synthesis);
        const voice = specificLocal
          ? available.find(({ id }) => id === voiceId)?.voice
          : available.find(({ voice }) => language.test(voice.lang))?.voice;
        if (!voice && specificLocal) { finish('已选本机音色暂不可用，选择仍保留。请稍后重试，或在下拉框选其他音色。'); return; }
        if (!voice) { finish(local ? '没有找到匹配的本机音色，请选择其他音色或安装系统语音。' : `「${name}」暂不可用，且没有找到匹配的本机音色。`); return; }
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.rate = rateRef.current;
        utterance.onend = () => finish();
        utterance.onerror = () => finish('本机语音未能朗读，请选择其他音色或稍后重试。');
        job.utterance = utterance;
        announce(local ? `正在朗读 · ${voice.name}` : `「${name}」暂不可用，改用本机语音。`);
        try { synthesis.speak(utterance); }
        catch { finish('本机语音未能朗读，请选择其他音色或稍后重试。'); }
      };

      const readPage = () => {
        if (busy || autoReadRef.current) return;
        const items = chunks.map((item, index) => ({ item, index }))
          .filter(({ item }) => item.kind !== 'pinyin' && spokenText(item).trim());
        stop();
        if (!items.length) { setSpeechNotice('本页没有可朗读的句子。'); return; }
        const sequence = { items, position: 0 };
        autoReadRef.current = sequence;
        setAutoReading(true);
        void speak(items[0].item, items[0].index, sequence);
      };

      const loadText = (text, boxes = null) => {
        const next = Array.isArray(boxes) && boxes.length
          ? boxes
          : splitText(text).map((item) => ({ text: item }));
        setChunks(next);
        const located = next.some((item) => sentenceBoxes(item).length);
        setView(located ? 'image' : next.length ? 'text' : 'image');
        setStatus(next.length ? `已载入 ${next.length} 段 · ${located ? '点原图文字，朗读整句' : '点下方文字朗读'}` : '没有识别到文字，请换一张清晰的图片。');
        return next;
      };

      const cancelCache = (notice = '') => {
        cacheRef.current?.abort();
        cacheRef.current = null;
        setCaching(false);
        setCacheNotice(notice);
        setCacheFailures([]);
      };

      const cachePageAudio = async (items, voice) => {
        const texts = cacheableTexts(items);
        if (!mountedRef.current) return;
        cancelCache();
        if (!texts.length) { setCacheNotice('本页没有可缓存的文字。'); return; }
        const job = new AbortController();
        cacheRef.current = job;
        setCaching(true);
        let done = 0;
        const failures = [];
        let next = 0;
        const showProgress = () => {
          if (cacheRef.current === job && !job.signal.aborted) setCacheNotice(`正在缓存音频 ${done + failures.length} / ${texts.length}…`);
        };
        const worker = async () => {
          while (!job.signal.aborted && next < texts.length) {
            const text = texts[next++];
            let writing = false;
            try {
              const id = audioKey(voice, text);
              if (!(await cachedAudio(id))) {
                job.signal.throwIfAborted();
                const blob = await requestAudio(voice, text, job.signal);
                job.signal.throwIfAborted();
                writing = true;
                await saveAudio(id, blob);
              }
              done++;
            } catch (error) {
              if (job.signal.aborted) return;
              const reason = writing ? '浏览器缓存写入失败，请检查站点存储空间'
                : error?.name === 'TimeoutError' ? '合成请求超时，可降低并发后重试'
                : error?.name === 'TypeError' ? '无法连接 TTS 接口'
                : error?.message || '音频合成失败';
              failures.push({ text, reason });
            }
            showProgress();
          }
        };
        showProgress();
        await Promise.all(Array.from({ length: Math.min(audioConcurrency, texts.length) }, worker));
        if (cacheRef.current !== job || job.signal.aborted) return;
        cacheRef.current = null;
        setCaching(false);
        setCacheFailures(failures);
        setCacheNotice(`音频已缓存 ${done} / ${texts.length}${failures.length ? `，${failures.length} 句未缓存` : ''}。`);
      };

      // OCR, PDF navigation and history all publish the same visible page state.
      // A cache write or a progress update must not start another batch.
      useEffect(() => {
        if (autoAudio && countableVoice && audioTotal && !busy && !showHistory && !cacheRef.current && !(ocrTiming?.file === preview && ocrTiming?.testOnly)) {
          void cachePageAudio(chunks, voiceId);
        }
      }, [autoAudio, countableVoice, audioTotal, busy, showHistory, chunks, voiceId, ocrTiming, preview]);

      // Missing sentence audio is synthesized on demand (and kept in the cache),
      // so the shared page never calls DSH or the TTS service from WeChat.
      const cancelExport = (notice = '') => {
        exportRef.current?.abort();
        exportRef.current = null;
        setExporting(false);
        setExportNotice(notice);
      };
      // Builds the self-contained page; resolves null when cancelled or failed.
      const buildSharePage = async () => {
        const current = getReading();
        if (!preview || !chunks.length || current.busy || exportRef.current) return null;
        stop();
        setShareLink(null);
        const voice = VOICES.find(({ id }) => id === voiceId && id !== 'local') || VOICES[0];
        const texts = cacheableTexts(chunks);
        const controller = new AbortController();
        exportRef.current = controller;
        setExporting(true);
        setExportNotice('');
        let done = 0;
        let failed = 0;
        let next = 0;
        const audio = {};
        const progress = () => setExportNotice(texts.length ? `正在准备分享音频 ${done + failed} / ${texts.length}（${voice.label}）…` : '正在生成分享页…');
        const worker = async () => {
          while (next < texts.length && !controller.signal.aborted) {
            const text = texts[next++];
            try {
              const id = audioKey(voice.id, text);
              let blob = await cachedAudio(id);
              if (!blob) {
                blob = await requestAudio(voice.id, text, controller.signal);
                controller.signal.throwIfAborted();
                saveAudio(id, blob).catch(() => {});
              }
              audio[text] = await blobToDataUrl(blob);
              done++;
            } catch (error) {
              if (controller.signal.aborted) return;
              failed++;
            }
            progress();
          }
        };
        progress();
        await Promise.all(Array.from({ length: Math.min(audioConcurrency, texts.length) }, worker));
        if (exportRef.current !== controller) return null;
        try {
          const image = await blobToDataUrl(preview);
          if (exportRef.current !== controller) return null;
          const title = pdf ? `${pdf.title} 第 ${pdf.page} 页` : current.imageRecord?.title || '点读页';
          const html = sharePageHtml({
            title, image, voice: voice.label, rate, missing: failed,
            chunks: chunks.map((item) => ({ text: item.text, speak: item.kind === 'pinyin' ? '' : spokenText(item).trim(), boxes: sentenceBoxes(item) })),
            audio
          });
          exportRef.current = null;
          setExporting(false);
          setExportNotice('');
          return { html, failed, name: `${title.replace(/[\\/:*?"<>|\s]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || '点读页'}.html` };
        } catch (error) {
          if (exportRef.current !== controller) return null;
          exportRef.current = null;
          setExporting(false);
          setExportNotice(`生成分享页失败：${error?.message || '无法读取页面图片'}`);
          return null;
        }
      };
      const exportShare = async () => {
        const page = lastShare || await buildSharePage();
        if (!page) return;
        setLastShare(page);
        const url = URL.createObjectURL(new Blob([page.html], { type: 'text/html;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = page.name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setExportNotice(`已导出「${page.name}」${page.failed ? `，${page.failed} 句没有音频，分享页中改用本机语音` : ''}。`);
      };
      // Publishes the page through the GitHub Contents API straight from the
      // browser; the token only ever goes to api.github.com.
      const testShare = async () => {
        if (shareTesting || !shareConfig.token || !shareConfig.repo) return;
        setShareTesting(true);
        setShareTest('');
        try { setShareTest(await testShareConnection(shareConfig)); }
        catch (error) { setShareTest(`连接失败：${error?.message || '未知错误'}`); }
        finally { setShareTesting(false); }
      };
      const share = async () => {
        const page = lastShare || await buildSharePage();
        if (!page) return;
        setLastShare(page);
        if (!shareConfig.token || !shareConfig.repo) {
          setShareOpen(true);
          setExportNotice('分享页已生成。请先在「分享设置」中填写 GitHub Token 和仓库名，再点「分享」。');
          return;
        }
        setExporting(true);
        setExportNotice(`正在上传到 GitHub ${shareConfig.repo}…`);
        try {
          const url = await uploadSharePage(shareConfig, page.name, page.html);
          setExporting(false);
          setShareLink(url);
          const copied = await navigator.clipboard?.writeText(url).then(() => true, () => false);
          setExportNotice(`链接已${copied ? '' : '生成，可'}复制${page.failed ? `（${page.failed} 句没有音频，改用本机语音）` : ''}。GitHub Pages 约需 1 分钟生效，之后在微信或浏览器打开即可点读。`);
        } catch (error) {
          setExporting(false);
          setExportNotice(`分享失败：${error?.message || 'GitHub 请求未完成'}`);
        }
      };

      const recognize = async (file, pdfPage, mode = getReading().textTest ? 'text' : 'located', benchmarkOnly = false) => {
        const started = performance.now();
        const timings = [];
        const testOnly = benchmarkOnly || mode === 'text';
        const current = getReading();
        if (!file || current.busy) return;
        const previousStatus = current.status;
        const rerun = !benchmarkOnly && current.preview === file && current.chunks.length > 0;
        const imageRecord = !pdfPage && current.imageRecord?.image === file ? current.imageRecord : null;
        let sample = null;
        let failed = false;
        let pending = null;
        const begin = (name) => { pending = [name, performance.now()]; };
        const end = () => {
          if (pending) timings.push([pending[0], performance.now() - pending[1]]);
          pending = null;
        };
        setOcrTiming(null);
        setOcrBench((previous) => previous?.file === file ? { ...previous, [mode]: null } : null);
        stop();
        cancelCache();
        setBusy(true);
        setError(false);
        setStorageNotice('');
        setShowHistory(false);
        setConfirmClear(false);
        if (!benchmarkOnly && !rerun) {
          if (mode === 'text') setFocusReading(false);
          setView('image');
          resetScroll();
          setChunks([]);
          setPreview(file);
          if (!imageRecord) setImageRecord(null);
        }
        setStatus(mode === 'text' ? '正在测试仅识别文字（不生成坐标）…' : '当前 DSH 大模型正在解析图片…');
        try {
          begin('encode');
          const data = (await blobToDataUrl(file)).split(',')[1] || '';
          end();
          begin('requestJson');
          const body = JSON.stringify({ mediaType: file.type, name: file.name, data, mode });
          end();
          begin('request');
          const response = await fetch('/scan-reader/ocr', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body
          });
          end();
          begin('download');
          for (const metric of (response.headers.get('Server-Timing') || '').split(',')) {
            const match = /^\s*([a-z-]+);dur=(\d+(?:\.\d+)?)\s*$/.exec(metric);
            if (match && Object.hasOwn(timingLabels, match[1])) timings.push([match[1], Number(match[2])]);
          }
          if (response.status === 401 || response.status === 403) throw new Error('没有权限调用图片解析，请确认已连接到拥有者会话后重试');
          const result = await response.json().catch(() => {
            if (response.ok) throw new Error('模型解析接口返回了无效的 JSON');
            return null;
          });
          end();
          if (!response.ok) throw new Error(result?.error || `模型解析失败（${response.status}）`);
          if (!result || typeof result.text !== 'string') throw new Error('模型解析接口没有返回有效的识别结果');
          if (result.mode !== mode && (mode === 'text' || result.mode != null)) throw new Error('当前后端未加载所选测试模式，暂不能对比耗时。');
          begin('publish');
          const chunksFromModel = Array.isArray(result.chunks) ? result.chunks.filter((item) => typeof item?.text === 'string' && item.text.trim()) : [];
          const recognized = chunksFromModel.length ? chunksFromModel : splitText(result.text).map((text) => ({ text }));
          if (rerun && !recognized.length) throw new Error('没有识别到有效文字。');
          if (!benchmarkOnly) {
            if (!recognized.some((item) => sentenceBoxes(item).length)) setFocusReading(false);
            loadText(result.text, recognized);
          }
          end();
          timings.push(['total', performance.now() - started]);
          const first = timings.find(([name]) => name === 'first-text')?.[1];
          const remaining = timings.find(([name]) => name === 'remaining-stream')?.[1];
          if (result.mode === mode) {
            sample = { first, modelTotal: Number.isFinite(first + remaining) ? first + remaining : null, total: timings.at(-1)[1], provider: result.provider, model: result.model, reasoningEffort: result.reasoningEffort, count: recognized.length, chars: result.text.length, boxes: recognized.reduce((sum, item) => sum + sentenceBoxes(item).length, 0) };
          }
          if (benchmarkOnly) setStatus(previousStatus);
          if (recognized.length && !testOnly) {
            const historyStart = performance.now();
            const recognizedPages = pdfPage ? new Map(pdfPage.recognized).set(pdfPage.page, { image: file, chunks: recognized }) : null;
            const record = pdfPage ? {
              kind: 'pdf', id: pdfPage.id, title: pdfPage.title, createdAt: pdfPage.createdAt,
              file: pdfPage.file, total: pdfPage.total, page: pdfPage.page,
              image: file, recognized: [...recognizedPages]
            } : { id: imageRecord?.id ?? crypto.randomUUID(), title: imageRecord?.title ?? (file.name?.slice(0, 120) || '未命名图片'), createdAt: imageRecord?.createdAt ?? Date.now(), image: file, chunks: recognized };
            if (pdfPage) setPdf({ ...pdfPage, recognized: recognizedPages });
            try {
              await historyStore.save(record);
              if (pdfPage) setPdf({ ...pdfPage, recognized: recognizedPages, isDraft: false });
              else setImageRecord(record);
            } catch { setStorageNotice('本次仍可点读，但未能保存到学习记录；请检查浏览器存储空间或站点设置。'); }
            timings.push(['history', performance.now() - historyStart]);
          }
          if (rerun && !testOnly) setStorageNotice((notice) => notice || (pdfPage ? `已重新识别第 ${pdfPage.page} 页。` : '已重新识别当前图片。'));
        } catch (error) {
          failed = true;
          end();
          timings.push(['total', performance.now() - started]);
          setError(true);
          const message = error instanceof Error ? error.message : '模型解析失败。';
          setStatus(rerun ? `${message} 已保留上次结果。` : message);
        } finally {
          if (sample) setOcrBench((previous) => ({ ...(previous?.file === file ? previous : {}), file, [mode]: sample }));
          if (timings.length) setOcrTiming({ file, timings, mode, failed, testOnly });
          setBusy(false);
        }
      };

      const showPdfPage = async (document, page) => {
        stop();
        cancelCache();
        setBusy(true);
        setError(false);
        setStorageNotice('');
        setStatus(`正在打开 PDF 第 ${page} 页…`);
        try {
          const cached = document.recognized.get(page);
          let preview = cached?.image;
          let total = document.total;
          if (!preview) {
            const response = await fetch(`/scan-reader/pdf-page?page=${page}`, { method: 'POST', headers: { 'content-type': 'application/pdf' }, body: document.file, signal: AbortSignal.timeout(50000) });
            if (!response.ok) {
              const result = await response.json().catch(() => ({}));
              throw new Error(result.error || `无法打开 PDF（${response.status}）`);
            }
            total = Number(response.headers.get('x-scan-reader-pages'));
            if (!Number.isSafeInteger(total) || total < page || !response.headers.get('content-type')?.startsWith('image/jpeg')) throw new Error('PDF 预览接口未返回有效页面，请刷新后重试。');
            preview = new File([await response.blob()], `${document.file.name} · 第 ${page} 页`, { type: 'image/jpeg' });
          }
          setPdf({ ...document, page, total, preview });
          setImageRecord(null);
          setPreview(preview);
          setShowHistory(false);
          if (cached) loadText('', cached.chunks);
          else {
            setChunks([]);
            setView('image');
            setStatus('已打开页面。点「识别本页」后即可点读。');
          }
          resetScroll();
        } catch (error) {
          setError(true);
          setStatus(error.name === 'TimeoutError' ? '打开 PDF 超时，请重试。' : error.message || '无法打开 PDF。');
        } finally { setBusy(false); }
      };

      const onFile = (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file || busy) return;
        setHistoryNotice('');
        if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
          if (file.size > 25 * 1024 * 1024) { setError(true); setStatus('PDF 不能超过 25 MB。'); return; }
          showPdfPage({ file, id: crypto.randomUUID(), title: file.name.slice(0, 120), createdAt: Date.now(), recognized: new Map(), isDraft: true }, 1);
        } else { setPdf(null); recognize(file, null); }
      };
      const pasteImage = (event) => {
        if (event.defaultPrevented || event.target.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
        const clipboard = event.clipboardData;
        const imageFile = Array.from(clipboard?.files ?? []).find(({ type }) => type.startsWith('image/'))
          || Array.from(clipboard?.items ?? [])
            .filter(({ kind, type }) => kind === 'file' && type.startsWith('image/'))
            .map((item) => item.getAsFile()).find(Boolean);
        if (!imageFile) return;
        event.preventDefault();
        event.stopPropagation();
        if (getReading().busy) return;
        const extension = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' }[imageFile.type];
        if (!extension || !imageFile.size) {
          setSpeechNotice('无法读取剪贴板里的图片，请复制 PNG、JPEG、WebP 或 GIF 图片后再试。');
          return;
        }
        const file = imageFile.name && imageFile.name !== `image.${extension}` ? imageFile
          : new File([imageFile], `粘贴图片-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.${extension}`, { type: imageFile.type });
        setPdf(null);
        recognize(file, null);
      };
      const stop = () => { autoReadRef.current = null; releasePlayback(); setAutoReading(false); setSpeaking(false); setActive(-1); setSpeechNotice(''); };
      const changeVoice = (next) => {
        stop();
        cancelCache();
        setVoiceId(next);
        try { window.localStorage.setItem(VOICE_KEY, next); } catch {}
      };
      const changeRate = (event) => {
        const next = Number(event.target.value);
        if (!RATES.includes(next)) return;
        rateRef.current = next;
        if (playbackRef.current?.audio) playbackRef.current.audio.playbackRate = next;
        setRate(next);
        try { window.localStorage.setItem(RATE_KEY, String(next)); } catch {}
      };
      const chooseImage = () => inputRef.current?.click();
      const returnToStart = () => {
        if (getReading().busy) return;
        stop();
        cancelCache();
        cancelExport();
        setConfirmClear(false);
        if (inputRef.current) inputRef.current.value = '';
        clearReading();
      };
      const switchView = (mode) => { resetScroll(); setView(mode); };
      const toggleHistory = () => { stop(); cancelCache(); setConfirmClear(false); setHistoryNotice(''); setStorageNotice(''); resetScroll(); setShowHistory(!showHistory); };
      const dismissClear = () => { stop(); cancelCache(); setConfirmClear(false); };
      const toggleClearConfirm = () => {
        stop();
        setConfirmClear((pending) => {
          if (!pending) cancelCache();
          return !pending;
        });
      };
      const clearCurrent = () => {
        stop();
        cancelCache();
        if (inputRef.current) inputRef.current.value = '';
        const previousPreview = getReading().preview;
        const previousScrollTop = readingScrollTop;
        const wasInHistory = showHistory;
        const id = pdf?.id && !pdf.isDraft ? pdf.id : getReading().imageRecord?.id;
        setConfirmClear(false);
        if (!id) return clearReading('当前点读内容已清空；未找到对应当前学习记录。');
        setBusy(true);
        setStorageNotice('');
        setHistoryNotice('');
        const remove = historyStore.remove(id);
        if (!remove?.then) {
          setBusy(false);
          setStorageNotice('删除学习记录结果未知，请打开「学习记录」确认。');
          return;
        }
        remove.then((result) => {
          if (wasInHistory) {
            setBusy(false);
            setHistoryNotice(result === false ? '未找到这条学习记录，可能已删除。' : '已删除这条学习记录。');
            return;
          }
          if (result === false) {
            setBusy(false);
            setStorageNotice('未找到这条学习记录；当前点读内容已保留，可点「学习记录」确认。');
            return;
          }
          if (getReading().preview === previousPreview) return clearReading('', previousScrollTop);
          setBusy(false);
          setStorageNotice('这条学习记录已删除，当前点读内容已保留。');
        }, () => {
          setBusy(false);
          setConfirmClear(false);
          setStorageNotice('删除学习记录失败，当前点读内容已保留，请重试。');
        });
      };
      const openPage = (page) => {
        setConfirmClear(false);
        setHistoryNotice('');
        if (page.kind === 'pdf') {
          showPdfPage({ file: page.file, id: page.id, title: page.title, createdAt: page.createdAt, total: page.total, recognized: new Map(page.recognized), isDraft: false }, page.page);
          return;
        }
        stop();
        cancelCache();
        setPdf(null);
        setImageRecord(page);
        setError(false);
        setStorageNotice('');
        setPreview(page.image);
        loadText('', page.chunks);
        setShowHistory(false);
        resetScroll();
      };
      const located = chunks.some((item) => sentenceBoxes(item).length > 0);
      const currentVoice = [...VOICES, ...localVoices].find(({ id }) => id === voiceId);
      const button = (label, props) => h('button', { type: 'button', className: 'scan-reader__button', ...props }, label);
      const voiceButton = ({ id, label }) => button(label, { key: id, 'aria-pressed': voiceId === id, onClick: () => changeVoice(id) });
      const currentCount = audioCount?.chunks === chunks && audioCount.voiceId === voiceId ? audioCount.count : null;
      const cacheSummary = !countableVoice ? '本机语音无需缓存' : !audioTotal ? (autoAudio ? '自动' : '')
        : currentCount === -1 ? '无法读取缓存' : currentCount === null ? `已缓存 — / ${audioTotal}` : `已缓存 ${currentCount} / ${audioTotal}${caching ? '（缓存中）' : ''}`;
      const stopCacheButton = () => button('停止缓存', { onClick: () => cancelCache('已停止，已缓存的音频会保留。') });
      const offerCacheRetry = chunks.length > 0 && VOICES.some(({ id }) => id === voiceId && id !== 'local');
      const cacheAction = () => caching ? stopCacheButton() : offerCacheRetry && button('补缓存', {
        disabled: busy,
        title: '只为当前页、当前音色补齐缺失的音频，不会播放',
        onClick: () => {
          if (!cacheRef.current && !getReading().busy) void cachePageAudio(getReading().chunks, voiceId);
        }
      });
      const speechStatus = !showHistory && h('div', { className: 'scan-reader__status scan-reader__speech-status', role: 'status', title: speechNotice || undefined }, speechNotice);
      const pageControls = pdf && h('div', { className: 'scan-reader__row', role: 'group', 'aria-label': 'PDF 翻页' },
        button('上一页', { disabled: busy || pdf.page <= 1, onClick: () => showPdfPage(pdf, pdf.page - 1) }),
        h('span', { className: 'scan-reader__page-number' }, `${pdf.page} / ${pdf.total} 页`),
        button('下一页', { disabled: busy || pdf.page >= pdf.total, onClick: () => showPdfPage(pdf, pdf.page + 1) }),
        button(chunks.length ? '重新识别本页' : '识别本页', { disabled: busy, onClick: () => recognize(pdf.preview, pdf, chunks.length ? 'located' : undefined) })
      );
      const rerunCurrent = () => {
        if (!preview || busy) return;
        recognize(preview, null, 'located');
      };
      const bench = ocrBench?.file === preview ? ocrBench : null;
      const paired = bench?.located && bench?.text;
      const comparable = paired && ['provider', 'model', 'reasoningEffort'].every((key) => bench.located[key] === bench.text[key]) && bench.located.boxes > 0 && bench.text.count > 0 && Number.isFinite(bench.located.modelTotal) && Number.isFinite(bench.text.modelTotal);
      const delta = (ms) => `${ms >= 0 ? '+' : '−'}${seconds(Math.abs(ms))} 秒`;
      const duration = (ms) => Number.isFinite(ms) ? `${seconds(ms)} 秒` : '无数据';

      return h('div', { className: 'scan-reader__panel', onPaste: pasteImage },
        h('style', null, css),
        h('div', { className: 'scan-reader__head' },
          h('input', { ref: inputRef, type: 'file', accept: 'application/pdf,.pdf,image/jpeg,image/png,image/webp,image/gif', hidden: true, disabled: busy, onChange: onFile }),
          h('div', { className: focusReading ? 'scan-reader__speech-row' : undefined }, h('div', { className: 'scan-reader__row' },
            !focusReading && h('div', { className: 'scan-reader__title' }, '点读学习助手'),
            (!focusReading || showHistory) && button(showHistory ? '返回点读' : '学习记录', { onClick: toggleHistory, disabled: busy }),
             !focusReading && !showHistory && preview && button('返回开始页', { onClick: returnToStart, disabled: busy }),
            !showHistory && !pdf && preview && button('重新识别', { onClick: rerunCurrent, disabled: busy }),
            !showHistory && (preview || chunks.length > 0 || status !== '上传图片或扫描件开始识别') && button('删除当前记录', { onClick: toggleClearConfirm, disabled: busy, 'aria-expanded': confirmClear }),
              !showHistory && preview && (focusReading || view !== 'text') && button(focusReading ? '退出专注' : '专注阅读', { disabled: busy, onClick: () => setFocusReading((current) => !current) }),
             !showHistory && chunks.length > 0 && button(autoReading ? '自动朗读中' : '自动朗读', { onClick: readPage, disabled: busy || autoReading, title: '按顺序朗读当前页，不自动翻页' }),
            !showHistory && (preview || chunks.length > 0) && button('停止朗读', { onClick: stop, disabled: !speaking }),
             focusReading && !showHistory && pageControls,
              focusReading && !showHistory && cacheAction()
          ), focusReading && speechStatus),
          !showHistory && !focusReading && h('div', { className: 'scan-reader__speech-row' }, h('div', { className: 'scan-reader__row' },
            h('details', { className: 'scan-reader__voices' },
              h('summary', null, `朗读音色：${currentVoice?.label || '已选本机音色暂不可用'}`),
              h('div', { className: 'scan-reader__voice-groups' },
                h('details', null, h('summary', null, 'Edge'), h('div', { className: 'scan-reader__voice-list' }, VOICES.filter(({ id }) => id !== 'local').map(voiceButton))),
                h('details', null, h('summary', null, '本机语音（离线）'), h('div', { className: 'scan-reader__voice-list' }, [VOICES.find(({ id }) => id === 'local'), ...localVoices].map(voiceButton)))
              )
            ),
            h('label', { className: 'scan-reader__row scan-reader__status' }, '语速',
              h('select', { className: 'scan-reader__button', value: rate, onChange: changeRate },
                RATES.map((speed) => h('option', { key: speed, value: speed }, speed === 1 ? '1× 标准' : `${speed}×`))
              )
            ),
            h('details', { className: 'scan-reader__cache' },
              h('summary', { title: cacheNotice || undefined }, '音频缓存', cacheSummary && h('span', { className: 'scan-reader__cache-count', role: 'status' }, ` · ${cacheSummary}`)),
              h('div', { className: 'scan-reader__cache-options' },
              h('label', { className: 'scan-reader__row scan-reader__status', title: '仅支持 Edge 音色。开启后会主动发起合成请求，可能消耗服务额度。' },
              h('input', { type: 'checkbox', checked: autoAudio, disabled: busy || voiceId === 'local' || voiceId.startsWith(LOCAL_VOICE_PREFIX), onChange: (event) => {
                const enabled = event.target.checked;
                setAutoAudio(enabled);
                if (!enabled) cancelCache();
                try { window.localStorage.setItem(AUTO_AUDIO_KEY, String(enabled)); } catch {}
              } }), '识别后自动缓存音频'
            ),
            h('label', { className: 'scan-reader__row scan-reader__status', title: '下次缓存任务生效；并发过高可能被服务限流。' }, '缓存并发',
              h('select', { className: 'scan-reader__button', value: audioConcurrency, onChange: (event) => {
                const next = Number(event.target.value);
                if (!AUDIO_CONCURRENCY_OPTIONS.includes(next)) return;
                setAudioConcurrency(next);
                try { window.localStorage.setItem(AUDIO_CONCURRENCY_KEY, String(next)); } catch {}
              } }, AUDIO_CONCURRENCY_OPTIONS.map((count) => h('option', { key: count, value: count }, count === DEFAULT_AUDIO_CONCURRENCY ? '3（默认）' : String(count))))
              ),
               cacheNotice && h('div', { className: 'scan-reader__status' }, cacheNotice),
               cacheFailures.length > 0 && h('ul', { className: 'scan-reader__status', 'aria-label': '未缓存原因' }, cacheFailures.map(({ text, reason }) =>
                 h('li', { key: text }, `「${text.length > 45 ? text.slice(0, 45) + '…' : text}」：${reason}`)))
              )
            ),
            cacheAction()
          ), speechStatus),
          !showHistory && historyNotice && h('div', { className: 'scan-reader__status', role: 'status' }, historyNotice),
          !showHistory && confirmClear && (preview || chunks.length > 0 || status !== '上传图片或扫描件开始识别') && h('div', { className: 'scan-reader__status', role: 'group', 'aria-label': '删除当前学习记录' },
            h('div', { className: 'scan-reader__row' },
              h('span', null, `${pdf?.id && !pdf.isDraft ? '删除这份 PDF 的学习记录（含全部已识别页）' : '删除当前学习记录'}？删除后会清空当前点读内容，其他学习记录和已缓存音频不受影响。`),
              button('确认删除', { onClick: clearCurrent }),
              button('取消', { onClick: dismissClear })
            )
          ),
          !showHistory && (!image || busy || error || !chunks.length) && h('div', { className: 'scan-reader__status', role: 'status', 'data-tone': error ? 'error' : undefined }, status),
           !showHistory && storageNotice && h('div', { className: 'scan-reader__status', role: 'status' }, storageNotice),
           !showHistory && exportNotice && h('div', { className: 'scan-reader__status', role: 'status' }, exportNotice),
           !showHistory && !focusReading && h('details', { className: 'scan-reader__status' },
             h('summary', null, `图片识别测速${textTest ? ' · 仅文字已开启' : ''}`),
             h('div', { style: { maxHeight: 'min(175px, 24vh)', overflowY: 'auto' } },
             h('label', { className: 'scan-reader__row' }, h('input', { type: 'checkbox', checked: textTest, disabled: busy, onChange: (event) => setTextTest(event.target.checked) }), '仅文字测试（不生成坐标、不保存）'),
             preview && h('div', { className: 'scan-reader__row' },
               button('对当前图只认文字', { disabled: busy, onClick: () => recognize(preview, pdf, 'text', true) }),
               button('对当前图重跑文字＋坐标', { disabled: busy, onClick: () => recognize(preview, pdf, 'located', true) })),
             bench && ['text', 'located'].filter((mode) => bench[mode]).map((mode) => {
               const { first, modelTotal, total, provider, model, reasoningEffort, count, chars, boxes } = bench[mode];
               return h('div', { key: mode }, `${mode === 'text' ? '仅文字' : '文字＋坐标'}：模型调用到首段 ${duration(first)}，模型合计 ${duration(modelTotal)}，端到端 ${duration(total)}；${count} 段 / ${chars} 字符 / ${boxes} 个框；${provider}/${model}${reasoningEffort ? ` · ${reasoningEffort}` : ''}`);
             }),
             paired && h('div', null, comparable ? `文字＋坐标减去仅文字：首段 ${delta(bench.located.first - bench.text.first)}，模型合计 ${delta(bench.located.modelTotal - bench.text.modelTotal)}，端到端 ${delta(bench.located.total - bench.text.total)}（单次对照）${bench.located.chars !== bench.text.chars ? '；两组转录字符数不一致' : ''}` : '模型配置不匹配，或缺少有效识别结果、定位框或计时，不能直接对比。'))
           ),
           !showHistory && !focusReading && ocrTiming?.file === preview && h('details', { className: 'scan-reader__status' },
             h('summary', null, `图片解析耗时${ocrTiming.failed ? '（失败前）' : ''} · ${(ocrTiming.timings.find(([name]) => name === 'total')[1] / 1000).toFixed(3)} 秒`),
             h('ul', { style: { maxHeight: 'min(150px, 22vh)', overflowY: 'auto', marginBlock: '4px' } },
               ocrTiming.timings.filter(([name]) => ['encode', 'requestJson', 'request', 'download', 'publish', 'history'].includes(name)).map(([name, ms]) => h('li', { key: name },
                 `${name === 'history' ? '另计：' : ''}${timingLabels[name]}：${(ms / 1000).toFixed(3)} 秒`,
                 name === 'request' && h('ul', null, ocrTiming.timings.filter(([key]) => !['encode', 'requestJson', 'request', 'download', 'publish', 'total', 'history'].includes(key)).map(([key, duration]) =>
                   h('li', { key }, `${timingLabels[key]}：${(duration / 1000).toFixed(3)} 秒`)))
               ))
             )
           ),
          !showHistory && !focusReading && h('div', { className: 'scan-reader__toolbar' },
          pageControls,
          chunks.length > 0 && h('div', { className: 'scan-reader__row', role: 'group', 'aria-label': '点读视图' },
            image && button('原图', { 'aria-pressed': view === 'image', onClick: () => switchView('image') }),
            button(`识别文字（${chunks.length}）`, { 'aria-pressed': view === 'text', onClick: () => switchView('text') }),
            view === 'image' && located && button('定位框', { 'aria-pressed': marks, onClick: () => setMarks((value) => !value) })
          ),
          preview && chunks.length > 0 && h('div', { className: 'scan-reader__row', role: 'group', 'aria-label': '分享' },
            button(exporting ? '分享中…' : '分享', { disabled: busy || exporting, title: '把当前页和朗读音频打包成一个 HTML 文件，上传到 GitHub Pages 并生成链接，可在微信或浏览器中打开点读', onClick: share }),
            button('导出 HTML', { disabled: busy || exporting, title: '只下载分享页文件，不上传', onClick: exportShare }),
            exporting && button('取消', { onClick: () => cancelExport('已取消。') })
          ),
          preview && chunks.length > 0 && shareLink && h('div', { className: 'scan-reader__row scan-reader__share', role: 'group', 'aria-label': '分享链接' },
            h('input', { className: 'scan-reader__share-link', readOnly: true, value: shareLink, 'aria-label': '分享链接', onFocus: (event) => event.currentTarget.select() }),
            button('复制链接', { onClick: () => navigator.clipboard?.writeText(shareLink).then(() => setExportNotice('链接已复制，发到微信即可点读。'), () => setExportNotice('复制失败，请选中链接手动复制。')) })
          ),
          preview && chunks.length > 0 && h('details', { className: 'scan-reader__share', open: shareOpen || undefined, onToggle: (event) => setShareOpen(event.currentTarget.open) },
            h('summary', null, '分享设置'),
            h('div', { className: 'scan-reader__share-options' },
              h('label', { className: 'scan-reader__row scan-reader__status' }, 'GitHub Token',
                h('input', { type: 'password', autoComplete: 'off', value: shareConfig.token, placeholder: 'github_pat_… / ghp_…（需 Contents 读写权限）', onChange: (event) => { const next = { ...shareConfig, token: event.target.value.trim() }; setShareConfig(next); saveShareConfig(next); } })
              ),
              h('label', { className: 'scan-reader__row scan-reader__status' }, '仓库 owner/repo',
                h('input', { value: shareConfig.repo, placeholder: 'zhuliyi10/scan-reader', spellCheck: false, onChange: (event) => { const next = { ...shareConfig, repo: event.target.value.trim() }; setShareConfig(next); saveShareConfig(next); } })
              ),
              h('label', { className: 'scan-reader__row scan-reader__status' }, '发布分支（默认 pages）',
                h('input', { value: shareConfig.branch, placeholder: SHARE_BRANCH, spellCheck: false, onChange: (event) => { const next = { ...shareConfig, branch: event.target.value.trim() }; setShareConfig(next); saveShareConfig(next); } })
              ),
              h('div', { className: 'scan-reader__row' },
                button(shareTesting ? '测试中…' : '测试连接', { disabled: shareTesting || !shareConfig.token || !shareConfig.repo, title: '检查网络、Token 和仓库权限，不上传文件', onClick: testShare }),
                shareTest && h('span', { className: 'scan-reader__status', role: 'status' }, shareTest)
              ),
              h('div', { className: 'scan-reader__status' }, 'Token 只保存在当前浏览器，且只发送给本机 DSH 的转发路由（/scan-reader/github），由主机转发给 api.github.com，不会落盘。仓库需已启用 GitHub Pages（Source 选 GitHub Actions）；发布分支和工作流文件不存在时会自动创建。')
            )
          )
          )
        ),
        h('div', { className: 'scan-reader__body', ref: bodyRef, tabIndex: 0, 'aria-label': '点读内容，可粘贴图片',
          onPointerDown: (event) => {
            if (event.button === 0 && !event.target.closest?.('button, input, select, textarea, a, summary')) event.currentTarget.focus({ preventScroll: true });
          },
          onScroll: (event) => { if (image || !preview || (view === 'text' && !focusReading) || showHistory) readingScrollTop = event.currentTarget.scrollTop; }, 'data-view': !showHistory && image ? (focusReading ? 'image' : view) : undefined },
          showHistory ? h(History, { onOpen: openPage, button }) : h(React.Fragment, null,
           !preview && !chunks.length && h('div', { className: 'scan-reader__empty' },
            h('strong', null, '上传一页，点一句读一句'),
             h('span', null, '可选择图片或 25 MB 以内的 PDF，也可以点击此处后按 ⌘V（Windows：Ctrl+V）粘贴截图。'),
            button('选择图片或 PDF', { onClick: chooseImage, disabled: busy })
          ),
           !focusReading && view === 'text' && chunks.length > 0 && h('div', { className: 'scan-reader__text', 'aria-label': '可点读文字' },
            chunks.map((item, index) => h('button', { type: 'button', key: index, className: `scan-reader__chunk${active === index ? ' active' : ''}`, onClick: () => speak(item, index) }, item.text))
          ),
           (focusReading || view === 'image') && image && h('div', { className: 'scan-reader__image-wrap', 'data-marks': marks },
             h('img', { className: 'scan-reader__preview', src: image, alt: '待识别页面预览', onLoad: restoreScroll }),
            chunks.map((item, index) => h('div', { className: 'scan-reader__sentence', key: index },
              sentenceBoxes(item).map(({ x, y, w, h: height }, boxIndex) =>
              h('button', {
                key: `box-${index}-${boxIndex}`,
                className: `scan-reader__box${active === index ? ' active' : ''}`,
                style: { left: `${x * 100}%`, top: `${y * 100}%`, width: `${Math.min(1 - x, w) * 100}%`, height: `${Math.min(1 - y, height) * 100}%` },
                title: item.text,
                'aria-label': `朗读：${item.text}`,
                onClick: () => speak(item, index)
              }, '')
            )))
          )
          )
        )
      );
    }

    return {
      inject: ['slots', 'sidebarRightTabs', 'sidebarRight', 'layout'],
      apply(ctx) {
        // The right sidebar is session-scoped: openTab() throws while the main
        // column shows a global panel and no Session surface is on screen.
        // Wait for the conversation to come back, then open the reader tab.
        const openReaderWhenReady = () => {
          let attempts = 0;
          const tryOpen = () => {
            if (ctx.sidebarRight.mounted.getSnapshot() !== undefined) {
              try { ctx.sidebarRight.openTab(TAB_KIND); return; } catch (_) {}
            }
            if (attempts++ < 60) setTimeout(tryOpen, 50);
          };
          setTimeout(tryOpen, 0);
        };
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: 'scan-reader', order: 50, label: '点读学习助手' }, ReaderIcon));
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: 'scan-reader',
          inject: () => ({
            openReaderWhenReady,
            closeLauncher: () => ctx.layout.selectPanel(null)
          })
        }, ReaderLauncher));
        ctx.sidebarRightTabs.register({ id: TAB_ID, kind: TAB_KIND, title: () => '点读学习助手', guide: [{ id: 'scan-reader', order: 50, title: () => '点读学习助手', description: () => '上传图片或扫描件，点击文字即可朗读' }] });
        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({ name: 'sidebar.right.pane.tab', key: TAB_ID }, ReaderPanel));
        ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({ name: 'sidebar.right.pane.tab.title', key: TAB_ID }, () => '点读学习助手'));
      }
    };
  },
});
