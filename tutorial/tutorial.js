/*
 * Tutorial de Uso - TL-Swap A1
 * Guia interativo em pt-BR, traduzido e adaptado dos manuais oficiais
 * Triangle Lab (Assembly Manual, Workflow, Packaging List e Additional
 * Explanation, versao 20260310).
 */

"use strict";

const IMG = (key, n) => `${key}/${key}_${String(n).padStart(2, "0")}.jpg`;
const M = (...nums) => nums.map((n) => IMG("manual", n));
const W = (...nums) => nums.map((n) => IMG("workflow", n));

/* ============================== Conteúdo ================================ */

const SECTIONS = [
    {
        id: "visao",
        nav: "Visão geral",
        title: "Bem-vindo ao kit TL-Swap para Bambu Lab A1",
        html: `
            <p>O <strong>TL-Swap</strong> é um kit da Triangle Lab que permite à sua Bambu Lab A1
            <strong>trocar a placa de impressão sozinha</strong>: ao final de cada peça, a mesa ejeta
            a placa pronta e puxa uma placa vazia do magazine traseiro. Combinado com o
            <a href="../app/index.html">aplicativo de troca automática</a>, você monta uma fila de impressões
            que roda por horas ou dias sem intervenção, ideal para pequenas produções e print farms.</p>
            <p>O kit usa acionamento eletrônico: a placa controladora se conecta na porta AMS da A1
            <strong>apenas para obter energia</strong> (consumo mínimo) e tem proteção contra inversão
            de polaridade, sobretensão e sobrecorrente.</p>
            <p><strong>Ferramentas necessárias:</strong> chaves Allen de 2,5 mm e 2,0 mm, chave Phillips PH1,
            alicate e supercola (opcional).</p>
            <div class="step-warn">⚠ Este tutorial segue a ordem do manual oficial. Leia cada passo até o fim
            antes de executar. Marque os passos concluídos: o progresso fica salvo no seu navegador.</div>
            <p>Etapas do processo completo:</p>
            <p>1) Confira o conteúdo da embalagem · 2) Conheça as peças · 3) Monte o ejetor frontal e o
            magazine · 4) Instale na impressora · 5) Faça os testes · 6) Use o aplicativo para gerar a fila
            de impressão.</p>
        `,
    },
    {
        id: "embalagem",
        nav: "Embalagem",
        title: "Conteúdo da embalagem",
        html: `
            <p>Confira se todos os itens chegaram antes de começar a montagem (lista oficial, versão 20260310).</p>
            <table class="pack-table">
                <tr><th>Grupo</th><th>Componente</th><th>Qtd.</th></tr>
                <tr><td rowspan="4">Eletrônica</td><td>Placa de controle do servo</td><td>1</td></tr>
                <tr><td>Chicote do microswitch (fim de curso)</td><td>1</td></tr>
                <tr><td>Cabo de alimentação da interface AMS</td><td>1</td></tr>
                <tr><td>Servo MG90S</td><td>1</td></tr>
                <tr><td rowspan="11">Fixadores</td><td>Parafuso M2,5×16</td><td>3</td></tr>
                <tr><td>M3×10 Allen cabeça cilíndrica (SHCS)</td><td>10</td></tr>
                <tr><td>M3×20 Allen cabeça abaulada (BHCS)</td><td>2</td></tr>
                <tr><td>M2×8 autoatarraxante</td><td>4</td></tr>
                <tr><td>M3×6 autoatarraxante cabeça chata</td><td>10</td></tr>
                <tr><td>M3×10 autoatarraxante cabeça chata</td><td>20</td></tr>
                <tr><td>M3×12 autoatarraxante cabeça chata</td><td>5</td></tr>
                <tr><td>M3×30 Allen cabeça cilíndrica (SHCS)</td><td>2</td></tr>
                <tr><td>M3×6 autoatarraxante</td><td>20</td></tr>
                <tr><td>M3×22 autoatarraxante</td><td>2</td></tr>
                <tr><td>Arruela M3 extragrande</td><td>1</td></tr>
                <tr><td rowspan="9">Diversos</td><td>Ímã 30×10×2 mm</td><td>6</td></tr>
                <tr><td>Ímã D10H3</td><td>3</td></tr>
                <tr><td>Ímã D6H3</td><td>1</td></tr>
                <tr><td>Mola de torção WD0,6 OD6 mm</td><td>2</td></tr>
                <tr><td>Mola torre WD0,6 H8</td><td>1</td></tr>
                <tr><td>Abraçadeiras de nylon (pequenas)</td><td>10</td></tr>
                <tr><td>Pino guia D2,5 L28 mm</td><td>1</td></tr>
                <tr><td>Clipes adesivos para cabos</td><td>3</td></tr>
                <tr><td>Opcional: chapa de aço mola PEI texturizada, com furos</td><td>3</td></tr>
            </table>
        `,
    },
    {
        id: "pecas",
        nav: "Conheça as peças",
        title: "Nome das peças",
        html: `<p>Identifique cada peça impressa e componente antes de montar. Clique nas imagens para ampliar.</p>`,
        steps: [
            { title: "Lado esquerdo do magazine", text: "Peças que formam a lateral esquerda do magazine de placas (depósito traseiro).", images: M(1) },
            { title: "Lado direito do magazine", text: "Peças que formam a lateral direita do magazine.", images: M(2) },
            { title: "Braços diagonais esquerdo e direito", text: "Reforços diagonais que fixam o magazine à coluna da impressora.", images: M(3) },
            { title: "Travessas e capturadores", text: "A: travessa superior · B: travessa traseira · C: batente traseiro · D: capturador de placa esquerdo · E: capturador de placa direito · F: travessa inferior.", images: M(4) },
            { title: "Retentor do chicote e gancho", text: "A: retentor do chicote da mesa aquecida · B: gancho (responsável por puxar a placa do magazine).", images: M(5) },
            { title: "Ejetor frontal", text: "A: suporte do microswitch · B: presilha de fio · C: tampa inferior do ejetor frontal · D: ejetor frontal · E: lingueta do braço ejetor · F: braço ejetor · G: gatilho do microswitch.", images: M(6) },
            { title: "Eletrônica", text: "A: placa controladora (PCB) · B: microswitch · C: cabo de energia · D: servo MG90S.", images: M(7) },
        ],
    },
    {
        id: "montagem",
        nav: "Montagem",
        title: "Montagem passo a passo",
        html: `<p>Montagem do sistema elétrico, do ejetor frontal e do magazine. Marque cada passo ao concluir.</p>`,
        steps: [
            {
                num: 3, group: "Sistema elétrico",
                title: "Teste o conjunto elétrico",
                text: "Retire a placa controladora e conecte o microswitch, o cabo de energia e o servo conforme o diagrama. Com a impressora DESLIGADA, insira o conector de 4 pinos na porta AMS na traseira da A1, observando a orientação. Confira tudo e ligue a impressora: o LED da placa deve acender. Pressione o microswitch e o servo deve girar cerca de 40 a 50 graus; ao soltar, ele retorna à posição original.",
                warn: "Todos os PCBs são 100% testados na fábrica. Se algo falhar aqui, contate o suporte da Triangle Lab antes de continuar.",
                images: M(8),
            },
            {
                num: 4, group: "Sistema elétrico",
                title: "Remova os suportes das peças impressas",
                text: "Remova todos os suportes das peças impressas, com cuidado para não se machucar nem danificar as peças.",
                images: [],
            },
            {
                num: 5, group: "Gancho da mesa",
                title: "Pino e mola de torção no retentor",
                text: "Pegue um pino D2,5 L28 mm e uma mola de torção. Passe o pino pela mola e insira no retentor do chicote da mesa aquecida, conforme a figura. Observe a direção e a posição da mola. O pino deve ficar totalmente inserido, sem pontas expostas.",
                images: M(9, 10),
            },
            {
                num: 6, group: "Gancho da mesa",
                title: "Monte o gancho no retentor",
                text: "Una o gancho e o retentor do chicote com dois parafusos M3×10 Allen. Atenção à posição da mola de torção. Depois de apertar os parafusos até o fim, solte-os 2 a 3 voltas para que não travem o movimento do gancho. Encaixe a mola de torção na canaleta do gancho.",
                images: M(11, 12),
            },
            {
                num: 7, group: "Gancho da mesa",
                title: "Apare a mola de torção",
                text: "Corte a mola de torção com alicate de corte diagonal. Pressione o gancho para tensionar a mola e fazê-la sobressair para cima, então corte o excesso deixando cerca de 1 mm de saliência. Saliência demais vai riscar a cobertura do eixo Y. Pressione o gancho: ele deve se mover com facilidade.",
                warn: "Se cortar demais, há uma mola de torção sobressalente na embalagem.",
                images: M(13, 14, 15),
            },
            {
                num: 8, group: "Ejetor frontal",
                title: "Monte a lingueta no braço ejetor",
                text: "Monte o braço do ejetor frontal: pegue 4 parafusos M3×6 e fixe a lingueta no braço, observando a direção da lingueta.",
                images: M(16, 17),
            },
            {
                num: 9, group: "Ejetor frontal",
                title: "Instale o braço no corpo do ejetor",
                text: "Remova qualquer resto de suporte do eixo saliente do braço e dos furos de montagem do corpo. Instale o braço conforme a foto. Com o corpo nivelado, levante o braço com a mão: ele deve cair sozinho pela gravidade. Se houver dificuldade, elimine obstruções: lixe a superfície do eixo, limpe os furos e verifique interferências.",
                images: M(18),
            },
            {
                num: 10, group: "Ejetor frontal",
                title: "Ímã no corpo do ejetor",
                text: "Insira um ímã D6×3 no encaixe do corpo do ejetor frontal, como na foto. Se o encaixe estiver folgado e o ímã cair, cole-o com supercola.",
                images: M(19),
            },
            {
                num: 11, group: "Ejetor frontal",
                title: "Instale o servo",
                text: "Instale o servo na posição de montagem do ejetor frontal e fixe-o com os dois parafusos autoatarraxantes que acompanham o servo. Atenção à direção do servo.",
                images: M(20),
            },
            {
                num: 12, group: "Ejetor frontal",
                title: "Fixe a placa controladora",
                text: "Fixe o PCB no corpo do ejetor frontal com dois parafusos autoatarraxantes M2×8. O PCB precisa ficar alinhado com a direção do diagrama para coincidir com os furos. Conecte o fio do microswitch, o cabo de energia e o servo. Prenda os dois fios ao corpo com uma abraçadeira, como na foto. Não deixe os terminais esticados: mantenha folga para evitar danos por tração.",
                images: M(21, 22),
            },
            {
                num: 13, group: "Ejetor frontal",
                title: "Monte o microswitch no suporte",
                text: "Insira o microswitch no suporte, deixando a alavanca para fora. Alinhe os dois furos do microswitch com os furos do suporte, como no diagrama, e coloque dois parafusos M2,5×16. Empurre o fio do microswitch para dentro do suporte, até a capa do fio ficar toda dentro. Prenda o fio com a presilha e fixe com um parafuso autoatarraxante M2×8.",
                images: M(23, 24, 25),
            },
            {
                num: 14, group: "Ejetor frontal",
                title: "Prepare e instale o braço do servo",
                text: "Pegue o braço (horn) do servo e corte com alicate diagonal os três furos da frente, deixando a ponta arredondada ou em V. Instale o braço no servo, como no diagrama, no ponto mais baixo do braço ejetor, com os dois paralelos entre si, e fixe com os parafusos M2 do kit do servo.",
                warn: "Se errar o corte, corte outro braço do servo no mesmo comprimento e substitua.",
                images: M(26, 27),
            },
            {
                num: 15, group: "Ejetor frontal",
                title: "Teste ligado e tampa inferior",
                text: "Teste com energia: ao pressionar o microswitch, o servo levanta o braço ejetor até a posição da foto, um pouco além ou paralelo às marcações do corpo. Ao soltar, o servo retorna e o braço cai até o ponto mais baixo pela gravidade. Se o teste passar, encaixe a tampa inferior no fundo do ejetor. O ejetor frontal está montado.",
                images: M(28, 29, 30),
            },
            {
                num: 16, group: "Magazine",
                title: "Monte as laterais do magazine",
                text: "Pegue as quatro peças do lado esquerdo do magazine. A superfície de apoio deve estar limpa, senão as dimensões da traseira do magazine ficam comprometidas. Encaixe as peças e una com dois parafusos M3×6 e dois M3×10 de cabeça chata, com os curtos em cima. Monte o outro lado da mesma forma.",
                images: M(31, 32),
            },
            {
                num: 17, group: "Magazine",
                title: "Ímãs das traseiras",
                text: "Insira um ímã 30×20×2 na cauda dos dois lados (esquerdo e direito), sem se preocupar com os polos, conforme a figura.",
                images: M(33, 34),
            },
            {
                num: 18, group: "Magazine",
                title: "Ímãs dos capturadores",
                text: "Pegue os dois capturadores de placa, empilhe dois ímãs 30×10×2 mm e insira-os nos capturadores. Uma face precisa ficar rente à lateral do capturador, como na figura.",
                warn: "Esses ímãs são fortes e frágeis: manuseie com cuidado para não quebrá-los nem machucar os dedos.",
                images: M(35),
            },
            {
                num: 19, group: "Magazine",
                title: "Fixe os capturadores",
                text: "Com dois parafusos M3×30 (ou 35), fixe os capturadores nos furos das duas laterais do magazine. Aperte devagar e sem inclinar. Apertar rápido demais aquece e derrete o plástico, desalinhando o parafuso; se o parafuso esquentar, endireite-o e espere esfriar. Depois de apertar até o fim, solte 1 a 2 voltas para o capturador girar livre: levantado com a mão, ele deve voltar à horizontal pela gravidade.",
                images: M(36, 37),
            },
            {
                num: 20, group: "Magazine",
                title: "Ímãs de atração dos capturadores",
                text: "Coloque dois ímãs D10H3 no bolso lateral do magazine, com o lado de atração para fora, de modo que atraiam o capturador. Resultado certo: o capturador fica atraído em ângulo para cima e, pressionado até a horizontal, sobe sozinho ao soltar. Se o ímã ficar invertido, retire-o por baixo ou inverta os ímãs 30×20×10 para se atraírem. Repita no outro lado do magazine.",
                images: M(38, 39),
            },
            {
                num: 21, group: "Magazine",
                title: "Batente traseiro",
                text: "Insira um ímã D10H3 no encaixe do batente traseiro. Fixe o batente na travessa traseira com dois parafusos M3×10. Depois de apertar, solte uma volta para o batente se mover livremente. Na horizontal, o batente deve afundar completamente no rebaixo da travessa.",
                images: M(40, 41, 42),
            },
            {
                num: 22, group: "Magazine",
                title: "Travessa inferior",
                text: "Use quatro parafusos M3×12 de cabeça chata para unir as laterais esquerda e direita do magazine à travessa inferior.",
                warn: "Nesta etapa a estrutura ainda é muito frágil e quebra com facilidade. Manuseie com cuidado.",
                images: M(43, 44),
            },
            {
                num: 23, group: "Magazine",
                title: "Travessas superior e traseira",
                text: "Use 8 parafusos M3×10 de cabeça chata para instalar a travessa superior e a travessa traseira, reforçando todo o magazine. Observe a orientação de cada uma.",
                images: M(45, 46),
            },
            {
                num: 24, group: "Magazine",
                title: "Teste o magazine",
                text: "Coloque uma placa no magazine e puxe-a manualmente para sentir a resistência. O ideal é pouca resistência e pouca folga nas laterais. Teste também o batente traseiro: ele deve impedir a placa de voltar. Se tudo estiver normal, o magazine está montado.",
                images: M(47, 48),
            },
        ],
    },
    {
        id: "instalacao",
        nav: "Instalação na impressora",
        title: "Instalação na impressora",
        html: `<p>Agora o kit montado vai para a A1. Desligue e desconecte a impressora antes de começar.</p>`,
        steps: [
            {
                num: 25, group: "Mesa aquecida",
                title: "Instale o retentor atrás da mesa",
                text: "Desconecte o cabo de energia e o AMS-Lite da A1 e remova a placa de impressão. Remova a cobertura do parafuso de tensão da correia Y. Deite a impressora de lado com cuidado (apoie sobre espuma). Solte o parafuso central atrás da mesa aquecida. Monte a arruela extragrande M3×20 e a mola torre como na figura e fixe o retentor do chicote atrás da mesa. Depois de apertar, acomode o fio da mesa na canaleta do retentor. Pressione o gancho e verifique se a mola de torção toca a cobertura do eixo Y. Recoloque a placa e mova a mesa manualmente para conferir se o retentor e o gancho não tocam o corpo da máquina nem fazem ruído.",
                warn: "Não danifique a rosca desse furo central: sem ela o kit inteiro não funciona. A ponta da mola de torção, se não aparada o suficiente, raspa na cobertura do eixo Y.",
                images: M(49, 50, 51, 52, 53, 54, 55, 56),
            },
            {
                num: 26, group: "Ejetor frontal",
                title: "Fixe o ejetor frontal",
                text: "Remova os dois parafusos centrais da fileira frontal na base da impressora. Encaixe o ejetor frontal na janela do parafuso de ajuste do eixo Y (a que ficou exposta) e alinhe de cima para baixo com os dois furos frontais. Fixe o ejetor no corpo da impressora com dois parafusos autoatarraxantes M3×22.",
                images: M(57, 58, 59, 60, 61),
            },
            {
                num: 27, group: "Microswitch",
                title: "Suporte do microswitch no topo",
                text: "Encaixe o suporte do microswitch no topo da impressora como na foto. As duas saliências internas do suporte devem se encaixar nos parafusos da impressora.",
                images: M(62, 63),
            },
            {
                num: 28, group: "Microswitch",
                title: "Gatilho no eixo X",
                text: "Remova um dos parafusos que fixam o eixo X do mesmo lado (o eixo tem três parafusos por lado, não vai cair). Fixe o gatilho com um parafuso M3×10. Suba o eixo Z manualmente e verifique se o gatilho toca e aciona o microswitch no ponto mais alto do Z. Em caso de problema, confira as fotos com atenção.",
                images: M(64, 65, 66),
            },
            {
                num: 29, group: "Organização",
                title: "Guarde as peças originais",
                text: "Recolha todos os parafusos e tampas plásticas removidos da impressora, guarde em um saquinho identificado. Se precisar de garantia, você restaura a impressora ao estado original.",
                images: M(67, 68),
            },
            {
                num: 30, group: "Placas",
                title: "Clipe nas placas de impressão",
                text: "Fixe o clipe na placa com dois parafusos autoatarraxantes M3×6, passando pelos dois furos da placa. Se a sua placa não tem furos (como vem de fábrica), o arquivo 3MF inclui um modelo de montagem para placas sem furos; nesse caso, centralize o máximo possível, usando como referência a posição do clipe das placas com furos.",
                images: M(69, 70, 71),
            },
            {
                num: 31, group: "Magazine",
                title: "Pés de espuma",
                text: "Cole os pés de espuma nos quatro rebaixos no fundo do magazine. É normal os dois últimos ficarem um pouco mais altos.",
                images: M(72, 73),
            },
            {
                num: 32, group: "Magazine",
                title: "Encaixe o magazine na impressora",
                text: "Deslize o magazine na traseira da impressora como na foto. Fixe os braços diagonais no corpo da máquina com quatro parafusos autoatarraxantes M3×10 e quatro parafusos Allen M3×10. Se os furos não alinharem, confira se o magazine está montado corretamente. Se a coluna da sua impressora não tiver furos com rosca nesse ponto, pule esta fixação.",
                warn: "Cuidado para não atarraxar os parafusos autoatarraxantes direto na coluna da impressora.",
                images: M(74, 75, 76, 77),
            },
            {
                num: 33, group: "Teste manual",
                title: "Teste de carga manual da placa",
                text: "Com a impressora desligada, remova a placa da mesa e coloque uma ou mais placas com clipe no magazine, como na foto. Empurre a mesa devagar até o fundo e traga para a frente, fisgando a placa para fora cerca de um terço. Empurre a mesa de novo para trás e puxe a placa mais uma vez. Quando a placa for capturada pelos capturadores, leve a mesa ao fundo e veja se a placa cai exatamente na posição correta. Se sim, o carregamento pelo magazine está funcionando.",
                images: M(78, 79, 80, 81, 82),
            },
            {
                num: 34, group: "Cabos",
                title: "Cabeamento final",
                text: "Passe o cabo de energia pelo furo na lateral do magazine e conecte na porta AMS. Todos os cabos precisam ficar SEMPRE por baixo do chicote da mesa aquecida. Use os clipes adesivos (WCL) para prender o chicote ao corpo da máquina, como na foto. Prenda o fio do microswitch com duas abraçadeiras. A instalação física está completa.",
                images: M(83, 84, 85, 86),
            },
        ],
    },
    {
        id: "testes",
        nav: "Testes finais",
        title: "Testes finais do sistema",
        html: ``,
        steps: [
            {
                num: 35, group: "Teste automático",
                title: "Teste de troca automática",
                text: "Carregue uma placa (com clipe) no magazine, na orientação correta (veja a imagem). Copie o arquivo A1 auto-swap.3mf para o cartão TF da impressora, ligue-a e execute esse trabalho de impressão. Ao iniciar, a cabeça de impressão deve estar aproximadamente na METADE da altura do eixo Z, senão o trabalho falha. Observe se a placa na mesa é ejetada com sucesso e se uma placa do magazine é puxada e posicionada, como no vídeo de demonstração.",
                images: M(87),
            },
            {
                num: 36, group: "Teste automático",
                title: "Teste de detecção de placa",
                text: "Teste a detecção de posição da placa: habilite a opção nas configurações da impressora (vem habilitada por padrão). NÃO coloque placa na mesa e deixe o magazine vazio. Inicie qualquer impressão e veja se a impressora reporta erro e para, graças ao gancho instalado. Se parar e alarmar, o teste passou.",
                images: M(88),
            },
            {
                num: 37, group: "Suporte",
                title: "Em caso de problemas",
                text: "Se algo não funcionar, primeiro confira as fotos e vídeos para validar a montagem. Persistindo o problema, contate o pós-venda da Triangle Lab.",
                images: M(89),
            },
        ],
    },
    {
        id: "arquivos",
        nav: "Arquivos e vídeos",
        title: "Arquivos do kit e vídeos de referência",
        html: `
            <p><strong>Vídeos oficiais</strong> (legendas em português em breve):</p>
            <p><em>Demonstração da troca automática:</em></p>
            <video controls preload="none" style="width:100%;max-width:720px;border-radius:10px;border:1px solid var(--border)" src="../videos/demo-troca-automatica.mp4"></video>
            <p><em>Verificação pré-impressão (preflight check):</em></p>
            <video controls preload="none" style="width:100%;max-width:720px;border-radius:10px;border:1px solid var(--border)" src="../videos/preflight-check.mp4"></video>
            <p style="margin-top:18px"><strong>Downloads:</strong></p>
            <p>
                <a class="cta-app" href="../A1-auto-swap-teste.3mf" download>Arquivo de teste A1 auto-swap (.3mf)</a><br>
                <a class="cta-app" href="../gcode-troca-de-placa-A1.txt" download>Rotina G-code de troca de placa (.txt)</a><br>
                <a class="cta-app" href="../arquivos/Manuais-originais-TLSwap-EN.pdf" download>Manuais originais Triangle Lab compilados em um único PDF (inglês, 98 páginas)</a>
            </p>
            <p class="hint">O arquivo de teste executa um ciclo de troca sem imprimir nada: use-o no passo 35 da instalação.
            A rotina G-code é a mesma embutida no aplicativo, disponível aqui para consulta ou edição manual.</p>
        `,
    },
    {
        id: "fluxo",
        nav: "Fluxo de impressão",
        title: "Fluxo de impressão contínua com o aplicativo",
        html: `
            <p>Com o hardware instalado e testado, o fluxo de produção é este:</p>
        `,
        steps: [
            { title: "Hardware validado", text: "Garanta que a instalação foi testada e que você consegue trocar a placa várias vezes seguidas com sucesso.", images: [] },
            { title: "Prepare o trabalho no Bambu Studio", text: "Prepare as placas normalmente. Pode usar canais AMS diferentes por placa ou um único filamento.", images: W(1) },
            { title: "Salve cada placa como um arquivo separado", text: "Cada placa deve virar um arquivo .gcode.3mf próprio. NÃO salve todas as placas em um arquivo só.", images: W(2) },
            { title: "Abra o aplicativo de troca automática", text: "O aplicativo roda no navegador e funciona 100% offline. Use o botão abaixo ou o link do topo da página.", images: W(3), cta: true },
            { title: "Importe os arquivos", text: "Clique em Importar (ou arraste) e selecione todos os .gcode.3mf que você salvou.", images: W(4) },
            { title: "Monte a fila", text: "Arraste os cartões para definir a ordem de impressão, ajuste as repetições de cada placa e, se quiser, o número de repetições da fila completa.", images: [] },
            { title: "Gere o arquivo final", text: "Clique em Gerar arquivo 3MF e salve o resultado. Ele contém todas as placas com a rotina de troca injetada entre elas.", images: [] },
            { title: "Imprima pelo Bambu Studio", text: "Abra o arquivo gerado no Bambu Studio, selecione a impressora e mande imprimir como de costume.", warn: "Às vezes o Bambu Studio trava ao abrir o arquivo mesclado. É um bug conhecido e inofensivo: abra o arquivo de novo e siga normalmente.", images: W(5) },
            { title: "Dica: monitore de longe", text: "Antes de iniciar, confirme que há placas suficientes no magazine. Se possível, instale uma webcam para acompanhar a impressora à distância.", images: [] },
            { title: "Compatibilidade com outros sistemas", text: "Todo sistema de troca de placa acionado pelo ponto mais alto do eixo Z funciona pelo mesmo princípio, seja com atuador mecânico ou servo elétrico. Você pode usar este aplicativo com outros kits, como o Automatic Plate Changer para Bambu Lab A1 de Nicolai Clausen (gratuito no Printables.com), ajustando a rotina de ejeção na tela do aplicativo.", images: [] },
        ],
    },
];

/* ============================ Renderização ============================== */

const DONE_KEY = "tlswap_tutorial_done";
let doneSet = new Set(JSON.parse(localStorage.getItem(DONE_KEY) || "[]"));

const host = document.getElementById("sections_host");
const nav = document.getElementById("side_nav");

function stepKey(sectionId, idx) {
    return `${sectionId}:${idx}`;
}

function totalSteps() {
    return SECTIONS.reduce((acc, s) => acc + (s.steps ? s.steps.length : 0), 0);
}

function saveDone() {
    localStorage.setItem(DONE_KEY, JSON.stringify([...doneSet]));
    updateProgressLabel();
}

function updateProgressLabel() {
    const label = document.getElementById("nav_progress");
    if (label) label.textContent = `Progresso: ${doneSet.size} de ${totalSteps()} passos`;
}

function renderSection(section) {
    const wrap = document.createElement("section");
    wrap.className = "card tutorial-section";
    wrap.id = `sec_${section.id}`;

    const h = document.createElement("h2");
    h.textContent = section.title;
    wrap.appendChild(h);

    const body = document.createElement("div");
    body.className = "section-body";
    body.innerHTML = section.html || "";
    wrap.appendChild(body);

    if (section.steps) {
        let lastGroup = null;
        section.steps.forEach((step, idx) => {
            if (step.group && step.group !== lastGroup) {
                lastGroup = step.group;
                const g = document.createElement("div");
                g.className = "group-label";
                g.textContent = step.group;
                wrap.appendChild(g);
            }

            const key = stepKey(section.id, idx);
            const card = document.createElement("div");
            card.className = "step-card" + (doneSet.has(key) ? " done" : "");

            const head = document.createElement("div");
            head.className = "step-head";

            const num = document.createElement("span");
            num.className = "step-num";
            num.textContent = step.num != null ? step.num : idx + 1;
            head.appendChild(num);

            const title = document.createElement("span");
            title.className = "step-title";
            title.textContent = step.title;
            head.appendChild(title);

            const check = document.createElement("input");
            check.type = "checkbox";
            check.className = "step-check";
            check.title = "Marcar passo como concluído";
            check.checked = doneSet.has(key);
            check.addEventListener("change", () => {
                if (check.checked) doneSet.add(key);
                else doneSet.delete(key);
                card.classList.toggle("done", check.checked);
                saveDone();
            });
            head.appendChild(check);
            head.addEventListener("click", (e) => {
                if (e.target !== check) {
                    check.checked = !check.checked;
                    check.dispatchEvent(new Event("change"));
                }
            });

            card.appendChild(head);

            const text = document.createElement("p");
            text.className = "step-text";
            text.textContent = step.text;
            card.appendChild(text);

            if (step.warn) {
                const warn = document.createElement("div");
                warn.className = "step-warn";
                warn.textContent = "⚠ " + step.warn;
                card.appendChild(warn);
            }

            if (step.cta) {
                const a = document.createElement("a");
                a.className = "cta-app";
                a.href = "index.html";
                a.textContent = "Abrir o aplicativo de troca automática";
                card.appendChild(a);
            }

            if (step.images && step.images.length) {
                const imgs = document.createElement("div");
                imgs.className = "step-imgs";
                step.images.forEach((src) => {
                    const img = document.createElement("img");
                    img.src = src;
                    img.loading = "lazy";
                    img.alt = step.title;
                    img.addEventListener("click", () => openLightbox(src));
                    imgs.appendChild(img);
                });
                card.appendChild(imgs);
            }

            wrap.appendChild(card);
        });
    }

    return wrap;
}

function showSection(id) {
    document.querySelectorAll(".tutorial-section").forEach((s) =>
        s.classList.toggle("visible", s.id === `sec_${id}`)
    );
    document.querySelectorAll(".side-nav button[data-sec]").forEach((b) =>
        b.classList.toggle("current", b.dataset.sec === id)
    );
    window.scrollTo({ top: 0 });
    localStorage.setItem("tlswap_tutorial_section", id);
}

function openLightbox(src) {
    document.getElementById("lightbox_img").src = src;
    document.getElementById("lightbox").showModal();
}

/* ------------------------------- boot ---------------------------------- */

SECTIONS.forEach((section) => {
    const btn = document.createElement("button");
    btn.dataset.sec = section.id;
    btn.textContent = section.nav;
    btn.addEventListener("click", () => showSection(section.id));
    nav.appendChild(btn);
    host.appendChild(renderSection(section));
});

const progress = document.createElement("div");
progress.className = "nav-progress";
progress.id = "nav_progress";
nav.appendChild(progress);
updateProgressLabel();

document.getElementById("lightbox").addEventListener("click", () =>
    document.getElementById("lightbox").close()
);

showSection(localStorage.getItem("tlswap_tutorial_section") || "visao");
