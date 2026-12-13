"use strict";
function finite(x) {
    if (!Number.isFinite(x))
        throw Error("Resultado fuera del dominio real o del rango numérico.");
    return x;
}
// Solo se admiten operaciones aritméticas y funciones de un argumento.
function expression(src, vars) {
    const input = src
        .trim()
        .toLowerCase()
        .replace(/−/g, "-")
        .replace(/π/g, "pi")
        .replace(/\bsen\b/g, "sin")
        .replace(/\blog\b/g, "log10")
        .replace(/\bln\b/g, "log");
    if (!input || input.length > 400)
        throw Error("Escribe una expresión de 1 a 400 caracteres.");
    let tree;
    try {
        tree = math.parse(input);
    }
    catch {
        throw Error("Expresión inválida. Revisa paréntesis y operadores.");
    }
    const funcs = "sin cos tan asin acos atan sinh cosh tanh sqrt exp abs log log10 cbrt".split(" ");
    tree.traverse((n, path, parent) => {
        if (n.isConstantNode || n.isParenthesisNode)
            return;
        if (n.isOperatorNode && ["+", "-", "*", "/", "^"].includes(n.op))
            return;
        if (n.isFunctionNode && funcs.includes(n.name) && n.args.length === 1)
            return;
        if (n.isSymbolNode &&
            ([...vars, "pi", "e"].includes(n.name) ||
                ((parent === null || parent === void 0 ? void 0 : parent.isFunctionNode) && path === "fn" && funcs.includes(n.name))))
            return;
        throw Error("Símbolo u operación no admitida: " + n.toString());
    });
    return tree;
}
function parseFn(src, vars = ["x"]) {
    const fn = expression(src, vars).compile(), scope = {};
    return (...a) => {
        vars.forEach((v, i) => (scope[v] = a[i]));
        try {
            return finite(fn.evaluate(scope));
        }
        catch {
            throw Error("Revisa el dominio de " + src + " en (" + a.map(fmt).join(", ") + ").");
        }
    };
}
