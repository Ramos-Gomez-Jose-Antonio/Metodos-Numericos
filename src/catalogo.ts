const titles: Record<string, string> = {
  ieee: "Punto flotante IEEE 754",
  biseccion: "Bisección",
  secante: "Secante",
  falsa_posicion: "Falsa posición",
  newton_raphson: "Newton-Raphson",
  punto_fijo: "Punto fijo",
  aitken: "Delta cuadrada de Aitken",
  steffensen: "Steffensen",
  horner: "Horner",
  deflacion: "Deflación",
  muller: "Müller",
  lagrange: "Lagrange",
  neville: "Neville",
  diferencias_divididas: "Diferencias divididas",
  equidistantes: "Newton con nodos equidistantes",
  hermite: "Hermite",
  splines_cubicos: "Splines cúbicos naturales",
  derivacion: "Diferencias finitas",
  richardson: "Richardson",
  taylor: "Serie de Taylor",
  maclaurin: "Serie de Maclaurin",
  trapecio: "Trapecio",
  trapecio_compuesto: "Trapecio compuesto",
  simpson: "Simpson 1/3 y 3/8",
  tabulada: "Integración de datos tabulados",
  romberg: "Romberg",
  cuadratura_adaptable: "Cuadratura adaptativa",
  gauss: "Gauss-Legendre",
  gauss_compuesta: "Gauss-Legendre compuesta",
  integracion_doble: "Integral doble · Simpson",
  doble_trapecio_compuesto: "Integral doble · trapecio",
  euler: "Euler",
  heun: "Heun · Euler mejorado",
  taylor_edo: "Taylor para EDO",
  runge_kutta: "Runge-Kutta 2, 3 y 4",
  rkf: "Runge-Kutta-Fehlberg",
  adams_bashforth: "Adams-Bashforth",
  adams_moulton: "Adams-Moulton",
  rk4_sistema: "RK4 para EDO de orden superior",
  lineal: "Aproximación lineal",
  polinomial: "Aproximación polinomial",
  exponencial: "Aproximación exponencial",
  potencial: "Aproximación potencial",
  bases: "Combinación de funciones",
  continuo: "Ajuste continuo de funciones",
  pivoteo: "Gauss con pivoteo parcial",
  escalado: "Pivoteo parcial escalado",
  lu: "Factorización LU",
};
const formula: Record<string, string> = {
  ieee: "Para números normales, x = (−1)ˢ · (1 + F) · 2^(E − sesgo). El sesgo es 127 o 1023. Con E = 0 se usa F en lugar de 1 + F y exponente 1 − sesgo.",
  biseccion:
    "c = (a + b)/2. Se conserva la mitad con cambio de signo. La cota inicial es (b − a)/2.",
  secante: "xₙ₊₁ = xₙ − f(xₙ)(xₙ − xₙ₋₁)/(f(xₙ) − f(xₙ₋₁)).",
  falsa_posicion:
    "c = (a f(b) − b f(a))/(f(b) − f(a)). Se conserva el intervalo con cambio de signo.",
  newton_raphson:
    "xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ). Sin derivada escrita se usa [f(x+h) − f(x−h)]/(2h), h = 10⁻⁶.",
  punto_fijo: "xₙ₊₁ = g(xₙ). Error de paso = abs(xₙ₊₁ − xₙ).",
  aitken: "Δpᵢ = pᵢ₊₁ − pᵢ. Δ²pᵢ = Δpᵢ₊₁ − Δpᵢ. p̂ᵢ = pᵢ − (Δpᵢ)²/Δ²pᵢ.",
  steffensen:
    "p₁ = g(p₀), p₂ = g(p₁). Se reinicia en p̂ = p₀ − (p₁ − p₀)²/(p₂ − 2p₁ + p₀).",
  horner: "b₀ = c₀ = a₀. bⱼ = aⱼ + xbⱼ₋₁, cⱼ = bⱼ + xcⱼ₋₁. P = bₙ, P′ = cₙ₋₁.",
  deflacion:
    "r ← r − P(r)/P′(r). P(x) = (x − r)Q(x) + P(r). Los coeficientes de Q se obtienen con Horner. Solo raíces reales.",
  muller:
    "a = f[x₀,x₁,x₂], b = f[x₁,x₂] + a(x₂−x₁), c = f(x₂). x₃ = x₂ − 2c/(b ± √(b²−4ac)). Se elige el denominador de mayor módulo.",
  lagrange: "P(x) = Σ yᵢLᵢ(x), donde Lᵢ = ∏ⱼ≠ᵢ (x − xⱼ)/(xᵢ − xⱼ).",
  neville: "Qᵢ₀ = yᵢ. Qᵢⱼ = [(x−xᵢ₋ⱼ)Qᵢ,ⱼ₋₁ − (x−xᵢ)Qᵢ₋₁,ⱼ₋₁]/(xᵢ−xᵢ₋ⱼ).",
  diferencias_divididas:
    "Qᵢⱼ = (Qᵢ,ⱼ₋₁ − Qᵢ₋₁,ⱼ₋₁)/(xᵢ − xᵢ₋ⱼ). P = Σ Qⱼⱼ ∏(x − xₖ) para k < j.",
  equidistantes:
    "s = (x−x₀)/h. P = y₀ + sΔy₀ + s(s−1)Δ²y₀/2! + … + binom(s,n)Δⁿy₀.",
  hermite:
    "z₂ᵢ = z₂ᵢ₊₁ = xᵢ. f[xᵢ,xᵢ] = f′(xᵢ). H(x) = Σ Qⱼⱼ ∏(x−zₖ) para k < j.",
  splines_cubicos:
    "Sⱼ = aⱼ + bⱼu + cⱼu² + dⱼu³, u = x−xⱼ. S, S′ y S″ son continuas. S″ se anula en los extremos.",
  derivacion:
    "f′ ≈ Σ cᵢ f(xᵢ)/divisor. Los puntos parten de x₀ en la dirección indicada o van de izquierda a derecha si son centrados. Para f″ se usan [1,−2,1]/h² y [−1,16,−30,16,−1]/(12h²).",
  richardson:
    "D(h) = [f(x+h)−f(x)]/h o [f(x+h)−f(x−h)]/(2h). Al reducir h a la mitad, Rᵢⱼ = Rᵢ,ⱼ₋₁ + (Rᵢ,ⱼ₋₁ − Rᵢ₋₁,ⱼ₋₁)/(qʲ−1). q = 2 adelante o 4 centrada.",
  taylor: "Pₙ(x) = Σ f⁽ᵏ⁾(x₀)(x−x₀)ᵏ/k!, para k = 0,…,n.",
  maclaurin: "Pₙ(x) = Σ f⁽ᵏ⁾(0)xᵏ/k!, para k = 0,…,n.",
  trapecio: "T = (b−a)[f(a)+f(b)]/2.",
  trapecio_compuesto: "h = (b−a)/n. T = h [f₀/2 + Σ fᵢ interiores + fₙ/2].",
  simpson:
    "h = (b−a)/n. Por bloque de dos intervalos, S = h(f₀+4f₁+f₂)/3. Por bloque de tres, S = 3h(f₀+3f₁+3f₂+f₃)/8.",
  tabulada:
    "Para un paso aislado se usa h(y₀+y₁)/2. Con pasos iguales se suman bloques h(y₀+4y₁+y₂)/3 y, si sobran tres, 3h(y₀+3y₁+3y₂+y₃)/8.",
  romberg:
    "Rᵢ₀ = Trapecio con 2ⁱ intervalos. Rᵢⱼ = Rᵢ,ⱼ₋₁ + (Rᵢ,ⱼ₋₁ − Rᵢ₋₁,ⱼ₋₁)/(4ʲ − 1).",
  cuadratura_adaptable:
    "S = (b−a)[f(a)+4f(m)+f(b)]/6. m = (a+b)/2. D = (S izq. + S der. − S)/15. Desde el nivel 4 se acepta S izq. + S der. + D si abs(D) ≤ ε local. Cada hijo recibe ε/2.",
  gauss:
    "xᵢ = (a+b)/2 + (b−a)tᵢ/2. I ≈ (b−a)Σ wᵢf(xᵢ)/2, donde Pₙ(tᵢ)=0 y wᵢ = 2/[(1−tᵢ²)P′ₙ(tᵢ)²].",
  gauss_compuesta:
    "H = (b−a)/m. I ≈ (H/2)Σₖ Σᵢ wᵢ f(a + kH + H(1+tᵢ)/2), con tᵢ raíces de Pₙ.",
  integracion_doble:
    "I ≈ hₓ Σᵢ wᵢ hᵧ(xᵢ) Σⱼ wⱼ f(xᵢ,yⱼ). hᵧ = (d−c)/m. Pesos de Simpson [1,4,2,…,4,1]/3 en ambos ejes.",
  doble_trapecio_compuesto:
    "I ≈ hₓ Σᵢ wᵢ hᵧ(xᵢ) Σⱼ wⱼ f(xᵢ,yⱼ). hᵧ = (d−c)/m. Pesos [½,1,…,1,½] en ambos ejes.",
  euler: "h = (b−a)/N. wᵢ₊₁ = wᵢ + h f(tᵢ,wᵢ).",
  heun: "k₁ = f(t,w), k₂ = f(t+h,w+hk₁). w₊ = w + h(k₁+k₂)/2.",
  taylor_edo:
    "Dg = ∂g/∂t + f ∂g/∂y. w₊ = w + hf + h²Df/2! + … + hⁿDⁿ⁻¹f/n!. Diferencias centradas con paso 0.005.",
  runge_kutta:
    "k₁=f(t,w), k₂=f(t+h/2,w+hk₁/2). RK2 suma hk₂. RK3 usa k₃=f(t+h,w−hk₁+2hk₂) y suma h(k₁+4k₂+k₃)/6. RK4 usa k₃=f(t+h/2,w+hk₂/2), k₄=f(t+h,w+hk₃) y suma h(k₁+2k₂+2k₃+k₄)/6.",
  rkf: "Con kᵢ = hf(t+cᵢh,w+Σ aᵢⱼkⱼ), w₄ = w + 25k₁/216 + 1408k₃/2565 + 2197k₄/4104 − k₅/5. w₅ = w + 16k₁/135 + 6656k₃/12825 + 28561k₄/56430 − 9k₅/50 + 2k₆/55. R = abs(w₅−w₄)/h. Se acepta si R ≤ ε. Factor de paso = 0.84(ε/R)^(1/4), limitado a [0.1,4].",
  adams_bashforth:
    "w₊ = w + h Σ βⱼ fᵢ₋ⱼ. Según k, β = [1], [3,−1]/2, [23,−16,5]/12 o [55,−59,37,−9]/24. Arranque RK4.",
  adams_moulton:
    "Predicción Adams-Bashforth. w₊ = w + h Σ βⱼ fᵢ₊₁₋ⱼ. Según k, β = [1,1]/2, [5,8,−1]/12 o [9,19,−5,1]/24. Se itera el corrector.",
  rk4_sistema:
    "Y = (y,y′,…,y⁽ⁿ⁻¹⁾). K₁ = F(t,Y), K₂ = F(t+h/2,Y+hK₁/2), K₃ = F(t+h/2,Y+hK₂/2), K₄ = F(t+h,Y+hK₃). Y₊ = Y + h(K₁+2K₂+2K₃+K₄)/6.",
  lineal: "ŷ = a₀ + a₁x. a₁ = Σ(xᵢ−x̄)(yᵢ−ȳ)/Σ(xᵢ−x̄)². a₀ = ȳ − a₁x̄.",
  polinomial:
    "ŷ = Σ aⱼxʲ. Zᵢⱼ = xᵢʲ. Las ecuaciones normales ZᵀZa = Zᵀy minimizan Σ(yᵢ−ŷᵢ)².",
  exponencial:
    "ŷ = A exp(Bx). Se ajusta ln y = ln A + Bx minimizando el error cuadrático en logaritmos.",
  potencial:
    "ŷ = Axᴮ. Se ajusta ln y = ln A + B ln x minimizando el error cuadrático en logaritmos.",
  bases: "ŷ = Σ aⱼ zⱼ(x). Zᵢⱼ = zⱼ(xᵢ). ZᵀZa = Zᵀy.",
  continuo:
    "Se minimiza ∫(f−P)² dx. Aᵢⱼ = ∫xⁱ⁺ʲ dx, bᵢ = ∫xⁱf(x) dx. Se aproxima con 32 nodos de Gauss-Legendre.",
  pivoteo:
    "p = arg máx abs(aᵢₖ). Intercambiar filas k y p. mᵢₖ = aᵢₖ/aₖₖ. Fᵢ ← Fᵢ − mᵢₖFₖ. Resolver Ux = b′ hacia atrás.",
  escalado:
    "sᵢ = máxⱼ abs(aᵢⱼ). p = arg máx abs(aᵢₖ)/sᵢ. Fᵢ ← Fᵢ − (aᵢₖ/aₖₖ)Fₖ. Resolver Ux = b′.",
  lu: "PA = LU. L contiene los multiplicadores de Gauss. Se resuelven Lz = Pb y Ux = z por sustitución.",
};
const groups: [string, string[]][] = [
  [
    "Raíces y representación",
    [
      "ieee",
      "biseccion",
      "secante",
      "falsa_posicion",
      "newton_raphson",
      "punto_fijo",
      "aitken",
      "steffensen",
      "horner",
      "deflacion",
      "muller",
    ],
  ],
  [
    "Interpolación",
    [
      "lagrange",
      "neville",
      "diferencias_divididas",
      "equidistantes",
      "hermite",
      "splines_cubicos",
    ],
  ],
  [
    "Derivación y series",
    ["derivacion", "richardson", "taylor", "maclaurin"],
  ],
  [
    "Integración",
    [
      "trapecio",
      "trapecio_compuesto",
      "simpson",
      "tabulada",
      "romberg",
      "cuadratura_adaptable",
      "gauss",
      "gauss_compuesta",
      "integracion_doble",
      "doble_trapecio_compuesto",
    ],
  ],
  [
    "Ecuaciones diferenciales",
    [
      "euler",
      "heun",
      "taylor_edo",
      "runge_kutta",
      "rkf",
      "adams_bashforth",
      "adams_moulton",
      "rk4_sistema",
    ],
  ],
  [
    "Mínimos cuadrados",
    ["lineal", "polinomial", "exponencial", "potencial", "bases", "continuo"],
  ],
  ["Álgebra lineal numérica", ["pivoteo", "escalado", "lu"]],
];
