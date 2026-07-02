/*
 * Troca Automática de Mesa - Bambu Lab A1 (kit TL-Swap)
 *
 * Reescrita em pt-BR do "A1自动化程序 / A1-SWAP V12.5" (suxinyu1).
 * Mescla placas de arquivos .gcode.3mf fatiados no Bambu Studio em um único
 * 3MF, injetando a rotina de ejeção da placa entre as impressões.
 */

"use strict";

/* ============================== Constantes ============================== */

// Marcador do G-code do Bambu Studio após o qual a rotina de troca é injetada.
const INJECTION_MARKER = "set_gcode_claim_speed_level : 0";

// Rotina padrão de ejeção da placa para a Bambu Lab A1 com kit TL-Swap.
// G380 = movimento com detecção de colisão; a sequência baixa a mesa,
// desengata a placa e a empurra para fora com os movimentos em Y.
const DEFAULT_SWAP_GCODE = `;======== inicio da troca de placa =================
G91;
G380 S3 Z-20 F1200
G380 S2 Z75 F1200
G380 S3 Z-20 F1200
G380 S2 Z75 F1200
G380 S3 Z-20 F1200
G380 S2 Z75 F1200
G380 S3 Z-20 F1200
G1 Z5 F1200
G90;
G28 Y;
G90;
G1 Y266 F2000;
G4 P500
G91;
G380 S2 Z20 F1200
G90;
M211 X0 Y0 Z0 ;
G90;
G1 Y266 F2000;
G1 Y0 F1000
G91;
G380 S3 Z-20 F1200
G90;
G1 Y200 F2000
G1 Y50 F2000
G1 Y266 F2000
G1 Y43 F2000
G1 Y262 F2000
G1 Y-2 F5000
G1 Y150 F2000
G91;

;======== fim da troca de placa ====================`;

// Sufixo acrescentado após cada segmento de placa (compatível com o original).
const SEGMENT_SUFFIX = ";\n\n\n";
const INI_GCODE = ";\n";

const MODEL_SETTINGS_TEMPLATE = `<?xml version="1.0" encoding="UTF-8"?>
<config>
  <plate>
    <metadata key="plater_id" value="1"/>
    <metadata key="plater_name" value="TrocaAutomatica"/>
    <metadata key="locked" value="false"/>
    <metadata key="gcode_file" value="Metadata/plate_1.gcode"/>
    <metadata key="thumbnail_file" value="Metadata/plate_1.png"/>
    <metadata key="top_file" value="Metadata/top_1.png"/>
    <metadata key="pick_file" value="Metadata/pick_1.png"/>
    <metadata key="pattern_bbox_file" value="Metadata/plate_1.json"/>
  </plate>
</config>`;

/* ================================ i18n ================================== */

const I18N = {
    pt: {
        appTitle: "Troca Automática de Mesa",
        appSubtitle: "Software refeito por BCGA · Automação Triangle Lab TL-Swap para Bambu Lab A1",
        dropTitle: "Arraste arquivos .gcode.3mf aqui",
        dropHint: "ou clique para selecionar (arquivos fatiados no Bambu Studio)",
        queueTitle: "Fila de impressão",
        queueHint: "Arraste os cartões para reordenar. Defina as repetições de cada placa (0 = pular).",
        statsTitle: "Resumo",
        statTime: "Tempo total",
        statPlates: "Placas",
        statFilament: "Consumo de filamento",
        exportTitle: "Exportação",
        fieldFileName: "Nome do arquivo",
        fieldLoops: "Repetições da fila completa",
        gcodeSummary: "Rotina de ejeção da placa (G-code) - avançado",
        gcodeHint: "A impressora executa esta sequência ao final de cada placa para ejetar a peça e reposicionar a mesa. Ajuste apenas se o seu kit TL-Swap exigir cursos ou velocidades diferentes.",
        gcodeReset: "Restaurar padrão A1",
        btnReset: "Recomeçar",
        btnPreview: "Pré-visualizar G-code",
        btnExport: "Gerar arquivo 3MF",
        previewTitle: "Pré-visualização do G-code final",
        plateRepeats: "Repetições",
        footerNote: "Software livre e gratuito. Baseado no A1-SWAP (suxinyu1) e no kit TL-Swap. Use por sua conta e risco e acompanhe de perto o primeiro ciclo de troca.",
        slot: "Filamento",
        errNotReadable: "Não foi possível ler o arquivo.",
        errNoSlicedData: "Nenhum dado fatiado encontrado. Use arquivos .3mf ou .gcode.3mf exportados do Bambu Studio (fatiados). Arquivos .gcode puros não são suportados.",
        errReading: "Erro ao ler",
        warnNoMarker: (plate) => `A placa "${plate}" não contém o marcador de injeção ("${INJECTION_MARKER}"). O app NÃO vai inserir a rotina de troca após ela, e a impressora imprimiria a peça seguinte em cima da anterior. Confira se o arquivo foi fatiado no Bambu Studio para a A1.`,
        warnEmptyQueue: "Nenhuma placa com repetições > 0. Aumente as repetições de pelo menos uma placa.",
        previewSegment: (n, plate, rep, total) => `Segmento ${n}: placa "${plate}" (cópia ${rep}/${total})`,
        previewInjected: "rotina de troca injetada",
        previewNotInjected: "SEM rotina de troca (marcador ausente)",
        previewLoops: (n) => `Fila completa repetida ${n}×`,
        previewTotalSize: (kb) => `Tamanho total do G-code: ${kb} KB`,
        mix: "mistura",
        tutorialLink: "Tutorial de uso",
    },
    en: {
        appTitle: "Automatic Bed Swap",
        appSubtitle: "Software rebuilt by BCGA · Triangle Lab TL-Swap automation for Bambu Lab A1",
        dropTitle: "Drop .gcode.3mf files here",
        dropHint: "or click to browse (files sliced in Bambu Studio)",
        queueTitle: "Print queue",
        queueHint: "Drag cards to reorder. Set repetitions per plate (0 = skip).",
        statsTitle: "Summary",
        statTime: "Total time",
        statPlates: "Plates",
        statFilament: "Filament usage",
        exportTitle: "Export",
        fieldFileName: "File name",
        fieldLoops: "Full queue repetitions",
        gcodeSummary: "Plate ejection routine (G-code) - advanced",
        gcodeHint: "Sequence executed after each plate to eject the part and reposition the bed. Only change it if your TL-Swap kit needs different travels or speeds.",
        gcodeReset: "Restore A1 default",
        btnReset: "Start over",
        btnPreview: "Preview G-code",
        btnExport: "Generate 3MF file",
        previewTitle: "Final G-code preview",
        plateRepeats: "Repeats",
        footerNote: "Free and open software. Based on A1-SWAP (suxinyu1) and the TL-Swap kit. Use at your own risk - watch the first swap cycle in person.",
        slot: "Filament",
        errNotReadable: "File could not be read.",
        errNoSlicedData: "No sliced data found. Use .3mf or .gcode.3mf files exported from Bambu Studio (sliced). Plain .gcode files are not supported.",
        errReading: "Error reading",
        warnNoMarker: (plate) => `Plate "${plate}" does not contain the injection marker ("${INJECTION_MARKER}"). The swap routine will NOT be inserted after it - following parts would print on top of the previous one. Check that the file was sliced in Bambu Studio for the A1.`,
        warnEmptyQueue: "No plate with repetitions > 0. Increase repetitions of at least one plate.",
        previewSegment: (n, plate, rep, total) => `Segment ${n}: plate "${plate}" (copy ${rep}/${total})`,
        previewInjected: "swap routine injected",
        previewNotInjected: "NO swap routine (marker missing)",
        previewLoops: (n) => `Full queue repeated ${n}×`,
        previewTotalSize: (kb) => `Total G-code size: ${kb} KB`,
        mix: "mix",
        tutorialLink: "User guide",
    },
    zh: {
        appTitle: "自动换盘",
        appSubtitle: "BCGA 重制软件 · Triangle Lab TL-Swap Bambu Lab A1 自动化",
        dropTitle: "将 .gcode.3mf 文件拖到这里",
        dropHint: "或点击选择（Bambu Studio 切片文件）",
        queueTitle: "打印队列",
        queueHint: "拖动卡片排序。设置每个盘的重复次数（0 = 跳过）。",
        statsTitle: "摘要",
        statTime: "总时间",
        statPlates: "盘数",
        statFilament: "耗材使用情况",
        exportTitle: "导出",
        fieldFileName: "文件名",
        fieldLoops: "整个队列重复次数",
        gcodeSummary: "换盘例程（G-code）- 高级",
        gcodeHint: "每个盘打印结束后执行的顶出与复位序列。仅在您的 TL-Swap 套件需要不同行程或速度时修改。",
        gcodeReset: "恢复 A1 默认值",
        btnReset: "重置全部",
        btnPreview: "预览 G-code",
        btnExport: "导出文件",
        previewTitle: "最终 G-code 预览",
        plateRepeats: "重复次数",
        footerNote: "免费开源软件。基于 A1-SWAP（suxinyu1）与 TL-Swap 套件。风险自负 - 请现场确认第一次换盘。",
        slot: "耗材",
        errNotReadable: "无法读取文件。",
        errNoSlicedData: "未找到切片数据。请使用 Bambu Studio 导出的 .3mf 或 .gcode.3mf 文件。不支持纯 .gcode 文件。",
        errReading: "读取错误",
        warnNoMarker: (plate) => `盘 "${plate}" 不包含注入标记（"${INJECTION_MARKER}"）。换盘例程不会插入 - 后续零件将打印在前一个零件上。请确认文件是用 Bambu Studio 为 A1 切片的。`,
        warnEmptyQueue: "没有重复次数 > 0 的盘。请至少为一个盘增加重复次数。",
        previewSegment: (n, plate, rep, total) => `段 ${n}：盘 "${plate}"（第 ${rep}/${total} 份）`,
        previewInjected: "已注入换盘例程",
        previewNotInjected: "未注入换盘例程（缺少标记）",
        previewLoops: (n) => `整个队列重复 ${n}×`,
        previewTotalSize: (kb) => `G-code 总大小：${kb} KB`,
        mix: "混合",
        tutorialLink: "使用教程",
    },
};

let lang = localStorage.getItem("lang") || "pt";
const t = (key, ...args) => {
    const entry = (I18N[lang] || I18N.pt)[key];
    return typeof entry === "function" ? entry(...args) : entry;
};

function applyLanguage() {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
        const value = t(el.dataset.i18n);
        if (typeof value === "string") el.textContent = value;
    });
    updateStatistics();
    refreshWarnings();
}

/* ============================ Estado global ============================= */

const state = {
    files: [],        // File objects importados
    plates: [],       // { fileIndex, fileName, plateName, gcodePath, timeSec, hasMarker, filaments:[{slot,type,color,usedM,usedG}] }
    filamentTotals:[], // por slot: { m, g } - recalculado em updateStatistics
    amsMaxFileIndex: 0,
};

const $ = (id) => document.getElementById(id);
const parser = new DOMParser();

/* ============================ Inicialização ============================= */

window.addEventListener("DOMContentLoaded", () => {
    const dropZone = $("drop_zone");
    const fileInput = $("file_input");

    dropZone.addEventListener("click", () => fileInput.click());
    dropZone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropZone.classList.add("active");
    });
    ["dragleave", "dragend"].forEach((ev) =>
        dropZone.addEventListener(ev, () => dropZone.classList.remove("active"))
    );
    dropZone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropZone.classList.remove("active");
        importFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener("change", (e) => {
        importFiles(e.target.files);
        fileInput.value = "";
    });

    $("loops").addEventListener("change", updateStatistics);
    $("btn_reset").addEventListener("click", () => location.reload());
    $("btn_export").addEventListener("click", exportFile);
    $("btn_preview").addEventListener("click", showPreview);
    $("preview_close").addEventListener("click", () => $("preview_dialog").close());
    $("gcode_reset").addEventListener("click", () => {
        $("swap_gcode").value = DEFAULT_SWAP_GCODE;
        localStorage.removeItem("swapGcode");
    });
    $("swap_gcode").addEventListener("change", () =>
        localStorage.setItem("swapGcode", $("swap_gcode").value)
    );
    $("swap_gcode").value = localStorage.getItem("swapGcode") || DEFAULT_SWAP_GCODE;

    const langSelect = $("lang_select");
    langSelect.value = lang;
    langSelect.addEventListener("change", () => {
        lang = langSelect.value;
        localStorage.setItem("lang", lang);
        applyLanguage();
    });

    applyLanguage();
});

/* ========================= Importação de 3MF ============================ */

function importFiles(fileList) {
    [...fileList].forEach((file) => handleFile(file));
}

function showError(message) {
    const div = document.createElement("div");
    div.className = "alert";
    div.textContent = message;
    $("err").appendChild(div);
    setTimeout(() => div.remove(), 12000);
}

async function handleFile(file) {
    const fileIndex = state.files.length;
    state.files.push(file);

    // Placeholder do nome de saída: nome do primeiro arquivo, "mistura" se vários.
    const nameField = $("file_name");
    nameField.placeholder =
        fileIndex === 0
            ? file.name.split(".gcode.").join(".").split(".3mf")[0]
            : t("mix");

    let zip;
    try {
        zip = await JSZip.loadAsync(file);
    } catch (err) {
        state.files.pop();
        showError(`${t("errReading")} ${file.name}: ${err.message}\n${t("errNotReadable")}`);
        return;
    }

    const modelSettingsFile = zip.file("Metadata/model_settings.config");
    if (!modelSettingsFile) {
        state.files.pop();
        showError(`${file.name}: ${t("errNoSlicedData")}`);
        return;
    }

    const modelSettingsXml = parser.parseFromString(
        await modelSettingsFile.async("text"),
        "text/xml"
    );
    const plateNodes = modelSettingsXml.getElementsByTagName("plate");
    if (plateNodes.length === 0 ||
        plateNodes[0].querySelectorAll("[key='gcode_file']").length === 0) {
        state.files.pop();
        showError(`${file.name}: ${t("errNoSlicedData")}`);
        return;
    }

    const sliceInfoXml = parser.parseFromString(
        await zip.file("Metadata/slice_info.config").async("text"),
        "text/xml"
    );

    for (let i = 0; i < plateNodes.length; i++) {
        const gcodePathNode = plateNodes[i].querySelectorAll("[key='gcode_file']")[0];
        const gcodePath = gcodePathNode ? gcodePathNode.getAttribute("value") : "";
        if (!gcodePath || !zip.file(gcodePath)) continue; // placa sem fatiamento

        // Filamentos: procura a <plate> correspondente em slice_info.config.
        const matched = sliceInfoXml.querySelectorAll(
            `[key='index'][value='${i + 1}']`
        );
        const infoPlate = matched.length > 0
            ? matched[0].parentElement
            : sliceInfoXml.getElementsByTagName("plate")[0];
        const filaments = [...infoPlate.getElementsByTagName("filament")].map((f) => ({
            slot: +f.getAttribute("id"),
            type: f.getAttribute("type"),
            color: f.getAttribute("color"),
            usedM: parseFloat(f.getAttribute("used_m")) || 0,
            usedG: parseFloat(f.getAttribute("used_g")) || 0,
        }));

        // Lê o G-code uma vez para extrair o tempo estimado e validar o marcador.
        const gcodeText = await zip.file(gcodePath).async("string");
        let timeSec = parseEstimatedTime(gcodeText);
        if (timeSec === 0) {
            // Fallback: chave "prediction" (segundos) do slice_info.config.
            const predNode = infoPlate.querySelectorAll("[key='prediction']")[0];
            if (predNode) timeSec = parseInt(predNode.getAttribute("value")) || 0;
        }
        const hasMarker = gcodeText.includes(INJECTION_MARKER);

        const plate = {
            fileIndex,
            fileName: file.name,
            plateName: gcodePath.split("Metadata").join("").split(".gcode").join("").replace(/^\//, ""),
            gcodePath,
            timeSec,
            hasMarker,
            filaments,
        };
        state.plates.push(plate);

        // Miniatura da placa.
        const thumbNode = plateNodes[i].querySelectorAll("[key='thumbnail_file']")[0];
        const thumbPath = thumbNode ? thumbNode.getAttribute("value") : null;
        let thumbUrl = null;
        if (thumbPath && zip.file(thumbPath)) {
            thumbUrl = URL.createObjectURL(await zip.file(thumbPath).async("blob"));
        }

        renderPlateCard(plate, thumbUrl);
    }

    $("queue_section").classList.remove("hidden");
    $("stats_section").classList.remove("hidden");
    $("export_section").classList.remove("hidden");
    $("drop_zone").classList.add("compact");

    updateStatistics();
    refreshWarnings();
}

// "total estimated time: 1d 2h 33m 5s" → segundos
function parseEstimatedTime(gcodeText) {
    const label = "total estimated time: ";
    const start = gcodeText.indexOf(label);
    if (start === -1) return 0;
    const line = gcodeText.slice(
        start + label.length,
        gcodeText.indexOf("\n", start + label.length)
    );
    const grab = (re) => {
        const m = line.match(re);
        return m ? parseInt(m) : 0;
    };
    return grab(/\d+(?=s)/) + 60 * grab(/\d+(?=m)/) + 3600 * grab(/\d+(?=h)/) + 86400 * grab(/\d+(?=d)/);
}

function formatDHMS(totalSec) {
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = Math.round(totalSec % 60);
    return (d ? d + "d " : "") + (h ? h + "h " : "") + m + "m " + s + "s";
}

/* ========================= Cartões e ordenação ========================== */

function renderPlateCard(plate, thumbUrl) {
    const card = $("plate_template").content.firstElementChild.cloneNode(true);
    card.dataset.plateIndex = state.plates.indexOf(plate);

    card.querySelector(".f_id").textContent = `[${plate.fileIndex}]`;
    card.querySelector(".p_name").textContent = plate.plateName;
    card.querySelector(".f_name").textContent = plate.fileName;
    card.querySelector(".f_name").title = plate.fileName;
    card.querySelector(".p_time").textContent = formatDHMS(plate.timeSec);
    if (thumbUrl) card.querySelector(".p_icon").src = thumbUrl;

    const filWrap = card.querySelector(".p_filaments");
    plate.filaments.forEach((f) => {
        const chip = document.createElement("span");
        chip.className = "p_filament";
        const dot = document.createElement("span");
        dot.className = "f_color";
        dot.style.backgroundColor = f.color;
        chip.appendChild(dot);
        chip.appendChild(
            document.createTextNode(`#${f.slot} ${f.type} · ${f.usedG}g · ${f.usedM}m`)
        );
        filWrap.appendChild(chip);
    });

    card.querySelector(".p_rep").addEventListener("change", updateStatistics);
    attachDragHandlers(card);
    $("plate_list").appendChild(card);
    applyLanguage();
}

let draggedCard = null;

function attachDragHandlers(card) {
    card.addEventListener("dragstart", () => {
        draggedCard = card;
        card.classList.add("dragging");
    });
    card.addEventListener("dragend", () => {
        card.classList.remove("dragging");
        document.querySelectorAll(".plate-card.drag-over")
            .forEach((c) => c.classList.remove("drag-over"));
        draggedCard = null;
    });
    card.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (draggedCard && card !== draggedCard) card.classList.add("drag-over");
    });
    card.addEventListener("dragleave", () => card.classList.remove("drag-over"));
    card.addEventListener("drop", (e) => {
        e.preventDefault();
        card.classList.remove("drag-over");
        if (!draggedCard || card === draggedCard) return;
        const list = $("plate_list");
        const cards = [...list.children];
        const from = cards.indexOf(draggedCard);
        const to = cards.indexOf(card);
        if (from < to) list.insertBefore(draggedCard, card.nextSibling);
        else list.insertBefore(draggedCard, card);
        updateStatistics();
    });
}

/* ============================ Estatísticas ============================== */

function queueItems() {
    // Ordem visual atual da fila com repetições.
    return [...$("plate_list").children].map((card) => ({
        plate: state.plates[+card.dataset.plateIndex],
        repeats: +card.querySelector(".p_rep").value,
        card,
    }));
}

function updateStatistics() {
    if (state.plates.length === 0) return;

    const loops = +$("loops").value || 1;
    let totalTime = 0;
    let totalPlates = 0;
    const totals = []; // por slot (1-based): { m, g }
    let maxSlot = -1;

    queueItems().forEach(({ plate, repeats, card }) => {
        card.classList.toggle("inactive", repeats <= 0);
        if (repeats <= 0) return;
        totalPlates += repeats;
        totalTime += repeats * plate.timeSec;
        plate.filaments.forEach((f) => {
            totals[f.slot] = totals[f.slot] || { m: 0, g: 0 };
            totals[f.slot].m += repeats * f.usedM;
            totals[f.slot].g += repeats * f.usedG;
            // Arquivo que usa o slot AMS mais alto fornece o project_settings.
            if (f.slot > maxSlot) {
                maxSlot = f.slot;
                state.amsMaxFileIndex = plate.fileIndex;
            }
        });
    });

    totalTime *= loops;
    totalPlates *= loops;

    $("total_time").textContent = formatDHMS(totalTime);
    $("used_plates").textContent = totalPlates;

    const wrap = $("filament_total");
    wrap.innerHTML = "";
    state.filamentTotals = [];
    totals.forEach((tot, slot) => {
        if (!tot) return;
        state.filamentTotals.push({ slot, m: tot.m * loops, g: tot.g * loops });
        const div = document.createElement("div");
        div.className = "slot";
        div.textContent =
            `${t("slot")} ${slot}: ${Math.round(100 * tot.m * loops) / 100} m · ` +
            `${Math.round(100 * tot.g * loops) / 100} g`;
        wrap.appendChild(div);
    });
}

/* ============================== Avisos ================================== */

function refreshWarnings() {
    const box = $("warnings");
    if (!box) return;
    box.innerHTML = "";
    state.plates.forEach((plate) => {
        if (!plate.hasMarker) {
            const div = document.createElement("div");
            div.className = "warning-item";
            div.textContent = "⚠ " + t("warnNoMarker", plate.plateName);
            box.appendChild(div);
        }
    });
}

/* ===================== Montagem do G-code final ========================= */

// Injeta a rotina de troca após a ÚLTIMA ocorrência do marcador
// (mesmo comportamento do original).
function injectSwapGcode(gcode, swapGcode) {
    if (!swapGcode.trim()) return gcode;
    const idx = gcode.lastIndexOf(INJECTION_MARKER);
    if (idx === -1) return gcode;
    const cut = idx + INJECTION_MARKER.length;
    return gcode.slice(0, cut) + "\r\n" + swapGcode + gcode.slice(cut);
}

// Monta a lista de segmentos de G-code (uma entrada por cópia de placa),
// já com a rotina de troca injetada e os loops aplicados.
async function buildSegments() {
    const items = queueItems().filter((it) => it.repeats > 0);
    if (items.length === 0) return null;

    const swapGcode = $("swap_gcode").value;
    const segments = []; // { text, plateName, rep, total, injected }
    const zipCache = new Map();

    for (const { plate, repeats } of items) {
        if (!zipCache.has(plate.fileIndex)) {
            zipCache.set(plate.fileIndex, await JSZip.loadAsync(state.files[plate.fileIndex]));
        }
        const zip = zipCache.get(plate.fileIndex);
        const raw = await zip.file(plate.gcodePath).async("text");
        const injected = raw.includes(INJECTION_MARKER);
        const text = injectSwapGcode(raw, swapGcode) + SEGMENT_SUFFIX;
        for (let r = 1; r <= repeats; r++) {
            segments.push({ text, plateName: plate.plateName, rep: r, total: repeats, injected });
        }
    }

    const loops = +$("loops").value || 1;
    const all = [];
    for (let l = 0; l < loops; l++) all.push(...segments);
    return { segments: all, loops };
}

/* ============================ Exportação ================================ */

function updateProgress(pct) {
    const bar = $("progress_bar");
    if (pct < 0) {
        bar.classList.add("hidden");
        $("progress_scale").style.width = "0%";
    } else {
        bar.classList.remove("hidden");
        $("progress_scale").style.width = pct + "%";
    }
}

async function exportFile() {
    const btn = $("btn_export");
    btn.disabled = true;
    try {
        updateProgress(5);
        const built = await buildSegments();
        if (!built) {
            showError(t("warnEmptyQueue"));
            return;
        }
        updateProgress(20);

        const chunks = built.segments.map((s) => s.text);
        chunks[0] = INI_GCODE + chunks[0];

        // 3MF base: primeiro arquivo importado.
        const zip = await JSZip.loadAsync(state.files[0]);

        // Remove os G-codes originais e o G-code por camada personalizado.
        (await zip.file(/plate_\d+\.gcode\b$/)).forEach((f) => zip.remove(f.name));
        zip.remove("Metadata/custom_gcode_per_layer.xml");

        // project_settings do arquivo que usa o slot AMS mais alto,
        // para que o mapeamento de filamentos cubra todos os slots usados.
        const projectSettings = await (await JSZip.loadAsync(
            state.files[state.amsMaxFileIndex]
        )).file("Metadata/project_settings.config").async("text");
        zip.file("Metadata/project_settings.config", projectSettings);
        zip.file("Metadata/model_settings.config", MODEL_SETTINGS_TEMPLATE);

        // slice_info.config: uma única placa (índice 1) com os slots usados.
        const sliceInfoXml = parser.parseFromString(
            await zip.file("Metadata/slice_info.config").async("text"),
            "text/xml"
        );
        const plates = sliceInfoXml.getElementsByTagName("plate");
        while (plates.length > 1) plates[plates.length - 1].remove();
        const indexNode = plates[0].querySelectorAll("[key='index']")[0];
        if (indexNode) indexNode.setAttribute("value", "1");
        const filNodes = plates[0].getElementsByTagName("filament");
        while (filNodes.length > 0) filNodes[filNodes.length - 1].remove();
        state.filamentTotals.forEach(({ slot }) => {
            const fil = sliceInfoXml.createElement("filament");
            fil.setAttribute("id", String(slot));
            fil.setAttribute("used_m", "0");
            fil.setAttribute("used_g", "0");
            plates[0].appendChild(fil);
        });
        zip.file(
            "Metadata/slice_info.config",
            new XMLSerializer().serializeToString(sliceInfoXml)
        );

        // G-code final concatenado.
        const gcodeBlob = new Blob(chunks, { type: "text/x-gcode" });
        zip.file("Metadata/plate_1.gcode", gcodeBlob);
        updateProgress(30);

        // MD5 (a impressora valida o hash do G-code).
        const hash = await chunkedMd5(gcodeBlob, (p) => updateProgress(30 + 40 * p));
        zip.file("Metadata/plate_1.gcode.md5", hash);

        const outBlob = await zip.generateAsync(
            { type: "blob", compression: "DEFLATE", compressionOptions: { level: 3 } },
            (meta) => updateProgress(70 + 0.29 * meta.percent)
        );

        const nameField = $("file_name");
        const baseName = nameField.value !== "" ? nameField.value : nameField.placeholder;
        triggerDownload(`${baseName}.TrocaAutomatica.3mf`, URL.createObjectURL(outBlob));
        updateProgress(100);
        setTimeout(() => updateProgress(-1), 1200);
    } catch (err) {
        console.error(err);
        showError(String(err));
        updateProgress(-1);
    } finally {
        btn.disabled = false;
    }
}

// MD5 em blocos de 2 MB via SparkMD5 (arquivos grandes sem estourar memória).
function chunkedMd5(blob, onProgress) {
    return new Promise((resolve, reject) => {
        const chunkSize = 2 * 1024 * 1024;
        const chunkCount = Math.ceil(blob.size / chunkSize);
        const spark = new SparkMD5.ArrayBuffer();
        const reader = new FileReader();
        let current = 0;

        const readNext = () => {
            const start = current * chunkSize;
            reader.readAsArrayBuffer(blob.slice(start, Math.min(start + chunkSize, blob.size)));
        };
        reader.onload = (e) => {
            spark.append(e.target.result);
            current++;
            onProgress(current / chunkCount);
            if (current < chunkCount) readNext();
            else resolve(spark.end());
        };
        reader.onerror = () => reject(new Error("MD5 read error"));
        readNext();
    });
}

function triggerDownload(fileName, url) {
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
}

/* ========================= Pré-visualização ============================= */

async function showPreview() {
    const built = await buildSegments();
    if (!built) {
        showError(t("warnEmptyQueue"));
        return;
    }

    const lines = [];
    const totalBytes = built.segments.reduce((acc, s) => acc + s.text.length, 0);
    lines.push(t("previewLoops", built.loops));
    lines.push(t("previewTotalSize", Math.round(totalBytes / 1024)));
    lines.push("");

    const perLoop = built.segments.length / built.loops;
    built.segments.slice(0, perLoop).forEach((seg, i) => {
        const status = seg.injected ? t("previewInjected") : "⚠ " + t("previewNotInjected");
        lines.push(`${t("previewSegment", i + 1, seg.plateName, seg.rep, seg.total)} - ${status}`);
    });

    lines.push("");
    lines.push("; ================= " + t("gcodeSummary") + " =================");
    lines.push($("swap_gcode").value);

    $("preview_content").textContent = lines.join("\n");
    $("preview_dialog").showModal();
}
