"use strict";
mount({
    title: titles[method],
    iter: false,
    fields: [
        { id: "xs", label: "Nodos x", def: "0,1,2,3", wide: true },
        { id: "ys", label: "Valores y", def: "0,1,8,27", wide: true },
        { id: "xe", label: "Evaluar en x", def: "1.5" },
    ],
    cols: [],
    run: (c) => {
        const X = c.list("xs"), Y = c.list("ys"), x = c.n("xe");
        check(X, Y);
        const h = X[1] - X[0], s = (x - X[0]) / h;
        if (X.some((v, i) => Math.abs(v - X[0] - i * h) > 1e-9 * Math.abs(h)))
            throw Error("Usa nodos igualmente espaciados.");
        const Q = Y.map((y) => [y]);
        let val = Y[0], prod = 1;
        for (let j = 1; j < X.length; j++) {
            for (let i = j; i < X.length; i++)
                Q[i][j] = Q[i][j - 1] - Q[i - 1][j - 1];
            prod *= (s - j + 1) / j;
            val += prod * Q[j][j];
        }
        return {
            rows: tri(X, Q),
            cols: ["i", "xᵢ", ...X.map((_, i) => "Δ^" + i)],
            msg: "P(" + fmt(x) + ") ≈ " + fmt(val) + "   |   s = " + fmt(s),
        };
    },
});
