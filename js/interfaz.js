"use strict";
const method = location.pathname.split("/").pop().replace(".html", "");
const el = (id) => document.getElementById(id);
function numbers(raw) {
    const items = raw
        .trim()
        .split(/[\s,;]+/)
        .filter(Boolean);
    if (!items.length || items.length > 1000)
        throw Error("Escribe entre 1 y 1000 valores.");
    return items.map((s) => parseFn(s, [])());
}
function mount(cfg) {
    const group = groups.findIndex((g) => g[1].includes(method)), [title, ids] = groups[group], adaptive = method === "cuadratura_adaptable";
    const fields = cfg.fields.slice();
    if (cfg.iter !== false)
        fields.push({ id: "tol", label: "Tolerancia", def: "0.000001" }, {
            id: "max",
            label: adaptive ? "Niveles máximos (4–20)" : "Límite de iteraciones",
            def: adaptive
                ? "14"
                : ["richardson", "romberg"].includes(method)
                    ? "15"
                    : "100",
        });
    if (group === 1)
        fields
            .filter((f) => ["xs", "ys", "ds"].includes(f.id))
            .forEach((f) => (f.hint = "Separa los valores con comas o espacios."));
    document.title = titles[method] + " · Métodos numéricos";
    document.body.innerHTML =
        '<main><nav><a href="index.html">← Todos los métodos</a><select aria-label="Cambiar de método">' +
            ids
                .map((id) => '<option value="' +
                id +
                '" ' +
                (id === method ? "selected" : "") +
                ">" +
                titles[id] +
                "</option>")
                .join("") +
            "</select></nav><small>" +
            title +
            "</small><h1>" +
            titles[method] +
            '</h1><section><h2>Datos de entrada</h2><form><div class="fields">' +
            fields
                .map((f) => '<label class="' +
                (f.wide ? "wide" : "") +
                '">' +
                f.label +
                '<input autocomplete="off" spellcheck="false" id="' +
                f.id +
                '" value="' +
                f.def +
                '">' +
                (f.hint ? "<em>" + f.hint + "</em>" : "") +
                "</label>")
                .join("") +
            '</div><footer><button id="calc">Calcular →</button><button type="reset">Restaurar ejemplo</button></footer></form></section><section class="formula"><small>Fórmulas</small><p>' +
            formula[method].replace(/</g, "&lt;") +
            '</p></section><div id="msg" role="status"></div><div id="results" hidden><section id="chart"></section><section><nav><h2>Tabla de cálculo</h2><button id="csv">Descargar CSV</button></nav><div class="scroll"><table><thead id="head"></thead><tbody id="out"></tbody></table></div><pre id="extra"></pre></section></div></main>';
    document.querySelector("select").onchange = (e) => (location.href = e.target.value + ".html");
    const raw = (id) => el(id).value;
    const ctx = {
        raw,
        list: (id) => numbers(raw(id)),
        fn: (id, vars) => parseFn(raw(id), vars),
        tol: 0,
        max: 0,
        n: (id) => {
            const v = parseFn(raw(id), [])();
            if (["N", "n", "m", "grado", "max", "ord"].includes(id)) {
                const low = id === "grado" ||
                    (id === "n" && ["taylor", "maclaurin"].includes(method))
                    ? 0
                    : adaptive && id === "max"
                        ? 4
                        : 1;
                const high = adaptive && id === "max"
                    ? 20
                    : id === "max" && ["romberg", "richardson"].includes(method)
                        ? 15
                        : 10000;
                if (!Number.isInteger(v) || v < low || v > high)
                    throw Error(id + " debe ser un entero entre " + low + " y " + high + ".");
            }
            return v;
        },
    };
    const form = document.querySelector("form"), msg = el("msg");
    const clear = () => {
        el("results").hidden = true;
        msg.textContent = "";
    };
    form.onreset = clear;
    form.oninput = (e) => {
        clear();
        const id = e.target.id;
        if (["f", "y0", "a"].includes(id) && el("ex"))
            el("ex").value = "";
        if (id === "fx" && el("dfx"))
            el("dfx").value = "";
    };
    form.onsubmit = (e) => {
        e.preventDefault();
        clear();
        try {
            if (cfg.iter !== false) {
                ctx.tol = ctx.n("tol");
                ctx.max = ctx.n("max");
                if (ctx.tol <= 0)
                    throw Error("La tolerancia debe ser positiva.");
            }
            if (el("a") && el("b") && ctx.n("b") <= ctx.n("a"))
                throw Error("Se requiere a < b.");
            if (el("h") && ctx.n("h") <= 0)
                throw Error("Usa un paso h positivo.");
            if (group === 1 && ctx.list("xs").length > 80)
                throw Error("Para interpolar usa hasta 80 nodos.");
            if (method.includes("doble") && ctx.n("n") * ctx.n("m") > 2000000)
                throw Error("Usa hasta dos millones de celdas.");
            if (method === "rk4_sistema" &&
                raw("eqs").split(";").length * ctx.n("N") > 40000)
                throw Error("Reduce el número de pasos para esta cantidad de ecuaciones.");
            if (method === "rk4_sistema" && raw("eqs").split(";").length > 20)
                throw Error("Usa hasta 20 ecuaciones.");
            const r = cfg.run(ctx), cols = r.cols || cfg.cols;
            for (const row of r.rows)
                for (const v of row)
                    if (typeof v === "number")
                        finite(v);
            if (/NaN|Infinity/.test(r.msg))
                throw Error("Resultado fuera de rango. Revisa los datos.");
            msg.className = r.ok === false ? "err" : "ok";
            msg.textContent = r.msg;
            const fill = (id, data, tag) => {
                const frag = document.createDocumentFragment();
                for (const row of data) {
                    const tr = document.createElement("tr");
                    for (const v of row) {
                        const cell = document.createElement(tag);
                        cell.textContent = fmt(v);
                        tr.append(cell);
                    }
                    frag.append(tr);
                }
                el(id).replaceChildren(frag);
            };
            fill("head", [cols], "th");
            fill("out", r.rows, "td");
            el("extra").textContent = r.extra || "";
            try {
                el("chart").innerHTML = graph(ctx, r, group);
            }
            catch {
                el("chart").textContent = "No se pudo representar este intervalo.";
            }
            document.querySelectorAll("[data-row]").forEach((btn) => (btn.onclick = () => {
                const tr = el("out").children[+btn.dataset.row];
                tr.scrollIntoView({ block: "center" });
                tr.animate([{ background: "#397362" }, { background: "transparent" }], 2000);
            }));
            el("results").hidden = false;
            el("csv").onclick = () => {
                const csv = [cols, ...r.rows]
                    .map((row) => row
                    .map((v) => '"' + String(v !== null && v !== void 0 ? v : "").replace(/"/g, '""') + '"')
                    .join(","))
                    .join("\r\n");
                const a = document.createElement("a");
                a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
                a.download = method + ".csv";
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            };
        }
        catch (error) {
            msg.className = "err";
            msg.textContent = error.message;
        }
        msg.scrollIntoView({ block: "start" });
    };
}
