"use strict";
mount({
    title: titles[method],
    iter: false,
    fields: [
        {
            id: "xs",
            label: "Nodos x crecientes",
            def: "1,2,3.25,4.5,6,7.5,9",
            wide: true,
        },
        { id: "ys", label: "Valores y", def: "5,6,5.5,7,8,9,8", wide: true },
    ],
    cols: ["Tramo", "Desde", "Hasta", "h", "Regla", "Área", "Suma"],
    run: (c) => {
        const X = c.list("xs"), Y = c.list("ys");
        check(X, Y);
        const H = X.slice(1).map((x, i) => x - X[i]);
        if (H.some((h) => h <= 0))
            throw Error("Ordena x de menor a mayor.");
        let i = 0, total = 0;
        const rows = [];
        while (i < H.length) {
            let end = i + 1;
            const h = H[i];
            while (end < H.length && Math.abs(H[end] - h) <= 1e-9 * h)
                end++;
            const len = end - i, k = len === 1 ? 1 : len === 3 ? 3 : 2;
            const w = qw(k === 1 ? "t" : k === 2 ? "s13" : "s38", k);
            const area = h * w.reduce((s, v, j) => s + v * Y[i + j], 0);
            total += area;
            rows.push([
                rows.length + 1,
                X[i],
                X[i + k],
                h,
                ["", "Trapecio", "Simpson 1/3", "Simpson 3/8"][k],
                area,
                total,
            ]);
            i += k;
        }
        return {
            rows,
            points: X.map((x, i) => [x, Y[i]]),
            msg: "Integral ≈ " + fmt(total),
        };
    },
});
