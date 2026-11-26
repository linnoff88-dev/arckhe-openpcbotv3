import { afterEach, describe, expect, it } from 'vitest';

import { argumentosCodex } from '../fila/runner-codex.js';
import { ehNivel, nivel, resolverModelo } from './modelos.js';

const CHAVES = ['ARCKHÉ_CLAUDE_SUPER', 'ARCKHÉ_CLAUDE_TOPO', 'ARCKHÉ_CLAUDE_TOPO_EFFORT',
  'ARCKHÉ_CLAUDE_EXECUTOR', 'ARCKHÉ_CLAUDE_EXECUTOR_EFFORT', 'ARCKHÉ_CODEX_MENOR', 'ARCKHÉ_OLLAMA_MENOR', 'ARCKHÉ_OLLAMA_TOPO'];
const antes = Object.fromEntries(CHAVES.map((k) => [k, process.env[k]]));

afterEach(() => {
  for (const k of CHAVES) {
    if (antes[k] === undefined) delete process.env[k];
    else process.env[k] = antes[k];
  }
});

describe('níveis centrais', () => {
  it('reconhece só os quatro níveis', () => {
    expect(['super', 'topo', 'executor', 'menor'].every(ehNivel)).toBe(true);
    expect(ehNivel('opus')).toBe(false);
  });

  it('lê modelo e esforço por motor (env vence o arquivo)', () => {
    process.env.ARCKHÉ_CLAUDE_EXECUTOR = 'claude-x';
    process.env.ARCKHÉ_CLAUDE_EXECUTOR_EFFORT = 'low';
    expect(nivel('claude', 'executor')).toEqual({ modelo: 'claude-x', esforco: 'low' });
    expect(resolverModelo('executor')).toBe('claude-x');
    expect(resolverModelo('claude-opus-5-5')).toBe('claude-opus-5-5');
  });

  it('super vazio herda o topo (modelo e esforço)', () => {
    // ARCKHÉ_OLLAMA_SUPER fica vazio no arquivo central de propósito (Ollama nêo tem super próprio)
    process.env.ARCKHÉ_OLLAMA_TOPO = 'q-topo';
    expect(nivel('ollama', 'super').modelo).toBe('q-topo');
  });

  it('codex: nível vira --model do central quando nêo há mapa', () => {
    process.env.ARCKHÉ_CODEX_MENOR = 'gpt-teste';
    const args = argumentosCodex({ prompt: 'p', perfil: { motor: 'codex', modelo: 'menor', esforco: 'low' } } as never, {});
    expect(args.join(' ')).toContain('--model gpt-teste');
  });
});
