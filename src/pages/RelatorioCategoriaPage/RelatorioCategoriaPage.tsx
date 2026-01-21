import { useEffect, useState } from "react";
import { api } from "../../api";
import type { RelatorioCategoriaResponse } from "../../types";
import "./RelatorioCategoriaPage.css";

type OrdenarPor = "descricao" | "receitas" | "despesas" | "saldo";
type Direcao = "asc" | "desc";

export default function RelatorioCategoriaPage() {
  const [relatorio, setRelatorio] = useState<RelatorioCategoriaResponse | null>(null);
  const [ordenarPor, setOrdenarPor] = useState<OrdenarPor>("descricao");
  const [direcao, setDirecao] = useState<Direcao>("asc");
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function carregar() {
    setLoading(true);
    setErro(null);
    try {
      const data = await api.relatorioPorCategoria(ordenarPor, direcao);
      setRelatorio(data);
    } catch (e: unknown) {
      setErro((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [ordenarPor, direcao]);

  function formatarValor(v: number) {
    return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function handleSort(campo: OrdenarPor) {
    if (ordenarPor === campo) {
      setDirecao(direcao === "asc" ? "desc" : "asc");
    } else {
      setOrdenarPor(campo);
      setDirecao("asc");
    }
  }

  function getSortIcon(campo: OrdenarPor) {
    if (ordenarPor !== campo) return "↕";
    return direcao === "asc" ? "↑" : "↓";
  }

  return (
    <div>
      <div className="card">
        <div className="head">
          <h3>Relatório por Categoria</h3>

          <p className="sub">
            Visualize receitas, despesas e saldo de cada categoria. Clique nos cabeçalhos para ordenar.
          </p>

          {relatorio && (
            <div className="kpis">
              <div className="kpi">
                <span>Total Receitas:</span>
                <strong className="receita">{formatarValor(relatorio.totalReceitasGeral)}</strong>
              </div>
              <div className="kpi">
                <span>Total Despesas:</span>
                <strong className="despesa">{formatarValor(relatorio.totalDespesasGeral)}</strong>
              </div>
              <div className="kpi">
                <span>Saldo Geral:</span>
                <strong className={relatorio.saldoGeral >= 0 ? "receita" : "despesa"}>
                  {formatarValor(relatorio.saldoGeral)}
                </strong>
              </div>
            </div>
          )}
        </div>

        {erro && (
          <div className="body">
            <div className="hint error">
              <span className="dot"></span>
              <div>
                <strong>Erro: </strong>
                <span>{erro}</span>
              </div>
            </div>
          </div>
        )}

        <div className="table-wrap">
          <table width="100%" cellPadding={8} style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}>
                <th className="sortable" onClick={() => handleSort("descricao")}>
                  Categoria {getSortIcon("descricao")}
                </th>
                <th className="sortable" onClick={() => handleSort("receitas")}>
                  Receitas {getSortIcon("receitas")}
                </th>
                <th className="sortable" onClick={() => handleSort("despesas")}>
                  Despesas {getSortIcon("despesas")}
                </th>
                <th className="sortable" onClick={() => handleSort("saldo")}>
                  Saldo {getSortIcon("saldo")}
                </th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={4} style={{ opacity: 0.7 }}>
                    Carregando...
                  </td>
                </tr>
              )}
              {!loading && relatorio?.itens.map((item) => (
                <tr key={item.idCategoria}>
                  <td>{item.descricao}</td>
                  <td className="valor-receita">+ {formatarValor(item.totalReceitas)}</td>
                  <td className="valor-despesa">- {formatarValor(item.totalDespesas)}</td>
                  <td className={item.saldo >= 0 ? "valor-receita" : "valor-despesa"}>
                    {formatarValor(item.saldo)}
                  </td>
                </tr>
              ))}
              {!loading && relatorio?.itens.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ opacity: 0.7 }}>
                    Nenhum dado disponível.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
