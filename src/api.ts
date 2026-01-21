import type {
  Pessoa, CreatePessoa,
  Categoria, CreateCategoria,
  Movimentacao, CreateMovimentacao,
  RelatorioPessoaResponse,
  RelatorioCategoriaResponse,
} from "./types";
const BASE_URL = import.meta.env.VITE_API_URL ?? "https://localhost:5148"; 

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options?.headers ?? {}) },
    ...options,
  });

  if (!res.ok) {
    // tenta ler erro padrão { message: "..." }
    let msg = `Erro ${res.status}`;
    try {
      const data = await res.json();
      msg = data?.message ?? msg;
    } catch {
      // nada
    }
    throw new Error(msg);
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;

  return (await res.json()) as T;
}

export const api = {
  // Pessoas
  listPessoas: () => request<Pessoa[]>("/api/pessoas"),
  createPessoa: (body: CreatePessoa) =>
    request<Pessoa>("/api/pessoas", { method: "POST", body: JSON.stringify(body) }),
  deletePessoa: (idPessoa: number) =>
    request<void>(`/api/pessoas/${idPessoa}`, { method: "DELETE" }),

  // Categorias
  listCategorias: () => request<Categoria[]>("/api/categorias"),
  createCategoria: (body: CreateCategoria) =>
    request<Categoria>("/api/categorias", { method: "POST", body: JSON.stringify(body) }),
  deleteCategoria: (idCategoria: number) =>
    request<void>(`/api/categorias/${idCategoria}`, { method: "DELETE" }),

  // Movimentações
  listMovimentacoes: () => request<Movimentacao[]>("/api/movimentacoes-financeiras"),
  createMovimentacao: (body: CreateMovimentacao) =>
    request<Movimentacao>("/api/movimentacoes-financeiras", { method: "POST", body: JSON.stringify(body) }),
  deleteMovimentacao: (idMovimentacaoFinanceira: number) =>
    request<void>(`/api/movimentacoes-financeiras/${idMovimentacaoFinanceira}`, { method: "DELETE" }),

  // Relatórios
  relatorioPorPessoa: (ordenarPor?: string, direcao?: string) => {
    const q = new URLSearchParams();
    if (ordenarPor) q.set("ordenarPor", ordenarPor);
    if (direcao) q.set("direcao", direcao);
    const qs = q.toString() ? `?${q.toString()}` : "";
    return request<RelatorioPessoaResponse>(`/api/relatorios/por-pessoa${qs}`);
  },

  relatorioPorCategoria: (ordenarPor?: string, direcao?: string) => {
    const q = new URLSearchParams();
    if (ordenarPor) q.set("ordenarPor", ordenarPor);
    if (direcao) q.set("direcao", direcao);
    const qs = q.toString() ? `?${q.toString()}` : "";
    return request<RelatorioCategoriaResponse>(`/api/relatorios/por-categoria${qs}`);
  },
};
