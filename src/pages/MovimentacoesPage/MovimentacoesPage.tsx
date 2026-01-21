import { useEffect, useState } from "react";
import { api } from "../../api";
import type { Movimentacao, Pessoa, Categoria } from "../../types";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import "./MovimentacoesPage.css";

type TipoMovimentacao = "D" | "R";

export default function MovimentacoesPage() {
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState<number>(0);
  const [tipo, setTipo] = useState<TipoMovimentacao>("D");
  const [idCategoria, setIdCategoria] = useState<number>(0);
  const [idPessoa, setIdPessoa] = useState<number>(0);

  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [movParaDeletar, setMovParaDeletar] = useState<Movimentacao | null>(null);

  async function carregarMovimentacoes() {
    const data = await api.listMovimentacoes();
    setMovimentacoes(data);
  }

  async function carregarDependencias() {
    const [pessoasData, categoriasData] = await Promise.all([
      api.listPessoas(),
      api.listCategorias(),
    ]);
    setPessoas(pessoasData);
    setCategorias(categoriasData);
    if (pessoasData.length > 0) setIdPessoa(pessoasData[0].idPessoa);
    if (categoriasData.length > 0) setIdCategoria(categoriasData[0].idCategoria);
  }

  useEffect(() => {
    setErro(null);
    Promise.all([carregarMovimentacoes(), carregarDependencias()]).catch((e) =>
      setErro(e.message)
    );
  }, []);

  async function criar() {
    setLoading(true);
    setErro(null);
    setSucesso(null);
    try {
      await api.createMovimentacao({ descricao, valor, tipo, idCategoria, idPessoa });
      setDescricao("");
      setValor(0);
      setSucesso("Movimentação criada com sucesso!");
      await carregarMovimentacoes();
    } catch (e: unknown) {
      setErro((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function confirmarDeletar() {
    if (!movParaDeletar) return;
    setErro(null);
    try {
      await api.deleteMovimentacao(movParaDeletar.idMovimentacaoFinanceira);
      await carregarMovimentacoes();
    } catch (e: unknown) {
      setErro((e as Error).message);
    } finally {
      setMovParaDeletar(null);
    }
  }

  function getNomePessoa(id: number) {
    return pessoas.find((p) => p.idPessoa === id)?.nome ?? "-";
  }

  function getNomeCategoria(id: number) {
    return categorias.find((c) => c.idCategoria === id)?.descricao ?? "-";
  }

  function formatarValor(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  const totalReceitas = movimentacoes
    .filter((m) => m.tipo === "R")
    .reduce((acc, m) => acc + m.valor, 0);

  const totalDespesas = movimentacoes
    .filter((m) => m.tipo === "D")
    .reduce((acc, m) => acc + m.valor, 0);

  const saldo = totalReceitas - totalDespesas;

  return (
    <div>
      <div className="card">
        <div className="head">
          <h3>Nova movimentação</h3>

          <p className="sub">
            Registre receitas e despesas vinculadas a pessoas e categorias.
          </p>
        </div>

        <div className="body">
          <form action="" className="form">
            <div className="row-mov">
              <div className="field">
                <label>Descrição</label>
                <input
                  placeholder="Ex: Conta de luz, Salário..."
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Valor (R$)</label>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  placeholder="0,00"
                  value={valor}
                  onChange={(e) => setValor(Number(e.target.value))}
                />
              </div>
              <div className="field">
                <label>Tipo</label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as TipoMovimentacao)}
                >
                  <option value="D">Despesa</option>
                  <option value="R">Receita</option>
                </select>
              </div>
            </div>
            <div className="row-mov-2">
              <div className="field">
                <label>Pessoa</label>
                <select
                  value={idPessoa}
                  onChange={(e) => setIdPessoa(Number(e.target.value))}
                >
                  {pessoas.map((p) => (
                    <option key={p.idPessoa} value={p.idPessoa}>
                      {p.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Categoria</label>
                <select
                  value={idCategoria}
                  onChange={(e) => setIdCategoria(Number(e.target.value))}
                >
                  {categorias.map((c) => (
                    <option key={c.idCategoria} value={c.idCategoria}>
                      {c.descricao}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="actions">
              <button
                onClick={criar}
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? "Salvando..." : "Criar movimentação"}
              </button>

              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setDescricao("");
                  setValor(0);
                  setTipo("D");
                  setErro(null);
                  setSucesso(null);
                }}
              >
                Limpar
              </button>
            </div>
            {(sucesso || erro) && (
              <div className={`hint ${erro ? "error" : ""}`}>
                <span className="dot"></span>
                <div>
                  <strong>{erro ? "Erro: " : "Sucesso: "}</strong>
                  <span>{erro || sucesso}</span>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
      <div className="card">
        <div className="head">
          <h3>Movimentações</h3>

          <p className="sub">Lista completa com ações rápidas.</p>
          <div className="kpis">
            <div className="kpi">
              <span>Receitas:</span>
              <strong className="receita">{formatarValor(totalReceitas)}</strong>
            </div>
            <div className="kpi">
              <span>Despesas:</span>
              <strong className="despesa">{formatarValor(totalDespesas)}</strong>
            </div>
            <div className="kpi">
              <span>Saldo:</span>
              <strong className={saldo >= 0 ? "receita" : "despesa"}>
                {formatarValor(saldo)}
              </strong>
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table
            width="100%"
            cellPadding={8}
            style={{ borderCollapse: "collapse" }}
          >
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}>
                <th>Descrição</th>
                <th>Valor</th>
                <th>Tipo</th>
                <th>Pessoa</th>
                <th>Categoria</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {movimentacoes.map((m) => (
                <tr key={m.idMovimentacaoFinanceira}>
                  <td>{m.descricao}</td>
                  <td className={m.tipo === "R" ? "valor-receita" : "valor-despesa"}>
                    {m.tipo === "R" ? "+" : "-"} {formatarValor(m.valor)}
                  </td>
                  <td>
                    <span className={`pill ${m.tipo === "R" ? "ok" : "warn"}`}>
                      <span className="mini"></span>
                      {m.tipo === "R" ? "Receita" : "Despesa"}
                    </span>
                  </td>
                  <td>{getNomePessoa(m.idPessoa)}</td>
                  <td>{getNomeCategoria(m.idCategoria)}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="btn btn-danger"
                        onClick={() => setMovParaDeletar(m)}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 640 640" fill="currentColor">
                          <path d="M232.7 69.9L224 96L128 96C110.3 96 96 110.3 96 128C96 145.7 110.3 160 128 160L512 160C529.7 160 544 145.7 544 128C544 110.3 529.7 96 512 96L416 96L407.3 69.9C402.9 56.8 390.7 48 376.9 48L263.1 48C249.3 48 237.1 56.8 232.7 69.9zM512 208L128 208L149.1 531.1C150.7 556.4 171.7 576 197 576L443 576C468.3 576 489.3 556.4 490.9 531.1L512 208z"/>
                        </svg>
                        Deletar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {movimentacoes.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ opacity: 0.7 }}>
                    Nenhuma movimentação cadastrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={movParaDeletar !== null}
        title="Deletar movimentação"
        message={`Tem certeza que deseja deletar "${movParaDeletar?.descricao}"?`}
        confirmText="Deletar"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={confirmarDeletar}
        onCancel={() => setMovParaDeletar(null)}
      />
    </div>
  );
}
