/** 手动触发的本地词库匹配；命中仅供排查，不等于违规结论。 */
const VOCABULARY = [
  'COVID-19词库.txt', 'GFW补充词库.txt', '暴恐词库.txt', '补充词库.txt', '反动词库.txt',
  '非法网址.txt', '广告类型.txt', '零时-Tencent.txt', '民生词库.txt', '其他词库.txt',
  '色情词库.txt', '色情类型.txt', '涉枪涉爆.txt', '贪腐词库.txt', '网易前端过滤敏感词库.txt',
  '新思想启蒙.txt', '政治类型.txt'
];
const BASE = new URL('../Sensitive-lexicon-main/', import.meta.url);
let lexiconPromise;
function normalize(value) {
  return String(value).normalize('NFKC').toLowerCase()
    .replace(/[\s\u200b\u200c\u200d，。！？、；：,.!?;:()（）[\]{}“”"'`~·…-]/g, '');
}
async function fetchWords(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`词库无法读取（HTTP ${response.status}）`);
  if (url.endsWith('.json')) {
    const data = await response.json();
    if (!Array.isArray(data.words)) throw new Error('词库 JSON 结构异常');
    return data.words;
  }
  return (await response.text()).split(/\r?\n/);
}
function loadLexicon() {
  if (!lexiconPromise) {
    const urls = [new URL('ThirdPartyCompatibleFormats/TrChat/SensitiveLexicon.json', BASE).href,
      ...VOCABULARY.map(name => new URL(`Vocabulary/${name}`, BASE).href)];
    lexiconPromise = Promise.all(urls.map(fetchWords)).then(lists => [...new Set(lists.flat()
      .map(normalize)
      // 单字、纯数字、短英文常造成大量误报，排除。
      .filter(word => word.length >= 2 && !/^\d+$/.test(word) && (!/^[a-z0-9]+$/.test(word) || word.length >= 4)))].sort((a, b) => b.length - a.length))
      .catch(error => { lexiconPromise = undefined; throw error; });
  }
  return lexiconPromise;
}
export async function checkSensitiveText(text, maxMatches = 5) {
  const cleaned = normalize(text);
  if (!cleaned) return { matches: [], total: 0 };
  const words = await loadLexicon();
  const matches = [];
  // 找出最长的几个匹配，避免单词重叠造成海量显示。
  for (const word of words) {
    if (cleaned.includes(word) && !matches.some(item => item.includes(word))) {
      matches.push(word);
      if (matches.length >= maxMatches) break;
    }
  }
  return { matches, total: words.length };
}
