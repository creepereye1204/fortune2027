(function () {
  'use strict';

  const sans = '-apple-system, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';
  const serif = '"Noto Serif KR", "Noto Serif CJK KR", "Songti SC", Batang, serif';
  const ink = '#39231f';
  const red = '#972436';
  const muted = '#75534a';

  function drawCard(kind, result, person, disclaimer, site) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 1080, 1350);
    gradient.addColorStop(0, '#fffaf0');
    gradient.addColorStop(.58, '#fff0d8');
    gradient.addColorStop(1, '#f3cfaf');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1080, 1350);
    ctx.strokeStyle = '#a34f43';
    ctx.lineWidth = 3;
    ctx.strokeRect(34, 34, 1012, 1282);
    ctx.strokeStyle = '#d3a27b';
    ctx.lineWidth = 1;
    ctx.strokeRect(44, 44, 992, 1262);
    ctx.textBaseline = 'middle';

    function text(value, x, y, size, options = {}) {
      ctx.font = `${options.bold ? 700 : 400} ${size}px ${options.serif ? serif : sans}`;
      ctx.fillStyle = options.color || ink;
      ctx.textAlign = options.align || 'left';
      if (options.maxWidth) ctx.fillText(value, x, y, options.maxWidth);
      else ctx.fillText(value, x, y);
    }

    function wrap(value, x, y, size, width, options = {}) {
      ctx.font = `${options.bold ? 700 : 400} ${size}px ${sans}`;
      const lines = [];
      let line = '';
      for (const character of value) {
        if (line && ctx.measureText(line + character).width > width) {
          lines.push(line.trimEnd());
          line = character.trimStart();
        } else {
          line += character;
        }
      }
      if (line) lines.push(line.trimEnd());
      lines.forEach((part, index) => text(part, x, y + index * (size + 9), size, options));
      return y + lines.length * (size + 9);
    }

    function center(value, y, size, options = {}) {
      text(value, 540, y, size, { ...options, align: 'center', maxWidth: 900 });
    }

    function rule(y) {
      ctx.strokeStyle = '#d5a68b';
      ctx.beginPath();
      ctx.moveTo(90, y);
      ctx.lineTo(990, y);
      ctx.stroke();
    }

    function stars(score, x, y) {
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        for (let point = 0; point < 10; point++) {
          const angle = Math.PI * (point / 5 - .5);
          const radius = point % 2 ? 6.5 : 14;
          const px = x + i * 34 + radius * Math.cos(angle);
          const py = y + radius * Math.sin(angle);
          if (point === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = '#a25031';
        ctx.lineWidth = 2;
        ctx.stroke();
        if (i < score) {
          ctx.fillStyle = '#a25031';
          ctx.fill();
        }
      }
    }

    const match = kind === 'match';
    center(match ? '2027 친구 궁합' : '2027 신년운세', 104, 50, { bold: true, color: red });
    center(match ? person.name + '님 · 링크 보낸 친구' : person.name + '님 · ' + person.zodiac + '띠',
      167, 31, { color: muted });
    rule(203);

    if (match) {
      center(String(result.score), 435, 240, { bold: true, serif: true, color: red });
      center('/ 100', 573, 38, { color: muted });
      wrap(result.comment, 540, 715, 46, 860, { align: 'center', bold: true });
      rule(878);
      center('케미 키워드', 945, 32, { bold: true, color: red });
      result.keywords.forEach((word, index) => {
        const x = 96 + index * 300;
        ctx.fillStyle = '#f5deca';
        ctx.fillRect(x, 986, 288, 71);
        text(word, x + 144, 1022, 32, { bold: true, align: 'center', maxWidth: 260 });
      });
    } else {
      center(result.character, 340, 218, { serif: true, color: red });
      center(result.reading + ' · ' + result.meaning, 491, 34, { bold: true });
      wrap(result.summary, 540, 547, 33, 900, { align: 'center', color: red, bold: true });
      rule(608);
      let y = 644;
      for (const category of result.categories) {
        text(category.label, 98, y, 31, { bold: true });
        stars(category.score, 824, y);
        y = wrap(category.comment, 98, y + 41, 29, 884) + 11;
      }
      rule(y - 13);
      const luckyY = Math.max(1009, y + 4);
      text('행운의 색', 98, luckyY, 23, { color: muted });
      text('행운의 숫자', 486, luckyY, 23, { color: muted });
      text('행운의 달', 778, luckyY, 23, { color: muted });
      ctx.beginPath();
      ctx.arc(111, luckyY + 37, 12, 0, 2 * Math.PI);
      ctx.fillStyle = result.color.hex;
      ctx.fill();
      text(result.color.name, 133, luckyY + 37, 30, { bold: true });
      text(String(result.number), 486, luckyY + 37, 30, { bold: true });
      text(result.month + '월', 778, luckyY + 37, 30, { bold: true });
      text('올해 이것만은 하지 마세요', 98, luckyY + 86, 25, { bold: true, color: red });
      wrap(result.caution, 98, luckyY + 123, 28, 884);
    }

    center(disclaimer, 1237, 23, { color: muted });
    center(site, 1273, 21, { color: muted });
    return canvas;
  }

  globalThis.FortuneCard = { drawCard };
}());
