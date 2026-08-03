/* ============================================
   Local CORS Proxy Server
   ============================================
   Usage: node server/proxy.js
   Then set Custom API Endpoint in Settings to:
   http://localhost:3001/generate
   ============================================ */

const http = require('http');
const https = require('https');
const url = require('url');

const PORT = 3001;
const HF_API = 'api-inference.huggingface.co';

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  let body = '';
  req.on('data', (chunk) => { body += chunk; });
  req.on('end', () => {
    try {
      const parsed = JSON.parse(body);
      const prompt = parsed.prompt || parsed.inputs;
      const hfToken = parsed.hf_token || parsed.hfToken;
      const model = parsed.model || 'black-forest-labs/FLUX.1-dev';
      const negativePrompt = parsed.negative_prompt || parsed.negativePrompt || '';
      const width = parsed.width || 1024;
      const height = parsed.height || 1024;

      if (!prompt) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Prompt is required' }));
      }

      if (!hfToken) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Hugging Face token is required' }));
      }

      console.log(`[Proxy] Generating: "${prompt.slice(0, 60)}..." on ${model}`);

      const payload = JSON.stringify({
        inputs: prompt,
        parameters: {
          guidance_scale: 7.5,
          num_inference_steps: 28,
          negative_prompt: negativePrompt || undefined,
          width,
          height,
        },
        options: { wait_for_model: true },
      });

      const options = {
        hostname: HF_API,
        path: `/models/${model}`,
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${hfToken}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
        timeout: 120000,
      };

      const hfReq = https.request(options, (hfRes) => {
        const contentType = hfRes.headers['content-type'] || '';
        const chunks = [];

        hfRes.on('data', (chunk) => chunks.push(chunk));
        hfRes.on('end', () => {
          const buffer = Buffer.concat(chunks);

          console.log(`[Proxy] HF status: ${hfRes.statusCode}, type: ${contentType}, size: ${buffer.length}`);

          if (hfRes.statusCode === 401) {
            res.writeHead(401, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'Invalid Hugging Face token' }));
          }

          if (hfRes.statusCode === 503) {
            const text = buffer.toString('utf8');
            console.warn(`[Proxy] HF 503: ${text.slice(0, 200)}`);
            res.writeHead(503, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: `Model ${model} is loading. Try again.`, detail: text }));
          }

          if (!hfRes.statusCode || hfRes.statusCode < 200 || hfRes.statusCode >= 300) {
            const text = buffer.toString('utf8');
            console.warn(`[Proxy] HF error ${hfRes.statusCode}: ${text.slice(0, 200)}`);
            res.writeHead(hfRes.statusCode, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: `HF API error (${hfRes.statusCode})`, detail: text.slice(0, 500) }));
          }

          if (contentType.includes('image')) {
            res.writeHead(200, {
              'Content-Type': contentType,
              'Content-Length': buffer.length,
              'Cache-Control': 'public, max-age=3600',
            });
            return res.end(buffer);
          }

          const text = buffer.toString('utf8');
          console.log(`[Proxy] HF non-image response: ${text.slice(0, 200)}`);

          try {
            const json = JSON.parse(text);
            if (json?.generated_image) {
              const img = Buffer.from(json.generated_image, 'base64');
              res.writeHead(200, {
                'Content-Type': 'image/png',
                'Content-Length': img.length,
                'Cache-Control': 'public, max-age=3600',
              });
              return res.end(img);
            }
          } catch {}

          res.writeHead(502, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'HF returned non-image response', detail: text.slice(0, 500) }));
        });
      });

      hfReq.on('error', (err) => {
        console.error(`[Proxy] Request error: ${err.message}`);
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: `HF request failed: ${err.message}` }));
      });

      hfReq.on('timeout', () => {
        hfReq.destroy();
        console.error('[Proxy] Request timed out');
        res.writeHead(504, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'HF request timed out after 120s' }));
      });

      hfReq.write(payload);
      hfReq.end();
    } catch (err) {
      console.error(`[Proxy] Parse error: ${err.message}`);
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Invalid JSON body' }));
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n  AI Image Generator Proxy Server`);
  console.log(`  Running at http://localhost:${PORT}`);
  console.log(`  Set your app's Custom API Endpoint to: http://localhost:${PORT}/generate`);
  console.log(`  Press Ctrl+C to stop\n`);
});
