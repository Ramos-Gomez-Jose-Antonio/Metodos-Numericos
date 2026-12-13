"use strict";
mount({
    title: titles[method],
    iter: false,
    fields: [
        {
            id: "seq",
            label: "Sucesión p₀, p₁, …",
            def: "2,1.5,1.25,1.125,1.0625",
            wide: true,
        },
    ],
    cols: ["i", "pᵢ", "Δpᵢ", "Δ²pᵢ", "Aceleración"],
    run: (c) => {
        const p = c.list("seq");
        if (p.length < 3)
            throw Error("Escribe al menos tres términos.");
        const rows = p.slice(0, -2).map((x, i) => {
            const d = p[i + 1] - x, dd = p[i + 2] - 2 * p[i + 1] + x;
            return [i, x, d, dd, dd ? x - (d * d) / dd : null];
        });
        const v = rows[rows.length - 1][4];
        return {
            rows,
            ok: v !== null,
            msg: v === null
                ? "Δ²p es cero en la última terna."
                : "Última aproximación ≈ " + fmt(v),
        };
    },
});
