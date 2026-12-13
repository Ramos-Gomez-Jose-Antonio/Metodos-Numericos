"use strict";
mount({
    title: "Derivación numérica",
    iter: false,
    fields: [
        FS,
        { id: "x0", label: "x₀", def: "1" },
        { id: "h", label: "Paso h", def: "0.1" },
    ],
    cols: ["Puntos", "Dirección", "f′", "f″", "Coeficientes de f′", "Divisor"],
    run: (c) => {
        const f = c.fn("fx"), x = c.n("x0"), h = c.n("h"), rows = [];
        f(x);
        for (const s of [1, -1, 0]) {
            for (const w of s
                ? [
                    [-1, 1],
                    [-3, 4, -1],
                    [-25, 48, -36, 16, -3],
                ]
                : [
                    [-1, 0, 1],
                    [1, -8, 0, 8, -1],
                ]) {
                const n = w.length, d = n === 2 ? 1 : n === 3 ? 2 : 12;
                try {
                    const y = w.map((_, i) => f(x + h * (s ? s * i : i - (n - 1) / 2))), dot = (v) => v.reduce((a, b, i) => a + b * y[i], 0);
                    rows.push([
                        n,
                        s === 1 ? "Adelante" : s ? "Atrás" : "Centrada",
                        ((s || 1) * dot(w)) / (d * h),
                        s
                            ? null
                            : n === 3
                                ? dot([1, -2, 1]) / h ** 2
                                : dot([-1, 16, -30, 16, -1]) / (12 * h * h),
                        w.map((v) => v * (s || 1)).join(", "),
                        d + "h",
                    ]);
                }
                catch {
                    rows.push([
                        n,
                        s === 1 ? "Adelante" : s ? "Atrás" : "Centrada",
                        null,
                        null,
                        "Fuera del dominio",
                        null,
                    ]);
                }
            }
        }
        const best = rows
            .filter((r) => r[2] !== null)
            .reverse()
            .sort((a, b) => Number(b[0]) - Number(a[0]))[0];
        if (!best)
            throw Error("Reduce el paso para mantener los puntos en el dominio.");
        return {
            rows,
            msg: "f′(" +
                fmt(x) +
                ") ≈ " +
                fmt(best[2]) +
                " · " +
                best[1] +
                " de " +
                best[0] +
                " puntos",
            model: (t) => f(x) + best[2] * (t - x),
        };
    },
});
