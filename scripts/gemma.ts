// Local Ollama transport only. Reject remote-backed models before transmitting the sample.
import { object, runExtraction, type Generate, type Message } from './extraction.ts';
import { groupProject } from './project-wide.ts';
export const model = 'gemma4:e4b';

export function localModel(x: unknown) {
  return (
    object(x) &&
    !x.remote_host &&
    !x.remote_model &&
    object(x.model_info) &&
    object(x.details) &&
    x.details.family === 'gemma4' &&
    Array.isArray(x.capabilities) &&
    x.capabilities.includes('completion')
  );
}
export function rowsFrom(response: unknown): unknown[] {
  if (
    !object(response) ||
    response.model !== model ||
    response.done !== true ||
    response.done_reason !== 'stop' ||
    !object(response.message) ||
    response.message.role !== 'assistant' ||
    response.message.tool_calls ||
    typeof response.message.content !== 'string'
  )
    throw Error('Incomplete inference');
  const data: unknown = JSON.parse(response.message.content);
  if (!object(data) || !Array.isArray(data.rows) || Object.keys(data).length !== 1)
    throw Error('Invalid response');
  return data.rows;
}

function prepare(
  request: typeof fetch,
  limits: { num_ctx: number; num_predict: number },
  progress?: (status: string) => void,
) {
  return async (deadline: AbortSignal): Promise<Generate> => {
    const api = async (path: 'show' | 'chat', body: object, signal = deadline) => {
      const response = await request('http://127.0.0.1:11434/api/' + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, ...body }),
        redirect: 'error',
        signal: path === 'show' ? AbortSignal.any([deadline, AbortSignal.timeout(10000)]) : signal,
      });
      if (!response.ok) throw Error('Ollama unavailable');
      return (await response.json()) as unknown;
    };
    if (!localModel(await api('show', {}))) throw Error('Local Gemma required');
    return async (instructions, content, format, signal) => {
      const response = await api(
        'chat',
        {
          stream: false,
          think: false,
          format,
          options: { temperature: 0, seed: 42, ...limits },
          messages: [
            { role: 'system', content: instructions },
            { role: 'user', content },
          ],
        },
        signal,
      );
      if (
        object(response) &&
        typeof response.prompt_eval_count === 'number' &&
        typeof response.eval_count === 'number'
      ) {
        progress?.(
          `Prompt tokens=${response.prompt_eval_count} output tokens=${response.eval_count} truncated=${response.done_reason === 'length'}`,
        );
      }
      if (
        object(response) &&
        response.done_reason === 'length' &&
        response.done === true &&
        response.model === model
      )
        return null;
      return rowsFrom(response);
    };
  };
}

export async function extract(
  messages: Message[],
  request: typeof fetch = fetch,
  progress: (status: string) => void = () => {},
) {
  return runExtraction(
    messages,
    model,
    prepare(request, { num_ctx: 8192, num_predict: 3072 }),
    progress,
  );
}

export async function projectGemma(
  messages: Message[],
  request: typeof fetch = fetch,
  progress?: (status: string) => void,
) {
  return groupProject(
    messages,
    model,
    prepare(request, { num_ctx: 32768, num_predict: 8192 }, progress),
  );
}
