"use strict";
mount({
    title: titles[method],
    iter: false,
    fields: [{ id: "value", label: "Número decimal", def: "324.82" }],
    cols: [
        "Formato",
        "Signo",
        "Exponente",
        "Fracción",
        "Valor almacenado",
        "Error absoluto",
    ],
    run: (c) => {
        const x = c.n("value"), rows = [], points = [];
        for (const size of [32, 64]) {
            const buf = new ArrayBuffer(size / 8), v = new DataView(buf);
            if (size === 32)
                v.setFloat32(0, x);
            else
                v.setFloat64(0, x);
            const bits = Array.from(new Uint8Array(buf), (b) => b.toString(2).padStart(8, "0")).join(""), end = size === 32 ? 9 : 12;
            const y = size === 32 ? v.getFloat32(0) : v.getFloat64(0);
            rows.push([
                size,
                bits[0],
                bits.slice(1, end),
                bits.slice(end),
                String(y),
                String(Math.abs(y - x)),
            ]);
            if (size === 32)
                bits.split("").forEach((b, i) => points.push([i, +b]));
        }
        return {
            rows,
            points,
            msg: "Representación IEEE 754 · comparación con el valor ingresado en doble precisión.",
        };
    },
});
