
const PREFIX = "JZR1:";
const STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const DEFAULT_KEY = "jiaozirui2025";

function permRev(i) { return (((i - 13 + 64) % 64) * 55) % 64; }
function charRev(ch) {
  const idx = STD.indexOf(ch);
  return idx === -1 ? ch : STD[permRev(idx)];
}

function strToBytes(str) {
  return Array.from(new TextEncoder().encode(str));
}

function bytesToStr(bytes) {
  return new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(bytes));
}

function b64Decode(str) {
  const bytes = [];
  str = str.replace(/\s+/g, "").replace(/=+$/, "");
  for (let i = 0; i < str.length; i += 4) {
    const c0 = STD.indexOf(str[i]), c1 = STD.indexOf(str[i + 1]);
    const c2 = (i + 2 < str.length) ? STD.indexOf(str[i + 2]) : -1;
    const c3 = (i + 3 < str.length) ? STD.indexOf(str[i + 3]) : -1;
    bytes.push((c0 << 2) | (c1 >> 4));
    if (c2 !== -1) bytes.push(((c1 & 0xf) << 4) | (c2 >> 2));
    if (c3 !== -1) bytes.push(((c2 & 3) << 6) | c3);
  }
  return bytes;
}

function b64Encode(bytes) {
  let encoded = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], hasB = i + 1 < bytes.length, hasC = i + 2 < bytes.length;
    const b = hasB ? bytes[i + 1] : 0, c = hasC ? bytes[i + 2] : 0;
    encoded += STD[a >> 2] + STD[((a & 3) << 4) | (b >> 4)] +
      (hasB ? STD[((b & 15) << 2) | (c >> 6)] : "=") +
      (hasC ? STD[c & 63] : "=");
  }
  return encoded;
}

function charForward(ch) {
  const idx = STD.indexOf(ch);
  return idx === -1 ? ch : STD[(idx * 7 + 13) % 64];
}

export function jzrEncrypt(value, key) {
  const kb = strToBytes(key || DEFAULT_KEY);
  if (!kb.length) throw new Error("加密密钥不能为空");
  const bytes = strToBytes(String(value));
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = ((bytes[i] ^ kb[i % kb.length]) + (i % 256)) % 256;
  }
  return PREFIX + Array.from(b64Encode(bytes), charForward).join("");
}

export function jzrDecrypt(text, key) {
  key = key || DEFAULT_KEY;
  const s = String(text || "").trim();
  if (s.indexOf(PREFIX) !== 0) throw new Error("无效代码：缺少 JZR1 前缀");
  const shuffled = s.substring(PREFIX.length);
  let b64 = "";
  for (let i = 0; i < shuffled.length; i++) b64 += charRev(shuffled[i]);
  const bytes = b64Decode(b64);
  const kb = strToBytes(key), kl = kb.length;
  for (let j = 0; j < bytes.length; j++) {
    bytes[j] = ((bytes[j] - (j % 256) + 256) % 256) ^ kb[j % kl];
  }
  return JSON.parse(bytesToStr(bytes));
}

export { DEFAULT_KEY as JZR_KEY };
