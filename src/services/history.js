function authHeaders() {
  const token = localStorage.getItem('access_token')
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

export async function saveHistory({ type, inputText, outputText, meta }) {
  const response = await fetch('/api/history', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({
      type,
      input_text: inputText,
      output_text: outputText ?? null,
      meta: meta ?? null,
    }),
  })
  if (!response.ok) throw new Error('Failed to save history')
  return response.json()
}

export async function fetchHistory({ page = 1, pageSize = 20, type = null } = {}) {
  const params = new URLSearchParams({ page, page_size: pageSize })
  if (type) params.set('type', type)

  const response = await fetch(`/api/history?${params}`, {
    headers: authHeaders(),
  })
  if (!response.ok) throw new Error('Failed to fetch history')
  return response.json()
}

export async function deleteHistoryItem(id) {
  const response = await fetch(`/api/history/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  })
  if (!response.ok) throw new Error('Failed to delete history item')
}
