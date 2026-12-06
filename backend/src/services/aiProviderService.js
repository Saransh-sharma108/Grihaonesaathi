import config from '../config/env.js';

export function isAiProviderConfigured() {
  return Boolean(config.ai.apiKey && config.ai.model);
}

export async function generateAssistantReply(messages) {
  if (!isAiProviderConfigured()) {
    throw new Error('Saathi AI provider is not configured.');
  }

  const baseUrl = config.ai.baseUrl.replace(/\/+$/, '');
  const url = new URL(`${baseUrl}/chat/completions`);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('Saathi AI provider URL must use HTTP or HTTPS.');
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.ai.apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      model: config.ai.model,
      messages,
      temperature: 0.2,
      max_tokens: 800,
      response_format: { type: 'json_object' },
    }),
    signal: AbortSignal.timeout(config.ai.timeoutMs),
  });

  if (!response.ok) {
    const error = new Error('AI provider returned an unsuccessful response.');
    error.statusCode = response.status;
    throw error;
  }

  const payload = await response.json();
  const content = payload?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('AI provider returned an empty response.');
  }

  let result;
  try {
    result = JSON.parse(content);
  } catch {
    throw new Error('AI provider returned a response that was not valid JSON.');
  }
  if (
    !result ||
    typeof result.answer !== 'string' ||
    !result.answer.trim() ||
    result.answer.length > 8000 ||
    !Array.isArray(result.citedSourceIds) ||
    result.citedSourceIds.length > 10
  ) {
    throw new Error('AI provider returned a response with an invalid structure.');
  }
  return {
    answer: result.answer.trim(),
    citedSourceIds: result.citedSourceIds,
    classification: result.classification,
  };
}
