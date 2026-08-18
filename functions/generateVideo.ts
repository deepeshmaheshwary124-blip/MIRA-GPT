// Backend function: proxy for Replicate/Kling v1.6 video generation
// Keeps the API key server-side — client never sees it

export async function handler(req: Request): Promise<Response> {
  // Parse request body
  const body = await req.json();
  const { action, prompt, aspectRatio, duration, predictionId } = body;

  const REPLICATE_API = 'https://api.replicate.com/v1';
  const KLING_MODEL = 'kwaivgi/kling-v1.6-standard';
  const KLING_VERSION = 'e6f571e8d6990da3c96abf8d3082894024d652822f0ca3cd244acece84a1cc3e';
  const API_KEY = process.env.VID_API_KEY;

  if (!API_KEY) {
    return Response.json({ error: 'Video API key not configured' }, { status: 500 });
  }

  const headers: Record<string, string> = {
    'Authorization': `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
  };

  try {
    if (action === 'create') {
      // Create a new video generation prediction
      const response = await fetch(
        `${REPLICATE_API}/models/${KLING_MODEL}/versions/${KLING_VERSION}/predictions`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            input: {
              prompt: prompt || 'A cinematic product shot',
              aspect_ratio: aspectRatio || '16:9',
              duration: duration || 5,
              negative_prompt: 'blurry, low quality, distorted, watermark, text overlay',
              cfg_scale: 0.5,
            },
          }),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        return Response.json({ error: `Replicate error: ${error}` }, { status: response.status });
      }

      const data = await response.json();
      return Response.json({
        predictionId: data.id,
        status: data.status,
      });
    }

    if (action === 'poll') {
      // Poll an existing prediction
      const response = await fetch(`${REPLICATE_API}/predictions/${predictionId}`, { headers });

      if (!response.ok) {
        const error = await response.text();
        return Response.json({ error: `Replicate error: ${error}` }, { status: response.status });
      }

      const data = await response.json();
      const output = Array.isArray(data.output) ? data.output[0] : data.output;

      return Response.json({
        status: data.status,
        videoUrl: data.status === 'succeeded' ? output : undefined,
        error: data.error,
      });
    }

    return Response.json({ error: 'Unknown action. Use "create" or "poll".' }, { status: 400 });
  } catch (err) {
    return Response.json({ error: err.message || 'Internal error' }, { status: 500 });
  }
}
