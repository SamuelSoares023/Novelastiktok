// Lê a resposta como JSON; se o servidor devolver texto puro (ex.: erro/timeout da Vercel),
// mostra uma mensagem legível em vez de "Unexpected token ... is not valid JSON".
export async function readJson<T = Record<string, unknown>>(res: Response): Promise<T> {
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    const lower = text.toLowerCase();
    const hint =
      res.status === 504 || lower.includes("timeout") || lower.includes("an error occurred")
        ? "O servidor demorou demais ou falhou. Tente novamente em instantes."
        : `Resposta inesperada do servidor (${res.status}).`;
    return { error: `${hint} ${text.slice(0, 120)}`.trim() } as T;
  }
}
