# Troca Automática de Mesa - Bambu Lab A1 (kit TL-Swap)

Aplicativo web para **impressão contínua** na Bambu Lab A1 equipada com o kit
TL-Swap: mescle várias placas fatiadas em um único arquivo `.3mf`, com a rotina
de ejeção da placa injetada automaticamente entre as impressões. A impressora
troca a mesa sozinha e segue para a próxima peça.

Reescrita em português brasileiro, com interface renovada, do software original
**A1自动化程序 / A1-SWAP V12.5** (suxinyu1).

## Como usar

1. Fatie suas peças normalmente no **Bambu Studio** e exporte o arquivo de placa
   fatiada (`.gcode.3mf`).
2. Abra o `index.html` no navegador (ou acesse a versão publicada).
3. Arraste um ou mais arquivos `.gcode.3mf` para a área de importação.
4. Ajuste a ordem das placas (arrastar e soltar) e as repetições de cada uma.
5. Se quiser, defina quantas vezes a fila completa deve se repetir.
6. Clique em **Gerar arquivo 3MF** e imprima o arquivo resultante.

> ⚠ **Acompanhe presencialmente o primeiro ciclo de troca.** A rotina de
> ejeção movimenta a mesa até os limites do eixo Y com os endstops de software
> desativados (`M211`). Confirme que o seu kit TL-Swap está montado e calibrado
> conforme o manual antes de deixar a impressora sozinha.

## Funcionamento

- O app abre cada `.gcode.3mf` (é um ZIP) e lê `Metadata/model_settings.config`
  e `Metadata/slice_info.config` para listar placas, tempos e filamentos.
- Na exportação, os G-codes das placas são concatenados na ordem da fila.
  Após o marcador `set_gcode_claim_speed_level : 0` de cada placa, a **rotina
  de ejeção** (bloco G-code editável na interface) é injetada.
- O arquivo final recebe `plate_1.gcode` mesclado, hash MD5 recalculado e
  metadados ajustados para aparecer como uma única placa no Bambu Studio.

## Estrutura

| Caminho | Função |
|---|---|
| `A1-tomation_BCGA.exe` | Atalho executável: abre o app em janela própria |
| `A1-auto-swap-teste.3mf` | Ciclo de troca sem impressão, para testar o hardware |
| `gcode-troca-de-placa-A1.txt` | Rotina G-code de ejeção da placa |
| `videos/` | Vídeos oficiais (demo e preflight check) |
| `app/` | Aplicativo: index.html, app.js, style.css, ícones e bibliotecas (JSZip 3.10.1, SparkMD5 3.0.2) |
| `app/A1-tomation_BCGA.bat` | Lançador alternativo em lote |
| `tutorial/` | Tutorial de uso interativo com imagens dos manuais |
| `arquivos/` | Manuais originais Triangle Lab compilados em PDF único |
| `docs/` | Este README |

Sem build, sem dependências de servidor - funciona offline, direto do
sistema de arquivos.

## Idiomas

Interface em **português (padrão)**, inglês e chinês - seletor no canto
superior direito.

## Créditos

- Software original: [A1-SWAP](https://suxinyu1.github.io/A1-SWAP/swapA1.html) (suxinyu1)
- Kit de hardware: TL-Swap system for A1
- Reescrita pt-BR: BCGA Designs

## Licença

MIT. Este projeto não é afiliado à Bambu Lab.
