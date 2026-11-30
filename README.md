# Merenda Sem Desperdício

Planejamento transparente de compras e estoque para a alimentação escolar. **MEGALAB OMEGA · Hack Brasil 2026 · Meio ambiente & economia verde**.

O produto transforma registros agregados de refeições servidas, presença confirmada, porções e lotes em uma lista de compras. O foco é evitar compras e preparo em excesso e aproveitar estoque válido. Funciona no navegador, sem cadastro, dependências de produção ou APIs pagas.

## Experimentar

- Demo: https://merenda-sem-desperdicio-megalab.marioabi2004.chatgpt.site/
- Vídeo separado (84 segundos, legendas em português, sem login após publicação pública): https://merenda-sem-desperdicio-megalab.marioabi2004.chatgpt.site/video
- Código concursante: https://github.com/xmjunior/merenda-sem-desperdicio.

**Estado de publicação:** consultar `docs/ESTADO.md`. Demo e vídeo publicados e verificados no navegador. Repositório GitHub público criado em 30/11/2026, sem fork ou histórico anterior ao evento. Nenhum recebimento pelo concurso confirmado.

## Demonstração em 60 segundos

1. Abra a demo e clique em **Planejar a próxima refeição**.
2. O exemplo contém 240 matrículas e histórico 182, 196, 188, 204, 190 (média 192). Margem de 10% produz 212 refeições estimadas.
3. O plano usa 23 kg de estoque e exclui 3 kg vencidos; compra R$149. O cenário de referência compra para as 240 matrículas, sem estoque, por R$310.
4. Informe **230** na presença confirmada. O plano se ajusta para 230 refeições e R$171 de compras.
5. Edite lotes, preços e porções. Baixe o CSV, salve localmente ou exporte o JSON para outro dispositivo.

Todos os dados do exemplo são sintéticos. A redução potencial de R$161 **não é economia realizada**, impacto ambiental medido ou resultado de um piloto. Não atribuímos redução de CO₂ sem evidência.

## Rodar e testar

Requer Node.js 20+ para os testes e Python 3 para o servidor. Não precisa de `npm install`.

```sh
npm test
npm start
# abrir http://localhost:8765
```

Arquivos de produção em `dist/`. Pode publicar essa pasta em hospedagem estática HTTPS. O service worker mantém os arquivos essenciais disponíveis offline após a primeira carga bem-sucedida; downloads, armazenamento e cache dependem das permissões do navegador. O vídeo não é armazenado no cache offline.

## Como calculamos

- **Estimativa:** `min(matrículas, ceil(média(histórico) × (1 + margem / 100)))`.
- **Confirmação:** presença confirmada, incluindo zero, substitui a estimativa. A margem não é aplicada de novo.
- **Preparo:** `refeições × porção crua em gramas / 1000`.
- **Estoque:** lotes que vencem antes do dia do preparo são excluídos. Os restantes são consumidos em ordem crescente de validade (FEFO), sem ultrapassar a necessidade.
- **Compras:** necessidade restante arredondada para embalagens inteiras. O saldo da embalagem fica identificado como estoque, não desperdício.
- **Custo:** kg a comprar × preço informado por kg. Referência usa as mesmas embalagens e preços, todas as matrículas e nenhum estoque.

A estimativa não garante atendimento da demanda. A interface pede confirmação e alerta quando o histórico varia muito ou o plano está abaixo de um registro recente. Não há otimização nutricional nem prescrição de cardápios: porções e cardápio dependem do nutricionista responsável. Validade não substitui inspeção, higiene e conservação.

## Arquitetura e privacidade

A lista detalha quanto separar de cada lote e sua validade. O CSV usa vírgula decimal para pt-BR.

`engine.js`: funções puras, validação, cálculo e CSV. `app.js`: interface, armazenamento e importação/exportação. `sw.js`: cache essencial offline. HTML/CSS originais, sem rastreadores, bibliotecas externas, fontes remotas ou requisições a modelos. Nenhum dado de aluno é necessário. O plano só é salvo em `localStorage` por ação do usuário; backup JSON é portátil e validado na importação. Nomes editáveis são escapados no HTML e neutralizados como fórmulas no CSV.

Limites intencionais do MVP: um dia e um cardápio por plano; sem sincronização multiusuário; sem integração com compras públicas; sem débito automático de lotes após o preparo. A operação real exige registrar consumo e perdas para medir impacto. Hipótese de negócio: prestação de implantação e acompanhamento para redes escolares, preservando um núcleo gratuito; **não há receita nem clientes validados**.

## Originalidade e elegibilidade

Código original desenvolvido em 30/11/2026 com assistência de IA (permitida pelo item 6.4), sem copiar código privado pré-evento nem código de Sentinel, G2 ou FrontierOR. Arte da interface feita em CSS. Sem dependências de produção. Node/Python/FFmpeg são ferramentas de teste, servidor e produção do vídeo, não código redistribuído.

O regulamento oficial consultado em 30/11 exige repositório público novo criado após 04/11/2026 21h BRT, sem forks ou histórico anterior. O repositório deve permanecer público até pelo menos 15/12. Após 30/11 23h59 BRT, não alterar o código entregue antes da retomada permitida na final (item 8.4). A publicação e autoria não substituem a verificação pessoal de elegibilidade dos integrantes.

Fonte: https://hackbrasil.com/regulamento, cópia consultada em `docs/evidence/regulamento-2026-11-30.txt`.

## Evidências

`npm test`: 15 testes, incluindo 100 cenários determinísticos de conservação de quantidades. O fluxo real no navegador verificou recálculo, zero presença, bloqueio de presença acima das matrículas, persistência após recarga e exportações CSV/JSON. Consulte `docs/evidence/VALIDACAO.md`.

Licença MIT. Vídeo: percurso guiado com capturas reais da demo funcionando, legendas em português e 84 segundos, sem áudio. Não é uma gravação contínua.

## Revisão independente — versão 1.1

Auditoria acotada por um segundo agente, com correções reproduzíveis: ruído de ponto flutuante na previsão, decimais do CSV, orientação por lote na lista de preparo e materiais do vídeo recuperáveis. Testes: 15 aprovados. Não é certificação oficial, auditoria de segurança completa nem validação de impacto. O vídeo permanece um percurso de capturas, uma limitação de comunicação reconhecida.

Para regenerar o vídeo: `python docs/create_video.py` (FFmpeg com libx264/drawtext e fonte DejaVu Sans). As capturas estão em `docs/video-captures`; saídas intermediárias vão para uma pasta temporária.
