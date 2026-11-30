# Correções consolidadas P0 — 30/11/2026

Início medido: 11:17:23 BRT. Implementação e suite inicial concluídas antes da validação de navegador. Node test report: r2-p0-tests.txt, duração registrada 261,423604 ms, 43/43 PASS. 12 regressões adicionadas às 31 anteriores, sem nova auditoria geral.

A: fechamento estritamente antes do próximo serviço útil. Lotes que vencem sexta, sábado ou domingo não são saldo para segunda; validade na própria segunda é preservada. Mesmo tratamento para sobras compradas sexta. Alertas e legenda de saldo seguem a mesma fronteira. Não há sexta refeição nem demanda adicional. Feriados não são inferidos.
B: diferenças comparativas usam max(1e-7, 64*EPSILON*max(abs(a),abs(b))). A parte absoluta equivale a 0,1 mg em kg e 0,00001 centavo em R$; a relativa protege somas grandes. Não altera lotes, compras, consumos nem custos calculados. Testes preservam diferença de R$0,01 mesmo em totais de R$10 bilhões. Formatação monetária de valores absolutos menores que meio centavo mostra R$0,00, sem sinal negativo; valor subjacente não é modificado.
C: condição favorável do exemplo explicitada na interface, README e formulário. Teste ordena os lotes por validade e exige igualdade de resultados, inclusive retiradas. Dados do exemplo não mudaram: 1.045 refeições; perdas 41/0 kg; compras R$464/R$263. Dados sintéticos, não impacto real.

Navegador local: importação de cenário de sexta e lote que vence sábado; 10 kg iniciais, 1 kg consumido, 9 kg vencidos, saldo 0; balanço Confere. Evidência p0-weekend-dom.txt. A operação de importação e verificação levou 366,3685 s na ferramenta; houve reset inicial do navegador, recuperado pela API normal.

P1: texto breve sobre prevenção de perdas, aproveitamento antes da validade, compras e escolas públicas sem cadastro/dados pessoais. Vídeo anterior de 58,92s mantido para evitar atraso e novos recursos de narração, conforme prioridade expressa do titular. Seu exemplo continua correto. A página do vídeo explicita a natureza favorável do exemplo; não houve nova gravação ou narração.

Revisões Claude/Gemini e 40.000 simulações são relatos fornecidos pelo titular; não foram executadas por este agente nem verificadas novamente. Ferramentas usadas: Codex, Node, Python, Git/GitHub, navegador CUA e Sites. Créditos consumidos não disponibilizados; não afirmar consumo zero. Nenhum serviço pago ativado.

Proteção: R1 tag hackbrasil-revisao-1 e ZIP anterior; R2 pré-correções tag r2-verified-before-p0-20261130, commit 50a0dfef39d0408351159621a9c4b765c7e7f3e4 e pacote f1bf08b57f8cadf36b98f7502bfefca4885be13231a6f2a2113001e9be62313f.

Regulamento 7.1: último commit enviado ao GitHub até 30/11 às 23:59 BRT; 7.2 exige URL de repositório. Não especifica algoritmo de seleção de ramo. Para eliminar ambiguidade operacional, ramo R2 será identificado no formulário e definido como padrão do repositório ao publicar. main/R1 e tags serão preservados, sem fusão. Isso não equivale a recibo oficial R2. Campos/limites atuais dependem de sessão autenticada, que não está disponível no navegador do agente.
