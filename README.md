# Métodos numéricos

Descomprime la carpeta completa y abre **index.html** en un navegador moderno. No requiere servidor, Excel, conexión a internet ni instalación. Hay 48 páginas en siete secciones.

## Uso

1. Busca un método por nombre o tema. Prueba el ejemplo con **Calcular**.
2. Cambia los datos y calcula de nuevo. **Restaurar ejemplo** recupera los valores iniciales. Las tablas anchas y los árboles se pueden desplazar horizontalmente.
3. La tabla usa redondeo de presentación. **Descargar CSV** guarda los números con la precisión disponible. En Excel, importa como UTF-8 con coma como separador y punto decimal.
4. Lee el aviso si el método alcanza su límite. La última aproximación puede no satisfacer la tolerancia. Las gráficas son muestras para interpretar los resultados.

### Entradas

- Escribe multiplicaciones con asterisco, por ejemplo `3*x*cos(x)`. Usa `^` para elevar a una potencia, punto decimal, `pi`, `e`, `exp`, `sqrt`, `cbrt`, `abs`, `ln` natural y `log` decimal. Los ángulos están en radianes. Se aceptan `sin` y `sen`.
- En listas usa comas o espacios, por ejemplo `1, 1.5, 2`. Para fracciones en listas escribe `1/2` sin espacios.
- En interpolación los nodos deben ser distintos. En Hermite proporciona las derivadas en el mismo orden. En mínimos cuadrados puedes repetir observaciones si las columnas del ajuste siguen siendo independientes.
- En integral doble se integra primero en y desde c(x) hasta d(x), después en x desde a hasta b. Simpson requiere n y m pares. La tabla contiene la integral interior, el paso, la contribución y la suma acumulada.
- Para reproducir la integral doble del segundo parcial usa trapecio doble, `sqrt(abs(1-x^2-y^2))`, límites de x −1 y 1, límites de y 0 y `sqrt(1-x^2)`, n = m = 1000. Se integra una parte de la esfera. Multiplica por cuatro para obtener el volumen total.
- En EDO escribe únicamente el lado derecho de y′ = f(t,y). Al cambiar la función, el inicio o la condición inicial, vuelve a introducir la solución exacta si la conoces.
- Para y″ + y = 0 usa RK4 de orden superior con `y2; -y1`, valores iniciales `1, 0`, intervalo de 0 a `2*pi` y 200 pasos. Cada columna hK contiene el incremento de una etapa.
- Para sistemas lineales separa las filas con punto y coma. En LU, el orden indicado para P especifica cómo permutar las filas originales.

## Ejemplos de control

| Método | Datos | Resultado esperado |
|---|---|---|
| Bisección | Primer parcial, ejemplo inicial | Iteración 20, c ≈ 0.763575553894 |
| Richardson | Segundo parcial, adelante | Diagonal de nivel 5 ≈ 1.91360937762 |
| Romberg | Segundo parcial, de 2 a 7 | 195507171.457605 aproximadamente |
| Cuadratura adaptativa | x^3 en [0,1] | 0.25 y 15 nodos en cuatro niveles |
| Müller | x^2 + 1 | i o −i |
| Euler | Tercer parcial, y′ = 3t² | w(3) ≈ 27.81 |
| Adams-Bashforth | k = 3 y N = 10 | w(2) ≈ 5.31956404228 |
| Adams-Moulton | k = 3 y N = 10 | w(2) ≈ 5.30520169463 |
| RK4 de orden superior | Tercer parcial, ejemplo inicial | Y(1) ≈ (−0.55375121308, 1.58675043141) |
| Aproximación lineal | Diez observaciones del tercer parcial | ŷ = −0.36 + 1.53818181818x |

## Criterios y límites

- Bisección usa la semilongitud del intervalo. El cambio de signo presupone continuidad. Para secante, Newton, falsa posición y Müller se comprueba el paso y el residuo, o una raíz exacta. Punto fijo y Steffensen usan el cambio absoluto. Algunos ejercicios de Excel emplean error relativo, por lo que puede cambiar el número de iteraciones.
- Deflación usa Newton y Horner sobre raíces reales. Para raíces complejas, usa Müller, que busca una raíz por ejecución. Los splines son naturales.
- En cuadratura adaptativa la raíz cuenta como nivel 1. Se fuerzan tres subdivisiones antes de aceptar. Después se compara el valor absoluto de la corrección con la tolerancia local. Los cuatro primeros niveles están dibujados y la tabla registra todas las subdivisiones. Suma solo la columna Aporte. El límite elegido y el de seguridad de nodos evitan recursión excesiva.
- En Taylor y Maclaurin se usan derivadas simbólicas hasta grado 8. Taylor para EDO utiliza diferencias centradas para las derivadas totales hasta orden 4. RKF usa el valor de orden 4 y controla el error estimado por unidad de paso. La tabla muestra pasos aceptados.
- Richardson y Romberg admiten hasta 15 niveles. La precisión está limitada por la aritmética de doble precisión. En diferencias finitas un paso excesivamente pequeño puede aumentar el error.
- El ajuste discreto resuelve por QR y muestra el sistema normal para compararlo con Excel. Los ajustes exponencial y potencial minimizan residuos en logaritmos. La suma de cuadrados mostrada usa la escala original. El ajuste continuo aproxima las integrales con 32 nodos de Gauss.
- Los extremos de cuadratura deben ser finitos donde la regla los evalúa. Revisa discontinuidades y singularidades antes de calcular.

## Código y pruebas

Los archivos HTML cargan JavaScript local de **js/**. Las fuentes TypeScript están en **src/**. El catálogo y las fórmulas están en **catalogo.ts**, la entrada de expresiones en **expresiones.ts**, los algoritmos compartidos en **core.ts** y **ajustes.ts**, la interfaz en **interfaz.ts** y las gráficas en **grafica.ts**. Cada página tiene un archivo del mismo nombre. **estilo.css** controla el diseño.

Para modificar los algoritmos edita las fuentes y compila desde la carpeta del proyecto con TypeScript 5 mediante `tsc -p tsconfig.json`. Para comprobar los ejemplos y las comparaciones ejecuta `node pruebas/verificar.cjs` con Node.js 20 o posterior. Estas herramientas solo se necesitan para desarrollo y pruebas.

Se incluye math.js 14.9.1 para analizar expresiones, derivar y operar con números complejos. Sus avisos y licencia se encuentran en **vendor/**. Las macros y los datos originales de los libros no se ejecutan al abrir el programa.
