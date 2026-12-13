"use strict";
// Ajuste discreto por reflexiones de Householder. Se evita formar ZᵀZ para resolver.
function leastSquares(z, y) {
    const m = y.length, n = z[0].length, A = z.map((r, i) => [...r, y[i]]);
    if (n > m)
        throw Error("Faltan datos para determinar los coeficientes.");
    for (let k = 0; k < n; k++) {
        const v = A.slice(k).map((r) => r[k]), norm = Math.hypot(...v);
        if (!norm || norm < 1e-12 * Math.hypot(...z.map((r) => r[k])))
            throw Error("Las bases son dependientes o el ajuste está mal condicionado.");
        v[0] += v[0] >= 0 ? norm : -norm;
        const scale = Math.hypot(...v);
        v.forEach((x, i) => (v[i] = x / scale));
        for (let j = k; j <= n; j++) {
            const dot = v.reduce((s, x, i) => s + x * A[k + i][j], 0);
            v.forEach((x, i) => (A[k + i][j] -= 2 * x * dot));
        }
    }
    return backSub(A.slice(0, n));
}
function backSub(A) {
    const n = A.length, x = Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
        let v = A[i][n];
        for (let j = i + 1; j < n; j++)
            v -= A[i][j] * x[j];
        x[i] = finite(v / A[i][i]);
    }
    return x;
}
const datasets = {
    lineal: ["1,2,3,4,5,6,7,8,9,10", "1.3,3.5,4.2,5,7,8.8,10.1,12.5,13,15.6"],
    polinomial: [
        "-3,-2.5,-1.3,-0.5,1,2.3,3,3.5,4.2,5.1,6",
        "90,70,25,9,-4,-25,-70,-100,-145,-245,-400",
    ],
    exponencial: ["1,1.25,1.5,1.75,2", "5.1,5.79,6.53,7.45,8.46"],
    potencial: ["1,2,3,4,5", "2,8,18,32,50"],
    bases: ["0,0.5,1,1.5,2,2.5,3", "1,2,2.6,3.1,2.7,2.2,1.4"],
};
function fit(kind) {
    const cont = kind === "continuo", logY = ["potencial", "exponencial"].includes(kind), power = kind === "potencial";
    const fields = cont
        ? [
            { ...FS },
            { id: "a", label: "a", def: "0" },
            { id: "b", label: "b", def: "2" },
        ]
        : datasets[kind].map((def, i) => ({
            id: i ? "ys" : "xs",
            label: i ? "Valores y" : "Valores x",
            wide: true,
            def,
        }));
    if (kind === "polinomial" || cont)
        fields.push({ id: "grado", label: "Grado (0–10)", def: "3" });
    if (kind === "bases")
        fields.push({
            id: "bases",
            label: "Funciones base separadas por ;",
            def: "1;sin(x);cos(x)",
            wide: true,
        });
    fields.push({ id: "xe", label: "Evaluar en x", def: "1.5" });
    mount({
        title: titles[method],
        fields,
        iter: false,
        cols: ["i", "xᵢ", "yᵢ", "ŷᵢ", "Residuo", "Residuo²"],
        run: (c) => {
            const degree = kind === "polinomial" || cont ? c.n("grado") : 1;
            if (degree < 0 || degree > 10)
                throw Error("El grado debe estar entre 0 y 10.");
            const names = kind === "bases"
                ? c.raw("bases").split(";")
                : Array.from({ length: degree + 1 }, (_, i) => !i ? "1" : i === 1 ? "x" : "x^" + i);
            if (names.length > 12)
                throw Error("Usa hasta 12 bases.");
            const funcs = names.map((s) => parseFn(s)), xe = c.n("xe");
            let X, Y, weights = [];
            if (cont) {
                const [t, w] = gauss(32), a = c.n("a"), b = c.n("b"), f = c.fn("fx");
                X = t.map((q) => (a + b + (b - a) * q) / 2);
                Y = X.map((x) => f(x));
                weights = w.map((q) => (q * (b - a)) / 2);
            }
            else {
                X = c.list("xs");
                Y = c.list("ys");
                weights = X.map(() => 1);
            }
            if (X.length !== Y.length)
                throw Error("La cantidad de valores x e y debe coincidir.");
            if ((logY && Y.some((y) => y <= 0)) ||
                (power && [...X, xe].some((x) => x <= 0)))
                throw Error("El logaritmo exige y > 0 y, para el ajuste potencial, x > 0.");
            const Z = X.map((x, i) => funcs.map((f) => f(power ? Math.log(x) : x) * Math.sqrt(weights[i]))), rhs = Y.map((y, i) => (logY ? Math.log(y) : y) * Math.sqrt(weights[i]));
            const coef = leastSquares(Z, rhs);
            const model = (x) => {
                const val = coef.reduce((s, a, j) => s + a * funcs[j](power ? Math.log(x) : x), 0);
                return finite(logY ? Math.exp(val) : val);
            };
            let sum = 0;
            const rows = X.map((x, i) => {
                const v = model(x), r = Y[i] - v;
                sum += weights[i] * r * r;
                return [
                    i + 1,
                    x,
                    Y[i],
                    v,
                    r,
                    r * r,
                    ...(logY ? [Math.log(Y[i])] : []),
                    ...(cont ? [weights[i]] : []),
                ];
            });
            const eq = logY
                ? fmt(Math.exp(coef[0])) +
                    (power ? "·x^(" + fmt(coef[1]) + ")" : "·exp(" + fmt(coef[1]) + "x)")
                : coef
                    .map((a, j) => fmt(a) + (names[j] === "1" ? "" : "·(" + names[j] + ")"))
                    .join(" + ")
                    .replace(/\+ -/g, "− ");
            const normal = coef
                .map((_, i) => [
                ...coef.map((_, j) => Z.reduce((s, r) => s + r[i] * r[j], 0)),
                Z.reduce((s, r, k) => s + r[i] * rhs[k], 0),
            ]
                .map(fmt)
                .join("   "))
                .join("\n");
            return {
                rows,
                model,
                points: X.map((x, i) => [x, Y[i]]),
                cols: [
                    "i",
                    "xᵢ",
                    cont ? "f(xᵢ)" : "yᵢ",
                    "ŷᵢ",
                    "Residuo",
                    "Residuo²",
                    ...(logY ? ["ln yᵢ"] : []),
                    ...(cont ? ["Peso"] : []),
                ],
                msg: "ŷ(x) = " +
                    eq +
                    "\nŷ(" +
                    fmt(xe) +
                    ") ≈ " +
                    fmt(model(xe)) +
                    "   |   " +
                    (cont ? "∫ (f − ŷ)² dx ≈ " : "Σ (y − ŷ)² = ") +
                    fmt(sum),
                extra: "Sistema normal aumentado [ZᵀZ | Zᵀy] · solución por QR\n" +
                    normal +
                    "\nCoeficientes " +
                    coef.map(fmt).join(", "),
            };
        },
    });
}
function linearSystem(scaled, lu) {
    mount({
        title: titles[method],
        iter: false,
        fields: [
            {
                id: "mat",
                label: "Matriz A · separa filas con ;",
                def: "2,1,-1; -3,-1,2; -2,1,2",
                wide: true,
            },
            { id: "rhs", label: "Vector b", def: "8,-11,-3" },
        ],
        cols: ["Paso", "Operación", "Multiplicador", "Fila resultante | b"],
        run: (c) => {
            const A = c
                .raw("mat")
                .split(";")
                .map((r) => numbers(r)), b = c.list("rhs"), n = b.length;
            if (n > 30 || A.length !== n || A.some((r) => r.length !== n))
                throw Error("Usa una matriz cuadrada de hasta 30 filas y un término independiente por fila.");
            const U = A.map((r, i) => [...r, b[i]]), L = A.map((r, i) => r.map((_, j) => +(i === j))), P = A.map((_, i) => i), scale = A.map((r) => Math.max(...r.map(Math.abs))), rows = [];
            for (let k = 0; k < n; k++) {
                const score = (i) => Math.abs(U[i][k]) / (scaled ? scale[i] || 1 : 1);
                let p = k;
                for (let i = k + 1; i < n; i++)
                    if (score(i) > score(p))
                        p = i;
                if (!U[p][k] || Math.abs(U[p][k]) < 1e-14 * scale[p])
                    throw Error("Matriz singular o pivote demasiado pequeño.");
                if (p !== k) {
                    [U[k], U[p]] = [U[p], U[k]];
                    [P[k], P[p]] = [P[p], P[k]];
                    [scale[k], scale[p]] = [scale[p], scale[k]];
                    for (let j = 0; j < k; j++)
                        [L[k][j], L[p][j]] = [L[p][j], L[k][j]];
                }
                rows.push([
                    k + 1,
                    p === k ? "Pivote F" + (k + 1) : "F" + (k + 1) + " ↔ F" + (p + 1),
                    null,
                    U[k].map(fmt).join("  "),
                ]);
                for (let i = k + 1; i < n; i++) {
                    const m = (L[i][k] = U[i][k] / U[k][k]);
                    for (let j = k; j <= n; j++)
                        U[i][j] -= m * U[k][j];
                    rows.push([
                        k + 1,
                        "F" + (i + 1) + " − m·F" + (k + 1),
                        m,
                        U[i].map(fmt).join("  "),
                    ]);
                }
            }
            const x = backSub(U), points = A.map((r, i) => [
                i + 1,
                b[i],
                r.reduce((s, a, j) => s + a * x[j], 0),
            ]);
            const matrix = (M) => M.map((r) => r.map(fmt).join("    ")).join("\n");
            return {
                rows,
                points,
                msg: "x = [" +
                    x.map(fmt).join(", ") +
                    "]   |   ‖Ax − b‖∞ = " +
                    fmt(Math.max(...points.map((p) => Math.abs(p[1] - p[2])))),
                extra: (lu
                    ? "PA = LU · orden de filas de P = " +
                        P.map((i) => i + 1).join(", ") +
                        "\nL\n" +
                        matrix(L) +
                        "\n"
                    : "") +
                    "[U | b transformado]\n" +
                    matrix(U),
            };
        },
    });
}
