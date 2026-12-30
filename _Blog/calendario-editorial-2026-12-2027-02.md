# Calendario editorial · diciembre 2026 – febrero 2027

> Regla: **1 roundup semanal** (los chollos de la semana) + **1 guía evergreen al mes**.
> La guía no caduca y enlaza a fichas; el roundup caduca pero trae tráfico recurrente.
> Cada guía se publica con enlaces internos a 3-5 fichas reales y un `PRODUCTS_DATA` con productos verificados.

## Ya programado

| Fecha | Tipo | Slug | Estado |
|---|---|---|---|
| 16-dic | Guía | `vadeadores-pesca-invierno-neopreno-transpirable` | Draft. Re-verificar los 6 precios antes de publicar |
| 17-dic | Roundup | `chollos-pesca-semana-51-2026` | Por montar |
| 24-dic | Roundup | `chollos-pesca-semana-52-2026` | ✅ Publicada el 27-dic con los precios re-verificados ese día (solo el Shakespeare Salt conserva descuento real, −38 %; el resto a precio de ficha o −4 %/−6 %) |
| 29-dic | Guía | `regalos-reyes-pescadores-2027` | ✅ Publicada el 17-dic: 10 fichas verificadas; X-Rap Saltwater Baitfish (B077FJV1L7) nuevo. **Actualizada el 31-dic** con precios/valoraciones/entrega verificados ese día: 1 solo descuento real (Shakespeare Salt 7000 −38 %), resto a 0 %, y solo 3 de los 10 llegan antes del 6-ene (Sandeel, Original Floating, Jointed el 5-ene) |
| 31-dic | — | — | Descanso: no publicar el 31 ni el 1 |

## Enero 2027

| Fecha | Tipo | Slug propuesto | Keyword principal | Enlaces internos |
|---|---|---|---|---|
| 7-ene | Roundup | `chollos-pesca-semana-1-2027` | chollos pesca | **Borrador creado el 31-dic** (draft+hidden, 8 fichas verificadas ese día, todas a precio de ficha / 0 %: Husky Jerk, Cannibal Shad Kit, J-Braid, GT Pro, Cardinal TLC, Avenger ABF, Oracle 2 7 ft #4, Max3 Silver MAX). Re-verificar precios/stock el 7-ene y publicar con `publish:post -- --apply` |
| 14-ene | Guía | `nudos-de-pesca-esenciales` | nudo palomar, nudo para anzuelo | trenzado, fluorocarbono, anzuelos. **Borrador actualizado el 31-dic**: 3 fichas verificadas (Daiwa J-Braid Grand X8E 35,00 €, 49pcs anzuelos 13,47 €, nylon 0,5 mm 200 m 5,59 €); fuera Kairiki 8 (variantes 26-36 €) y Berkley (sin deal). Re-verificar precios y publicar el 14-ene |
| 21-ene | Roundup | `chollos-pesca-semana-3-2027` | — | 5 fichas |
| 28-ene | Roundup | `chollos-pesca-semana-4-2027` | — | 5 fichas |

**Guía del mes: nudos.** Es la búsqueda informacional más grande del nicho y no hay post.
Estructura: 4 nudos (palomar, uni, albright, improved clinch), cuándo usar cada uno, paso a paso con fotos propias, errores que cuestan peces, y tabla "nudo según línea".
Cierre comercial honesto: qué trenzado y qué fluorocarbono uso (enlace a las fichas de la web).

## Febrero 2027

| Fecha | Tipo | Slug propuesto | Keyword principal | Enlaces internos |
|---|---|---|---|---|
| 4-feb | Roundup | `chollos-pesca-semana-5-2027` | — | 5 fichas |
| 11-feb | Guía | `potencia-y-accion-de-una-cana` | potencia de caña, acción de caña | cañas de spinning, surfcasting |
| 18-feb | Roundup | `chollos-pesca-semana-7-2027` | — | 5 fichas |
| 25-feb | Roundup | `chollos-pesca-semana-8-2027` | — | 5 fichas |

**Guía del mes: potencia y acción.** Resuelve la duda que frena la compra de cualquier caña:
qué significa 10-40 g, M/H/XH, fast vs moderate, y qué combinación pedir según modalidad.
Es la página que falta para que las fichas de cañas conviertan.

## Marzo (bolsa de temas, elegir uno)

- `mantenimiento-carrete-pesca`: limpiar, engrasar y guardar al acabar la temporada (enlaza a grasa/aceite y a las fichas de carretes).
- `pesca-trucha-desde-orilla`: temporada de trucha, equipo ligero y cebos legales por comunidad.
- `jigging-desde-embarcacion`: llena la categoría Náutica, que hoy no tiene ni un post.
- `bajo-de-linea-lubina`: si el post de fluorocarbono ya posiciona, mejor ampliarlo que duplicarlo.

## Reglas de publicación

1. Precio de cada producto **verificado en ficha** el día de publicar; si no hay tachado real, 0 %.
2. La guía se crea en `draft` con `hidden=1` y se publica con `npm run publish:post -- <slug> -- --apply`.
3. `badgeColor` siempre en hex (`#22C55E`), nunca nombre CSS.
4. Enlazar desde la guía a 3-5 fichas y **desde cada ficha nueva a su guía** (el bloque de blog de la ficha ya enlaza sola por ASIN o, si no hay, por categoría).
5. Después de publicar: `npm run build`, y comprobar `<title>` y meta description de la página en producción.

## Pendiente editorial (no es contenido nuevo)

- 15 fichas que el blog recomienda y ya no existen: sustituirlas o quitar la recomendación.
- 75 productos con precio escrito en el cuerpo del post: el precio de la ficha manda; la prosa debe decir "precio verificado" o actualizarse.
