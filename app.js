'use strict';

const BOOTH_URL = 'https://seonbom.com/b/2027-new-year-fortune-card-you-6cw7h';

(function () {
  const logic = globalThis.FortuneLogic;
  const byId = id => document.getElementById(id);
  const setText = (id, value) => { byId(id).textContent = value; };
  const form = byId('fortune-form');
  const nameField = byId('person-name');
  const results = byId('results');
  const submit = byId('submit');
  const loading = byId('loading');
  const feedback = byId('feedback');
  const fileMode = location.protocol === 'file:';
  const site = document.querySelector('meta[property="og:url"]').content;
  const friendSeed = logic.decodeCode(new URLSearchParams(location.search).get('c'));
  const disclaimer = byId('disclaimer').textContent;
  let currentSeed = null;
  let renderVersion = 0;

  const exports = {
    fortune: { filename: '2027-fortune.png', blob: null, url: null },
    match: { filename: '2027-compatibility.png', blob: null, url: null },
  };

  byId('invite').hidden = friendSeed === null;
  byId('vote').href = BOOTH_URL;

  function element(tag, text, className) {
    const item = document.createElement(tag);
    item.textContent = text;
    if (className) item.className = className;
    return item;
  }

  function showFortune(result, person) {
    setText('identity', person.name + '님 · ' + person.zodiac + '띠');
    setText('character', result.character);
    setText('reading', result.reading);
    setText('meaning', result.meaning);
    setText('summary', result.summary);
    byId('scores').replaceChildren(...result.categories.map(category => {
      const row = element('li', '');
      const line = element('div', '', 'score-line');
      const stars = element('span', '★'.repeat(category.score) + '☆'.repeat(5 - category.score), 'stars');
      stars.setAttribute('role', 'img');
      stars.setAttribute('aria-label', '별 5개 중 ' + category.score + '개');
      line.append(element('strong', category.label), stars);
      row.append(line, element('p', category.comment));
      return row;
    }));
    setText('color', result.color.name);
    byId('swatch').style.backgroundColor = result.color.hex;
    setText('number', result.number);
    setText('month', result.month + '월');
    setText('caution', result.caution);
  }

  function showMatch(result, person) {
    setText('match-people', person.name + '님 · 링크 보낸 친구');
    setText('match-score', result.score);
    setText('match-comment', result.comment);
    byId('keywords').replaceChildren(...result.keywords.map(keyword => element('li', keyword)));
    byId('match').hidden = false;
  }

  function makeFile(kind) {
    const { blob, filename } = exports[kind];
    return new File([blob], filename, { type: 'image/png' });
  }

  async function renderImage(kind, result, person, version) {
    try {
      await document.fonts.ready;
      if (version !== renderVersion) return;
      const canvas = globalThis.FortuneCard.drawCard(kind, result, person, disclaimer, site);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (version !== renderVersion) return;
      if (!blob) throw new Error('PNG encoding failed');
      const entry = exports[kind];
      entry.blob = blob;
      entry.url = URL.createObjectURL(blob);
      const image = byId(kind + '-image');
      image.src = entry.url;
      image.hidden = false;
      byId('save-' + kind).disabled = false;
      if (kind === 'fortune' && typeof navigator.share === 'function') {
        try {
          byId('share-fortune').hidden = !navigator.canShare?.({ files: [makeFile(kind)] });
        } catch {
          byId('share-fortune').hidden = true;
        }
      }
    } catch {
      if (version === renderVersion) feedback.textContent = '카드 이미지를 만들 수 없어요.';
    }
  }

  function saveImage(kind) {
    const entry = exports[kind];
    if (!entry.url) return;
    const link = document.createElement('a');
    link.href = entry.url;
    link.download = entry.filename;
    document.body.append(link);
    link.click();
    link.remove();
  }

  function scrollToHeading(id) {
    const heading = byId(id);
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  nameField.addEventListener('input', () => nameField.setCustomValidity(''));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const name = nameField.value.trim().normalize('NFC');
    if (!name) {
      nameField.setCustomValidity('이름을 입력해 주세요.');
      nameField.reportValidity();
      return;
    }
    if (submit.disabled) return;
    const birth = byId('birth').value;
    const person = { name, zodiac: logic.zodiac(Number(birth.slice(0, 4))) };
    currentSeed = logic.inputSeed(name, birth, byId('mbti').value);
    const version = ++renderVersion;
    form.reset();
    submit.disabled = true;
    loading.textContent = '올해의 한 글자를 고르는 중…';
    await new Promise(resolve => setTimeout(resolve, 1200));
    loading.textContent = '';
    submit.disabled = false;
    const result = logic.generate(currentSeed);
    showFortune(result, person);
    if (friendSeed !== null) {
      const match = logic.compat(currentSeed, friendSeed);
      showMatch(match, person);
      void renderImage('match', match, person, version);
    }
    byId('entry').hidden = true;
    results.hidden = false;
    scrollToHeading('fortune-title');
    void renderImage('fortune', result, person, version);
  });

  byId('save-fortune').addEventListener('click', () => saveImage('fortune'));
  byId('save-match').addEventListener('click', () => saveImage('match'));

  byId('share-fortune').addEventListener('click', async () => {
    try {
      await navigator.share({ files: [makeFile('fortune')], title: '2027 신년운세' });
    } catch (error) {
      if (error.name !== 'AbortError') feedback.textContent = '공유를 열 수 없어요. 이미지를 저장해 주세요.';
    }
  });

  byId('invite-friend').addEventListener('click', async () => {
    const version = renderVersion;
    // A local file has an opaque origin, so its invitation uses the public page.
    const base = fileMode ? site : location.origin + location.pathname;
    const url = base + '?c=' + logic.encodeCode(currentSeed);
    let copied = false;
    let shared = false;
    // Start clipboard access and native sharing in the click's activation window.
    const copying = (async () => {
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch {
        // Selecting the readonly link lets users copy it on restricted browsers.
      }
    })();
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: '2027 친구 궁합', url });
        shared = true;
      }
    } catch {
      // The copied or manually selectable link is available if sharing closes.
    }
    await copying;
    if (version !== renderVersion) return;
    if (!copied) {
      byId('link-fallback').hidden = false;
      const field = byId('friend-link');
      field.value = url;
      field.focus();
      field.select();
    }
    feedback.textContent = copied ? '궁합 링크를 복사했어요.' :
      shared ? '궁합 링크를 공유했어요.' : '선택된 궁합 링크를 복사해 주세요.';
  });

  byId('reset').addEventListener('click', () => {
    ++renderVersion;
    currentSeed = null;
    for (const [kind, entry] of Object.entries(exports)) {
      const image = byId(kind + '-image');
      image.hidden = true;
      image.removeAttribute('src');
      if (entry.url) URL.revokeObjectURL(entry.url);
      entry.url = null;
      entry.blob = null;
      byId('save-' + kind).disabled = true;
    }
    setText('identity', '');
    setText('match-people', '');
    byId('share-fortune').hidden = true;
    byId('match').hidden = true;
    byId('link-fallback').hidden = true;
    byId('friend-link').value = '';
    feedback.textContent = '';
    results.hidden = true;
    byId('entry').hidden = false;
    scrollToHeading('site-title');
  });
}());
