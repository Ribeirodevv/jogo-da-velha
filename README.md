# Jogo da Velha

Uma versão moderna e responsiva do clássico jogo da velha, desenvolvida com HTML5, CSS3 e JavaScript puro.

## Funcionalidades

- **Modo individual:** desafie o computador.
- **Modo para dois jogadores:** jogue localmente com outra pessoa.
- **Inteligência artificial:** algoritmo Minimax com poda alfa-beta; o computador joga de forma ótima.
- **Placar da sessão:** vitórias de X, vitórias de O e empates.
- **Controles de partida:** iniciar nova partida ou zerar o placar.
- **Interface responsiva:** adaptação para telas pequenas e grandes.
- **Acessibilidade:** casas implementadas como botões, rótulos acessíveis, estado do turno anunciado e foco visível.

## Tecnologias

- HTML5
- CSS3 (Grid, Flexbox e variáveis CSS)
- JavaScript ES6+

Não há dependências ou processo de build.

## Como executar

1. Clone o repositório:
   `git clone https://github.com/Ribeirodevv/jogo-da-velha.git`
2. Entre na pasta:
   `cd jogo-da-velha`
3. Abra o arquivo `index.html` em um navegador moderno.

Também é possível executar com a extensão Live Server do Visual Studio Code.

## Estrutura

```text
.
├── index.html  # Estrutura semântica, controles e tabuleiro
├── style.css   # Tema visual, layout responsivo e estados
├── script.js   # Regras, placar, turnos e inteligência artificial
└── README.md   # Documentação do projeto
```

## Regras

- X começa a partida.
- Os jogadores alternam turnos.
- Vence quem formar uma linha com três símbolos iguais na horizontal, vertical ou diagonal.
- Se todas as casas forem preenchidas sem uma linha vencedora, a partida termina empatada.
- No modo individual, o computador joga com O.

## Notas técnicas

A IA avalia os estados possíveis do tabuleiro com Minimax. A poda alfa-beta reduz a quantidade de estados examinados sem alterar a decisão ótima. Um identificador de partida invalida temporizadores antigos, evitando que uma jogada atrasada do computador interfira após reiniciar ou trocar o modo.

## Desenvolvimento

As alterações são organizadas em branch própria. Antes de integrar à branch principal, valide os dois modos, os resultados de vitória/empate, o placar, a responsividade e a navegação por teclado.