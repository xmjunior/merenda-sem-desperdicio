# Revisão 2 — decisão única de arquitetura

Responsável: Codex. Orçamento adicional: zero. Referência protegida: tag `hackbrasil-revisao-1`, commit `33ba3dc71a356d11955f04eeabf94d329b204d89`; cópia do aplicativo original em `dist/revisao-1/`.

## Avaliação OMEGA integrada

- 1→100 / evolução: transformar o cálculo diário em um livro de movimentação de estoque de cinco dias, mantendo o modo diário.
- 100→1 / júri: demonstrar um resultado causal reproduzível, com a mesma demanda, preços, embalagens e lotes em ambos os cenários; não atribuir valor apenas à apresentação.
- 50→1 / auditor adversarial: impedir consumo duplicado, uso após validade, estoque negativo, compras fracionadas e comparação com premissas diferentes; conservar massa por ingrediente e proveniência de cada retirada.
- 1→50 / usuário escolar e concorrente: uma lista de separação por dia/lote, alertas acionáveis, comparação lado a lado e arquivos portáteis oferecem valor além de uma calculadora isolada.

## Escolha

Dois simuladores com o mesmo código e entradas, variando apenas a seleção dos lotes: ordem de entrada (referência FIFO declarada) e ordem de validade (FEFO). O plano não altera cardápio ou porções para fabricar economia. Não é um solucionador de ótimo global nem previsão estatística calibrada. A equipe decide se aceita o plano e valida o cardápio.

Cinco dias úteis, histórico agregado por dia, confirmação opcional de presença. O estoque é descontado a cada serviço; compras são feitas no dia da necessidade em embalagens inteiras e seus saldos ficam disponíveis nos dias seguintes. A validade das compras é uma hipótese explícita e editável por ingrediente. Lotes vencidos são excluídos, perdas projetadas identificadas por lote. Validade na data do serviço é utilizável até o fim desse dia, sujeita à inspeção humana. Saldos que vencem até o último dia são contabilizados como perda projetada ao término do horizonte.

A comparação mede perdas projetadas e compras estimadas, nunca economia realizada. Dados demonstrativos sintéticos. Sem geração de IA, chamadas externas ou dados pessoais de alunos.

## Critério de publicação

Passar os testes críticos de estoque insuficiente/abundante, validade entre dias, assistência variável, embalagens, não duplicação, conservação, exportações e regressões diárias. Verificar fluxo publicado e vídeo contínuo de até 3 minutos. Preservar revisão 1 e não afirmar revisão 2 oficialmente enviada sem recibo.
