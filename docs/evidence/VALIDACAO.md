# Validação de 30/11/2026

Responsável: Codex. Ambiente Linux, Node 24.22.3, Python 3.12.14. Sem dependências instaladas.

## Automatizada local
`npm test`: 12/12 PASS. Testes de cálculo completo, FEFO, validade, presença confirmada, zero demanda, teto de matrículas, estoque insuficiente/abundante, entradas inválidas, CSV, arredondamento decimal, recuperação JSON e conservação de massa em 100 cenários.

Um valor esperado manual inicial estava incorreto (R$150/R$320); a soma de 30+45+44+30 é R$149, e a referência 90+90+80+50 é R$310. Corrigidos os valores esperados; cálculo mantido. Os números publicados usam a soma conferida.

## Navegador real — localhost:8765
- Carregou o produto e o plano do exemplo.
- Exemplo: 212 refeições; compra R$149; estoque 23 kg; redução potencial R$161; vencidos excluídos 3 kg.
- Presença confirmada 230: plano 230, compra R$171.
- Presença confirmada 0: plano 0, compra R$0.
- Presença 241, acima de 240 matrículas: mensagem de erro; exportação CSV desabilitada.
- Salvou 230, recarregou e recuperou 230 com aviso de recuperação.
- Voltou ao exemplo; exportou CSV e JSON. Arquivos lidos e preservados.
- Capturas reais geradas para o vídeo.

## Limites
Navegação pública, reprodução do vídeo hospedado, formulário autenticado e recepção oficial dependem de publicação/acesso e devem ser registrados separadamente. Ainda não se pode afirmar entrega ao concurso. Nenhum piloto em escola foi realizado. Cache offline ainda não foi testado sob desconexão real.

## Validação pública
Sites versão 1 publicada. Navegador cloud abriu o URL público sem login e recalculou 230 refeições/R$171. Página /video abriu sem login; duração 84, readyState 4, reprodução observada avançando até 12,8671 s, sem erro de mídia. Vídeo completo decodificado localmente por FFmpeg sem erros. Repositório persistente de Sites clonado separadamente; hashes dos arquivos de produção coincidem.
