"""Monta vídeo legendado a partir de capturas reais da demo, sem inventar UI."""
from pathlib import Path
import subprocess
import tempfile
root=Path(__file__).resolve().parents[1]
source=root/'docs/video-captures'
work=Path(tempfile.mkdtemp(prefix='merenda-video-'))
captions=[
 ('01-inicio.jpg','Merenda Sem Desperdício | MEGALAB OMEGA','Planejar presença e estoque para evitar compras em excesso.'),
 ('02-estimativa.jpg','240 matrículas. Média de 192 refeições. Margem de 10%.','Estimativa: 212 refeições, 23 kg de estoque usado, compra de R$ 149.'),
 ('03-confirmada.jpg','A presença confirmada prevalece sobre a estimativa.','Ao informar 230 pessoas, o plano recalcula a compra para R$ 171.'),
 ('04-validade.jpg','Validade importa: 3 kg vencidos ficam fora do preparo.','Lotes válidos são usados na ordem de vencimento. Dados fictícios.'),
 ('05-compras.jpg','Lista de compras exportada em CSV, com embalagens inteiras.','R$ 149 versus referência de R$ 310. Redução potencial, não realizada.'),
 ('06-preservacao.jpg','Plano salvo e recuperado. Cópia portátil em JSON.','Sem cadastro, sem API paga, sem dados pessoais de alunos.')]
for n,(name,a,b) in enumerate(captions):
 txt=work/f'caption-{n}.txt';txt.write_text(a+'\n'+b)
 target=work/f'clip-{n}.mp4'
 filters=f"scale=1280:820:force_original_aspect_ratio=decrease,pad=1280:960:(ow-iw)/2:0:color=0x163c30,drawtext=expansion=none:fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:textfile={txt}:fontcolor=white:fontsize=25:line_spacing=16:x=(w-text_w)/2:y=854,format=yuv420p"
 subprocess.run(['ffmpeg','-loglevel','error','-y','-loop','1','-i',str(source/name),'-vf',filters,'-t','14','-r','12','-c:v','libx264','-preset','fast','-crf','22',str(target)],check=True)
(work/'concat.txt').write_text(''.join(f"file '{work/f'clip-{n}.mp4'}'\n" for n in range(6)))
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',str(work/'concat.txt'),'-c','copy','-movflags','+faststart',str(root/'dist/demonstracao.mp4')],check=True)
