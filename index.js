import { execFile } from 'node:child_process';
import { lookup } from 'node:dns/promises';

/** Host half: same-origin PDF rendering and OCR backed by DSH's configured model. */
const MAX_BODY_BYTES = 15 * 1024 * 1024;
const ROUTE = '/scan-reader/ocr';
const GITHUB_API = 'https://api.github.com';
const GITHUB_RELAY_BODY_BYTES = 30 * 1024 * 1024;
const GITHUB_PATH = /^\/[A-Za-z0-9._~%!$&'()*+,;=:@/?-]+$/;
const PRIVATE_IP = /^(?:0\.|10\.|127\.|169\.254\.|192\.168\.)|^172\.(?:1[6-9]|2\d|3[01])\./;
// Refuses loopback / link-local / private-range hostnames and literal IPv6
// (the relay must never reach the host's own network).
function isPrivateHostname(hostname) {
  const name = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (name === 'localhost' || name.endsWith('.localhost') || name === '::1') return true;
  if (name.includes(':')) return true;
  return PRIVATE_IP.test(name);
}
export const inject = ['webServer', 'attachments', 'llm', 'agentDefaultModel'];

function normalizeSentence(item) {
  const text = typeof item?.text === 'string' ? item.text.trim() : '';
  if (!text) return null;
  const boxes = (Array.isArray(item.boxes) ? item.boxes : [item]).filter((box) =>
    box && [box.x, box.y, box.w, box.h].every(Number.isFinite) &&
    box.x >= 0 && box.x < 1 && box.y >= 0 && box.y < 1 && box.w > 0 && box.h > 0
  ).map(({ x, y, w, h }) => ({ x, y, w: Math.min(w, 1 - x), h: Math.min(h, 1 - y) }));
  return { text, boxes, ...(item.kind === 'pinyin' ? { kind: 'pinyin' } : {}) };
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readBody(req, limit = MAX_BODY_BYTES) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.byteLength;
    if (size > limit) { req.resume(); return null; }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}

function poppler(command, args, pdf, signal) {
  return new Promise((resolve, reject) => {
    const child = execFile(command, args, { encoding: 'buffer', maxBuffer: 8 * 1024 * 1024, timeout: 20000, signal, env: { PATH: `/opt/homebrew/bin:/usr/local/bin:${process.env.PATH || '/usr/bin:/bin'}`, LC_ALL: 'C' } }, (error, stdout) => error ? reject(error) : resolve(stdout));
    child.stdin.on('error', () => {});
    child.stdin.end(pdf);
  });
}

export function apply(ctx) {
  let rendering = false;
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact', path: '/scan-reader/pdf-page', auth: 'required',
    async handler(req, res, peer) {
      if (peer?.principal?.kind !== 'owner') return sendJson(res, 403, { error: '需要拥有者权限才能打开 PDF' });
      if (req.method !== 'POST') { res.setHeader('allow', 'POST'); return sendJson(res, 405, { error: 'POST required' }); }
      if (req.headers['content-type'] !== 'application/pdf') return sendJson(res, 415, { error: '请选择 PDF 文件' });
      const page = Number(new URL(req.url, 'http://localhost').searchParams.get('page'));
      if (!Number.isSafeInteger(page) || page < 1) return sendJson(res, 400, { error: '页码无效' });
      const limit = 25 * 1024 * 1024;
      if (Number(req.headers['content-length']) > limit) return sendJson(res, 413, { error: 'PDF 不能超过 25 MB' });
      if (rendering) return sendJson(res, 429, { error: '已有 PDF 页面正在打开，请稍后重试' });
      rendering = true;
      const controller = new AbortController();
      let reading = true;
      const timer = setTimeout(() => { if (reading) req.destroy(); controller.abort(); }, 45000);
      const abort = () => controller.abort();
      res.once('close', abort);
      try {
        const pdf = await readBody(req, limit);
        reading = false;
        if (!pdf) return sendJson(res, 413, { error: 'PDF 不能超过 25 MB' });
        if (pdf.subarray(0, 5).toString() !== '%PDF-') return sendJson(res, 400, { error: '无法读取此 PDF 文件' });
        const info = await poppler('pdfinfo', ['-'], pdf, controller.signal);
        const total = Number(/^Pages:\s+(\d+)\s*$/m.exec(info.toString())?.[1]);
        if (!Number.isSafeInteger(total) || page > total) return sendJson(res, 400, { error: 'PDF 页码超出范围' });
        const jpeg = await poppler('pdftoppm', ['-f', String(page), '-l', String(page), '-singlefile', '-scale-to', '2200', '-jpeg', '-'], pdf, controller.signal);
        if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) throw new Error('Missing JPEG');
        res.writeHead(200, { 'content-type': 'image/jpeg', 'cache-control': 'no-store', 'x-scan-reader-pages': String(total), 'x-content-type-options': 'nosniff' });
        res.end(jpeg);
      } catch (error) {
        if (res.destroyed) return;
        if (error?.code === 'ENOENT') return sendJson(res, 503, { error: 'DSH 主机未找到 Poppler（pdfinfo / pdftoppm）' });
        sendJson(res, 422, { error: 'PDF 无法渲染，请检查文件是否损坏、加密或页面过于复杂' });
      } finally {
        clearTimeout(timer);
        res.off('close', abort);
        rendering = false;
      }
    }
  }), 'scan-reader: PDF page route');

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE,
    auth: 'required',
    handler: async (req, res, peer) => {
      if (peer?.principal?.kind !== 'owner') {
        sendJson(res, 403, { error: 'owner access required' });
        return;
      }
      if (req.method !== 'POST') {
        res.setHeader('allow', 'POST');
        sendJson(res, 405, { error: 'POST required' });
        return;
      }
      const reply = (status, payload) => {
        const json = JSON.stringify(payload);
        res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
        res.end(json);
      };
      try {
        const raw = await readBody(req);
        if (raw === null) {
          reply(413, { error: 'image too large' });
          return;
        }
        const body = JSON.parse(raw.toString('utf8'));
        const mediaType = body?.mediaType;
        const data = body?.data;
        const mode = 'located';
        if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(mediaType) || typeof data !== 'string' || data.length === 0) { reply(400, { error: '请上传 PNG、JPEG、WebP 或 GIF 图片' }); return; }
        const admitted = await ctx.attachments.admitPromptContent([{ type: 'image', mediaType, data, name: typeof body.name === 'string' ? body.name.slice(0, 120) : 'scan' }]);
        const image = admitted.find((part) => part.type === 'image');
        if (!image) throw new Error('附件解析失败');
        const selection = ctx.agentDefaultModel.currentSelection();
        const prepared = await ctx.llm.prepareCall({
          provider: selection.provider,
          model: selection.model,
          ...(selection.reasoningEffort ? { reasoningEffort: selection.reasoningEffort } : {}),
          maxTokens: 4096
        });
        let text = '';
        let failure = null;
        for await (const chunk of prepared.stream({
          ...prepared.config,
          system: '你是点读 OCR 助手。保留图片原文及阅读顺序，不解释、不总结、不补写。只输出 JSON 数组，每项格式为 {"text":"从句首到句末的完整原文","boxes":[{"x":0.1,"y":0.2,"w":0.4,"h":0.05}]}。正文必须按完整句子分项，不按印刷行分项：逗号、顿号、分号、冒号和换行不是句末，跨行的句子合为一项。通常以句号、问号、感叹号等句末标点分句；不要把标题、作者或不同段落并入正文句子，不补写图片之外的文字。定位规则：① 先辨认实际印刷行，再把每行中属于同一句的片段归到该句的 boxes，按阅读顺序排列。跨三行的句子要给三个框，不漏掉末行；同一行有上一句结尾和下一句开头时，按实际字界拆成两个框，不能共用整行框。② 以该片段的正文为准：左右贴住首字符和末字符，上下覆盖完整字形，不把缩进、行尾空白或相邻行算进去。有对应汉字的拼音注音与该片段汉字同框，不单列、不拼进 text，也不能只框拼音而漏掉汉字。③ 先确定片段的左、上、右、下边界，再计算坐标：x = 左边界 / 整图宽度，y = 上边界 / 整图高度，w = (右边界 - 左边界) / 整图宽度，h = (下边界 - 上边界) / 整图高度。原点是整张输入图的左上角，所有值归一化到 0 至 1，不以段落或局部裁剪区域为基准。独立拼音保留原文并标记 "kind":"pinyin"，不要猜写汉字。外语正文照常保留。不要输出 Markdown。',
          messages: [{
            role: 'user',
            content: [{
              type: 'text',
              text: '请按完整句子转录图片文字，为句子在原图上的每一行片段分别标框。'
            }, {
              type: 'image',
              attachment: image.attachment
            }]
          }]
        })) {
          if (chunk.type === 'text-delta' && chunk.text) {
            text += chunk.text;
          }
          if (chunk.type === 'finish' && (chunk.reason?.kind === 'error' || chunk.reason?.kind === 'aborted')) {
            failure = chunk.reason.failure ?? { code: 'LLM_ERROR', message: '模型解析失败' };
          }
        }
        if (failure) {
          reply(502, { error: failure.message || '模型解析失败', code: failure.code });
          return;
        }
        if (!text.trim()) {
          reply(502, { error: '模型没有返回可识别文字' });
          return;
        }
        const rawText = text.trim();
        let chunks = null;
        try {
          const parsed = JSON.parse(rawText.replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i, '$1'));
          if (Array.isArray(parsed)) {
            chunks = parsed.map(normalizeSentence).filter(Boolean);
          }
        } catch (_) {}
        reply(200, {
          text: chunks ? chunks.map((item) => item.text).join('\n') : rawText,
          chunks: chunks?.length ? chunks : undefined,
          provider: selection.provider,
          model: selection.model,
          reasoningEffort: selection.reasoningEffort ?? null,
          mode
        });
      } catch (error) {
        reply(500, { error: error instanceof Error ? error.message : '模型解析失败' });
      }
    }
  }), 'scan-reader: model OCR route');

  // The web page runs under CSP connect-src 'self', so the browser cannot call
  // api.github.com directly. This relay forwards the share page uploads from
  // the owner's browser to GitHub; the token is passed through per request and
  // never stored.
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact', path: '/scan-reader/github', auth: 'required',
    async handler(req, res, peer) {
      if (peer?.principal?.kind !== 'owner') return sendJson(res, 403, { error: 'owner access required' });
      if (req.method !== 'POST') { res.setHeader('allow', 'POST'); return sendJson(res, 405, { error: 'POST required' }); }
      let body = null;
      try {
        const raw = await readBody(req, GITHUB_RELAY_BODY_BYTES);
        if (raw === null) return sendJson(res, 413, { error: '分享页过大，请减少页面内容后重试' });
        body = JSON.parse(raw.toString('utf8'));
      } catch (_) { return sendJson(res, 400, { error: '无效的转发请求' }); }
      const method = typeof body?.method === 'string' ? body.method : 'GET';
      const path = body?.path;
      const token = body?.token;
      const payload = body?.body;
      if (!['GET', 'PUT', 'POST', 'DELETE'].includes(method)) return sendJson(res, 400, { error: '不支持的转发方法' });
      if (typeof path !== 'string' || path.length === 0 || path.length > 2048 || path.includes('..') || !GITHUB_PATH.test(path)) return sendJson(res, 400, { error: '无效的转发路径' });
      if (typeof token !== 'string' || token.length === 0 || token.length > 200) return sendJson(res, 400, { error: '请在分享设置中填写 GitHub Token' });
      const hasPayload = payload !== undefined && payload !== null;
      const controller = new AbortController();
      const abort = () => controller.abort();
      res.once('close', abort);
      const timer = setTimeout(abort, 120000);
      try {
        const upstream = await fetch(`${GITHUB_API}${path}`, {
          method,
          headers: {
            authorization: `Bearer ${token}`,
            accept: 'application/vnd.github+json',
            'x-github-api-version': '2022-11-28',
            'user-agent': 'dsh-scan-reader',
            ...(hasPayload ? { 'content-type': 'application/json' } : {})
          },
          ...(hasPayload ? { body: typeof payload === 'string' ? payload : JSON.stringify(payload) } : {}),
          signal: controller.signal
        });
        const text = await upstream.text();
        res.statusCode = upstream.status;
        res.setHeader('content-type', 'application/json; charset=utf-8');
        res.setHeader('cache-control', 'no-store');
        if (upstream.status === 204) return res.end();
        res.end(text || 'null');
      } catch (error) {
        if (res.destroyed) return;
        if (error?.name === 'TimeoutError') return sendJson(res, 504, { error: '连接 GitHub 超时，请稍后重试' });
        sendJson(res, 502, { error: '无法连接 GitHub，请检查 DSH 主机的网络' });
      } finally {
        clearTimeout(timer);
        res.off('close', abort);
      }
    }
  }), 'scan-reader: GitHub relay route');

  // Custom TTS relay: the web page cannot call arbitrary TTS services under
  // CSP connect-src 'self', so the owner's browser sends the request here and
  // the host forwards it to the user-provided https URL. The authorization
  // value is passed through per request and never stored. HTTPS-only plus
  // private-address checks keep this from reaching the host's own network.
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact', path: '/scan-reader/tts', auth: 'required',
    async handler(req, res, peer) {
      if (peer?.principal?.kind !== 'owner') return sendJson(res, 403, { error: 'owner access required' });
      if (req.method !== 'POST') { res.setHeader('allow', 'POST'); return sendJson(res, 405, { error: 'POST required' }); }
      let body = null;
      try {
        const raw = await readBody(req, 128 * 1024);
        if (raw === null) return sendJson(res, 413, { error: '合成请求过大' });
        body = JSON.parse(raw.toString('utf8'));
      } catch (_) { return sendJson(res, 400, { error: '无效的合成请求' }); }
      const url = body?.url;
      const authorization = body?.authorization;
      const payload = body?.payload;
      if (typeof url !== 'string' || url.length === 0 || url.length > 2048) return sendJson(res, 400, { error: '请填写自定义 TTS 服务 URL' });
      let target = null;
      try { target = new URL(url); } catch (_) {}
      if (!target || target.protocol !== 'https:') return sendJson(res, 400, { error: '仅支持 https:// 开头的服务 URL' });
      if (target.username || target.password) return sendJson(res, 400, { error: 'URL 不能包含用户名或密码' });
      if (isPrivateHostname(target.hostname)) return sendJson(res, 400, { error: '服务 URL 不能指向本机或内网地址' });
      if (typeof authorization !== 'string' || authorization.length > 500) return sendJson(res, 400, { error: '鉴权头无效' });
      if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) return sendJson(res, 400, { error: '请求体无效' });
      const payloadJson = JSON.stringify(payload);
      if (payloadJson.length > 64 * 1024) return sendJson(res, 413, { error: '请求体过大' });
      const controller = new AbortController();
      const abort = () => controller.abort();
      res.once('close', abort);
      const timer = setTimeout(abort, 90000);
      try {
        // Resolve before connecting so a public hostname cannot redirect the
        // relay into a private address (DNS rebinding).
        const address = (await lookup(target.hostname, { signal: controller.signal })).address;
        if (PRIVATE_IP.test(address) || address === '::1' || address.toLowerCase().startsWith('fe80:')) return sendJson(res, 400, { error: '服务 URL 解析到了本机或内网地址' });
        const upstream = await fetch(target.href, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            ...(authorization ? { authorization } : {})
          },
          body: payloadJson,
          redirect: 'error',
          signal: controller.signal
        });
        const text = await upstream.text();
        if (text.length > 8 * 1024 * 1024) return sendJson(res, 502, { error: '自定义 TTS 返回过大' });
        res.statusCode = upstream.status;
        res.setHeader('content-type', 'application/json; charset=utf-8');
        res.setHeader('cache-control', 'no-store');
        res.end(text || 'null');
      } catch (error) {
        if (res.destroyed) return;
        if (error?.name === 'TimeoutError') return sendJson(res, 504, { error: '连接自定义 TTS 服务超时，请稍后重试' });
        sendJson(res, 502, { error: `无法连接自定义 TTS 服务：${error?.message || '网络错误'}` });
      } finally {
        clearTimeout(timer);
        res.off('close', abort);
      }
    }
  }), 'scan-reader: custom TTS relay route');
}
