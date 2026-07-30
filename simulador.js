const controlX =
  document.getElementById("control-x");

const valorX =
  document.getElementById("valor-x");

const valorDerivada =
  document.getElementById("valor-derivada");

const valorQ =
  document.getElementById("valor-q");

const interpretacion =
  document.getElementById("interpretacion");

const estadoCaudal =
  document.getElementById("estado-caudal");

const resultado =
  document.getElementById("resultado");

const botonAnimar =
  document.getElementById("boton-animar");

let intervaloAnimacion = null;

/* ===================================== */
/* FUNCIÓN Q'(x)                         */
/* ===================================== */

function derivadaCaudal(x) {

  return (
    8 * x * x * Math.exp(-2 * x)
    -
    x * x * Math.exp(-x)
  );

}

/* ===================================== */
/* ANTIDERIVADA                          */
/* ===================================== */

function antiderivada(t) {

  return (
    -Math.exp(-t)
    *
    (
      t * t
      +
      2 * t
      +
      2
    )
  );

}

/* ===================================== */
/* FUNCIÓN Q(x)                          */
/* ===================================== */

function caudalAcumulado(x) {

  return (
    antiderivada(2 * x)
    -
    antiderivada(x)
  );

}

/* ===================================== */
/* DATOS PARA LA GRÁFICA                 */
/* ===================================== */

const puntosX = [];
const puntosY = [];

for (
  let x = 0.25;
  x <= 6.001;
  x += 0.05
) {

  puntosX.push(
    Number(x.toFixed(2))
  );

  puntosY.push(
    derivadaCaudal(x)
  );

}

/* ===================================== */
/* CREACIÓN DE LA GRÁFICA                */
/* ===================================== */

const contexto =
  document
    .getElementById("grafica")
    .getContext("2d");

const gradiente =
  contexto.createLinearGradient(
    0,
    0,
    0,
    380
  );

gradiente.addColorStop(
  0,
  "rgba(109, 40, 217, 0.32)"
);

gradiente.addColorStop(
  1,
  "rgba(109, 40, 217, 0.02)"
);

const grafica =
  new Chart(
    contexto,
    {

      type: "line",

      data: {

        labels: puntosX,

        datasets: [

          {
            label: "Q′(x)",

            data: puntosY,

            borderColor: "#6d28d9",

            backgroundColor: gradiente,

            borderWidth: 3,

            fill: true,

            pointRadius: 0,

            tension: 0.32
          },

          {
            label: "Posición seleccionada",

            data: [],

            borderColor: "#ef4444",

            backgroundColor: "#ef4444",

            pointRadius: 7,

            pointHoverRadius: 8,

            showLine: false
          }

        ]

      },

      options: {

        responsive: true,

        maintainAspectRatio: false,

        interaction: {
          intersect: false,
          mode: "index"
        },

        plugins: {

          legend: {

            labels: {
              usePointStyle: true,
              boxWidth: 9,

              font: {
                weight: "bold"
              }
            }

          },

          tooltip: {

            callbacks: {

              label(context) {

                return (
                  context.dataset.label
                  +
                  ": "
                  +
                  Number(
                    context.raw
                  ).toFixed(4)
                );

              }

            }

          }

        },

        scales: {

          x: {

            title: {
              display: true,

              text:
                "Posición del frente de flujo, x (pies)",

              font: {
                weight: "bold"
              }
            },

            ticks: {
              maxTicksLimit: 10
            },

            grid: {
              color:
                "rgba(109, 40, 217, 0.08)"
            }

          },

          y: {

            title: {
              display: true,

              text:
                "Rapidez de cambio Q′(x)",

              font: {
                weight: "bold"
              }
            },

            grid: {
              color:
                "rgba(109, 40, 217, 0.08)"
            }

          }

        }

      }

    }
  );

/* ===================================== */
/* INTERPRETACIÓN DEL RESULTADO          */
/* ===================================== */

function obtenerInterpretacion(
  x,
  derivada
) {

  if (
    Math.abs(derivada) < 0.005
  ) {

    return {

      clase: "cero",

      estado:
        "Casi en equilibrio",

      texto:
        "La rapidez de cambio es muy cercana a cero."

    };

  }

  if (
    derivada > 0
  ) {

    return {

      clase: "positivo",

      estado:
        derivada < 0.08
          ? "Aumento leve"
          : "Aumento",

      texto:
        "El caudal acumulado aumenta conforme avanza el frente de flujo."

    };

  }

  if (
    x >= 2.7
    &&
    x <= 3.5
  ) {

    return {

      clase: "negativo",

      estado:
        "Disminución pronunciada",

      texto:
        "El caudal acumulado disminuye con mayor intensidad en esta zona."

    };

  }

  return {

    clase: "negativo",

    estado:
      "Disminución moderada",

    texto:
      "El caudal acumulado disminuye, aunque con menor intensidad."

  };

}

/* ===================================== */
/* ACTUALIZACIÓN DEL SIMULADOR           */
/* ===================================== */

function actualizarSimulador(x) {

  const derivada =
    derivadaCaudal(x);

  const caudal =
    caudalAcumulado(x);

  const lectura =
    obtenerInterpretacion(
      x,
      derivada
    );

  valorX.textContent =
    x.toFixed(2);

  valorDerivada.textContent =
    `Q′(${x.toFixed(2)}) ≈ ${derivada.toFixed(4)}`;

  valorQ.textContent =
    `Q(${x.toFixed(2)}) ≈ ${caudal.toFixed(4)}`;

  interpretacion.textContent =
    lectura.texto;

  estadoCaudal.textContent =
    lectura.estado;

  resultado.classList.remove(
    "positivo",
    "negativo",
    "cero"
  );

  resultado.classList.add(
    lectura.clase
  );

  const indice =
    puntosX.reduce(
      (
        mejor,
        valor,
        indiceActual
      ) => {

        return (
          Math.abs(valor - x)
          <
          Math.abs(
            puntosX[mejor] - x
          )
        )
          ? indiceActual
          : mejor;

      },
      0
    );

  const datosMarcador =
    new Array(
      puntosX.length
    ).fill(null);

  datosMarcador[indice] =
    puntosY[indice];

  grafica
    .data
    .datasets[1]
    .data =
      datosMarcador;

  grafica.update("none");

}

/* ===================================== */
/* CONTROL DESLIZABLE                    */
/* ===================================== */

controlX.addEventListener(
  "input",
  () => {

    detenerAnimacion();

    actualizarSimulador(
      Number(
        controlX.value
      )
    );

  }
);

/* ===================================== */
/* BOTONES X = 2, X = 3 Y X = 4         */
/* ===================================== */

document
  .querySelectorAll("[data-x]")
  .forEach(
    (boton) => {

      boton.addEventListener(
        "click",
        () => {

          detenerAnimacion();

          const x =
            Number(
              boton.dataset.x
            );

          controlX.value =
            x;

          actualizarSimulador(
            x
          );

        }
      );

    }
  );

/* ===================================== */
/* DETENER ANIMACIÓN                     */
/* ===================================== */

function detenerAnimacion() {

  if (
    intervaloAnimacion
  ) {

    clearInterval(
      intervaloAnimacion
    );

    intervaloAnimacion =
      null;

    botonAnimar.textContent =
      "▶ Animar recorrido";

  }

}

/* ===================================== */
/* ANIMAR RECORRIDO                      */
/* ===================================== */

botonAnimar.addEventListener(
  "click",
  () => {

    if (
      intervaloAnimacion
    ) {

      detenerAnimacion();

      return;

    }

    let x = 0.25;

    controlX.value =
      x;

    botonAnimar.textContent =
      "⏸ Detener animación";

    intervaloAnimacion =
      setInterval(
        () => {

          x += 0.03;

          if (
            x > 6
          ) {

            detenerAnimacion();

            x = 0.25;

          }

          controlX.value =
            x;

          actualizarSimulador(
            x
          );

        },
        45
      );

  }
);

/* ===================================== */
/* VALOR INICIAL                         */
/* ===================================== */

actualizarSimulador(2);