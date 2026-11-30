# Formulário da candidata — preparado; NÃO reenviado

A revisão 1 foi recebida: «enviada · revisão 1», conforme captura do titular. Não substituir sem nova autorização. Campos conhecidos pelas capturas: nome, resumo, descrição, trilha, repositório público, demo, vídeo e dois aceites. Limites de caracteres devem ser conferidos no painel autenticado.

## Nome
Merenda Sem Desperdício

## Resumo
Planejamento semanal explicável da merenda: um só estoque, prioridade por validade e compras em embalagens inteiras.

## Descrição
O Merenda Sem Desperdício ajuda equipes de alimentação escolar a planejar cinco dias com um inventário compartilhado. Estima refeições por histórico agregado e margem, permite confirmar presença e calcula retiradas por lote, compras em embalagens inteiras e saldos disponíveis nos dias seguintes. Lotes vencidos são excluídos; os próximos a vencer recebem alertas e prioridade explicável.

Compara a ordem de entrada (FIFO) com prioridade por validade (FEFO), mantendo a mesma demanda, porções, preços, lotes e embalagens. Cada retirada tem data, origem e quantidade; o saldo nunca é contado duas vezes. A prevenção de perdas e o aproveitamento antes da validade podem evitar compras desnecessárias em escolas públicas com recursos limitados. Não estimamos CO₂ ou impacto real sem medição. O usuário exporta os dois cenários em CSV, salva localmente e recupera o plano por JSON.

No exemplo sintético, ambos os cenários atendem 1.045 refeições: FIFO projeta 41 kg de perdas e R$464 de compras; FEFO projeta 0 kg e R$263. Os 3 kg já vencidos ficam fora da redução. O exemplo é didático e favorável ao FEFO: os lotes próximos a vencer estão cadastrados depois dos de maior validade. Se a ordem de entrada coincide com a validade, os métodos podem empatar. São resultados de simulação, não economia realizada ou impacto medido em escolas. A diferença pode ser zero ou desfavorável em outros cenários.


A candidata acrescenta ações de revisão derivadas das perdas do próprio motor: ingrediente, lote, quantidade residual, validade e último serviço com demanda dentro da validade. Não modifica estoque, cardápio ou porções. Compras projetadas recebem orientação para revisar embalagem/quantidade; lotes existentes exigem conferência e decisão do responsável. Não autoriza uso após validade.

No segundo exemplo sintético, a ordem de entrada acompanha a validade e B2 contém 40 kg: FIFO e FEFO empatam em 5,68 kg de perda projetada e R$231 de compras, para as mesmas 1.045 refeições. A ação identifica B2/abóbora, 5,68 kg, validade e último serviço em 02/12/2026. Ordenar lotes não cria demanda para consumir um excedente. Cada comparação mantém os mesmos dados entre políticas; os dois exemplos têm estoques distintos.

Aplicação original desenvolvida em 30/11/2026 com assistência de IA, sem reutilizar código privado anterior ao evento. Funciona sem cadastro, dados pessoais de alunos, APIs pagas ou dependências de produção. Inclui 49 testes aprovados, conservação por lote/dia e 300 cenários adversariais semanais; o vídeo mostra execução contínua real. O modo diário anterior permanece recuperável.

Limites: um cardápio-base na semana, previsão simples não calibrada e compras disponíveis no dia da necessidade. Não substitui nutricionista, inspeção de alimentos ou registro do consumo real. Próximo passo: piloto autorizado medindo compras, consumo e perdas, sem alegar resultados ainda não demonstrados.

## Trilha
Meio ambiente & economia verde

## Repositório público
https://github.com/xmjunior/merenda-sem-desperdicio

## Demo
https://merenda-sem-desperdicio-megalab.marioabi2004.chatgpt.site/

## Vídeo
https://merenda-sem-desperdicio-megalab.marioabi2004.chatgpt.site/video

## Procedimento após autorização
No painel Projeto, substituir resumo e descrição, conferir trilha e os três links, conferir os aceites já realizados pelo titular e clicar Enviar submissão (não apenas Salvar rascunho). Exigir confirmação «enviada · revisão 2» e conservar captura e horário. Não marcar autorizações opcionais de publicidade. Não há confirmação R2 neste expediente.
