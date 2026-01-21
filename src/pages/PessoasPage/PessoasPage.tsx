import { useEffect, useState } from "react";
import { api } from "../../api";
import type { Pessoa } from "../../types";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import "./PessoasPage.css";

export default function PessoasPage() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [nome, setNome] = useState("");
  const [idade, setIdade] = useState<number>(18);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [pessoaParaDeletar, setPessoaParaDeletar] = useState<Pessoa | null>(null);

  async function carregar() {
    setErro(null);
    const data = await api.listPessoas();
    setPessoas(data);
  }

  useEffect(() => {
    carregar().catch((e) => setErro(e.message));
  }, []);

  async function criar() {
    setLoading(true);
    setErro(null);
    setSucesso(null);
    try {
      await api.createPessoa({ nome, idade });
      setNome("");
      setIdade(18);
      setSucesso("Pessoa criada com sucesso!");
      await carregar();
    } catch (e: unknown) {
      setErro((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function confirmarDeletar() {
    if (!pessoaParaDeletar) return;
    setErro(null);
    try {
      await api.deletePessoa(pessoaParaDeletar.idPessoa);
      await carregar();
    } catch (e: unknown) {
      setErro((e as Error).message);
    } finally {
      setPessoaParaDeletar(null);
    }
  }

  return (
    <div>
      <div className="card">
        <div className="head">
          <h3>Cadastrar pessoa</h3>

          <p className="sub">
            Crie, liste e remova pessoas. Ao deletar, as movimentações da pessoa
            também são apagadas.
          </p>
        </div>

        <div className="body">
          <form action="" className="form">
            <div className="row">
              <div className="field">
                <label htmlFor="">Nome</label>
                <input
                  placeholder="Nome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="">Idade</label>
                <input
                  type="number"
                  min={1}
                  placeholder="Idade"
                  value={idade}
                  onChange={(e) => setIdade(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="actions">
              <button
                onClick={criar}
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? "Salvando..." : "Criar pessoa"}
              </button>

              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setNome("");
                  setIdade(18);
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
          <h3>Pessoas Cadastradas</h3>

          <p className="sub">Lista completa com ações rápidas.</p>
          <div className="kpi">
            <span>Total:</span>
            <strong>{pessoas.length}</strong>
            <span className="muted">pessoas</span>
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
                <th>Nome</th>
                <th>Idade</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pessoas.map((p) => (
                <tr key={p.idPessoa}>
                  <td>{p.nome}</td>
                  <td>{p.idade}</td>
                  <td>
                    <span className={p.idade >= 18 ? "pill ok" : "pill warn"}>
                      <span className="mini"></span>
                      {p.idade >= 18 ? "Maior de idade" : "Menor de idade"}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-danger" onClick={() => setPessoaParaDeletar(p)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 640 640" fill="currentColor">
                          <path d="M232.7 69.9L224 96L128 96C110.3 96 96 110.3 96 128C96 145.7 110.3 160 128 160L512 160C529.7 160 544 145.7 544 128C544 110.3 529.7 96 512 96L416 96L407.3 69.9C402.9 56.8 390.7 48 376.9 48L263.1 48C249.3 48 237.1 56.8 232.7 69.9zM512 208L128 208L149.1 531.1C150.7 556.4 171.7 576 197 576L443 576C468.3 576 489.3 556.4 490.9 531.1L512 208z"/>
                        </svg>
                        Deletar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {pessoas.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ opacity: 0.7 }}>
                    Nenhuma pessoa cadastrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={pessoaParaDeletar !== null}
        title="Deletar pessoa"
        message={`Tem certeza que deseja deletar "${pessoaParaDeletar?.nome}"? Isso apagará também as movimentações da pessoa.`}
        confirmText="Deletar"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={confirmarDeletar}
        onCancel={() => setPessoaParaDeletar(null)}
      />
    </div>
  );
}
