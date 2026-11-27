/** 统一的外链/API 校验和响应大小限制；不得在前端保存服务端共享密钥。 */
export function safeHttpsURL(candidate, maxLength = 1600) {
  if (typeof candidate !== 'string' || !candidate || candidate.length > maxLength ||
      candidate !== candidate.trim() || /[\u0000-\u0020\u007f\\]/.test(candidate)) return null;
  try {
    const url = new URL(candidate);
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return null;
    return url.href;
  } catch { return null; }
}

export function validateCloudEndpoint(candidate) {
  if (typeof candidate !== 'string' || !candidate || candidate.length > 2000 ||
      candidate !== candidate.trim() || /[\u0000-\u0020\u007f\\]/.test(candidate)) {
    throw new Error('接口地址无效：必须为 HTTPS Chat Completions 地址');
  }
  let url;
  try { url = new URL(candidate); }
  catch { throw new Error('接口地址无效：必须为 HTTPS Chat Completions 地址'); }
  if (url.protocol !== 'https:' || !url.hostname || url.username || url.password ||
      url.search || url.hash || !/(?:\/v1)?\/chat\/completions$/.test(url.pathname)) {
    throw new Error('接口地址无效：必须为 HTTPS Chat Completions 地址');
  }
  return url.href;
}

/** 流式读取以限制恶意或失控的 API 响应所占用的内存。 */
export async function readLimitedJson(response, maxBytes = 1024 * 1024) {
  const declared = Number(response.headers?.get('content-length'));
  if (Number.isFinite(declared) && declared > maxBytes) throw new Error('云端回复体积过大，已停止读取');
  if (!response.body?.getReader) throw new Error('当前环境无法安全读取云端回复');
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0, text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new Error('云端回复体积过大，已停止读取');
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  try { return JSON.parse(text); }
  catch { throw new Error('云端接口没有返回有效的 JSON'); }
}
