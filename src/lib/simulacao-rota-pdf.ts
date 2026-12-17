import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { ClienteSimulacao, TotaisSimulacao } from "./simulacao-carros";
import { getMacroRegiaoLabel } from "./macro-regioes";

export interface CarroResumoPdf {
  id: number;
  paradas: ClienteSimulacao[];
  total: TotaisSimulacao;
  /** Só a ida, do CD até a última parada. */
  distancia: number;
  /** Ida mais a volta ao CD. */
  distanciaIdaVolta: number;
  /** false = percurso pelas ruas indisponível; distâncias em linha reta. */
  pelasRuas: boolean;
  acima: boolean;
}

const n3 = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 3 });
const n1 = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/** Resumo geral para impressão: só lê o que está montado na tela, nada é gravado. */
export function gerarResumoSimulacaoPDF(titulo: string, carros: CarroResumoPdf[], notasSemVeiculo: number): jsPDF {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const M = 10;
  doc.setFontSize(14).setFont("helvetica", "bold");
  doc.text(`Simulação de roteirização — carga ${titulo}`, M, 14);
  doc.setFontSize(9).setFont("helvetica", "normal");
  doc.text(`Gerado em ${new Date().toLocaleString("pt-BR")} · Apenas simulação: nada foi salvo no sistema.`, M, 19);

  doc.text(carros.every(c => c.pelasRuas) ? "Distâncias pelas ruas, saindo do CD; clientes sem localização não entram na conta."
    : "Distâncias pelas ruas, saindo do CD; as marcadas com * estão em linha reta (percurso indisponível). Clientes sem localização não entram na conta.", M, 23);

  const soma = (campo: keyof TotaisSimulacao) => carros.reduce((t, c) => t + c.total[campo], 0);
  autoTable(doc, {
    startY: 27,
    margin: { left: M, right: M },
    head: [["Carro", "Paradas", "NFs", "Caixas", "m³", "Peso (kg)", "Ida (km)", "Ida + volta ao CD (km)"]],
    body: carros.map(c => [
      `Carro ${c.id}${c.acima ? " (acima da capacidade)" : ""}`, c.paradas.length, c.total.notas,
      n3.format(c.total.caixas), n3.format(c.total.volume), n3.format(c.total.peso), `~ ${n1.format(c.distancia)}${c.pelasRuas ? "" : " *"}`, `~ ${n1.format(c.distanciaIdaVolta)}${c.pelasRuas ? "" : " *"}`,
    ]),
    foot: [["Total", carros.reduce((t, c) => t + c.paradas.length, 0), soma("notas"), n3.format(soma("caixas")),
      n3.format(soma("volume")), n3.format(soma("peso")), `~ ${n1.format(carros.reduce((t, c) => t + c.distancia, 0))}`, `~ ${n1.format(carros.reduce((t, c) => t + c.distanciaIdaVolta, 0))}`]],
    styles: { fontSize: 8, cellPadding: 1.5 },
    headStyles: { fillColor: [37, 99, 235] },
    footStyles: { fillColor: [226, 232, 240], textColor: 20 },
  });
  let y = (doc as any).lastAutoTable.finalY + 4;
  doc.setFontSize(8);
  doc.text(`${notasSemVeiculo} nota(s) da carga ainda sem veículo nesta simulação.`, M, y);
  const semM3 = soma("semVolume");
  if (semM3 > 0) { y += 4; doc.text(`${semM3} nota(s) sem m³ cadastrado: o volume real é maior.`, M, y); }
  y += 6;

  for (const carro of carros) {
    if (y > 250) { doc.addPage(); y = 14; }
    doc.setFontSize(10).setFont("helvetica", "bold");
    doc.text(`Carro ${carro.id} — ${carro.paradas.length} parada(s) · ${carro.total.notas} NF · ${n3.format(carro.total.caixas)} cx · ${n3.format(carro.total.volume)} m³ · ${n3.format(carro.total.peso)} kg · ida ~ ${n1.format(carro.distancia)} km · ida + volta ~ ${n1.format(carro.distanciaIdaVolta)} km${carro.pelasRuas ? "" : " *"}`, M, y);
    doc.setFont("helvetica", "normal");
    autoTable(doc, {
      startY: y + 2,
      margin: { left: M, right: M },
      head: [["#", "Cliente", "Bairro / Cidade / MR", "NFs", "Cx", "m³", "Kg"]],
      body: carro.paradas.map((p, i) => {
        const t = p.notas.reduce((a, n) => ({ cx: a.cx + n.caixas, m3: a.m3 + n.volume, kg: a.kg + n.peso }), { cx: 0, m3: 0, kg: 0 });
        return [i + 1, p.destinatario, `${p.bairro} · ${p.cidade} · ${getMacroRegiaoLabel(p.macroRegiao)}`,
          p.notas.map(n => n.numero).join(", "), n3.format(t.cx), n3.format(t.m3), n3.format(t.kg)];
      }),
      styles: { fontSize: 7, cellPadding: 1.2, overflow: "linebreak" },
      headStyles: { fillColor: [71, 85, 105] },
      columnStyles: { 0: { cellWidth: 7 }, 1: { cellWidth: 52 }, 2: { cellWidth: 45 }, 4: { cellWidth: 13, halign: "right" }, 5: { cellWidth: 15, halign: "right" }, 6: { cellWidth: 17, halign: "right" } },
    });
    y = (doc as any).lastAutoTable.finalY + 8;
  }

  const paginas = doc.getNumberOfPages();
  for (let p = 1; p <= paginas; p++) {
    doc.setPage(p);
    doc.setFontSize(7);
    doc.text(`Página ${p} de ${paginas}`, 200, 292, { align: "right" });
  }
  return doc;
}
