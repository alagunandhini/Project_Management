// Builds the AI usage report (PDF and CSV), entirely in the browser.
// The PDF needs: npm install jspdf jspdf-autotable   (the CSV needs nothing)

const PURPLE = [91, 66, 111]; // #5B426F
const LAVENDER = [165, 138, 203]; // #A58ACB
const PEACH = [230, 166, 138]; // #E6A68A
const INK = [46, 31, 60]; // #2E1F3C
const MUTED = [135, 119, 146]; // #877792
const BORDER = [232, 221, 240]; // #E8DDF0
const SOFT = [250, 246, 253]; // #FAF6FD

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 40;
const CONTENT_W = PAGE_W - MARGIN * 2;

const formatNumber = (n) => Number(n || 0).toLocaleString("en-IN");

// Balance and budget figures
const formatUSD = (n) => {
    const value = Number(n || 0);
    return `$${value.toFixed(value > 0 && value < 1 ? 4 : 2)}`;
};

// Itemised costs. Six decimals so input cost + output cost = total cost exactly.
const formatCost = (n) => {
    const value = Number(n || 0);
    if (value === 0) return "$0.00";
    return `$${value.toFixed(value >= 1 ? 4 : 6)}`;
};

const formatDay = (dateStr) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
    });
};

const formatDateTime = (value) =>
    new Date(value).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });

const todayIST = () =>
    new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

function sectionTitle(doc, text, y) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...INK);
    doc.text(text, MARGIN, y);
    return y + 14;
}

function drawStatBox(doc, x, y, w, label, value, accent) {
    doc.setFillColor(...SOFT);
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.8);
    doc.roundedRect(x, y, w, 54, 6, 6, "FD");

    if (accent) {
        doc.setFillColor(...accent);
        doc.roundedRect(x, y + 10, 3, 34, 1.5, 1.5, "F");
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(152, 125, 170);
    doc.text(label.toUpperCase(), x + 11, y + 16);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(value.length > 11 ? 12.5 : 15);
    doc.setTextColor(...INK);
    doc.text(String(value), x + 11, y + 38);
}

function drawChart(doc, daily, y, height) {
    const axisW = 38;
    const x0 = MARGIN + axisW;
    const w = CONTENT_W - axisW;
    const max = Math.max(...daily.map((d) => d.totalTokens), 1);

    // Grid lines and y labels
    doc.setLineWidth(0.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    [0, 0.5, 1].forEach((fraction) => {
        const gy = y + height - height * fraction;
        doc.setDrawColor(...BORDER);
        doc.line(x0, gy, x0 + w, gy);
        doc.setTextColor(...MUTED);
        doc.text(formatNumber(Math.round(max * fraction)), x0 - 5, gy + 2.5, {
            align: "right",
        });
    });

    // Stacked bars: input at the bottom, output on top
    const slot = w / daily.length;
    const barW = Math.min(slot * 0.62, 26);
    const labelEvery = Math.ceil(daily.length / 8);

    daily.forEach((day, i) => {
        const cx = x0 + slot * i + slot / 2;
        const inputH = (day.inputTokens / max) * height;
        const outputH = (day.outputTokens / max) * height;

        if (inputH > 0) {
            doc.setFillColor(...LAVENDER);
            doc.rect(cx - barW / 2, y + height - inputH, barW, inputH, "F");
        }
        if (outputH > 0) {
            doc.setFillColor(...PEACH);
            doc.rect(
                cx - barW / 2,
                y + height - inputH - outputH,
                barW,
                outputH,
                "F"
            );
        }

        if (i % labelEvery === 0) {
            doc.setFontSize(7);
            doc.setTextColor(...MUTED);
            doc.text(formatDay(day.date), cx, y + height + 11, {
                align: "center",
            });
        }
    });

    // Legend
    const ly = y + height + 28;
    doc.setFillColor(...LAVENDER);
    doc.circle(x0 + 3, ly - 2.5, 3, "F");
    doc.setTextColor(...MUTED);
    doc.text("Input tokens", x0 + 10, ly);

    doc.setFillColor(...PEACH);
    doc.circle(x0 + 85, ly - 2.5, 3, "F");
    doc.text("Output tokens", x0 + 92, ly);

    return ly + 14;
}

export async function buildUsageReport(data, days) {
    const { jsPDF } = await import("jspdf");
    const autoTableModule = await import("jspdf-autotable");
    const autoTable = autoTableModule.default || autoTableModule.autoTable;

    const { totals, today, budget, pricing, daily, recent } = data;

    const doc = new jsPDF({ unit: "pt", format: "a4" });

    const ensureSpace = (y, needed) => {
        if (y + needed > PAGE_H - 60) {
            doc.addPage();
            return MARGIN + 6;
        }
        return y;
    };

    /* ---------- Header ---------- */
    doc.setFillColor(233, 221, 247);
    doc.rect(0, 0, PAGE_W, 92, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(138, 111, 163);
    doc.text("MOONLIGHT  |  PROJECT ASSISTANT", MARGIN, 34);

    doc.setFontSize(24);
    doc.setTextColor(48, 33, 63);
    doc.text("AI Usage Report", MARGIN, 62);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...PURPLE);
    doc.text(
        `Generated ${new Date().toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
            dateStyle: "medium",
            timeStyle: "short",
        })}`,
        PAGE_W - MARGIN,
        34,
        { align: "right" }
    );
    doc.text(`Chart range: last ${days} days`, PAGE_W - MARGIN, 48, {
        align: "right",
    });

    let y = 116;

    /* ---------- Summary ---------- */
    y = sectionTitle(doc, "Summary", y);

    const boxGap = 10;
    const boxW = (CONTENT_W - boxGap * 3) / 4;

    const boxes = [
        // Row 1: tokens
        ["Total tokens", formatNumber(totals.totalTokens)],
        ["Input tokens", formatNumber(totals.inputTokens)],
        ["Output tokens", formatNumber(totals.outputTokens)],
        ["Requests", formatNumber(totals.totalRequests)],
        // Row 2: activity
        ["Tokens today", formatNumber(today.totalTokens)],
        ["Requests today", formatNumber(today.requests)],
        ["Avg per request", formatNumber(totals.averageTokensPerRequest)],
        ["Cost today", formatCost(today.cost)],
        // Row 3: cost
        ["Input cost", formatCost(totals.inputCost), LAVENDER],
        ["Output cost", formatCost(totals.outputCost), PEACH],
        ["Total cost", formatCost(totals.totalCost), PURPLE],
        ["Balance remaining", formatUSD(budget.remaining)],
    ];

    boxes.forEach(([label, value, accent], i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        drawStatBox(
            doc,
            MARGIN + col * (boxW + boxGap),
            y + row * (54 + boxGap),
            boxW,
            label,
            value,
            accent
        );
    });

    y += (54 + boxGap) * 3 + 14;

    /* ---------- Budget ---------- */
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...INK);
    doc.text(
        `Budget: ${formatUSD(budget.spent)} of ${formatUSD(budget.total)} used (${budget.percentUsed}%)`,
        MARGIN,
        y
    );

    doc.setFont("helvetica", "normal");
    doc.setTextColor(...MUTED);
    doc.text(`${formatUSD(budget.remaining)} remaining`, PAGE_W - MARGIN, y, {
        align: "right",
    });

    y += 8;
    doc.setFillColor(238, 230, 244);
    doc.roundedRect(MARGIN, y, CONTENT_W, 8, 4, 4, "F");

    const fillW = (CONTENT_W * Math.min(budget.percentUsed, 100)) / 100;
    if (fillW > 0) {
        if (budget.percentUsed >= 90) doc.setFillColor(224, 108, 117);
        else if (budget.percentUsed >= 70) doc.setFillColor(...PEACH);
        else doc.setFillColor(...LAVENDER);
        doc.roundedRect(MARGIN, y, Math.max(fillW, 8), 8, 4, 4, "F");
    }

    y += 36;

    /* ---------- Chart ---------- */
    y = ensureSpace(y, 190);
    y = sectionTitle(doc, `Tokens per day (last ${days} days)`, y);
    y = drawChart(doc, daily, y + 6, 100) + 14;

    /* ---------- Daily table ---------- */
    y = ensureSpace(y, 120);
    y = sectionTitle(doc, "Daily breakdown", y);

    const tableStyles = {
        styles: {
            font: "helvetica",
            fontSize: 8,
            cellPadding: 4.5,
            textColor: INK,
            lineColor: BORDER,
            lineWidth: 0.4,
        },
        headStyles: {
            fillColor: PURPLE,
            textColor: 255,
            fontStyle: "bold",
        },
        alternateRowStyles: { fillColor: SOFT },
        margin: { left: MARGIN, right: MARGIN, bottom: 60 },
    };

    const sum = (key) => daily.reduce((total, d) => total + (d[key] || 0), 0);

    // Re-add so the totals row is exactly input + output
    const dailyInputCost = sum("inputCost");
    const dailyOutputCost = sum("outputCost");

    autoTable(doc, {
        ...tableStyles,
        startY: y,
        head: [
            [
                "Date",
                "Req.",
                "Input tokens",
                "Output tokens",
                "Total tokens",
                "Input cost",
                "Output cost",
                "Total cost",
            ],
        ],
        body: daily.map((d) => [
            formatDay(d.date),
            formatNumber(d.requests),
            formatNumber(d.inputTokens),
            formatNumber(d.outputTokens),
            formatNumber(d.totalTokens),
            formatCost(d.inputCost),
            formatCost(d.outputCost),
            formatCost(d.cost),
        ]),
        foot: [
            [
                "Total",
                formatNumber(sum("requests")),
                formatNumber(sum("inputTokens")),
                formatNumber(sum("outputTokens")),
                formatNumber(sum("totalTokens")),
                formatCost(dailyInputCost),
                formatCost(dailyOutputCost),
                formatCost(dailyInputCost + dailyOutputCost),
            ],
        ],
        footStyles: {
            fillColor: [237, 224, 248],
            textColor: PURPLE,
            fontStyle: "bold",
        },
        columnStyles: {
            1: { halign: "right" },
            2: { halign: "right" },
            3: { halign: "right" },
            4: { halign: "right" },
            5: { halign: "right" },
            6: { halign: "right" },
            7: { halign: "right", fontStyle: "bold" },
        },
        didParseCell: (hook) => {
            if (
                (hook.section === "head" || hook.section === "foot") &&
                hook.column.index > 0
            ) {
                hook.cell.styles.halign = "right";
            }
        },
    });

    y = doc.lastAutoTable.finalY + 26;

    /* ---------- Recent requests ---------- */
    y = ensureSpace(y, 100);
    y = sectionTitle(doc, "Recent requests", y);

    if (recent.length === 0) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(...MUTED);
        doc.text("No requests recorded yet.", MARGIN, y + 4);
    } else {
        autoTable(doc, {
            ...tableStyles,
            startY: y,
            head: [
                [
                    "Time (IST)",
                    "Model",
                    "Input tokens",
                    "Output tokens",
                    "Total tokens",
                    "Input cost",
                    "Output cost",
                    "Total cost",
                ],
            ],
            body: recent.map((r) => [
                formatDateTime(r.createdAt),
                r.model || "-",
                formatNumber(r.inputTokens),
                formatNumber(r.outputTokens),
                formatNumber(r.totalTokens),
                formatCost(r.inputCost),
                formatCost(r.outputCost),
                formatCost(r.cost),
            ]),
            columnStyles: {
                2: { halign: "right" },
                3: { halign: "right" },
                4: { halign: "right" },
                5: { halign: "right" },
                6: { halign: "right" },
                7: { halign: "right", fontStyle: "bold" },
            },
            didParseCell: (hook) => {
                if (hook.section === "head" && hook.column.index > 1) {
                    hook.cell.styles.halign = "right";
                }
            },
        });
    }

    /* ---------- Footer on every page ---------- */
    const pages = doc.getNumberOfPages();
    const note = `Costs are estimates based on tokens tracked by this app: input tokens at ${formatUSD(
        pricing.inputPerMillion
    )} and output tokens at ${formatUSD(
        pricing.outputPerMillion
    )} per million. Total cost = input cost + output cost. The exact balance is on the Billing page of the Claude Console.`;

    for (let i = 1; i <= pages; i++) {
        doc.setPage(i);

        doc.setDrawColor(...BORDER);
        doc.setLineWidth(0.5);
        doc.line(MARGIN, PAGE_H - 48, PAGE_W - MARGIN, PAGE_H - 48);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(...MUTED);
        doc.text(doc.splitTextToSize(note, CONTENT_W - 60), MARGIN, PAGE_H - 36);
        doc.text(`Page ${i} of ${pages}`, PAGE_W - MARGIN, PAGE_H - 36, {
            align: "right",
        });
    }

    return doc;
}

export async function downloadUsageReport(data, days) {
    const doc = await buildUsageReport(data, days);
    doc.save(`ai-usage-report-${todayIST()}.pdf`);
}

/* ---------- CSV export ---------- */

// Quote a cell if needed, and stop spreadsheets from running text as a formula.
const csvCell = (value) => {
    if (value === null || value === undefined) return "";
    let text = String(value);
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) {
        text = `'${text}`;
    }
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const csvRow = (cells) => cells.map(csvCell).join(",");

// One row per request, like a log: easy to filter, sort and sum in Excel.
// Numbers are plain (no thousand separators) so spreadsheets can calculate.
export function buildUsageCsv(rows) {
    const header = [
        "Timestamp",
        "Model",
        "Input tokens",
        "Output tokens",
        "Total tokens",
        "Input cost (USD)",
        "Output cost (USD)",
        "Total cost (USD)",
    ];

    const lines = rows.map((r) => [
        r.timestamp,
        r.model || "",
        r.inputTokens,
        r.outputTokens,
        r.totalTokens,
        r.inputCost,
        r.outputCost,
        r.totalCost,
    ]);

    return [header, ...lines].map(csvRow).join("\r\n");
}

export function downloadUsageCsv(rows) {
    const csv = buildUsageCsv(rows);

    // The BOM makes Excel read the file as UTF-8.
    const blob = new Blob(["﻿" + csv], {
        type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ai-usage-${todayIST()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}