// Gera en/index.html a partir de index.html (português).
// A estrutura, os efeitos e a marcação vêm sempre da página portuguesa;
// só o texto é traduzido (scripts/en/traducao.json). Ficam em inglês à parte:
//   - scripts/en/cabeca.html     → <head> com título, descrição, SEO e dados estruturados
//   - scripts/en/perguntas.html  → as perguntas frequentes completas em inglês
//   - scripts/en/avaliacoes.html → excertos de avaliações originalmente em inglês
// Corre sozinho no build. Se aparecer texto português por traduzir, avisa.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const ler = (f) => readFileSync(join(raiz, f), "utf8");

const pt = ler("index.html");
const cabecaEn = ler("scripts/en/cabeca.html");
const perguntasEn = ler("scripts/en/perguntas.html");
const avaliacoesEn = ler("scripts/en/avaliacoes.html").trim();
const pares = JSON.parse(ler("scripts/en/traducao.json"));

// 1) <head>: SEO inglês + as mesmas folhas de estilo e o mesmo arranque da PT
const cabecaPt = pt.slice(0, pt.indexOf("<body>"));
const estilosPt = (cabecaPt.match(/<link rel="(?:stylesheet|preload|preconnect)"[^>]*>/g) || []).join("\n");
const arranquePt = (cabecaPt.match(/<script>\/\*[\s\S]*?<\/script>/g) || []).join("\n");
let cabeca = cabecaEn.replace(/<link rel="(?:stylesheet|preload|preconnect)"[^>]*>\n?/g, "");
cabeca = cabeca.replace("</head>", estilosPt + "\n" + arranquePt + "\n</head>");

// 2) <body>: o da PT, traduzido
let corpo = pt.slice(pt.indexOf("<body>"));
const naoEncontrados = [];
for (const [de, para] of pares) {
  if (!corpo.includes(de)) { naoEncontrados.push(de); continue; }
  corpo = corpo.split(de).join(para);
}
// perguntas frequentes completas em inglês no lugar das da PT
corpo = corpo.replace(/<section class="local-faq"[\s\S]*?<\/section>/, perguntasEn);
// Avaliações reais por idioma, mantendo a estrutura e animações partilhadas.
const palcoAvaliacoes = /<div class="avaliacoes-palco" aria-live="off">[\s\S]*?<\/div>(?=\s*<div class="avaliacoes-links">)/g;
if ([...corpo.matchAll(palcoAvaliacoes)].length !== 1) {
  throw new Error("Não foi possível identificar o palco de avaliações da página inglesa.");
}
corpo = corpo.replace(palcoAvaliacoes, () => avaliacoesEn);
// scripts: o mesmo script lê a língua; e lembra a escolha de língua
corpo = corpo.replace(
  '<script src="/scripts/pentehouse.js" defer></script>',
  '<script src="/scripts/pentehouse.js" defer></script>\n<script src="/scripts/pentehouse-language-en.js" defer></script>'
);

const html = cabeca + corpo;
writeFileSync(join(raiz, "en/index.html"), html);

// 3) Verificação: palavras portuguesas que ficaram por traduzir (fora das avaliações
//    reais, que ficam no original, e dos nomes de ruas)
const texto = corpo
  .replace(/<script[\s\S]*?<\/script>/g, "")
  .replace(/<blockquote lang="pt-PT">[\s\S]*?<\/blockquote>/g, "")
  .replace(/<[^>]+>/g, " ");
const suspeitas = [...new Set((texto.replace(/Constitui[çc][ãa]o/gi, "").match(/\b(?:ção|ções|você|Escolhe|escolhe|barbearia|BARBEARIA|corte|CORTE|marcação|MARCAÇÃO|Fechar|Ver |VER |Vídeo|vídeos)\w*/g) || []))];
if (naoEncontrados.length) console.warn("[gerar-en] frases do dicionário que já não existem na PT:", naoEncontrados.length, naoEncontrados.slice(0, 8));
if (suspeitas.length) console.warn("[gerar-en] possível português por traduzir:", suspeitas.slice(0, 20));
console.log("[gerar-en] en/index.html gerado a partir da página portuguesa");
