"use strict";

const tamanhoCodigo = 4;
const limiteRodadas = 6;
const simbolos = [
  { id: "circulo", nome: "Círculo", sinal: "●" },
  { id: "triangulo", nome: "Triângulo", sinal: "▲" },
  { id: "quadrado", nome: "Quadrado", sinal: "■" },
  { id: "losango", nome: "Losango", sinal: "◆" }
];

const tabuleiro = document.querySelector("#tabuleiro");
const paleta = document.querySelector("#paleta");
const progresso = document.querySelector("#progresso");
const statusJogo = document.querySelector("#status");
const resultado = document.querySelector("#resultado");
const apagar = document.querySelector("#apagar");
const enviar = document.querySelector("#enviar");
const reiniciar = document.querySelector("#reiniciar");
let partida;

function gerarCodigo() {
  const codigo = [];

  for (let posicao = 0; posicao < tamanhoCodigo; posicao += 1) {
    const indice = Math.floor(Math.random() * simbolos.length);
    codigo.push(simbolos[indice]);
  }

  return codigo;
}

function iniciarPartida() {
  partida = {
    codigo: gerarCodigo(),
    selecao: [],
    rodadas: [],
    fase: "em andamento"
  };

  resultado.hidden = true;
  resultado.classList.remove("vitoria", "derrota");
  resultado.textContent = "";
  statusJogo.textContent = "Escolha quatro símbolos para começar.";
  desenharTabuleiro();
}

function avaliarTentativa(codigo, tentativa) {
  let exatos = 0;
  let foraDoLugar = 0;
  const restantesCodigo = [];
  const restantesTentativa = [];

  // Separamos os acertos exatos antes de contar os símbolos deslocados.
  for (let posicao = 0; posicao < tamanhoCodigo; posicao += 1) {
    if (codigo[posicao] === tentativa[posicao]) {
      exatos += 1;
    } else {
      restantesCodigo.push(codigo[posicao]);
      restantesTentativa.push(tentativa[posicao]);
    }
  }

  for (const simbolo of restantesTentativa) {
    const indice = restantesCodigo.indexOf(simbolo);

    if (indice !== -1) {
      foraDoLugar += 1;
      // Cada ocorrência do código pode gerar apenas um acerto.
      restantesCodigo.splice(indice, 1);
    }
  }

  return { exatos, foraDoLugar };
}

function criarCasa(simbolo) {
  const casa = document.createElement("span");
  casa.classList.add("casa");
  casa.setAttribute("role", "img");
  casa.setAttribute("aria-label", simbolo ? simbolo.nome : "Vazia");

  if (simbolo) {
    casa.classList.add("sinal-" + simbolo.id);
    casa.textContent = simbolo.sinal;
  }

  return casa;
}

function criarPistas(pontuacao) {
  const pistas = document.createElement("span");
  pistas.classList.add("pistas");

  if (pontuacao) {
    const exatos = document.createElement("span");
    const fora = document.createElement("span");
    exatos.classList.add("exato");
    fora.classList.add("fora");
    exatos.textContent = "●" + pontuacao.exatos;
    fora.textContent = "◌" + pontuacao.foraDoLugar;
    pistas.append(exatos, fora);
    pistas.setAttribute("role", "img");
    pistas.setAttribute("aria-label", descreverPistas(pontuacao));
  }

  return pistas;
}

function descreverPistas(pontuacao) {
  return pontuacao.exatos + " no lugar, " + pontuacao.foraDoLugar + " fora do lugar";
}

function criarLinha(indice) {
  const rodada = partida.rodadas[indice];
  const atual = indice === partida.rodadas.length && partida.fase === "em andamento";
  const linha = document.createElement("li");
  const numero = document.createElement("span");
  const casas = document.createElement("div");
  const selecao = rodada ? rodada.selecao : atual ? partida.selecao : [];

  linha.classList.add("linha");
  linha.classList.toggle("atual", atual);
  linha.classList.toggle("rodada", Boolean(rodada));
  numero.classList.add("numero");
  numero.textContent = indice + 1;
  casas.classList.add("casas");

  if (atual) {
    linha.setAttribute("aria-current", "step");
  }

  for (let posicao = 0; posicao < tamanhoCodigo; posicao += 1) {
    casas.append(criarCasa(selecao[posicao]));
  }

  linha.append(numero, casas, criarPistas(rodada?.pontuacao));
  return linha;
}

function desenharTabuleiro() {
  tabuleiro.replaceChildren();

  for (let indice = 0; indice < limiteRodadas; indice += 1) {
    tabuleiro.append(criarLinha(indice));
  }

  progresso.textContent = "Tentativas: " + partida.rodadas.length + " de " + limiteRodadas;
  const emAndamento = partida.fase === "em andamento";
  apagar.disabled = !emAndamento || partida.selecao.length === 0;
  enviar.disabled = !emAndamento || partida.selecao.length !== tamanhoCodigo;

  for (const botao of paleta.children) {
    botao.disabled = !emAndamento;
  }
}

function selecionar(simbolo) {
  if (partida.fase !== "em andamento") {
    return;
  }

  if (partida.selecao.length === tamanhoCodigo) {
    statusJogo.textContent = "Sequência completa. Envie a tentativa ou apague o último símbolo.";
    return;
  }

  partida.selecao.push(simbolo);
  statusJogo.textContent = simbolo.nome + " na posição " + partida.selecao.length + " de " + tamanhoCodigo + ".";
  desenharTabuleiro();
}

function apagarUltimo() {
  if (partida.fase !== "em andamento" || partida.selecao.length === 0) {
    return;
  }

  const retirado = partida.selecao.pop();
  statusJogo.textContent = retirado.nome + " removido da sequência.";
  desenharTabuleiro();

  if (apagar.disabled) {
    paleta.firstElementChild.focus();
  }
}

function mostrarResultado() {
  const venceu = partida.fase === "vitoria";
  const total = partida.rodadas.length;
  const unidade = total === 1 ? " tentativa." : " tentativas.";
  const codigo = partida.codigo.map(simbolo => simbolo.nome.toLowerCase()).join(", ");
  const mensagem = venceu ? "Você decifrou o sinal em " + total + unidade : "As tentativas acabaram.";

  resultado.hidden = false;
  resultado.classList.add(partida.fase);
  resultado.textContent = mensagem + " A sequência era " + codigo + ".";
  reiniciar.focus();
}

function enviarTentativa() {
  if (partida.fase !== "em andamento" || partida.selecao.length !== tamanhoCodigo) {
    return;
  }

  const pontuacao = avaliarTentativa(partida.codigo, partida.selecao);
  partida.rodadas.push({ selecao: partida.selecao, pontuacao });
  partida.selecao = [];

  if (pontuacao.exatos === tamanhoCodigo) {
    partida.fase = "vitoria";
  } else if (partida.rodadas.length === limiteRodadas) {
    partida.fase = "derrota";
  }

  statusJogo.textContent = "Tentativa " + partida.rodadas.length + ": " + descreverPistas(pontuacao) + ".";
  desenharTabuleiro();

  if (partida.fase === "em andamento") {
    paleta.firstElementChild.focus();
  } else {
    mostrarResultado();
  }
}

for (const simbolo of simbolos) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.classList.add("sinal-" + simbolo.id);
  botao.setAttribute("aria-label", "Adicionar " + simbolo.nome.toLowerCase());
  botao.title = simbolo.nome;
  botao.textContent = simbolo.sinal;
  botao.addEventListener("click", () => selecionar(simbolo));
  paleta.append(botao);
}

apagar.addEventListener("click", apagarUltimo);
enviar.addEventListener("click", enviarTentativa);
reiniciar.addEventListener("click", () => {
  iniciarPartida();
  paleta.firstElementChild.focus();
});

iniciarPartida();
