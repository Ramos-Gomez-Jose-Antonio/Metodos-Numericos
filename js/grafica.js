"use strict";
const colors = ["#65dfcb", "#ffb87a", "#aeb4ff", "#ff86ad", "#e6dd80"];
function plot(series, xlabel = "x", ylabel = "y") {
    const valid = (p) => p.length >= 2 && p.slice(0, 2).every(Number.isFinite);
    const all = series.flatMap((s) => s.data.filter(valid));
    if (!all.length)
        return "<p>Sin puntos reales en este intervalo.</p>";
    const limits = (j, zero) => {
        let a = zero ? 0 : Infinity, b = zero ? 0 : -Infinity;
        for (const p of all) {
            a = Math.min(a, p[j]);
            b = Math.max(b, p[j]);
        }
        const pad = (b - a || Math.abs(b) || 1) * (j ? 0.12 : 0.05);
        return [a - pad, b + pad];
    };
    const [a, b] = limits(0, false), [c, d] = limits(1, series.some((s) => s.area));
    const X = (x) => 85 + (630 * (x - a)) / (b - a), Y = (y) => 244 - (218 * (y - c)) / (d - c);
    const tick = (v) => String(+v.toPrecision(4));
    let svg = '<svg viewBox="0 0 750 290" role="img" aria-label="Gráfica de ' +
        ylabel +
        " respecto de " +
        xlabel +
        '">';
    for (let i = 0; i <= 5; i++) {
        const x = 85 + 126 * i, y = 244 - 43.6 * i;
        svg +=
            '<path class="gridline" d="M' +
                x +
                " 26V244 M85 " +
                y +
                'H715"/><text x="' +
                x +
                '" y="265" text-anchor="middle">' +
                tick(a + ((b - a) * i) / 5) +
                '</text><text text-anchor="end" x="76" y="' +
                (y + 4) +
                '">' +
                tick(c + ((d - c) * i) / 5) +
                "</text>";
    }
    if (a <= 0 && b >= 0)
        svg += '<path stroke="#788996" d="M' + X(0) + ' 26V244"/>';
    if (c <= 0 && d >= 0)
        svg += '<path stroke="#788996" d="M85 ' + Y(0) + 'H715"/>';
    svg +=
        '<text x="85" y="16">' +
            ylabel +
            '</text><text x="400" y="286">' +
            xlabel +
            "</text>";
    series.forEach(({ name, data, dots, area }, i) => {
        const color = colors[i % colors.length];
        let line = "", start = true;
        data.forEach((p, j) => {
            if (!valid(p)) {
                start = true;
                return;
            }
            const [x, y] = p, px = X(x), py = Y(y);
            line += (start ? "M" : "L") + px + " " + py + " ";
            start = false;
            if ((dots || data.length < 65) && j % Math.ceil(data.length / 500) === 0)
                svg +=
                    '<circle cx="' +
                        px +
                        '" cy="' +
                        py +
                        '" r="' +
                        (dots ? 4 : 2.8) +
                        '" fill="' +
                        color +
                        '"><title>' +
                        name +
                        " (" +
                        fmt(x) +
                        ", " +
                        fmt(y) +
                        ")</title></circle>";
        });
        if (area && data.every(valid))
            svg +=
                '<path fill="' +
                    color +
                    '" opacity=".13" d="' +
                    line +
                    "L" +
                    X(data[data.length - 1][0]) +
                    " " +
                    Y(0) +
                    " H" +
                    X(data[0][0]) +
                    'Z"/>';
        if (!dots)
            svg +=
                '<path stroke="' +
                    color +
                    '" stroke-width="2.3" stroke-linejoin="round" fill="none" ' +
                    (i ? 'stroke-dasharray="6 4"' : "") +
                    ' d="' +
                    line +
                    '"/>';
    });
    return ('<div class="legend">' +
        series
            .map((s, i) => '<span style="color:' +
            colors[i % colors.length] +
            '">● ' +
            s.name +
            "</span>")
            .join("") +
        '</div><div class="scroll">' +
        svg +
        "</svg></div>");
}
function tree(rows) {
    let html = '<h3>Árbol de Simpson</h3><p>Primeros cuatro niveles · selecciona un intervalo para ver su fila. Los dígitos 0 y 1 indican la rama izquierda y derecha.</p><div class="scroll"><div class="tree">';
    for (let depth = 1; depth <= 4; depth++) {
        html +=
            "<div>" +
                rows
                    .map((r, i) => r[1] === depth
                    ? '<button data-row="' +
                        i +
                        '" class="' +
                        (r[8] === "acepta" ? "yes" : "") +
                        '"><b>' +
                        r[0] +
                        "</b><br>[" +
                        Number(r[2]).toPrecision(4) +
                        ", " +
                        Number(r[3]).toPrecision(4) +
                        "]<br>" +
                        r[8] +
                        "</button>"
                    : "")
                    .join("") +
                "</div>";
    }
    return html + "</div></div>";
}
function graph(c, r, group) {
    const rows = r.rows, m = method, n = c.n;
    const col = (x, y) => rows.filter((p) => Number.isFinite(p[y])).map((p) => [p[x], p[y]]);
    const sample = (f, a, b) => Array.from({ length: 201 }, (_, i) => {
        const x = a + ((b - a) * i) / 200;
        try {
            return [x, f(x)];
        }
        catch {
            return [x, NaN];
        }
    });
    const range = (values) => {
        let a = Math.min(...values), b = Math.max(...values), pad = (b - a || 2) * 0.16;
        return [a - pad, b + pad];
    };
    const curve = (name, f, a, b, area = false) => ({ name, data: sample(f, a, b), area });
    const dots = (name, data) => ({ name, data, dots: true });
    if (m === "ieee")
        return plot([{ name: "Binario de 32 bits", data: r.points }], "Posición", "Bit");
    if (m === "muller")
        return plot([
            { name: "Iteraciones en el plano complejo", data: r.points },
            dots("Última", r.points.slice(-1)),
        ], "Re", "Im");
    if (m === "aitken")
        return plot([
            { name: "Sucesión", data: col(0, 1) },
            { name: "Aitken", data: col(0, 4) },
        ], "i", "p");
    if (group === 0) {
        const poly = m === "deflacion" || m === "horner", fixed = m === "punto_fijo" || m === "steffensen";
        const coeff = poly ? c.list("p") : [], f = poly ? (x) => horner(coeff, x)[0] : c.fn(fixed ? "gx" : "fx");
        const xs = m === "horner"
            ? [n("x0")]
            : m === "deflacion"
                ? r.points.map((p) => p[0])
                : rows.map((p) => p[{
                    newton_raphson: 4,
                    steffensen: 4,
                    punto_fijo: 2,
                }[m] || 3]);
        const domain = ["biseccion", "falsa_posicion"].includes(m)
            ? [n("a"), n("b")]
            : [n(m === "steffensen" ? "p0" : "x0"), ...xs];
        const [a, b] = range(domain);
        return plot([
            curve(fixed ? "g(x)" : "f(x)", f, a, b),
            curve(fixed ? "y = x" : "y = 0", (x) => (fixed ? x : 0), a, b),
            dots(poly ? "Evaluación" : "Aproximaciones", xs.map((x) => {
                try {
                    return [x, f(x)];
                }
                catch {
                    return [x, NaN];
                }
            })),
        ]);
    }
    if (group === 1) {
        let X = c.list("xs"), Y = c.list("ys"), xe = n("xe"), z = X, Q = dd(X, Y);
        if (m === "hermite") {
            const D = c.list("ds");
            z = X.flatMap((x) => [x, x]);
            Q = dd(z, Y.flatMap((y) => [y, y]), (i) => D[i >> 1]);
        }
        const f = (x) => {
            if (m !== "splines_cubicos")
                return newtonEval(z, Q, x);
            const j = Math.max(0, X.findIndex((t) => t >= x) - 1), p = rows[j], u = x - X[j];
            return p[2] + u * (p[3] + u * (p[4] + u * p[5]));
        };
        return plot([
            curve("Interpolante", f, Math.min(...X, xe), Math.max(...X, xe)),
            dots("Datos", X.map((v, i) => [v, Y[i]])),
            dots("Evaluación", [[xe, f(xe)]]),
        ]);
    }
    if (group === 2) {
        const f = c.fn("fx"), x = m === "maclaurin" ? 0 : n("x0");
        if (m === "richardson")
            return plot([
                { name: "D(h)", data: col(0, 2) },
                {
                    name: "Diagonal extrapolada",
                    data: rows.map((p, i) => [i, p[i + 2]]),
                },
            ], "Nivel", "Derivada");
        const h = m === "derivacion" ? 5 * n("h") : Math.abs(n("xe") - x) * 1.4 || 1;
        return plot([
            curve("f(x)", f, x - h, x + h),
            curve(r.model ? "Tangente" : "Polinomio", r.model ||
                ((t) => rows.reduce((s, p, i) => s + p[2] * (t - x) ** i, 0)), x - h, x + h),
        ]);
    }
    if (group === 3) {
        if (m === "tabulada")
            return plot([{ name: "Datos tabulados", data: r.points, area: true }]);
        const a = n("a"), b = n("b");
        if (m.includes("doble"))
            return (plot([
                curve("Límite inferior", c.fn("cx"), a, b),
                curve("Límite superior", c.fn("dx"), a, b),
            ], "x", "Región en y") +
                plot([{ name: "Integral interior", data: col(1, 4), area: true }], "x", "∫ f dy"));
        const f = c.fn("fx"), s = [curve("Integrando", f, a, b, true)];
        if (m === "gauss")
            s.push(dots("Nodos de Gauss", col(3, 4)));
        if (["simpson", "trapecio", "trapecio_compuesto"].includes(m))
            s.push({ name: "Nodos", data: col(1, 2), dots: m === "simpson" });
        if (m === "gauss_compuesta") {
            const [nodes] = gauss(n("n"));
            const stride = Math.max(1, Math.ceil((nodes.length * rows.length) / 500));
            s.push(dots("Nodos de Gauss", rows.flatMap((p, i) => nodes
                .filter((v, j) => (i * nodes.length + j) % stride === 0)
                .map((t) => {
                const x = (p[1] + p[2] + (p[2] - p[1]) * t) / 2;
                return [x, f(x)];
            }))));
        }
        return plot(s) + (m === "cuadratura_adaptable" ? tree(r.rows) : "");
    }
    if (group === 4) {
        const s = [{ name: "y₁ numérica", data: col(1, 2) }];
        if (m === "rk4_sistema") {
            for (let i = 3; i < c.list("y0").length + 2; i++)
                s.push({ name: "y" + (i - 1), data: col(1, i) });
        }
        else if (m !== "rkf" && rows[0][3] !== null)
            s.push({ name: "Solución exacta", data: col(1, 3) });
        return plot(s, "t", "y");
    }
    if (group === 5) {
        const xs = r.points.map((p) => p[0]), a = m === "continuo" ? n("a") : Math.min(...xs), b = m === "continuo" ? n("b") : Math.max(...xs);
        return plot([
            curve("Ajuste", r.model, a, b),
            m === "continuo"
                ? curve("Función original", c.fn("fx"), a, b)
                : dots("Observaciones", r.points),
        ]);
    }
    return plot([
        { name: "b", data: r.points.map((p) => [p[0], p[1]]) },
        dots("Ax", r.points.map((p) => [p[0], p[2]])),
    ], "Ecuación", "Comprobación");
}
