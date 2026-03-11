function apiError(message, status) {
  const err = new Error(message)
  err.status = status
  return err
}

async function parseError(response, fallbackMessage) {
  const contentType = response.headers.get('content-type') || ''
  let detail = ''

  if (contentType.includes('application/json')) {
    const payload = await response.json().catch(() => null)
    if (payload && typeof payload.detail === 'string') {
      detail = payload.detail
    } else if (payload && Array.isArray(payload.detail)) {
      detail = payload.detail
        .map((item) => (item && typeof item.msg === 'string' ? item.msg : ''))
        .filter(Boolean)
        .join(' ')
    }
  } else {
    detail = await response.text().catch(() => '')
  }

  throw apiError(detail || fallbackMessage, response.status)
}

function authHeaders() {
  const token = localStorage.getItem('access_token')
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

export async function generateText(text, level, desiredAIScore = 15) {
  const response = await fetch('/api/text/generate', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ text, level, desired_ai_score: desiredAIScore }),
  })

  if (!response.ok) await parseError(response, 'Generate failed.')
  return response.json()
}

export async function humanizeText(
  text,
  level = 'bachelor',
  desiredAIScore = 15,
  maxPasses = 8,
  timeoutSeconds = 80,
) {
  const response = await fetch('/api/text/humanize', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({
      text,
      level,
      desired_ai_score: desiredAIScore,
      max_passes: maxPasses,
      timeout_seconds: timeoutSeconds,
    }),
  })

  if (!response.ok) await parseError(response, 'Humanization failed.')
  return response.json()
}

export async function checkAI(text) {
  const response = await fetch('/api/text/ai-checker', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ text }),
  })

  if (!response.ok) await parseError(response, 'AI check failed.')
  return response.json()
}
