# Merenda Sem Desperdício

Planejamento semanal explicável para alimentação escolar. MEGALAB OMEGA · Hack Brasil 2026 · Meio ambiente & economia verde.

- Demo: https://merenda-sem-desperdicio-megalab.marioabi2004.chatgpt.site/
- Vídeo separado: https://merenda-sem-desperdicio-megalab.marioabi2004.chatgpt.site/video
- R1 preservada: tag `hackbrasil-revisao-1`, commit `33ba3dc71a356d11955f04eeabf94d329b204d89`, modo diário em `/revisao-1/`.
- Candidata: ramo `candidate/residual-actions`; R2 corrigida preservada no tag `r2-corrected-43pass-20261130`.
- R2: ramo `revision2/weekly-planner`. Estado de entrega: `docs/ESTADO.md`. Publicação da demo não significa reenvio ao concurso.

## Reproduzir em um minuto

Abra **Carregar exemplo semanal**, confira as validades e clique **Comparar e priorizar validades**. Os cinco dias atendem 1.045 refeições. Com os mesmos dados, FIFO projeta 41 kg de perda e R$464 de compras; FEFO projeta 0 kg e R$263. Os 3 kg já vencidos são excluídos dos dois cenários, não contados como perda evitada. Exporte o CSV com ambos os cenários e confira cada retirada.

**Dados sintéticos. Não há economia realizada, piloto escolar, receita ou impacto ambiental comprovado.** O exemplo é didático e favorável ao FEFO: lotes próximos a vencer entram depois dos de validade longa. Demonstra um mecanismo, não um resultado típico garantido. Quando entrada e validade têm a mesma ordem, os resultados podem ser iguais; há teste específico. Se os lotes já estiverem ordenados pela validade, a diferença pode ser zero. FEFO não garante a menor compra em todos os cenários.


A candidata acrescenta ações de revisão derivadas das perdas do próprio motor: ingrediente, lote, quantidade residual, validade e último serviço com demanda dentro da validade. Não modifica estoque, cardápio ou porções. Compras projetadas recebem orientação para revisar embalagem/quantidade; lotes existentes exigem conferência e decisão do responsável. Não autoriza uso após validade.

No segundo exemplo sintético, a ordem de entrada acompanha a validade e B2 contém 40 kg: FIFO e FEFO empatam em 5,68 kg de perda projetada e R$231 de compras, para as mesmas 1.045 refeições. A ação identifica B2/abóbora, 5,68 kg, validade e último serviço em 02/12/2026. Ordenar lotes não cria demanda para consumir um excedente. Cada comparação mantém os mesmos dados entre políticas; os dois exemplos têm estoques distintos.

## Executar

Node 20+ e Python 3; sem instalação de dependências: `npm test` e `npm start`. Abra http://localhost:8765. Produção estática em `dist/`.

## Cálculo e limites

Cinco dias úteis, pulando fins de semana. A demanda é a média de registros agregados de dias comparáveis, acrescida da margem, arredondada e limitada às matrículas. A presença confirmada, inclusive zero, substitui a previsão. Feriados e eventos exigem revisão humana.

Cada ingrediente mantém um único inventário. O consumo de um lote reduz seu saldo para os próximos dias. FIFO segue a ordem de entrada cadastrada; FEFO prioriza validade. Ambos excluem vencidos, atendem a mesma demanda e compram apenas envases inteiros. Compras chegam no dia da necessidade; sua validade é uma hipótese editável. Sobras são carregadas, nunca contadas duas vezes. Validade no dia permite uso até seu encerramento; o saldo que vence antes do próximo serviço útil após o quinto dia entra nas perdas projetadas, inclusive durante o fim de semana; lotes que vencem no próprio próximo serviço continuam válidos naquele dia. O balanço é estoque inicial + compras = consumo + vencidos + saldo final.

Um cardápio-base e porções fixas por ingrediente durante a semana. Não há otimização nutricional, previsão calibrada, sincronização multiusuário ou integração com compras públicas. Nutricionista e equipe local validam cardápio, quantidades, higiene e conservação. É planejamento, não registro automático do consumo realizado.

## Arquitetura e privacidade

`weekly-engine.js`: funções puras, validação, simulação e exportações. `weekly-app.js`: interface e armazenamento local. `weekly.css`: apresentação. Código diário preservado em `dist/revisao-1/`. Sem bibliotecas de produção, fontes remotas, rastreadores, APIs pagas ou IA generativa em execução. Sem dados pessoais de alunos. Salvar requer ação do usuário; JSON portátil e validado; CSV pt-BR neutraliza fórmulas. Cache essencial após carga inicial, vídeo fora do cache.

## Evidências

49 testes: 15 do motor diário e 34 semanais, incluindo 300 cenários adversariais semanais em ambas as políticas e 100 cenários diários. Conferem validade, estoque insuficiente/abundante, presença variável, embalagens, conservação por lote e por dia, exportação e regressão do primeiro dia.

Veja `docs/evidence/R2_VALIDACAO.md`, `docs/evidence/r2-tests.txt`, `docs/REVISAO_2_DECISAO.md` e `docs/FORMULARIO_PT.md`. Auditoria independente anterior: `docs/AUDITORIA_20261130.md`; não houve nova auditoria independente de R2.

Vídeo da candidata: execução contínua real de 94,28 segundos, velocidade normal, legendas em português, sem áudio. Original e linha temporal em `docs/evidence/candidate-recording-original.mp4` e `candidate-recording-timeline.json`. Validação: `docs/evidence/CANDIDATA_VALIDACAO.md`.

## Originalidade e preservação

Código original desenvolvido em 30/11/2026 com assistência de IA, permitida pelo regulamento. Sem código privado pré-evento, Sentinel, G2 ou FrontierOR. Repositório novo criado em 30/11, sem fork. Fonte oficial preservada em `docs/evidence/regulamento-2026-11-30.txt`. Manter público até 15/12 e respeitar congelamento após 30/11 às 23:59 BRT. Elegibilidade pessoal da equipe não é certificada pelo software. Licença MIT.
