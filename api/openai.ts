// Vercel 서버리스 함수: /api/openai
// 브라우저에 OpenAI API 키를 노출하지 않고 Vercel 서버 환경변수(OPENAI_API_KEY)로만 호출합니다.

interface VercelRequest {
  method?: string;
  body?: unknown;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({
      error: 'OPENAI_API_KEY is not configured on the server.',
      fallback: true,
    });
    return;
  }

  try {
    const body =
      typeof req.body === 'string'
        ? (JSON.parse(req.body) as Record<string, unknown>)
        : ((req.body as Record<string, unknown>) || {});

    const messages = Array.isArray(body.messages) ? body.messages : [];
    const temperature = typeof body.temperature === 'number' ? body.temperature : 0.6;
    const responseFormat = body.response_format;

    if (messages.length === 0) {
      res.status(400).json({ error: 'messages array is required.' });
      return;
    }

    const payload: Record<string, unknown> = {
      model: 'gpt-4o-mini',
      temperature,
      messages,
    };
    if (responseFormat) {
      payload.response_format = responseFormat;
    }

    const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!openaiRes.ok) {
      const errText = await openaiRes.text().catch(() => '');
      res.status(openaiRes.status).json({
        error: `OpenAI API error (${openaiRes.status})`,
        detail: errText.slice(0, 200),
      });
      return;
    }

    const data = (await openaiRes.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data?.choices?.[0]?.message?.content || '';
    res.status(200).json({ content });
  } catch (error) {
    console.error('[쏙독 /api/openai] 서버리스 호출 오류:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}

