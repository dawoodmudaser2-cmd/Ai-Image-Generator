/* ============================================
   API Module - Image Generation Backends
   ============================================ */

const API = (() => {
  /* ---------- Helpers ---------- */
  const isNetError = (err) => err.message?.includes('Failed to fetch') || err.name === 'TypeError';

  /* ---------- Hugging Face Inference API ---------- */
  const hfFetch = async (url, hfToken, payload) => {
    return fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${hfToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  };

  const hfParseResponse = async (response, model) => {
    const contentType = response.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (data?.generated_image) {
        return `data:image/png;base64,${data.generated_image}`;
      }
      if (Array.isArray(data) && data[0]?.generated_image) {
        return `data:image/png;base64,${data[0].generated_image}`;
      }
      console.warn(`[HF] ${model} returned JSON without image data:`, JSON.stringify(data).slice(0, 200));
      return null;
    }

    const blob = await response.blob();
    if (blob.type.startsWith('image/') || contentType.includes('octet-stream') || contentType.includes('binary') || blob.size > 100) {
      return URL.createObjectURL(blob);
    }
    console.warn(`[HF] ${model} non-image (type=${blob.type}, size=${blob.size})`);
    return null;
  };

  const generateViaHuggingFace = async ({ prompt, hfToken, model, width, height, negativePrompt, corsProxy }) => {
    if (!hfToken) throw new Error('Hugging Face token not configured. Add it in Settings.');
    if (!prompt) throw new Error('Prompt is required');

    const models_to_try = model
      ? [model]
      : ['black-forest-labs/FLUX.1-dev', 'stabilityai/stable-diffusion-xl-base-1.0', 'runwayml/stable-diffusion-v1-5'];

    for (const m of models_to_try) {
      const hfUrl = `https://api-inference.huggingface.co/models/${m}`;

      const payload = {
        inputs: prompt,
        parameters: {
          guidance_scale: 7.5,
          num_inference_steps: 28,
          negative_prompt: negativePrompt || undefined,
          width: width || 1024,
          height: height || 1024,
        },
        options: { wait_for_model: true },
      };

      const urlsToTry = [hfUrl];
      if (corsProxy) urlsToTry.push(`${corsProxy}${hfUrl}`);

      for (const url of urlsToTry) {
        try {
          const response = await hfFetch(url, hfToken, payload);

          if (response.status === 401) throw new Error('Hugging Face token is invalid. Update it in Settings.');

          if (response.status === 503) {
            const body = await response.text().catch(() => '');
            console.warn(`[HF] ${m} 503: ${body.slice(0, 200)}`);
            if (body.includes('loading')) throw new Error(`Model ${m} is loading. Try again in a moment.`);
            continue;
          }

          if (!response.ok) {
            console.warn(`[HF] ${m} (${response.status}), trying next model...`);
            continue;
          }

          const imageUrl = await hfParseResponse(response, m);
          if (imageUrl) return imageUrl;
        } catch (err) {
          if (err.message?.includes('token')) throw err;
          if (isNetError(err)) {
            if (url === urlsToTry[urlsToTry.length - 1]) {
              const hint = corsProxy
                ? `Check your CORS proxy URL or try a different one.`
                : `Enter a CORS proxy in Settings (e.g. https://corsproxy.io/?) or use a Custom Endpoint.`;
              throw new Error(`Cannot reach Hugging Face. ${hint}`);
            }
            continue;
          }
          if (url === urlsToTry[urlsToTry.length - 1]) throw err;
          continue;
        }
      }
    }
    throw new Error('All Hugging Face models failed to generate image.');
  };

  /* ---------- Replicate API (FLUX.1 Dev via Replicate) ---------- */
  const generateViaReplicate = async ({ prompt, apiKey, model, aspectRatio, negativePrompt }) => {
    if (!apiKey) throw new Error('Replicate API key not configured. Add it in Settings.');
    if (!prompt) throw new Error('Prompt is required');

    const modelId = model || 'black-forest-labs/flux-dev';

    const createRes = await fetch(`https://api.replicate.com/v1/models/${modelId}/predictions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: {
          prompt,
          negative_prompt: negativePrompt || undefined,
          guidance_scale: 7.5,
          num_inference_steps: 28,
          aspect_ratio: aspectRatio || '1:1',
          output_format: 'png',
          num_outputs: 1,
        },
      }),
    });

    if (createRes.status === 401) throw new Error('Replicate API key is invalid. Update it in Settings.');
    if (!createRes.ok) {
      const text = await createRes.text().catch(() => '');
      throw new Error(`Replicate API error (${createRes.status}): ${text.slice(0, 200)}`);
    }

    let prediction = await createRes.json();
    const pollUrl = prediction.urls?.get;
    if (!pollUrl) throw new Error('Replicate: no polling URL returned');

    while (prediction.status === 'starting' || prediction.status === 'processing') {
      await new Promise((r) => setTimeout(r, 2000));
      const pollRes = await fetch(pollUrl, {
        headers: { 'Authorization': `Bearer ${apiKey}` },
      });
      if (!pollRes.ok) throw new Error('Replicate: polling failed');
      prediction = await pollRes.json();
    }

    if (prediction.status === 'failed') {
      throw new Error(`Replicate: ${prediction.error || 'generation failed'}`);
    }

    if (prediction.status !== 'succeeded' || !prediction.output) {
      throw new Error(`Replicate: unexpected status "${prediction.status}"`);
    }

    let imageUrl = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
    if (!imageUrl) throw new Error('Replicate: no image in response');

    if (typeof imageUrl === 'string' && imageUrl.startsWith('data:image')) {
      return imageUrl;
    }
    if (typeof imageUrl === 'string' && imageUrl.startsWith('http')) {
      const imgRes = await fetch(imageUrl);
      if (!imgRes.ok) throw new Error('Replicate: failed to fetch image');
      const blob = await imgRes.blob();
      return URL.createObjectURL(blob);
    }

    throw new Error('Replicate: unexpected image format');
  };

  /* ---------- Custom Endpoint ---------- */
  const generateViaCustomEndpoint = async ({ prompt, endpoint, apiKey, width, height, negativePrompt, hfToken, hfModel }) => {
    const body = {
      prompt,
      negative_prompt: negativePrompt,
      width,
      height,
      num_outputs: 1,
      hf_token: hfToken || undefined,
      model: hfModel || undefined,
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { 'Authorization': `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => 'Unknown error');
      throw new Error(`Image API error (${response.status}): ${errText}`);
    }

    const contentType = response.headers.get('content-type') || '';

    if (contentType.includes('image')) {
      const blob = await response.blob();
      if (!blob.type.startsWith('image/')) {
        throw new Error('Custom endpoint returned non-image content');
      }
      return URL.createObjectURL(blob);
    }

    const data = await response.json();
    if (data?.error) throw new Error(data.error);

    let imageUrl =
      data?.data?.[0]?.url ||
      data?.output?.[0] ||
      data?.image ||
      data?.url ||
      data?.images?.[0]?.url ||
      data?.result?.[0] ||
      null;

    if (!imageUrl && data?.data?.[0]?.b64_json) {
      imageUrl = `data:image/png;base64,${data.data[0].b64_json}`;
    }
    if (!imageUrl && data?.b64_json) {
      imageUrl = `data:image/png;base64,${data.b64_json}`;
    }

    if (!imageUrl) throw new Error('No image URL in API response');
    return imageUrl;
  };

  /* ---------- Generate Image (Main Entry) ---------- */
  const generateImage = async ({
    prompt,
    hfToken,
    hfModel,
    endpoint = '',
    corsProxy = '',
    replicateKey = '',
    replicateModel = '',
    aspectRatio = '1:1',
    width = 1024,
    height = 1024,
    negativePrompt = '',
  } = {}) => {
    if (!prompt) throw new Error('Prompt is required');

    if (endpoint) {
      return await generateViaCustomEndpoint({ prompt, endpoint, width, height, negativePrompt, hfToken, hfModel });
    }

    const errors = [];

    if (hfToken) {
      try {
        return await generateViaHuggingFace({ prompt, hfToken, model: hfModel, width, height, negativePrompt, corsProxy });
      } catch (e) {
        errors.push(`HF: ${e.message}`);
      }
    }

    if (replicateKey) {
      try {
        return await generateViaReplicate({ prompt, apiKey: replicateKey, model: replicateModel, aspectRatio, negativePrompt });
      } catch (e) {
        errors.push(`Replicate: ${e.message}`);
      }
    }

    if (!hfToken && !replicateKey) {
      throw new Error('No API configured. Add a Hugging Face token or Replicate API key in Settings.');
    }

    throw new Error(`All generators failed:\n${errors.join('\n')}`);
  };

  return { generateImage };
})();
