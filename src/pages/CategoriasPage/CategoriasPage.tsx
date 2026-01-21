import { useEffect, useState } from "react";
import { api } from "../../api";
import type { Categoria, FinalidadeCategoria } from "../../types";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import "./CategoriasPage.css";

const FINALIDADE_LABELS: Record<FinalidadeCategoria, string> = {
  1: "Despesa",
  2: "Receita",
  3: "Ambas",
};

const FINALIDADE_CLASS: Record<FinalidadeCategoria, string> = {
  1: "warn",
  2: "ok",
  3: "info",
};

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [descricao, setDescricao] = useState("");
  const [finalidade, setFinalidade] = useState<FinalidadeCategoria>(1);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [categoriaParaDeletar, setCategoriaParaDeletar] = useState<Categoria | null>(null);

  async function carregar() {
    setErro(null);
    const data = await api.listCategorias();
    setCategorias(data);
  }

  useEffect(() => {
    carregar().catch((e) => setErro(e.message));
  }, []);

  async function criar() {
    setLoading(true);
    setErro(null);
    setSucesso(null);
    try {
      await api.createCategoria({ descricao, finalidade });
      setDescricao("");
      setFinalidade(1);
      setSucesso("Categoria criada com sucesso!");
      await carregar();
    } catch (e: unknown) {
      setErro((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function confirmarDeletar() {
    if (!categoriaParaDeletar) return;
    setErro(null);
    try {
      await api.deleteCategoria(categoriaParaDeletar.idCategoria);
      await carregar();
    } catch (e: unknown) {
      setErro((e as Error).message);
    } finally {
      setCategoriaParaDeletar(null);
    }
  }

  return (
    <div>
      <div className="card">
        <div className="head">
          <h3>Cadastrar categoria</h3>

          <p className="sub">
            Crie, liste e remova categorias. As categorias são usadas para classificar as movimentações.
          </p>
        </div>

        <div className="body">
          <form action="" className="form">
            <div className="row-categoria">
              <div className="field">
                <label htmlFor="">Descrição</label>
                <input
                  placeholder="Ex: Alimentação, Salário..."
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="">Finalidade</label>
                <select
                  value={finalidade}
                  onChange={(e) => setFinalidade(Number(e.target.value) as FinalidadeCategoria)}
                >
                  <option value={1}>Despesa</option>
                  <option value={2}>Receita</option>
                  <option value={3}>Ambas</option>
                </select>
              </div>
            </div>
            <div className="actions">
              <button
                onClick={criar}
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? "Salvando..." : "Criar categoria"}
              </button>

              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setDescricao("");
                  setFinalidade(1);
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
          <h3>Categorias Cadastradas</h3>

          <p className="sub">Lista completa com ações rápidas.</p>
          <div className="kpi">
            <span>Total:</span>
            <strong>{categorias.length}</strong>
            <span className="muted">categorias</span>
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
                <th>Finalidade</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {categorias.map((c) => (
                <tr key={c.idCategoria}>
                  <td>{c.descricao}</td>
                  <td>
                    <span className={`pill ${FINALIDADE_CLASS[c.finalidade]}`}>
                      <span className="mini"></span>
                      {FINALIDADE_LABELS[c.finalidade]}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-danger" onClick={() => setCategoriaParaDeletar(c)}><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 640 640" fill="currentColor">
                          <path d="M232.7 69.9L224 96L128 96C110.3 96 96 110.3 96 128C96 145.7 110.3 160 128 160L512 160C529.7 160 544 145.7 544 128C544 110.3 529.7 96 512 96L416 96L407.3 69.9C402.9 56.8 390.7 48 376.9 48L263.1 48C249.3 48 237.1 56.8 232.7 69.9zM512 208L128 208L149.1 531.1C150.7 556.4 171.7 576 197 576L443 576C468.3 576 489.3 556.4 490.9 531.1L512 208z"/>
                        </svg>Deletar</button>
                    </div>
                  </td>
                </tr>
              ))}
              {categorias.length === 0 && (
                <tr>
                  <td colSpan={3} style={{ opacity: 0.7 }}>
                    Nenhuma categoria cadastrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={categoriaParaDeletar !== null}
        title="Deletar categoria"
        message={`Tem certeza que deseja deletar "${categoriaParaDeletar?.descricao}"? Isso pode afetar as movimentações vinculadas.`}
        confirmText="Deletar"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={confirmarDeletar}
        onCancel={() => setCategoriaParaDeletar(null)}
      />
    </div>
  );
}
