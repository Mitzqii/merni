# MERNI (the game): Etapas 1 a 5

Jogo de plataforma 2D em pixel art feito com **HTML5 Canvas + JavaScript puro (módulos ES)**.
Não usa engine nem dependências em tempo de execução. O único pacote de desenvolvimento é o `esbuild`, que gera um HTML único.

## Rodar

```bash
npm install          # só para o build
npm run build        # gera dist/index.html (arquivo único, ~43 KB)
npm test             # testes de lógica no Node
```

Para desenvolver, sirva a pasta (ex.: `npx serve .`) e abra `index.html`. Ele carrega os módulos direto de `src/`.

## Arquitetura

```
src/
  config.js            números de gameplay e bindings padrão
  main.js              boot: tela, entrada, arte, cenas, loop
  core/
    input.js           sistema ÚNICO de ações (teclado/controle/touch só "apertam ações")
    touch.js           controles virtuais (multi-toque por pointerId)
    renderer.js        canvas 320x180 escalado sem suavização
    scenes.js          troca de cenas com fade + loop de passo fixo (60 Hz)
    save.js            progresso permanente (moedas, feitiços, equipados, inimigos derrotados)
  gfx/
    pixel.js           pixel art procedural: grade → contorno automático → canvas em cache
    sprites.js         TODA a arte (gatinhos, inimigos, chefe, efeitos, corações)
    font.js            fonte bitmap 3x5 com acentos do português
    tiles.js           fase pré-renderizada (1 drawImage/frame) + fundo em parallax
    bossSprites.js     desenho procedural dos chefes e dos gatinhos especiais
    houseSprites.js    móveis, papéis de parede, comidas, souvenirs
  world/
    tilemap.js         grade de tiles (vazio / sólido / plataforma fina)
    physics.js         colisão AABB eixo a eixo
    testLevel.js       fase de teste feita à mão (plano B do gerador e base dos testes)
    generator.js       fases procedurais por segmentos + validação pelo robô
    rng.js             números aleatórios com semente (mesma semente = mesma fase)
    world.js           uma missão = uma instância de World
    reachability.js    robô que prova que a fase é completável (e que os baús são alcançáveis)
  entities/
    player.js          movimentação estilo Mega Man X
    characters.js      kit de cada gatinho (plugin de combate)
    abilities.js       magia azul, PURPLE, fantasminha, minhoca
    equipment.js       os 6 feitiços e os modificadores que aplicam
    pickups.js         moedas, coraçõezinhos, orbes de feitiço, baú
    bossKit.js         chefe genérico + 12 módulos de ataque reutilizáveis
    projectile.js, enemies.js, boss.js
  data/
    catalog.js         móveis, papéis de parede, ingredientes, comidas, receitas, preços
    bosses.js          20 chefes + 8 encontros especiais + 1 raro (dados: visual, vida, ataques)
    souvenirs.js       34 souvenirs (um por inimigo/chefe), registrados como decoração
  house/
    houseLogic.js      regras de decorar, comprar, cozinhar, regar e alimentar (testável no Node)
    houseCat.js        gatinho dentro de casa: controlado ou com IA de atividades
  scenes/
    menus.js           título, menu principal, seleção
    house.js           casinha (explorar, interagir, decorar, papel de parede, cozinha)
    market.js          mercado por abas
    mission.js         missão, HUD, pausa, confirmação, derrota, vitória
    spells.js          tela de feitiços (5 espaços)
tests/                 90 testes: física, combate, feitiços, geração, casa, chefes, banner, cozinha, configurações
```

Regras do projeto:
- A lógica (física, mundo, entidades) não toca no DOM e roda no Node. Por isso os testes não precisam de navegador.
- Os sprites são gerados uma vez no boot e depois só reutilizados.
- Personagens são definidos por dados em `characters.js`. Para adicionar habilidade, mexa ali, não no `Player`.
- Para criar um inimigo novo: crie a classe em `enemies.js` e registre em `ENEMY_TYPES`.
- Bindings ficam em `config.js` e podem ser sobrescritos via `localStorage` (`input.saveBindings()`). A tela de remapear entra no polimento.

## Controles

| Ação | Teclado | Controle | Toque |
|---|---|---|---|
| Mover | Setas / WASD | D-pad / analógico | D-pad virtual |
| Pular | Espaço / K / Z | A | PULO |
| Atacar | J / X | X | ATK |
| Ataque carregado (3 s) | segurar J / X | segurar X, ou LB/LT | segurar ATK, ou CARGA |
| Magia secundária | L / C | B / Y | ✦ |
| Dash (com feitiço) | Shift / I / V | RB / RT | DASH |
| Comer lanchinho | E / Q | Y | COMER |
| Pausa | Esc / P | Start / Select | II |
| Descer da plataforma | ↓ + pular | ↓ + A | ↓ + PULO |

Deslizar na parede: no ar, encostado na parede, segure a direção dela. Pule para dar o chute na parede.

## Geração procedural (Etapa 3)

Cada missão recebe uma semente. O gerador encaixa de 7 a 13 segmentos e termina sempre na arena do chefe. Os segmentos são: plano, degrau, buraco, abismo com plataformas, coluna, caminho alternativo e área de desafio.

Cada segmento respeita os limites físicos do gatinho: subida máxima de 2 tiles e vão máximo de 3 (ou 4 com tábua no meio). Depois disso, o robô de `reachability.js` joga a fase com a mesma física do jogador. Se ele não chegar à arena, o gerador tenta outra variação da semente. Baús que o robô não alcança são removidos.

Para criar um segmento novo, adicione uma entrada em `SEGMENTS` (`generator.js`) com `weight` e `build(b)`. O teste de 200 sementes vai dizer se ele quebra alguma fase.

## Casinha e mercado (Etapa 4)

- **Casinha:** o gatinho escolhido anda pela casa e o outro tem vida própria (dorme, senta, brinca, observa a janela e os pets, vem pedir carinho).
- **Interagir:** chegue perto de um móvel e aperte ATAQUE (ou CIMA). Dá pra dormir, sentar, brincar, regar planta, alimentar pet, acender luz, ver a hora, cozinhar, fazer carinho no outro gatinho e sair pela porta.
- **Pausa na casinha:** DECORAR (coloca, move e guarda móveis em três camadas: parede, chão e tapetes), PAPEL DE PAREDE (com prévia ao vivo) e TROCAR GATINHO.
- **Plantas e pets:** seguem o relógio de verdade. A planta fica com sede depois de 20 h e cresce quando é regada em dias diferentes. O pet sente fome a cada 12 h.
- **Cozinha:** 6 receitas. As comidas vão pra lancheira, e na missão o botão COMER escolhe sozinho a menor comida que resolve a vida que falta.
- **Fases:** agora duram uns 5 minutos (28 a 36 segmentos) e têm 2 almofadinhas de descanso que curam 1 coração.

## Conteúdo (Etapa 5)

- **Chefes:** são 20, todos originais. Cada um é montado por dados, com visual procedural e 3 ou 4 ataques escolhidos entre 12 módulos: pulo com ondas, cuspida em leque, investida, chuva, raio rasteiro, invocação, teletransporte, órbita, espinhos, bolas quicantes, bolinhas teleguiadas e esmagada. Todo ataque tem aviso antes e muitos deixam o chefe tonto depois. O catálogo começa com 6 chefes e ganha mais 2 a cada vitória.
- **Especiais:** há 20% de chance de um encontro especial com um gatinho original no lugar do chefe. São 8 especiais, incluindo uma dupla que divide a barra de vida, e 1 encontro raríssimo (1%).
- **Souvenirs:** a primeira derrota de cada inimigo e de cada chefe dá um souvenir exclusivo. Ele vai para o estoque de decoração e aparece na COLEÇÃO, que abre na estante, além de ficar exposto nas prateleiras dela.
- **Novidades:** inimigos pula-pula, olho-torre e ouriço; feitiços ímã, escudinho e carga rápida; móveis TV, puff, gato de pelúcia, pisca-pisca, espelho e aquário.
- **Para criar um chefe novo:** adicione uma entrada em `data/bosses.js`. O teste de chefes simula a luta e confere se ele usa os ataques, fica na arena e pode ser vencido.

## Ajustes de interface

- **Botão "< VOLTAR":** aparece na tela em todos os menus, incluindo menu principal, seleção, feitiços, mercado, submenus da casinha e pausa da missão. No teclado continua sendo ESC e no controle, B.
- **Tela deitada:** é um botão na tela inicial que só aparece em aparelhos com toque. Ao ligar, o jogo tenta entrar em tela cheia e travar na horizontal. Se o celular estiver em pé e não girar sozinho, o jogo gira por conta própria. O quadro é ampliado ao máximo e os controles ficam translúcidos. A escolha fica salva.

## Atualização: Banani, banner, casinha maior e som

- **Som:** todo sintetizado com Web Audio, sem arquivos. São 5 músicas e mais de 30 efeitos, com volume separado para música, golpes, itens, menus e casinha.
- **Configurações:** volumes, mapeamento de teclado e controle (aperte a nova tecla) com 3 presets, e tamanho e opacidade dos botões de toque.
- **Ataque carregado:** agora leva 1,5 s, metade do tempo de antes.
- **Banani:** o 3º gatinho, liberado no banner. Golpes físicos de alcance maior. A magia é uma investida reta com 4 de dano e invulnerabilidade. O carregado faz 4 investidas indo e voltando, com 3 de dano cada.
- **Banner:** cada chefe dá 2 giros. As chances são 3% do giro 1 ao 30, 10% do 31 ao 49 e garantido no 50, e o pity zera ao ganhar. Os outros prêmios são 10 moedas, móvel, pelúcia, feitiço ou móvel temático do Banani. O Banani repetido vira 60 moedas. Tem animação especial dourada e roxa.
- **Casinha:** ficou com 3 cômodos: sala, banheiro (caixinha de areia que suja, banheira, pia) e o quarto do Banani, que abre quando ele vem. Cada cômodo tem papel de parede próprio, e dá para girar móveis.
- **Cozinha:** virou minigame (cortar, mexer, esquentar). Fazer tudo perfeito rende porção dupla. São 9 receitas.
- **Conteúdo:** +4 chefes (24 no total), +2 inimigos (fantasminha e nuvem chuvosa), +6 pelúcias, +8 itens temáticos e +9 móveis de banheiro e quarto.

## Atualizar sem perder o progresso

- **Chave fixa:** todos os APKs são assinados com `signing/debug.keystore`. Por isso uma versão nova instala **por cima** da antiga e o save continua.
- **Backup automático (celular):** cada salvamento também grava um arquivo em `Documentos/MERNI/merni-save.txt`, que sobrevive a desinstalar. Quando o jogo é instalado do zero, ele procura esse arquivo e restaura sozinho.
- **Manual:** em Configurações > Dados dá para exportar um código de texto e importar por código ou pelo arquivo. Isso também funciona entre o navegador e o celular.
