---
tags: [vault/brain, vault/onboarding]
fecha: 2026-12-31
---

# Estado actual del proyecto

> Lee esto al empezar cualquier sesión. Es el "cerebro" del agente.

---

## Lo último que se hizo (31 Dic 2026, bloque 2)

**Guía de nudos lista + Rapala Down Deep resuelto + guía de Reyes actualizada:**
- **Guía `nudos-de-pesca-esenciales`** (`scripts/_archive/fix-guide-nudos-2026-12-31.ts --apply`, solo local, sigue **draft + hidden=1** con `publishedAt` 2027-01-14): fuera el Shimano Kairiki 8 (la ficha da 26,35-35,86 € según diámetro, no 22,99 €) y el Berkley Sick Fluorocarbon Leader (sin deal ni fila en Sheet; en Amazon 10,99 € o desde 17,44 € según talla). Entra el **Daiwa J-Braid Grand X8E 300 m 0,22 mm** (35,00 €, 4,6★/39) y se quedan **49pcs anzuelos** (13,47 €, 4,4★/709) y **nylon 0,5 mm 200 m** (5,59 €, 4,4★/143). `PRODUCTS_DATA` con 3 fichas, tabla del kit de 3 filas, marcadores 2→1→3, 10.359 chars, 6 FAQ, 3 CTAs. Ratings/reviewCount parcheados en local + Turso (B094N7S1DL, B0DZ2JSW85, B07N6LLHRV). Render verificado con `blog-renderer`.
- **Rapala Down Deep Husky Jerk**: no era duplicado, eran dos tallas. `B000677JP6` es **12 cm / 15 g** → título `Rapala Down Deep Husky Jerk 12 cm — señuelo suspending`, slug `rapala-down-deep-husky-jerk-12-cm---seuelo-suspending`; `B001B2QIE8` es **10 cm / 11 g (DHJ10SB)** → título `Rapala Down Deep Husky Jerk 10 cm — señuelo suspending`, slug `rapala-down-deep-husky-jerk-10-cm-11g---seuelo-suspending`. Sheet (filas 371 y 385) + local + Turso + productos + metas regeneradas (`improve-deal-metas --apply --prod`), **308** de los slugs viejos en `next.config.ts`. El post `chollos-pesca-semana-51-2026` pasa a 12 cm (4 menciones) y se republica con `publish-post --apply` (`scripts/_archive/fix-rapala-down-deep-2026-12-31.ts`).
- **Guía de Reyes `regalos-reyes-pescadores-2027`** re-verificada el 31-dic y reescrita (`scripts/_archive/fix-reyes-2026-12-31.ts --apply` + `publish-post --apply`, 23.703 chars): precios/valoraciones reales de hoy — Sandeel V2 11,93 € (0 %), Original Floating 14,24 € (0 %), Jointed 16,79 € (0 %, quedan 3), X-Rap Saltwater 17,42 € (0 %), Vicloon 18,59 € (0 %), **Shakespeare Salt 7000 24,83 € / 39,99 € (−38 %, único descuento real)**, Ninja X 39,99 €, Pursuit IV 44,99 €, Ninja 23 LT 55,00 € y Surfblaster III 99,99 € (0 %; la talla 8000 es la de 169,99 €). Reordenada por precio; nueva sección **«¿Qué llega antes del 6 de enero?»** (solo Sandeel, Original Floating y Jointed el 5-ene; Vicloon 11-ene, Ninja LT 11-ene, Salt 12-ene, A&M Angelsport 12-14 ene con 29,99 € de envío, X-Rap 20-22 ene; fuera de la lista llegan el Kit Trucha 32,17 € y el Spinfisher VII 169,99 € el 5-ene, y el Baitrunner 89,92 € el 5-8 ene); tabla con columna de entrega; FAQ de descuentos y de entrega reescritas; metas 60/132; **13 deals actualizados en local + Turso** (precio, original, dto, rating, reviewCount). 10 CTAs, 8 FAQ, 0 marcadores. Verificado en producción: post 200 con precio nuevo y sin `8,39€`; Rapala 12 cm 200. **Pendiente**: el redirect 308 de los slugs viejos de Rapala necesita el deploy de `next.config.ts` (commit + push).
- **Verificación**: `npm test` 253/253 ✓, `npm run lint` 0 errores / 13 warnings, `npx tsc --noEmit` 0.

## Sesión anterior (31 Dic 2026, bloque 1)

**Corrección de 2 fichas del lote del 30-dic + roundup semana 1 en borrador + limpieza de auditoría del blog:**
- **Fichas corregidas tras revisar la ficha de Amazon** (`scripts/_archive/fix-week1-deals-2026-12-31.ts --apply`, Sheet + local + Turso + metas; 308 en `next.config.ts`):
  - `B09H38HFDF` Shakespeare Oracle 2: la talla seleccionada es **7 ft | 4 wt**, no 7 ft 6 in → título `Shakespeare Oracle 2 — caña de mosca 7 ft #4` y slug `shakespeare-oracle-2-caa-de-mosca-7-ft-4` (antes `...-7-ft-6-in-4`).
  - `B08X1TTCHC` Abu Garcia: la ficha es **Max3 Silver MAX** (modelo MAX4STX-L, variante Left-Handed), no «MAX STX» → título `Abu Garcia Max3 Silver MAX — carrete de baitcasting perfil bajo` y slug `abu-garcia-max3-silver-max-carrete-de-baitcasting-perfil-bajo` (antes `abu-garcia-max-stx-...`).
  - Slugs viejos redirigidos con 308 en `next.config.ts`; `price_history` no se pierde (va por `dealId`). Productos conservan su `productId` interno.
- **Auditoría del blog** (`npx tsx scripts/audit-blog-prices.ts --apply`): 167 ok / 99 manual / 2 price. Aplicados los 2 `price` en `PRODUCTS_DATA` y empujados a Turso con `publish-post --apply`: `chollos-pesca-semana-48-2026` (Rapala Deep Tail Dancer 15,95→16,01 €) y `mejores-carretes-surfcasting-2026` (Daiwa Joinus 5000 32,24→30,14 €). Quedan **99 avisos `manual`** (precio en prosa o delta >10 % tras el sync del 30-dic) pendientes de pase editorial.
- **Roundup semana 1 en borrador local**: `chollos-pesca-semana-1-2027` («8 chollos de pesca para empezar 2027: semana 1 (4-10 ene 2027)», 13.378 chars, **draft + hidden=1**, `publishedAt` 2027-01-07T09:00) creado con `scripts/_archive/seed-roundup-week1-2027-2026-12-31.ts`. 8 fichas verificadas el 31-dic contra Amazon, **todas a precio de ficha / 0 % real** (ninguna con tachado): Husky Jerk 14,90 €, Cannibal Shad Kit 24,99 €, J-Braid 35,00 €, GT Pro 35,47 €, Cardinal TLC 20 LC 64,99 €, Avenger ABF-4000 70,54 € (quedaban 5 uds), Oracle 2 7 ft #4 88,19 € y Max3 Silver MAX 110,04 € (Left-Handed). 8 CTAs, 5 FAQ, metas 49/150, verificado con blog-renderer (0 marcadores, 0 `[object Object]`). **Solo en local**: se publica el 7-ene con `npm run publish:post -- chollos-pesca-semana-1-2027 -- --apply` tras re-verificar precios/stock (el texto está fechado 31-dic-2026).
- **Verificación**: `npm test` 253/253 ✓, `npm run lint` 0 errores / 13 warnings, `npx tsc --noEmit` 0 errores, `npm run build` OK. Turso no tiene el borrador; local 47 posts (46 publicados + 1 draft), Turso 46 publicados; 194 deals published en ambas DBs.

## Sesión anterior (30 Dic 2026)

**Mantenimiento + backlog de candidatos liquidado (25 pending → 0) + 8 fichas nuevas publicadas:**
- **Backup y limpieza**: `npm run backup-db` → `data/backups/pescatch-2026-12-30.db`; `npm run clean-expired` → 0 expirados. `purge-candidates.ts --apply` rechazó 6 candidatos (IDs 2429, 2430, 2437, 2441, 2443, 2446: knockoffs AE + duplicados internos) y dejó 25 pending locales (Turso ya tenía 0 pending).
- **Revisión del backlog con verificación contra ficha** (`Invoke-WebRequest` con 3 s de delay + Playwright `?th=1&psc=1` cuando Amazon bloqueaba a ráfagas; precios/rating/reviews/stock/tachado):
  - **8 aprobados** (todos Amazon, sin tachado real → `originalPrice = salePrice`, 0 %): Rapala Husky Jerk 12 cm GMN 14,90 € (4,6★/313), Mitchell GT Pro bolsa portacañas 170 cm 35,47 € (4,3★/423; había subido desde 28,99 €), Abu Garcia MAX STX baitcasting 110,04 € (4,6★/186), Okuma Avenger ABF-4000 baitfeeder 70,54 € (4,6★/154, quedaban 5 uds), Savage Gear Cannibal Shad Kit 24,99 € (4,6★/51; había subido desde 17,32 €), Shakespeare Oracle 2 caña de mosca 7 ft 6 in #4 88,19 € (4,6★/50; primera caña de mosca del catálogo), Daiwa J-Braid Grand X8E 300 m 0,22 mm 35,00 € (4,6★/39), Abu Garcia Cardinal Trolling Line Counter 20 LC 64,99 € (4,5★/27).
  - **17 rechazados** (motivos): sin stock real (Rapala Shad Rap «Envío en 6 a 7 meses», Shakespeare Cedar Canyon Elite solo 1 ud de segunda mano); duplicados/variantes de deals ya publicados o en draft (Daiwa Crossfire LT ×2, Shimano Sienna RE, Mitchell Tanager Camo II combo, Mitchell Epic MX2, Mitchell Tanager caña barco, Rapala superficie 4 3/8", Savage Cannibal Shad Mix solapa con el kit, Rapala X-Rap Magnum 10, Rapala Lip Floating); nicho/ticket bajo (Shakespeare taburete, Abu Lure Kit); título vacío (Savage Gear); knockoff/genérico AE (Sougayilang caña telescópica, «SHIMANO TWINPOWERXD»).
  - Scripts one-shot en `scripts/_archive/`: `review-pending-2026-12-30.ts` (actualiza precio/título/rating de aprobados + rechaza resto) y `patch-new-deals-2026-12-30.ts` (corrige la fila del Sheet del Husky Jerk y parchea rating/reviewCount + metas en local y Turso).
- **Publicación**: `auto-approve-curated.ts --ids=2425,2427,2428,2436,2444,2445,2447,2453 --apply` → 8 filas al Sheet (original vacío, categorías canónicas: senuelos, accesorios, carretes, canas) → `npm run sync -- --no-enrich` → `npm run sync:prod -- --no-enrich` (8 creados en Turso) → rating/reviewCount parcheados en local + Turso → **8 fichas `published` en local y Turso y 200 en producción** con metas regeneradas.
- **Incidencia del Sheet**: al escribir el título del Husky Jerk con em dash, la celda guardó `?` y el sync lo devolvió a local (`Rapala Husky Jerk 12 cm GMN ? jerkbait suspending`). Corregido en Sheet (fila 394), local, producto y Turso; metas regeneradas sin `?`. Además se regeneraron metas de 9 fichas publicadas que el sync dejó sin metas y se espejaron 67 por slug a Turso (`improve-deal-metas --resync --apply`), y se limpiaron 5 metas con `?`/mojibake de sesiones anteriores (Rapala Original, Mitchell MX Surf, Okuma 12+1BB, Sougayilang, Goture Tenkara). Resultado: **0 fichas publicadas sin metas o con `?` en local y Turso**.
- **Estado DB**: 194 deals `published` en local y Turso (186 → 194); pending_candidates local 150 approved / 1745 rejected / 0 pending; Turso 193 approved / 518 rejected / 0 pending. El Husky Jerk convive con Rapala Down Deep Husky Jerk (modelos distintos). Posts sin cambios: 46 (solo `nudos-de-pesca-esenciales` en draft+hidden para el 14-ene).
- **Verificación**: `npm test` 253/253 ✓, `npm run lint` 0 errores / 13 warnings (sin cambios en `src/`, build no ejecutado).
- **Pendiente**: preparar el roundup de la semana 1 (7-ene; el calendario no publica 31-dic ni 1-ene) con las fichas nuevas verificadas hoy (re-verificar precios el día de publicar). Reactivar las tareas locales `PesCatch-Sync`/`PesCatch-RefreshPrices` solo si el usuario lo pide.

## Sesión anterior (27 Dic 2026)

**Roundup semana 52 publicado (con precios re-verificados el 27-dic):**
- **Premisa caída**: el borrador del 20-dic afirmaba «los siete con descuento real (−10 % a −38 %)», pero al re-verificar el 27-dic contra ficha (Amazon con `Invoke-WebRequest` + Playwright; AliExpress con Playwright sobre `es.aliexpress.com/item/<PID>`) solo el **Shakespeare Salt conserva tachado claro: 24,83 € / 39,99 € (−38 %)**. El resto: Tanager Camuflaje 39,79 €/41,43 € (−4 %), Sougayilang AE 15,79 €/16,50 € (−4 %), Goture Tenkara AE 30,00 €/31,86 € (−6 %) y **Rapala Original (14,85 €), Okuma 12+1BB AE (37,99 €) y Mitchell MX Surf (89,99 €) a 0 %** (la ficha ya ni siquiera muestra tachado; el MX Surf había subido de 67,39 € a 89,99 €). Se comprobaron sustitutos ya publicados (Surfblaster III, Avocet Black, Combat III, Cardinal X combo): también han perdido el tachado, así que se mantuvo la lista de 7 y se reescribió el post declarando los descuentos reales (precedente: roundup semana 50 a 0 %).
- **Datos**: precios/descuento corregidos en local + Turso + Sheet (filas 355 Tanager, 372 Okuma, 373 Sougayilang, 375 Goture) con `scripts/_archive/fix-roundup-week52-2026-12-27.ts --apply` (incluye `price_history` del 27-dic y ratings AE: Goture 4,5★/115, Sougayilang 4,6★/244, Okuma 4,7★/232). **Metas de las 6 fichas afectadas regeneradas** con la plantilla de `improve-deal-metas.ts` en ambas DBs (seguían con el precio viejo en el `<title>`: MX Surf «67,39 €», Goture «28,14 €», Rapala con −18 % falso en Turso…); metaDescription ≤158.
- **Post**: reescrito con `scripts/_archive/fix-roundup-week52-post-2026-12-27.ts --apply` — intro, tabla, las 7 secciones «uno a uno» (`PRODUCT_IMG`), presupuestos, FAQ (regalo de Reyes en vez de Nochebuena), `PRODUCTS_DATA`, excerpt/meta (140 chars) y `publishedAt` 2026-12-27. Publicado con `npm run publish:post -- chollos-pesca-semana-52-2026 -- --apply` (local + Turso, 46 posts publicados).
- **Verificación en producción**: 200, FAQPage JSON-LD, 14 «Comprar ·», 0 marcadores, 0 precios viejos (`67,39`/`37,49`/`15,36`/«20 de diciembre» ausentes), los 7 `/deals/` enlazados y en 200 con el `<title>` ya al precio nuevo, slug en `/sitemap.xml` y en `/blog`. Backup `data/backups/pescatch-2026-12-27.db`, `clean-expired` 0. `npm test` 253/253 ✓, `npm run lint` 0 errores / 13 warnings (sin cambios en `src/`, build no ejecutado).
- **Pendiente**: revisar los 16 `pending_candidates` locales (penúltima sesión: Rapala Husky Jerk, Abu Max3, Mitchell GT Pro…) y preparar el roundup semana 1 (7-ene). La guía `nudos-de-pesca-esenciales` sigue en draft para el 14-ene.

## Sesión anterior (21 Dic 2026)

**Guía de carretes de arrastre para embarcación y curricán:**
- **Nueva guía**: `mejores-carretes-arrastre-embarcacion-currican-2026` publicada en local + Turso (45 posts publicados; 47 totales con 2 drafts). Contenido orientado a comisión alta con 6 multiplicadores verificados el 21-dic contra la ficha de Amazon con Playwright (`?th=1&psc=1`): Okuma Magda Pro Line Counter MA-15DX 83,32 € (4,2★/389), PENN Squall II Level Wind SQLII50LW 189,99 € (4,4★/343), PENN Senator 115L2 225,93 € (4,6★/360), PENN Fathom II Star Drag FTHII25NSD 239,99 € (4,5★/71), Shimano Torium SW TOR16HGA 258,41 € (4,6★/55) y PENN Squall SQL50VSW 321,81 € (4,6★/366). Los 6 sin tachado real → precio de ficha / 0 % (`originalPrice = salePrice`).
- **Datos**: ratings, reviewCount e imágenes actualizados en local + Turso (`scripts/_archive/update-arrastre-deals-2026-12-21.ts --apply`). Post con 6 CTAs, 6 FAQPage, 6 enlaces `/deals/`, `relatedAsins` con los 6 ASIN, metaTitle 50 chars y metaDescription 144 chars sin sufijo `| PesCatch`; badgeColor en hex.
- **Scripts**: `scripts/_archive/seed-carretes-arrastre-2026-12-21.ts`, `update-arrastre-deals-2026-12-21.ts` y `verify-arrastre-guide-2026-12-21.ts` (verificación OK); publicado con `npm run publish:post -- mejores-carretes-arrastre-embarcacion-currican-2026 -- --apply`.
- **Verificación**: `npm test` 253/253 ✓, `npm run lint` 0 errores / 13 warnings, `npm run build` OK.

## Sesión anterior (18-20 Dic 2026)

**Alineación del blog con la BD + roundup semana 52 en borrador:**
- **Auditoría**: `scripts/audit-blog-prices.ts` sobre 43 posts / 255 productos → `{"ok":255}` (0 fichas muertas, 0 sin slug, 0 precios/ratings desfasados).
- **15 posts reescritos** con deals reales publicados en `data/pescatch.db` (prosa, tabla, FAQ, metas, title/excerpt): cajas/mochilas, fluorocarbono, carretes <100€, kit completo, carretes calidad-precio, kits de señuelos, carretes baratos AliExpress (reducido a los 3 reales), mejor carrete <100€, Shimano vs Daiwa, cañas surfcasting baratas, cañas surfcasting 2026, poteras Egi, cañas spinning, pulpo 2026 (sección de cañas de eging inexistentes → Vengeance CX, Okuma 12+1BB, poteras, egis UV y camarones) y dorada 2026 (cañas inexistentes → Seahunter Surf, Tanager SW, BIUTIFU BIGFISH, Exceler Spinning, ORRA Predator).
- **Turso**: los 30 posts del primer pase + los 15 rewrites posteriores empujados por slug con `scripts/_archive/push-blog-alignment-2026-12-20.ts --apply`. Verificado local vs Turso: sin diferencias en los posts alineados; no se tocó `como-elegir-equipo-pesca` ni se subieron los borradores locales (`nudos-de-pesca-esenciales`, `chollos-pesca-semana-52-2026`).
- **Roundup semana 52**: `chollos-pesca-semana-52-2026` en local como `draft + hidden=1` con `publishedAt: 2026-12-23T09:00:00.000Z` (`scripts/_archive/seed-roundup-week52-2026.ts`). 7 fichas con descuento real verificado el 20-dic (−10 % a −38 %, 14,85–67,39 €), 13.930 chars, metaDescription 146. **Pendiente el 23-dic**: `npm run publish:post -- chollos-pesca-semana-52-2026 -- --apply`.
- **Infra**: `eslint.config.mjs` ignora `temp/**` (scratch local; backups y auditorías en `temp/`).
- **Verificación**: `npm test` 253/253 ✓, `npm run lint` 0 errores / 13 warnings, `npm run build` OK. DB local: 46 posts (44 published + 2 draft), 186 deals published / 119 draft.

## Sesión anterior (04 Sep 2026)

**Mantenimiento semanal completo + backlog liquidado + fix scoring:**
- **Local DB**: 176 deals (139 published: 72 AE + 67 Amazon, 37 draft), `pending_candidates` 0 pending (13 approved / 783 rejected) tras auditar los **53 pending** de `discover-auto.log` (04 Sep: 439 Amazon + 1248 AE → 50 candidatos). Audit `temp/audit-pending.ts`: todos AE con `rating 100 → 5.0 (0 reviews)` fake, Sougayilang genéricos, perillas/cabezal corte junk, duplicados x2-x4. Script `temp/clean-pending.ts --apply`: **51 rechazados**, `#1337` braided line duplicada de deal existente → rechazada, `#1333` kit 213 piezas ya approved en Turso → espejado a approved local. Backlog local liquidado.
- **Turso**: 191 deals (146 published / 45 draft), `pending_candidates` 0 pending (136 approved / 270 rejected), `subscribers` 0, `price_alerts` 0, `cron_state` `deal_1787506542941_7f0w` (04 Sep 06:36). `sync_log` local 03 Sep 11:55 (283 filas, 2 slug UNIQUE errores preexistentes Sienna/Stradic) y Turso 04 Sep 06:10 (283 filas, 0 creados 281 actualizados) — cron `sync` operativo.
- **Fix `scoreCandidate` (`scripts/discover/auto.ts:39-61`)**: 0 reviews ya no puntúa rating, <10 reviews half, descuento >80% cap 10pts. Evita que futuros discover generen scores 85 con fake AE 93% dto.
- **Verificación**: `clean-expired` 0 expirados ✓, `lint` 22 warnings (0 errores), `test` 175/177 (2 flaky timeout `api-cron`/`api-admin-sync` solo en full run, pasan aislados), `build` OK (92s compile + 29s TS, Turbopack). `TODO.md` y `ROADMAP.md` actualizados.
- **Pendiente**: slugs `Sienna FG 4000` y `Stradic FL 2500` UNIQUE fail en cada sync; no bloqueante pero revisar Sheet.

## Sesión anterior (31 Ago 2026)

**Validación lunes 31 Ago + mantenimiento semanal + limpieza local de 300 candidatos:**
- **GH Action `cron-refresh-prices` ✅ operativa**: 20 últimas runs `success` HTTP 200. 31 Ago: `03:17` 7/13 (updated/failed), `10:08` 0/20 (100% failed en ese chunk de Amazon bloqueado), `12:06` manual 2/3 con `limit=5`. Cursor `cron_state` avanza (`deal_1786386286497_eas5` 10:08 → `deal_1786386291554_9cdn` 12:06). El 10:08 con 20 failed es normal: fetch directo Amazon bloqueado por IP, no borra deals (solo `failed`, no `removed`).
- **Crons Vercel 31 Ago verificados vía curl con Bearer**: `clean-expired` 0 expirados, `price-alerts` 0 sent (0 triggered), `newsletter` 0 sent / 10 deals (0 suscriptores en Turso), `telegram` `sent:true` 10 deals — **OJO: el curl de validación a telegram provocó un 2º envío a `t.me/pescatch` hoy** (la ruta `api/cron/telegram` no es idempotente, envía cada vez). Vercel logs no muestran crons internos pero los endpoints responden 200.
- **Turso**: 179 deals (134 published), `pending_candidates` 0 pending (119 approved / 270 rejected), `subscribers` 0, `cron_state` OK. Local: 132 published, `pending_candidates` 300 pending detectados → limpiados a **78 pending** (deduplicación por título `keep min(id)` = 210 rechazados + 12 spam `Maletas SHOWKOO`/`Álbum diario`). Turso sigue limpio (0 pending) — **no se hizo push** de los 78 restantes (mayoría Sougayilang/FISH KING/accesorios 2-12€, 1 planta acuario spam). Quedan en local para revisión `prep-backlog-review`.
- **Mantenimiento**: `clean-expired` local 0 expirados ✓. No se ejecutó `refresh-prices:prod --apply` completo (15-40 min, lo cubre GH Action horaria). `.env.vercel` restaurado tras `vercel env pull` (se perdían `TURSO_*`, re-añadidos desde `.env.local`).
- **Tests**: `api-cron` 17/17 ✓, `api-admin-sync` 6/6 ✓, full suite 175/177 (2 flaky timeout solo en full run, pasan aislados). `lint` 0 errores, 21 warnings preexistentes. → **04 Sep verificado idéntico** (22 warnings, 175/177).

## Sesión anterior (25 Ago 2026)

**Fix refresh horario + limpieza candidatos locales:**
- **CRON_SECRET arreglado en GitHub Action** (`cron-refresh-prices`): llevaba fallando TODAS las runs desde el 24 Ago 22:12 UTC (~13 fallos consecutivos, 401 "Invalid token"). Causa raíz: al subir el secret con `$val | gh secret set --body -`, PowerShell añade un CRLF final al valor → el token no coincidía. Fix: subir con `--body` como argumento (sin pipe). Run manual validada: **HTTP 200** y cursor `cron_state` avanzó (`24 Ago 12:56` → `25 Ago 11:21`). El valor correcto era el de `.env` local (= el de Vercel; el pull de CLI devolvía `""` por estar cifrado).
- **Hallazgo importante: NO hay tareas programadas `PesCatch-*` en Task Scheduler** — la máquina no tiene ninguna (ni RefreshPrices 08:00 ni DiscoverAuto 06:00). Consecuencias: (a) lunes 24 no hubo doble envío newsletter/telegram (solo dispararon los crons de Vercel ✅), (b) la GH Action es ahora el ÚNICO refresco automático de precios → ya operativo.
- **Crons de Vercel verificados hoy**: sync corrió 06:55 UTC (272 filas, 44 creados, 228 actualizados) ✓.
- **Limpieza `pending_candidates` local**: 560 filas borradas (125 approved / 166 pending / 269 rejected, todas ≤ 23 ago, ya resueltas en Turso). Backup previo: `data/backups/pending-candidates-2026-08-25.json`. Turso sigue siendo la fuente de verdad del panel `/admin/candidates`.
- Snapshot `.env.vercel-prod` regenerado (`vercel env pull --environment production`) para auditoría.

## Sesión anterior (24 Ago 2026)

**Purga Decathlon + crons en producción (Vercel Cron + GH Action), 177 tests:**
- **Decathlon ELIMINADO del proyecto**: sin afiliado no monetiza. Purga de 80 deals locales y 79 de Turso (+65 productos huérfanos por DB, price_history incluida) con `scripts/_archive/purge-decathlon.ts`. Backups: `data/backups/pescatch-2026-08-24.db` + `data/archive-decathlon-{local,turso}.json`. `DISABLED_STORES` queda como defensa pasiva; añadido el filtro que faltaba en `/marcas`, `/api/deals/batch` y los crons newsletter/telegram (**fuga real: salían chollos Decathlon en Turso con 33 deals published sin filtrar**).
- **Crons en producción**: 5 crons diarios en `vercel.json` (sync 06:00, clean-expired 03:00, price-alerts 08:30, newsletter lun 09:00, telegram lun 09:05 — horas UTC). Las rutas `/api/cron/*` aceptan GET (lo que dispara Vercel Cron) + POST y exportan `maxDuration=300`. Vercel inyecta Bearer CRON_SECRET solo.
- **Refresh horario vía GitHub Action** (`.github/workflows/cron-refresh-prices.yml`): Vercel Hobby solo permite crons diarios. Cada hora procesa ~20 deals con cursor persistido en la nueva tabla `cron_state` (`src/lib/cron-state.ts`) → ciclo completo diario contra Turso directo. `refreshAllPrices({ limit })` nuevo parámetro. **Pendiente**: añadir secret `CRON_SECRET` al repo de GitHub (Settings → Secrets → Actions).
- **Playwright 100% lazy en `src/`** (`scraping-utils/browser.ts`, `price-scraper/brave.ts`, `price-scraper/decathlon.ts`): el import estático reventaba el serverless con "Cannot find module playwright-core/browsers.json".
- **Env vars de producción completas**: CRON_SECRET, GOOGLE_SHEETS_CREDENTIALS (JSON compactado), RESEND_API_KEY, ADMIN_EMAIL, EMAIL_FROM, TELEGRAM_BOT_TOKEN, TELEGRAM_CHANNEL_ID añadidas a Vercel.
- **Validado en producción**: refresh-prices 2 chunks (13+17 updated, cursor avanza), clean-expired y price-alerts 200 OK.
- **Mantenimiento lunes**: clean-expired (0 expirados) + `refresh-prices:prod --apply` (118 updated, 14 failed Amazon, 0 removed) propagado a Turso.
- Backlog de candidatos ya estaba aplicado (Turso a 0 pending, 34 deals creados el 23/08). Commits: `7b4384f`, `afe3d4a`, `be89493`, `f5c2705`, `e17fd50`, `f2cc5d9`.
- **Tests: 177/177** (+17 en `api-cron.test.ts`). Lint 0 errores.

### Sesión anterior (18 Ago 2026)

**Telegram operativo + refactor blog + tests SEO (160 tests):**
- **Bot de Telegram funcionando**: `src/lib/telegram.ts` (`buildTelegramMessage` con HTML válido de la Bot API: solo `<b>`, `<i>`, `<a>`, `<code>`, `<s>`; `sendTelegramMessage`) + `scripts/send-telegram.ts` (`npm run send-telegram`, top 10 chollos por `discountPercent`). Link al canal `t.me/pescatch` en footer y newsletter. Tarea `PesCatch-Telegram` (lun 09:05) añadida a `setup-scheduler.ps1`. **Primer envío real publicado en el canal ✅** (config ya en `.env`). Commit `1f773fb`.
- **Refactor blog**: lógica de render extraída de `blog/[slug]/page.tsx` → `src/lib/blog-renderer.ts` (`extractProducts`, `extractFAQs`, `extractToc`, `mdToHtml`, `bestStoreUrl`, `BADGE_LABELS/COLORS`) + 13 tests (`blog-renderer.test.ts`). Commit `2cb5d09`.
- **Tests SEO**: `seo.test.ts` con 48 tests de schemas JSON-LD (Product/Breadcrumb/ItemPage/Review/FAQ/BlogPosting/CollectionPage/SearchResults) + `buildMetadata` + `category-content`. Commit `2cb5d09`.
- **Refresh AliExpress solo API**: eliminado el fallback con navegador Brave en `price-scraper/index.ts` (AliExpress bloquea con captcha "no soy un robot"); la API de afiliados con gate ±15% es la única vía. Commit `167c635`.
- **Lint**: 0 errores, **20 warnings** (bajó de 21 al quitar el `slugify` sin usar del refactor). **Tests: 160/160** (12 archivos). Build OK.
- **Git**: 3 commits + push (`1f773fb`, `2cb5d09`, `167c635`).

### Sesión anterior (14 Ago 2026)

**6 chollos AliExpress verificados y publicados con precio real + fix push-prices:**
- **Verificación de precios AE**: el precio del cache/API es "desde" (sin IVA / mín. de variantes), distinto del real. Verificados los 6 candidatos top con navegador (playwright) en `es.aliexpress.com` → precio real usado como `manualPrice` (precedencia en `run-sync.ts` intacta: `manualPrice ?? api.price`).
- **Publicados en Turso** (precio real, original verificado, descuento ≤70% por cap anti-falso): KastKing Centron Lite **76,99€**, FUJI Jigging **41,79€**, Sougayilang Surf 3 sec **62,69€**, Goture telescópico **61,99€**, BIUTIFU BIGFISH **56,69€**, Sougayilang 1.8m kit **39,59€**. 3 creados nuevos en Turso, 3 actualizados. `sync` + `sync:prod` → total 40 AE `published` en Turso.
- **Fix `push-prices:prod`** (`scripts/push-prices-to-prod.ts`): ahora empareja por id → slug → **productId+storeId**. Resuelto el "Deals no encontrados en Turso: 1" (la CAPERLAN Seacoast local y la Turso eran el mismo producto con id/slug de deal divergentes). Aplicados 4 cambios de `shippingCost` pendientes (local 2,99€ → Turso).
- **Candidatos AE restantes** (~89) rechazados (baratijas/genéricos, precio cache "desde" no fiable). Limpiados todos los scripts temporales de la sesión.

**Alertas de precio por email (usuario) + Resend activado:**
- **Nuevo**: tabla `price_alerts` (`UNIQUE(email, dealId)`, status `active`/`triggered`/`cancelled`), `src/lib/price-alerts.ts` (`createPriceAlert`, `cancelPriceAlert`, `processPriceAlerts` one-shot), `POST /api/price-alerts` (+ GET de estado) y `GET /api/price-alerts/unsubscribe` (redirige a `/deals/<slug>?alert-cancelled=true`).
- **Nuevo**: `src/components/deals/price-alert-button.tsx` — botón + modal "Avísame si baja de precio" en la ficha (email + precio objetivo opcional; sin objetivo = cualquier bajada). Integrado en `deals/[slug]/page.tsx`.
- **Nuevo**: `scripts/send-price-alerts.ts` (`npm run send-price-alerts`) + tarea `PesCatch-PriceAlerts` 08:30 en `setup-scheduler.ps1` (tras el refresh de 08:00).
- **Rate-limit**: tier `price-alerts` (3/min). **Tests**: 14 nuevos en `api-price-alerts.test.ts` → **112 tests**.
- **Resend configurado**: `RESEND_API_KEY`/`ADMIN_EMAIL`/`EMAIL_FROM=PesCatch <noreply@pescatch.es>` en `.env`, dominio `pescatch.es` verificado. Email de test enviado y recibido ✅. Newsletter y alertas operativos.
- **Verificado**: `npm test` (112/112), `npm run lint` (0 errores), `npm run build` OK.
- **Git**: commit `fd99b52` (12 archivos) + push.

### Sesión anterior (12 Ago 2026)

**Tests ampliados (14 → 98) + deuda técnica + push:**
- **Tests con DB en memoria**: `vitest.config.ts` usa `TURSO_DATABASE_URL=file::memory:` + `src/__tests__/setup.ts` limpia tablas transitorias entre tests. **Ya no tocan `data/pescatch.db`** (antes los tests escribían en la DB local real).
- **98 tests en 8 archivos**: `queries.test.ts` (existente), `data-queries.test.ts` (CRUD deals, paginación, búsqueda, brands/categories, multi-store, blog update regression), `misc-lib.test.ts` (pending-candidates, rate-limit, zod), `api-newsletter-contact.test.ts`, `api-vote-comments.test.ts`, `api-deals-posts.test.ts`, `api-admin-sync.test.ts`, `api-admin-login.test.ts`. Cobertura de las 18 API routes (éxito + 400/401/404/429).
- **`safeEqual` extraído** a `src/lib/auth-utils.ts`; `admin-auth.ts` y `admin/login` ahora leen `ADMIN_SECRET` en tiempo de llamada (consistente con `db.ts`) → testable.
- **Fix robustez**: `createDeal`/`createPost`/`createProduct` generan id con sufijo aleatorio (`Date.now()` colisionaba en tests rápidos).
- **Git**: commit `79d5d1e` + push a `origin/master` (incluye los 3 commits previos pendientes: 612a021, fe037ad, 79a95a8). Scripts one-shot `create-kit-post` y `fix-vengance-image` archivados.
- **ROADMAP.md actualizado**: tests ✅, Google Sheets range dinámico ✅ (ya no hay `A1:R100`), notas técnicas con 98 tests.
- **Verificado**: `npm test` (98/98), `npm run lint` (0 errores), `npm run build` OK.

### Sesión anterior (2 Ago 2026)

**Revisión completa del proyecto + actualización de ROADMAP/TODO:**
- **Verificado todo el código** (rutas, admin, SEO, scripts, schema DB, infra) con agente de exploración. Resultado en `ROADMAP.md` (reestructurado con lo real).
- **Bug arreglado**: `createPost` en `src/data/blog-queries.ts` tenía 18 placeholders `?` para 19 columnas → el test `queries.test.ts:115` fallaba y crear/editar posts desde admin crasheaba. Añadido el `?` que faltaba. `npm test` → 14/14 ✅.
- **Correcciones en docs**: `votes`/`favorites` no son tablas (contadores en `deals` + localStorage); comparador multi-tienda y tests ya existían (el ROADMAP los marcaba NO INICIADO); newsletter tiene backend pero falta `RESEND_API_KEY` + cron; producción = Turso.
- **29 scripts one-off movidos a `scripts/_archive/`** (batch*/check*/update*/content/sombrero/test-stealth/fetch-images/clean-orphans/prioritize/add-decathlon/scrape-decathlon-full/etc.).
- **Categorías con filtros SEO** (sesión anterior, pendiente de commit): `src/lib/seo/category-content.ts` + `src/app/categories/[slug]/page.tsx` + `[sub]/page.tsx` (filtro precio, chips activos, FAQ JSON-LD, interlinking blog, force-dynamic).

### Sesión anterior (1 Ago 2026)

**Recuperación del deploy de chollos (producción = Turso):**
- **Diagnóstico**: el "deploy fallido" era un problema de datos, no de build. Producción (Vercel) lee **Turso** (`TURSO_DATABASE_URL`), pero el sync solo se había ejecutado contra la DB local. En Turso había 130 deals con solo 21 publicados; los 12 chollos del 31-jul y otros nunca llegaron.
- **Nuevos scripts**:
  - `scripts/sync-prod.ts` (`npm run sync:prod`) — `runSync()` contra Turso (Sheet → Turso).
  - `scripts/publish-to-prod.ts` (`npm run publish:prod`, dry-run por defecto, `--apply` aplica) — marca drafts de Turso como published matcheando por productId+storeId → slug → título normalizado+Jaccard.
  - Ambos cargan `.env.vercel` con merge que **no machaca valores no vacíos** de `.env` (`.env.vercel` tiene `GOOGLE_SHEET_CSV_URL=""` vacío).
- **Fix bug en `src/lib/db.ts`**: `TURSO_URL`/`TURSO_TOKEN` se capturaban a nivel de módulo → los scripts que cargan env después del import creaban el cliente **local** aunque `process.env.TURSO_DATABASE_URL` estuviera seteado. Ahora `createDbClient()` lee env en tiempo de llamada.
- **Resultado**: Turso pasó de 21 → **47 deals publicados** (33 decathlon + 13 amazon + 1 aliexpress) = los 46 de local + 1 extra preexistente. `www.pescatch.es/api/deals` devuelve 47.
- **Errores de sync conocidos (no bloqueantes)**: 2 EAN de 12 dígitos (Stradic FL 2500, Penn Spinfisher VI 5500) + 3 UNIQUE slug (Phishger, Rapala D Magnum Whu, BEUCHAT Sirocco — ya existen en Turso).
- **Verificado**: build + lint OK. Scripts `_debug-*.ts` temporales borrados.

### Sesión anterior (31 Jul 2026)

**Descubrimiento de chollos + fixes de pipeline:**
- **`npm run discover:auto`**: 50 candidatos → limpiados a 13 buenos (rechazados 27 corruptos/duplicados, quedaron 10 de nicho como rejected).
- **13 chollos añadidos al Google Sheet y publicados en la web** (Decathlon 12 + Amazon 1): Shimano Nasci 2500 HG (94,99→109,99), Pantalón Vadeo 900 (89,99→119,99), Trenza Pex8 (13,99→19,99), Kit Lucio Box (18,99→34,99), Guante 500, LAKESIDE-5, Minnow Trucha, Botón Freno Casting, Bobina Bauxit, Placa Espuma, Tenya 30g/60g, kit 358 plomos Amazon. Total deals publicados: 34→46 (Decathlon 32, Amazon 13, AliExpress 1).
- **Fix bug**: `/api/admin/candidates` solo añadía al Sheet candidatos con `asin` (Amazon). Ahora detecta la tienda por URL (`decathlon`/`aliexpress`/`amazon`) y mapea columnas `*Price`/`*Url`/`*Stock`/`*OriginalPrice` correctamente.
- **Fix bug**: `reader-sheets.ts` no convertía `*OriginalPrice` a número (con coma decimal) → validación fallaba para Decathlon; y no filtraba filas vacías del Sheet (56 filas "undefined"). Ahora sí.
- **Fix bug**: `ensureHeaders` en `google-sheets-client.ts` crasheaba al añadir columnas más allá de Z (col 26). Ahora expande el grid de la hoja con `batchUpdate` antes de escribir (`pros`/`cons` añadidas al Sheet).
- **Sheet**: columna `ean` del kit de plomos Amazon contenía el ASIN (B0G1G79PZM, no EAN) — limpiado.
- **Sync**: 1 creado + 10 creados/actualizados. Quedan 2 errores preexistentes ajenos: EAN de 12 dígitos en `Carrete Shimano Stradic FL 2500` y `Carrete Penn Spinfisher VI 5500` (filas F5/F8 del Sheet, no tocadas).

### Sesión anterior (30-31 Jul)

Normalización de categorías + matching multi-tienda:
- **Nuevo** `src/lib/normalize-category.ts` — `normalizeCategory()` (minúsculas + sin acentos + Levenshtein vs nombres canónicos, fallback `accesorios`) y `normalizeSubcategory()`.
- **Fix bug**: la DB tenía categorías mixtas (`Cañas`, `Ca�as`, `canas`...) y `/categories/canas` perdía ~la mitad de deals. Ahora migración en `migrateSchema()` normaliza deals+products, y `buildWhereClause` usa `LOWER()`+param normalizado. Verificado: `canas` 5→12, `carretes` 4+10→14.
- **`categorizer.ts`** devuelve slugs canónicos; **`run-sync.ts`** normaliza antes de validar/escribir; **`findFuzzyMatch`** ya no depende de categoría exacta (busca en todos los products + bonus si categoría coincide).
- **Nuevo** `scripts/match-deals-to-products.ts` + `npm run match-products` — linkea deals del mismo producto en distintas tiendas por similitud (umbral 0.85). Con la DB actual no cambió nada (los 5 grupos ya compartían productId); sirve para futuros syncs.

Fix admin dashboard 500, limpieza lint, import dinámico de Playwright, actualización de URLs y precios.

Resumen rápido de cambios:
- **Fix admin dashboard 500**: error boundary, force-dynamic, safe JSON parse en `getLastSync()`, try-catch wrapper
- **Fix dynamic import**: `scrapeAmazonDetails` ahora es import dinámico para evitar Playwright en el bundle del server de admin
- **Fix lint (React 19)**: purity de funciones, setState en efectos, tipos `any` reemplazados + cleanup de `_debug/` (archivos de snapshot, YAML, logs de scraper)
- **Nuevo**: `scripts/send-newsletter.ts` — envío de newsletter semanal
- **Nuevo**: `scripts/setup-scheduler.ps1` — programar tareas diarias en Windows
- **Nuevo**: `scripts/clean-expired-deals.ts` — marcar deals expirados automáticamente
- **Nuevo**: `src/app/favoritos/page.tsx` — página de favoritos del usuario
- **Nuevo**: `src/components/deals/deal-cta-button.tsx` — botón CTA con enlace directo a tienda
- **Nuevo**: `src/app/deals.xml/route.ts` — RSS/XML de chollos
- **Fixes**: Decathlon Seacoast URL (delisted → Seacoast 100 350), buildAmazonUrl (`th=1&psc=1`), ASIN Daiwa 4.20m, quitados datos falsos de organizationSchema

### Sesiones anteriores
- **29-30 Jul**: Fix admin dashboard 500, Playwright import, lint cleanup → [[_Sesiones/2026-07-29-admin-fixes]]
- **6 Jul**: UX/SEO overhaul, OG dinámico, paginación, 404, AVIF, blog->deals, code splitting seed URLs reales, precios actualizados → [[_Sesiones/2026-07-06-ux-seo-overhaul]]
- **4-5 Jul**: Brand pages, stars rating, AliExpress scraper, price refresh, newsletter backend, contacto funcional, marcas index, parser marked, categorías filters
- **30 Jun**: Code review completo + refactor masivo (41 issues corregidos)

---

## Warnings de lint (actuales)

```
scripts/sync.ts → STORE_ADAPTERS, db (sin usar — preexistentes)
lib/sync/*-adapter.ts (×3) → _ean sin usar (stubs intencionales)
blog/[slug]/page.tsx → 1 <img> en dangerouslySetInnerHTML (no hay alternativa)
+ varios unused imports preexistentes (product-card, deals/[slug], query-cache, opengraph-image)
```

**21 warnings, todos inevitables/preexistentes.** No introducir nuevos. No reintentar "arreglar" estos 21.

---

## Patrones establecidos (NO cambiar)

1. **Imágenes**: `<Image>` de `next/image` con `fill` + `sizes` + contenedor `relative`. No `<img>`.
2. **Hover**: solo CSS (`hover:`, `group-hover:`). Nunca `onMouseEnter`/`onMouseLeave`.
3. **Navegación**: `router.push()`. Nunca `window.location.href`.
4. **Queries**: batch con `Promise.all` + `WHERE IN (...)`. Nunca `for...of await`.
5. **Auth admin**: `isAdminAuthenticated()` + `adminApiCheck()`. No reinventar.
6. **JSON parse**: `safeJsonParse()` con try-catch. No `JSON.parse()` sin protección.
7. **params es Promise** en Next.js 16 server components → siempre `await params` antes de desestructurar.
8. **Estilos**: `#0B1120` fondo, `#111827` superficie, `#1E3A5F` borde, `#00D4FF` acentos, `#E8F0FE` texto, `#8BA3C7` texto secundario.

---

## Bugs/limitaciones conocidas

- **Producción = Turso** (`TURSO_DATABASE_URL` en `.env.vercel`), no la DB local. `npm run sync` (sin sufijo) escribe en local; `npm run sync:prod` en Turso.
- **`upsertDeal` no toca `status` en UPDATE** (`src/lib/sync/matcher.ts`) → un re-sync no re-publica drafts. Para publicar usar `npm run publish:prod -- --apply`.

- **sync.ts**: `STORE_ADAPTERS` y `db` sin usar (pre-existentes, no tocar)
- **Seed data**: EANs vacíos e imágenes de picsum.photos
- **Tests**: vitest (`npm test`, **160 tests**, DB en memoria aislada). Cobertura de queries, API routes, rate-limit, zod, schemas SEO, blog renderer y telegram. Faltan tests de páginas server (categorías).
- **Store adapters**: amazon/decathlon/aliexpress son stubs sin API keys reales
- **Newsletter**: sin envío automatizado (solo `scripts/send-newsletter.ts` manual). `RESEND_API_KEY` ya configurada (14 Ago); falta el cron (Vercel Cron o Task Scheduler).
- **Scheduler instalado (14 Ago)**: 5 tareas PesCatch en Task Scheduler (CleanExpired 03:00, DiscoverAuto 06:00, RefreshPrices 08:00 `--apply`, PriceAlerts 08:30, Newsletter lun 09:00) — se requiere PowerShell como administrador para re-instalar.
- **EANs de 12 dígitos**: resueltos — el fix RAW mode mantiene los leading zeros (`Stradic FL 2500` = `0022255230759`, `Penn Spinfisher VI 5500` = `0031324038523`).
- **Contacto**: sin rate limiting ni notificación al admin
- **Marcas index**: sin imágenes de marca (solo texto)
- **DNS sin www**: redirección pendiente → SEO split

---

## Próxima sesión — prioridades sugeridas

1. ~~Añadir secret `CRON_SECRET` al repo de GitHub~~ ✅ **HECHO 25 Ago** (fix CRLF del pipe).
2. ~~Validar lunes 31 Ago los envíos desde Vercel~~ ✅ **HECHO 31 Ago** (clean/price-alerts/newsletter OK; telegram con duplicado por validación manual — añadir idempotencia si molesta).
3. ~~Limpiar los 166 pending_candidates locales~~ ✅ **HECHO 25 Ago** (560 borradas). **31 Ago**: nuevos 300 pending locales deduplicados a 78 (quedan en local, Turso 0 pending — no pushear hasta revisión).
4. **Hacer idempotente `api/cron/telegram`** — evitar doble envío si se valida manual el lunes (hoy se duplicó a las 12:06). Opción: guardar `last_telegram_sent` en `cron_state` y no reenviar si <24h.
5. Tests de páginas server — Categorías, deals/[slug], sitemap.
6. Contacto: notificar al admin por email (hoy solo inserta en tabla).
7. Vigilar el refresh horario: chunk 10:08 con 20/20 failed confirma bloqueo Amazon fetch directo. Si tras 24h el % failed >60%, valorar BrightData para Amazon.
8. Revisar los 78 pending locales restantes (Sougayilang/FISH KING) — decidir push o rechazo masivo via `reject-backlog-dups` tras generar `backlog-revision.json`.

---

## Archivos clave para orientarse

| Archivo | Qué es |
|---------|--------|
| `src/app/page.tsx` | Homepage (hero, blog, featured, categories, latest) |
| `src/app/blog/[slug]/page.tsx` | Detalle de artículo (parser markdown, product cards, TOC) |
| `src/app/deals/[slug]/page.tsx` | Detalle de chollo (galería, specs, precio histórico, etc.) |
| `src/data/queries.ts` | Todas las queries SQL (deals, products, comments, votes) |
| `src/lib/db.ts` | Schema SQLite + singleton cliente DB |
| `src/lib/run-sync.ts` | Pipeline sync: Google Sheet → DB |
| `src/components/deals/deal-card.tsx` | Tarjeta de chollo (usada en toda la web) |
| `src/app/admin/page.tsx` | Dashboard admin |
| `src/app/sitemap.xml/route.ts` | Sitemap dinámico |
| `src/app/deals.xml/route.ts` | RSS feed de chollos |
| `scripts/discover/auto.ts` | Discover pipeline automático |
| `AGENTS.md` | Convenciones del proyecto (fuente de verdad técnica) |

---

## Comandos

```bash
npm run dev              # Dev server (Turbopack, :3000)
npm run build            # Build + typecheck
npm run lint             # ESLint (0 errores, 21 warnings)
npm test                 # vitest (160 tests, DB en memoria)
npm run sync             # Google Sheet → DB local
npm run sync:prod        # Google Sheet → Turso (producción)
npm run publish:prod     # Dry-run: drafts → published en Turso (--apply ejecuta)
npm run discover:auto    # Búsqueda automática → pending_candidates
npm run refresh-prices   # Actualizar precios desde tiendas
npm run newsletter       # Enviar newsletter semanal (manual, requiere RESEND_API_KEY)
npm run send-telegram    # Publicar top chollos en el canal de Telegram (lun 09:05)
npm run send-price-alerts # Enviar alertas de precio activas (scheduler 08:30)
npm run clean-expired    # Marcar deals expirados
npm run match-products   # Linkear deals multi-tienda por similitud
```
