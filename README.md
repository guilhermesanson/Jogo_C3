# Sinal Secreto

Descubra uma sequência de quatro símbolos em até seis tentativas.

# Como jogar

1. Abra index.html em um navegador com JavaScript ativado.
2. Escolha quatro símbolos na ordem desejada. É possível repetir um símbolo e apagar a última escolha.
3. Clique em *Enviar tentativa*. O indicador *●* conta os símbolos certos na posição certa. O indicador *◌* conta os símbolos certos em outra posição.
4. A partida termina ao acertar a sequência ou usar as seis tentativas. *Nova partida* sorteia uma nova sequência e limpa o tabuleiro.

Os botões também funcionam pelo teclado. Use *Tab* para navegar e *Enter* ou *Espaço* para ativar o botão em foco.

# Organização

- index.html contém a estrutura, os controles e as instruções.
- css/estilo.css define o visual e adapta o layout a telas menores.
- js/jogo.js sorteia a sequência, guarda o estado da partida e atualiza a tela.

A função avaliarTentativa primeiro separa os acertos de posição. Em seguida, compara os símbolos restantes e retira uma ocorrência do código a cada acerto fora de posição. Isso evita contar duas vezes o mesmo símbolo.
