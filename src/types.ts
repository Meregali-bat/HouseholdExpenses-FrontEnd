export type Pessoa = { idPessoa: number; nome: string; idade: number };
export type CreatePessoa = { nome: string; idade: number };

export type FinalidadeCategoria = 1 | 2 | 3;
export type Categoria = { idCategoria: number; descricao: string; finalidade: FinalidadeCategoria };
export type CreateCategoria = { descricao: string; finalidade: FinalidadeCategoria };

export type Movimentacao = {
  idMovimentacaoFinanceira: number;
  descricao: string;
  valor: number;
  tipo: "D" | "R";
  idCategoria: number;
  idPessoa: number;
};
export type CreateMovimentacao = {
  descricao: string;
  valor: number;
  tipo: "D" | "R";
  idCategoria: number;
  idPessoa: number;
};

export type RelatorioPessoaItem = {
  idPessoa: number;
  nome: string;
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
};
export type RelatorioPessoaResponse = {
  itens: RelatorioPessoaItem[];
  totalReceitasGeral: number;
  totalDespesasGeral: number;
  saldoGeral: number;
};

export type RelatorioCategoriaItem = {
  idCategoria: number;
  descricao: string;
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
};
export type RelatorioCategoriaResponse = {
  itens: RelatorioCategoriaItem[];
  totalReceitasGeral: number;
  totalDespesasGeral: number;
  saldoGeral: number;
};
