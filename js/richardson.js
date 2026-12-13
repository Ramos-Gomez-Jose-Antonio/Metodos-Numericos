"use strict";
mount({
    title: "Menú para extrapolación de Richardson (derivada)",
    fields: [
        { ...FS, def: "3*x*cos(x)" },
        { id: "x0", label: "x₀", def: "0.5" },
        { id: "h", label: "h inicial", def: "0.1" },
        { id: "modo", label: "1 adelante · 2 centrada", def: "1" },
    ],
    cols: [],
    run: (c) => {
        const f = c.fn("fx"), x = c.n("x0"), h0 = c.n("h");
        const m = c.n("modo");
        if (![1, 2].includes(m))
            throw Error("Elige 1 o 2.");
        return rich(c, (i) => {
            const h = h0 / 2 ** i;
            return [
                h,
                m === 1 ? (f(x + h) - f(x)) / h : (f(x + h) - f(x - h)) / (2 * h),
            ];
        }, "f′(x₀)", m === 1 ? 2 : 4);
    },
});
