// Типограф для заголовков: не даёт словам висеть.
// 1) короткие предлоги и союзы приклеиваются к следующему слову («в Москве», «и детей»);
// 2) два последних слова заголовка склеиваются, чтобы на последней строке не оставалось одно слово.
const SHORT = /(^|[\s>(«])(в|во|и|с|со|к|ко|о|об|у|а|но|на|за|по|из|от|до|не|ни|для|при|под|над|без|про|что|как)\s+/giu;
const NB = ' ';

// заменить пробелы только в тексте, не трогая теги
function mapText(inner, fn) {
  return inner.split(/(<[^>]+>)/).map((part) => (part.startsWith('<') ? part : fn(part))).join('');
}
function glueLast(inner) {
  // ищем последний пробел между словами в текстовой части, идя с конца
  const parts = inner.split(/(<[^>]+>)/);
  let words = 0;
  for (let i = parts.length - 1; i >= 0; i--) {
    if (parts[i].startsWith('<')) { if (/^<br/i.test(parts[i])) return inner; continue; }
    const s = parts[i];
    for (let j = s.length - 1; j >= 0; j--) {
      if (s[j] === NB && words) return inner; // последнее слово уже приклеено
      if (/\s/.test(s[j]) && s[j] !== NB) {
        if (/\S/.test(s.slice(j + 1)) || words) { parts[i] = s.slice(0, j) + NB + s.slice(j + 1); return parts.join(''); }
      } else if (/\S/.test(s[j])) words = 1;
    }
  }
  return inner;
}
export function typograf(html) {
  return html.replace(/(<h([1-3])\b[^>]*>)([\s\S]*?)(<\/h\2>)/g, (m, open, _l, inner, close) => {
    let s = mapText(inner, (t) => t.replace(SHORT, (x, pre, w) => pre + w + NB));
    s = glueLast(s);
    return open + s + close;
  });
}
