import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("la versión pública comunica el producto actual", async () => {
  const [page, layout] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/layout.tsx", root), "utf8"),
  ]);
  assert.match(layout, /VetConver \| Herramientas para veterinarios y laboratorios/);
  assert.doesNotMatch(layout, /@vercel\/analytics/);
  assert.match(layout, /<VisitTracker \/>/);
  assert.match(page, /De Excel a SIGATM/);
  assert.match(page, /Anemia infecciosa equina/);
  assert.match(page, /Brucelosis y leucosis/);
  assert.match(page, /Brucella ovis/);
  assert.match(page, /Aujeszky y triquina/);
  assert.match(page, /Correo de consultas: próximamente/);
  assert.match(page, /QUIÉN ESTÁ DETRÁS DE VETCONVER/);
  assert.match(page, /Soy Hilario Sondon/);
  assert.match(page, /experiencia administrativa/);
  assert.match(page, /Hablar conmigo por WhatsApp/);
  assert.match(page, /más de diez laboratorios/);
  assert.match(page, /No soy veterinario ni represento a SENASA/);
  assert.match(page, /function MarketingHome/);
  assert.match(page, /Del acta PDF a GRECERT en pocos pasos/);
  assert.match(page, /Simplificamos tu/);
  assert.match(page, /simplemente adjuntándolo/);
  assert.match(page, /Marcá todas las muestras como negativas/);
  assert.match(page, /Configurá los antígenos/);
  assert.match(page, /function LandingHeader/);
  assert.match(page, /<LandingHeader page="veterinarians"/);
  assert.match(page, /<LandingHeader page=\{page\}/);
  assert.match(page, /page === "veterinarians" && <a href="#servicio">Servicio administrativo<\/a>/);
  assert.match(page, /id="rubros"/);
  assert.match(page, /id="como-funciona"/);
  assert.match(page, /Una herramienta creada desde la experiencia real/);
  assert.match(layout, /<FloatingWhatsApp \/>/);
  assert.match(await readFile(new URL("components/FloatingWhatsApp.tsx", root), "utf8"), /onAuthStateChanged\(auth/);
  for (const route of ["veterinarios", "laboratorios", "sobre-vetconver"]) {
    await access(new URL(`app/${route}/page.tsx`, root));
  }
});

test("publica términos y privacidad sin casilla obligatoria", async () => {
  const [page, terms, privacy] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/terminos/page.tsx", root), "utf8"),
    readFile(new URL("app/privacidad/page.tsx", root), "utf8"),
  ]);
  assert.match(page, /Al registrarte o usar VetConver/);
  assert.match(page, /termsVersion: "2026-09-29"/);
  assert.match(page, /privacyVersion: "2026-09-29"/);
  assert.doesNotMatch(page, /type="checkbox"[^>]*(terms|privacy|legal)/i);
  assert.match(terms, /no pertenece, representa ni se encuentra afiliado a SENASA, SIGATM o GRECERT/);
  assert.match(terms, /responsabilidades que no puedan ser válidamente limitadas/);
  assert.match(privacy, /no lo guarda intencionalmente/);
  assert.match(privacy, /separada por el identificador único de cada cuenta/);
});

test("conserva veterinarios y agrega laboratorios con aprobación administrativa", async () => {
  const [page, rules, laboratory, adminFirebase, accessRoute, laboratoryScript] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("firestore.rules", root), "utf8"),
    readFile(new URL("components/LaboratoryWorkspace.tsx", root), "utf8"),
    readFile(new URL("lib/firebase-admin.ts", root), "utf8"),
    readFile(new URL("app/api/access/status/route.ts", root), "utf8"),
    readFile(new URL("public/laboratory/app.js", root), "utf8"),
  ]);
  assert.match(page, /"veterinarian" \| "laboratory"/);
  assert.match(page, /<AdminUsersPanel/);
  assert.match(page, /subscriptionStatus: "pending"/);
  assert.match(page, /Tu solicitud está pendiente de aprobación/);
  assert.match(page, /<LaboratoryWorkspace/);
  assert.match(rules, /\['veterinarian', 'laboratory'\]/);
  assert.match(laboratory, /users.*laboratory.*settings/s);
  assert.match(page, /validAccessStatuses\.includes\(access\.status\)/);
  assert.match(adminFirebase, /process\.env\.FIRESTORE_EMULATOR_HOST\s*\?\s*initializeFirestore\(adminApp\(\)\)/s);
  assert.doesNotMatch(adminFirebase, /NODE_ENV\s*!==\s*["']production["']/);
  assert.match(accessRoute, /status:\s*500/);
  assert.match(laboratoryScript, /function renderCodeMappingsGrouped\(\)\{const host=\$\("codeMappingsList"\);if\(!host\)return;/);
  assert.doesNotMatch(laboratoryScript, /fetch\("\/api\/parse-pdf"/);
  assert.match(await readFile(new URL("app/api/auth/dev-verify/route.ts", root), "utf8"), /NODE_ENV/);
  await access(new URL("public/laboratory/index.html", root));
});

test("el administrador crea accesos verificados con nombre de usuario", async () => {
  const [page, panel, route] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("components/AdminUsersPanel.tsx", root), "utf8"),
    readFile(new URL("app/api/admin/create-user/route.ts", root), "utf8"),
  ]);
  assert.match(page, /`\$\{email\.toLowerCase\(\)\}@acceso\.vetconver\.com\.ar`/);
  assert.match(panel, /\+ Crear usuario/);
  assert.match(panel, /Correo de contacto opcional/);
  assert.match(route, /admin\?\.role !== "admin"/);
  assert.match(route, /emailVerified: true/);
  assert.match(route, /subscriptionStatus: "active"/);
});

test("el panel administrativo separa cuentas y gestiona cobros sin tocar datos operativos", async () => {
  const [page, panel, subscriptions, route, rules] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("components/AdminUsersPanel.tsx", root), "utf8"),
    readFile(new URL("components/AdminSubscriptionsPanel.tsx", root), "utf8"),
    readFile(new URL("app/api/admin/delete-user/route.ts", root), "utf8"),
    readFile(new URL("firestore.rules", root), "utf8"),
  ]);
  assert.match(page, /<AdminSubscriptionsPanel currentUid=\{user\.uid\}/);
  assert.match(page, />Suscripciones<\/button>/);
  assert.match(page, />Vistas<\/button>/);
  assert.match(page, /!isLaboratory && !isAdmin.*Cómo cargar en SIGATM/);
  assert.match(panel, /Veterinarios <span>/);
  assert.match(panel, /Laboratorios <span>/);
  assert.doesNotMatch(panel, /Borrar usuarios de prueba/);
  assert.doesNotMatch(panel, /\/api\/admin\/cleanup-users/);
  assert.match(panel, /adminBilling/);
  assert.doesNotMatch(panel, /Historial de pagos/);
  assert.doesNotMatch(panel, /Importe acordado/);
  assert.match(subscriptions, /adminUserRecords/);
  assert.match(subscriptions, /"adminUserRecords", uid, "payments"/);
  assert.match(subscriptions, /Historial/);
  assert.match(subscriptions, /Ingresar pago/);
  assert.match(subscriptions, /payment-modal/);
  assert.match(subscriptions, /row\.role === accountType/);
  assert.match(subscriptions, /automaticNextDueDate\(payment\.date, row\.billing\.billingFrequency\)/);
  assert.match(subscriptions, /frequency === "monthly" \? 1 : frequency === "quarterly" \? 3 : frequency === "annual" \? 12/);
  assert.doesNotMatch(subscriptions, /updateDoc\(doc\(db, "users", row\.uid\)/);
  assert.match(subscriptions, /El acceso se administra desde Usuarios/);
  assert.match(panel, /const subscriptionEndsAt = manuallyActivated \? ""/);
  assert.match(panel, /subscriptionEndsAtIso: null/);
  assert.match(panel, /subscriptionCancelAtPeriodEnd: false/);
  assert.match(subscriptions, /onClick=\{\(event\) => \{ if \(!\(event\.target as HTMLElement\)\.closest\("input,select,button"\)\) void loadPayments\(row\.uid\)/);
  assert.doesNotMatch(subscriptions, />Guardar<\/button>/);
  assert.match(subscriptions, /Servicio \/ diagnósticos/);
  assert.match(subscriptions, /Próximo vencimiento/);
  assert.match(panel, /\/api\/admin\/delete-user/);
  assert.match(route, /adminProfile\?\.role !== "admin"/);
  assert.match(route, /userId === adminUid/);
  assert.match(route, /target\.role === "admin"/);
  assert.match(route, /confirmation !== expected/);
  assert.match(route, /auth\.deleteUser\(userId\)/);
  assert.match(route, /db\.recursiveDelete\(targetRef\)/);
  assert.match(route, /adminUserRecords/);
  assert.match(rules, /match \/adminUserRecords\/\{userId\}/);
  assert.match(rules, /allow read, create, update, delete: if isAdmin\(\)/);
});

test("el administrador asigna logos separados para los informes de cada laboratorio", async () => {
  const [admin, workspace, laboratory, report] = await Promise.all([
    readFile(new URL("components/AdminUsersPanel.tsx", root), "utf8"),
    readFile(new URL("components/LaboratoryWorkspace.tsx", root), "utf8"),
    readFile(new URL("public/laboratory/app.js", root), "utf8"),
    readFile(new URL("public/laboratory/report-export.js", root), "utf8"),
  ]);
  assert.match(admin, /laboratoryLogoData: logo/);
  assert.match(admin, /updateDoc\(doc\(db, "users", user\.uid\)/);
  assert.match(workspace, /delete editableProfile\.labLogoData/);
  assert.match(workspace, /labLogoData: account\.data\(\)\?\.laboratoryLogoData/);
  assert.match(laboratory, /logo:profile\.labLogoData\|\|null/);
  assert.match(report, /imageData\(data\.lab\.logo\)/);
  assert.match(report, /imageData\('assets\/vetconver-logo\.png',\.32\)/);
  assert.match(report, /logo\(logos\[0\],14\);logo\(logos\[1\],169,15,11\)/);
  assert.match(report, /Documento complementario de gestión\./);
  assert.match(report, /No reemplaza ni sustituye los informes, protocolos o constancias oficiales/);
  assert.doesNotMatch(report, /El Plan Nacional de Control y Erradicación de Brucelosis Bovina/);
});

test("aísla la configuración local entre cuentas de laboratorio", async () => {
  const [workspace, script] = await Promise.all([
    readFile(new URL("components/LaboratoryWorkspace.tsx", root), "utf8"),
    readFile(new URL("public/laboratory/app.js", root), "utf8"),
  ]);
  assert.match(workspace, /key=\{user\.uid\}/);
  assert.match(workspace, /account=\$\{encodeURIComponent\(user\.uid\)\}/);
  assert.match(script, /useLocalLaboratoryCache=.*embedded.*!=="1"/);
  assert.match(script, /document\.body\.style\.visibility="hidden"/);
  assert.match(script, /localStorage\.removeItem\("vetconverLabProfile"\)/);
  assert.match(script, /document\.body\.style\.visibility=''/);
});

test("el protocolo busca tubos y caravanas por separado sin recortar el JSON", async () => {
  const [html, script] = await Promise.all([
    readFile(new URL("public/laboratory/index.html", root), "utf8"),
    readFile(new URL("public/laboratory/app.js", root), "utf8"),
  ]);
  assert.ok(html.indexOf('id="tubeSearch"') < html.indexOf('id="countAll"'));
  assert.ok(html.indexOf('id="identifierSearch"') < html.indexOf('id="countAll"'));
  assert.match(script, /row\.tube\|\|''\)\)\.includes\(tubeQuery\)/);
  assert.match(script, /row\.identifier\|\|''\)\)\.includes\(identifierQuery\)/);
  assert.match(script, /makeAnalysis\(p,samples\)/);
  assert.match(script, /cantidadDeLote:samples\.length/);
  assert.match(script, /selected=samples\.filter\(r=>r\.selected\)/);
});

test("el acta PDF se selecciona o arrastra en la zona vacía sin ejemplo de brucelosis", async () => {
  const [html, script] = await Promise.all([
    readFile(new URL("public/laboratory/index.html", root), "utf8"),
    readFile(new URL("public/laboratory/app.js", root), "utf8"),
  ]);
  assert.match(html, /id="emptyProtocol"[^>]*>.*id="selectActaButton".*id="actaFile"/s);
  assert.doesNotMatch(html, /Usar ejemplo de brucelosis|id="loadExample"/);
  assert.match(script, /function loadActaFile\(f\)/);
  assert.match(script, /actaDropZone\.addEventListener\("drop"/);
  assert.match(script, /loadActaFile\(files\[0\]\)/);
});

test("lee las muestras aunque la columna Animal del acta esté vacía", async () => {
  const parser = await readFile(new URL("app/api/laboratory/parse-pdf/route.ts", root), "utf8");
  assert.match(parser, /const animalAnchors = body\.filter/);
  assert.match(parser, /const tubeAnchors = body\.filter/);
  assert.match(parser, /\^\\d\+\$\/\.test\(item\.text\.trim\(\)\)/);
  assert.match(parser, /const anchors = animalAnchors\.length \? animalAnchors : tubeAnchors/);
});

test("los menús de cambios masivos se ubican según el espacio disponible", async () => {
  const [script, css] = await Promise.all([
    readFile(new URL("public/laboratory/app.js", root), "utf8"),
    readFile(new URL("public/laboratory/profile.css", root), "utf8"),
  ]);
  assert.match(script, /positionBulkPopover\(button,box\)/);
  assert.match(script, /footerTop/);
  assert.match(script, /placeAbove/);
  assert.match(css, /\.bulk-popover\{overflow-y:auto;font-size:12px\}/);
});

test("el protocolo inicia en la fecha de recepción y finaliza hoy", async () => {
  const script = await readFile(new URL("public/laboratory/app.js", root), "utf8");
  assert.match(script, /const receptionDate=isoDate\(act\.receptionDate\|\|act\.sampleDate\)/);
  assert.match(script, /\$\("receivedDate"\)\.value=receptionDate;\$\("startDate"\)\.value=receptionDate;\$\("endDate"\)\.value=today\(\)/);
});

test("bloquea solamente el JSON cuando las fechas no respetan el orden cronológico", async () => {
  const [html, script, css] = await Promise.all([
    readFile(new URL("public/laboratory/index.html", root), "utf8"),
    readFile(new URL("public/laboratory/app.js", root), "utf8"),
    readFile(new URL("public/laboratory/profile.css", root), "utf8"),
  ]);
  assert.match(html, /id="dateOrderWarning"[^>]*hidden/);
  assert.match(script, /function dateOrderErrors\(\)/);
  assert.match(script, /current\.value&&next\.value&&current\.value>next\.value/);
  assert.doesNotMatch(script, /current\.value>=next\.value/);
  assert.match(script, /\.\.\.dateOrderErrors\(\)\.map\(error=>error\.message\)/);
  assert.match(script, /classList\.add\("date-order-error"\)/);
  assert.match(css, /\.date-order-error\{/);
});

test("la unión de JSON permite selección y arrastre múltiple con detalle por protocolo", async () => {
  const [html, script] = await Promise.all([
    readFile(new URL("public/laboratory/index.html", root), "utf8"),
    readFile(new URL("public/laboratory/app.js", root), "utf8"),
  ]);
  assert.match(html, /id="mergeEmpty"[^>]*>.*id="selectJsonButton".*id="jsonFiles"[^>]*multiple/s);
  assert.match(html, /id="mergeClose"[^>]*>Cerrar y volver a cargar/);
  assert.match(script, /\$\('mergeClose'\)\.onclick=.*merged=\[\]/);
  assert.match(script, /mergeDropZone\.addEventListener\('drop'/);
  assert.match(script, /loadMergeFiles\(\[\.\.\.event\.dataTransfer\.files\]\)/);
  assert.match(script, /lastModified:Number\(file\.lastModified\)\|\|0/);
  assert.match(script, /badge\.textContent='Archivo más reciente'/);
  assert.match(script, /alert\.textContent='⚠ Protocolo repetido'/);
  assert.match(script, /alert\.className='merge-duplicate-alert'/);
  assert.match(script, /data-remove-merge-entry/);
  assert.match(script, /mergeEntries\[entryIndex\]\.items\.splice/);
  assert.match(script, /renderMergeState\(\)/);
  for (const field of ["numeroInforme", "fechaDeToma", "cantidadDeLote", "codigoEnsayo"]) {
    assert.match(script, new RegExp(field));
  }
  assert.doesNotMatch(script, /no incluido en el JSON/);
});

test("la carga masiva de anemias usa la plantilla oficial y valida antes de generar JSON", async () => {
  const [page, workspace, html, script] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("components/LaboratoryWorkspace.tsx", root), "utf8"),
    readFile(new URL("public/laboratory/index.html", root), "utf8"),
    readFile(new URL("public/laboratory/batch-anemia.js", root), "utf8"),
  ]);
  assert.doesNotMatch(page, /"anemiaBatch", "Anemias masivas"/);
  assert.match(workspace, /"anemiaBatch"/);
  assert.match(html, /id="anemiaBatch"/);
  assert.doesNotMatch(html, /data-view="anemiaBatch">Anemias masivas/);
  assert.match(html, /Plantilla%20carga%20masiva%20anemias\.xlsx/);
  assert.match(html, /id="anemiaDropZone"[^>]*>.*id="selectAnemiaExcel".*id="anemiaExcel"/s);
  assert.match(script, /"FECHA TOMA", "FECHA RECEPCION", "FECHA INICIO", "FECHA FIN"/);
  assert.match(script, /fechaDeToma: jsonDate\(protocol\.takeDate\)/);
  assert.match(script, /fechaDeRecepcion: jsonDate\(protocol\.receptionDate\)/);
  assert.match(script, /protocol\.declared !== protocol\.samples\.length/);
  assert.match(script, /canonicalDiagnosis\(row\.diagnosis\) === "ANEMIAS"/);
  assert.match(script, /lookup\(idRows, sample\.idType\)/);
  assert.match(script, /lookup\(categoryOptions, sample\.category\)/);
  assert.match(script, /zone\.addEventListener\("drop"/);
  await access(new URL("public/laboratory/Plantilla carga masiva anemias.xlsx", root));
});

test("tolera siglas parentéticas inconsistentes en submotivos de las actas", async () => {
  const script = await readFile(new URL("public/laboratory/app.js", root), "utf8");
  const source = script.match(/function codeTextWithoutParenthetical\(value\)\{[^}]+\}/)?.[0];
  assert.ok(source, "No se encontró el normalizador de submotivos");
  const normalize = (value) => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/\s+/g, " ").trim();
  const comparable = Function("norm", `${source}; return codeTextWithoutParenthetical;`)(normalize);
  assert.equal(comparable("PLAN DE SANEAMIENTO (BCR)"), comparable("PLAN DE SANEAMIENTO (BRC)"));
  assert.match(script, /diagnosis:"BRUCELOSIS"[^\n]+submotive:"PLAN DE SANEAMIENTO \(BRC\)",submotiveCode:"5"/);
  assert.doesNotMatch(script, /diagnosis:"BRUCELOSIS"[^\n]+submotive:"PLAN DE SANEAMIENTO \(BRC\)",submotiveCode:"16"/);
  assert.match(script, /norm\(mapping\.diagnosis\)==="BRUCELOSIS"&&norm\(mapping\.submotive\)\.startsWith\("PLAN DE SANEAMIENTO"\)&&String\(mapping\.submotiveCode\)!=="5"/);
});

test("incluye el módulo SIGATM completo y sus recursos", async () => {
  await Promise.all([
    access(new URL("public/sigatm/index.html", root)),
    access(new URL("public/sigatm/app.js", root)),
    access(new URL("public/sigatm/vendor/xlsx.full.min.js", root)),
    access(new URL("public/sigatm/assets/manual/01-datos-acta-redactado.png", root)),
    access(new URL("components/Brand.tsx", root)),
  ]);
});

test("abre Brucelosis bovina como trabajo predeterminado", async () => {
  const [html, script] = await Promise.all([
    readFile(new URL("public/sigatm/index.html", root), "utf8"),
    readFile(new URL("public/sigatm/app.js", root), "utf8"),
  ]);
  assert.ok(html.indexOf('data-mode="brucelosis"') < html.indexOf('data-mode="anemia"'));
  assert.match(html, /class="selected" data-mode="brucelosis"/);
  assert.match(script, /let mode="brucelosis",rows=\[\]/);
  assert.match(script, /setMode\("brucelosis"\);render\(\)/);
});

test("conserva guiones internos en identificaciones y limpia guiones de listas", async () => {
  const script = await readFile(new URL("public/sigatm/app.js", root), "utf8");
  const source = script.match(/function cleanMessageLine\(line\)\{[^\n]+\}/)?.[0];
  assert.ok(source, "No se encontró cleanMessageLine");
  const cleanMessageLine = Function(`${source}; return cleanMessageLine;`)();

  assert.equal(cleanMessageLine("2324-5465 VACA"), "2324-5465 VACA");
  assert.equal(cleanMessageLine("1- 2324-5465 VACA"), "2324-5465 VACA");
});

test("acepta el tipo de identificación equina al final", async () => {
  const script = await readFile(new URL("public/sigatm/app.js", root), "utf8");
  const source = script.match(/function trailingIdTypeCells\(line,typeResolver\)\{[^\n]+\}/)?.[0];
  assert.ok(source, "No se encontró trailingIdTypeCells");
  const parseTrailing = Function(`${source}; return trailingIdTypeCells;`)();
  const resolveType = (value) => value.toUpperCase().includes("CERTIFICADO") ? "Nro de Certificado" : "";
  assert.deepEqual(parseTrailing("03123135 YEGUA CERTIFICADO", resolveType), ["Nro de Certificado", "03123135", "YEGUA"]);
  assert.deepEqual(parseTrailing("03123135 YEGUA NRO DE CERTIFICADO", resolveType), ["Nro de Certificado", "03123135", "YEGUA"]);
});

test("los ejemplos automáticos no agregan numeración", async () => {
  const script = await readFile(new URL("public/sigatm/app.js", root), "utf8");
  const sampleHandler = script.match(/\$\("sampleButton"\)\.addEventListener\([^\n]+/)?.[0] || "";
  assert.match(sampleHandler, /`032025000001887 \$\{config\.category\}/);
  assert.doesNotMatch(sampleHandler, /`1- 032025000001887/);
  assert.doesNotMatch(sampleHandler, /"1\) GALLINAS/);
});

test("conserva como tubo la numeración pegada por el usuario", async () => {
  const script = await readFile(new URL("public/sigatm/app.js", root), "utf8");
  const source = script.match(/function numberedTube\(line\)\{[^\n]+\}/)?.[0];
  assert.ok(source, "No se encontró numberedTube");
  const numberedTube = Function(`${source}; return numberedTube;`)();
  assert.equal(numberedTube("1- 032025000001887 VACA"), "1");
  assert.equal(numberedTube("5- 032025000001888 VACA"), "5");
  assert.equal(numberedTube("4- 032025000001889 VACA"), "4");
  assert.equal(numberedTube("2324-5465 VACA"), "");
  assert.match(script, /tube&&cells\.length\?\[tube,\.\.\.cells\]/);
  assert.match(script, /if\(hasPastedTubes\)\$\("tubeMode"\)\.value="keep"/);
});

test("reconoce tubos separados solo por espacios sin confundir equinos", async () => {
  const script = await readFile(new URL("public/sigatm/app.js", root), "utf8");
  const trailingSource = script.match(/function trailingIdTypeCells\(line,typeResolver\)\{[^\n]+\}/)?.[0];
  const spacedSource = script.match(/function spacedTube\(line,variableId,typeResolver\)\{[^\n]+\}/)?.[0];
  assert.ok(trailingSource && spacedSource, "No se encontraron los analizadores de tubos");
  const spacedTube = Function(`${trailingSource}; ${spacedSource}; return spacedTube;`)();
  const resolveType = (value) => /CERTIFICADO/i.test(value) ? "Nro de Certificado" : "";
  assert.equal(spacedTube("5 032025000001888 VACA", false, resolveType), "5");
  assert.equal(spacedTube("03123135 YEGUA CERTIFICADO", true, resolveType), "");
  assert.equal(spacedTube("5 03123135 YEGUA CERTIFICADO", true, resolveType), "5");
});

test("conserva espacios internos en identificaciones escritas a mano", async () => {
  const script = await readFile(new URL("public/sigatm/app.js", root), "utf8");
  const identificationStart = script.indexOf("function manualIdentification");
  const cellsStart = script.indexOf("function manualCells", identificationStart);
  const parseStart = script.indexOf("function parse()", cellsStart);
  const identificationSource = script.slice(identificationStart, cellsStart);
  const cellsSource = script.slice(cellsStart, parseStart);
  assert.ok(identificationSource && cellsSource, "No se encontraron los analizadores de carga manual");
  const manualIdentification = Function(`${identificationSource}; return manualIdentification;`)();
  const manualCells = Function(
    "numberedTube", "cleanMessageLine", "spacedTube", "MODES", "mode", "aliasType", "CATALOG", "$", "norm",
    `${identificationSource}; ${cellsSource}; return manualCells;`,
  )(
    () => "",
    (value) => value.trim(),
    (value) => /^\d+\s+.+\s+VACA$/i.test(value) ? value.match(/^\d+/)?.[0] || "" : "",
    { bovine: { variableId: false } },
    "bovine",
    () => "",
    { categories: { BOVINO: { VACA: 7 } } },
    () => ({ value: "BOVINO" }),
    (value) => value.trim().replace(/\s+/g, " ").toUpperCase(),
  );

  assert.equal(manualIdentification("JS332 A235"), "JS332 A235");
  assert.equal(manualIdentification("  JS332   A235  "), "JS332 A235");
  assert.deepEqual(manualCells("JS332 A235 VACA"), ["JS332 A235", "VACA"]);
  assert.deepEqual(manualCells("FJ852A060\t\tVACA"), ["FJ852A060", "VACA"]);
  assert.deepEqual(manualCells("FJ852A061   VACA"), ["FJ852A061", "VACA"]);
  assert.deepEqual(manualCells("JS332 A235\t\tVACA"), ["JS332 A235", "VACA"]);
  assert.deepEqual(manualCells("1 JS332 A235 VACA"), ["1", "JS332 A235", "VACA"]);
  assert.deepEqual(manualCells("5 032025000001888 VACA"), ["5", "032025000001888", "VACA"]);
  assert.match(script, /identifier:manualIdentification\(identifier\)/);
});

test("permite filtrar errores conservando los índices originales", async () => {
  const [html, script] = await Promise.all([
    readFile(new URL("public/sigatm/index.html", root), "utf8"),
    readFile(new URL("public/sigatm/app.js", root), "utf8"),
  ]);
  assert.match(html, /id="showErrorRows"/);
  assert.match(html, /id="showAllRows"/);
  assert.match(script, /rowFilter="errors"/);
  assert.match(script, /visibleRows=rows\.map\(\(row,index\)=>\(\{row,index\}\)\)/);
});

test("muestra el valor original de una categoría inválida para poder corregirla", async () => {
  const script = await readFile(new URL("public/sigatm/app.js", root), "utf8");
  assert.match(script, /⚠ \$\{v\} \(valor pegado\)/);
  assert.match(script, /choices=valid\?\["",\.\.\.values\]:\["",value,\.\.\.values\]/);
});

test("genera nombres descriptivos y únicos sin guardar historial", async () => {
  const script = await readFile(new URL("public/sigatm/app.js", root), "utf8");
  const start = script.indexOf("function suggestedFilename");
  const end = script.indexOf("function download", start);
  const source = script.slice(start, end);
  const suggestedFilename = Function(`${source}; return suggestedFilename;`)();
  const date = new Date(2026, 8, 7, 19, 32, 47);
  assert.equal(suggestedFilename(4, "anemia", date), "4 - Anemia - 07-09 - 19-32-47");
  assert.notEqual(suggestedFilename(4, "anemia", date), suggestedFilename(4, "anemia", new Date(2026, 8, 7, 19, 32, 48)));
});

test("protege el alta y ofrece ambas modalidades de pago", async () => {
  const [page, accessPanel, actionPage, sentPage] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("components/AccountAccess.tsx", root), "utf8"),
    readFile(new URL("app/auth/action/page.tsx", root), "utf8"),
    readFile(new URL("app/registro-enviado/page.tsx", root), "utf8"),
  ]);
  assert.match(page, /registro-enviado/);
  assert.match(page, /sendEmailVerification/);
  assert.match(sentPage, /Revisá tu correo/);
  assert.match(actionPage, /Correo verificado/);
  assert.match(accessPanel, /Mercado Pago/);
  assert.match(accessPanel, /Transferencia bancaria/);
  assert.match(accessPanel, /CLARA\.CHASIS\.FORMA/);
  assert.match(accessPanel, /Titular: Hilario Sondon/);
  const subscriptionRoute = await readFile(
    new URL("app/api/subscriptions/create/route.ts", root),
    "utf8",
  );
  assert.match(subscriptionRoute, /https:\/\/mpago\.la\/2s8oDCv/);
  const verificationRoute = await readFile(
    new URL("app/api/auth/send-verification/route.ts", root),
    "utf8",
  );
  assert.match(verificationRoute, /Nuevo usuario registrado en VetConver/);
  assert.match(verificationRoute, /registrationAdminNotifiedAt/);
});

test("mejora registro, verificación y encabezado móvil", async () => {
  const [page, actionPage, sentPage, styles] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/auth/action/page.tsx", root), "utf8"),
    readFile(new URL("app/registro-enviado/page.tsx", root), "utf8"),
    readFile(new URL("app/globals.css", root), "utf8"),
  ]);
  assert.match(page, /showPassword \? "text" : "password"/);
  assert.match(page, /Ocultar contraseña/);
  assert.match(sentPage, /El correo puede llegar a Spam/);
  assert.match(actionPage, /"Correo verificado"/);
  assert.match(actionPage, /view !== "verified"/);
  assert.match(styles, /\.user-menu\{display:contents\}/);
  assert.match(styles, /\.workspace-bar\{position:sticky/);
  assert.match(styles, /max-height:calc\(100dvh - 24px\)/);
});

test("inicia siete días de prueba al verificar el correo y bloquea al vencer", async () => {
  const [page, trialRoute, accessPanel] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/api/subscriptions/start-trial/route.ts", root), "utf8"),
    readFile(new URL("components/AccountAccess.tsx", root), "utf8"),
  ]);
  assert.match(page, /\/api\/subscriptions\/start-trial/);
  assert.match(page, /trialExpired/);
  assert.match(trialRoute, /7 \* 24 \* 60 \* 60 \* 1000/);
  assert.match(trialRoute, /email_verified/);
  assert.match(accessPanel, /Tu prueba gratuita terminó/);
});

test("el acceso manual permanece activo y las fechas comerciales no lo bloquean", async () => {
  const [page, accessRoute, accessControl, users, subscriptions] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/api/access/status/route.ts", root), "utf8"),
    readFile(new URL("lib/access-control.ts", root), "utf8"),
    readFile(new URL("components/AdminUsersPanel.tsx", root), "utf8"),
    readFile(new URL("components/AdminSubscriptionsPanel.tsx", root), "utf8"),
  ]);
  assert.doesNotMatch(page, /transferExpired/);
  assert.doesNotMatch(accessRoute, /manualExpired|transferHasExpired/);
  assert.match(accessControl, /status === "trial" &&/);
  assert.match(users, /const subscriptionEndsAt = manuallyActivated \? ""/);
  assert.doesNotMatch(subscriptions, /updateDoc\(doc\(db, "users", row\.uid\)/);
});

test("diferencia Mercado Pago de transferencia y registra la solicitud manual", async () => {
  const [panel, transferRoute, admin] = await Promise.all([
    readFile(new URL("components/SubscriptionPanel.tsx", root), "utf8"),
    readFile(new URL("app/api/subscriptions/request-transfer/route.ts", root), "utf8"),
    readFile(new URL("components/AdminUsersPanel.tsx", root), "utf8"),
  ]);
  assert.match(panel, /Aún no elegida/);
  assert.match(panel, /isMercadoPago && profile\.mercadoPagoPreapprovalId/);
  assert.match(panel, /Fin de la prueba/);
  assert.match(transferRoute, /paymentMethod: "transfer"/);
  assert.match(admin, /paymentMethod: "transfer"/);
});

test("comunica el valor completo y ofrece administración asistida", async () => {
  const [panel, access] = await Promise.all([
    readFile(new URL("components/SubscriptionPanel.tsx", root), "utf8"),
    readFile(new URL("components/AccountAccess.tsx", root), "utf8"),
  ]);
  assert.match(panel, /No es solamente un convertidor/);
  assert.match(panel, /Validación antes de descargar/);
  assert.match(panel, /Acompañamiento real/);
  assert.match(panel, /SERVICIO ADMINISTRATIVO COMPLETO/);
  assert.match(access, /Administración completa/);
  assert.match(access, /servicio de administración completa de actas SIGATM/);
  assert.match(access, /wa\.me\/5492244429316/);
});

test("permite administrar y cancelar una suscripción individual", async () => {
  const [page, panel, cancellation, webhook] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("components/SubscriptionPanel.tsx", root), "utf8"),
    readFile(new URL("app/api/subscriptions/cancel/route.ts", root), "utf8"),
    readFile(new URL("app/api/mercadopago/webhook/route.ts", root), "utf8"),
  ]);
  assert.match(page, /Mi suscripción/);
  assert.match(panel, /Cancelar suscripción/);
  assert.match(panel, /Transferencia manual/);
  assert.match(cancellation, /status: "canceled"/);
  assert.match(cancellation, /subscriptionCancelAtPeriodEnd/);
  assert.match(webhook, /cancellationHasTime/);
  assert.match(webhook, /canceled && cancellationHasTime/);
});

test("administra medios de pago, reintentos y conciliación automática", async () => {
  const [admin, webhook, reconciliation, access, vercel] = await Promise.all([
    readFile(new URL("components/AdminUsersPanel.tsx", root), "utf8"),
    readFile(new URL("app/api/mercadopago/webhook/route.ts", root), "utf8"),
    readFile(new URL("app/api/cron/reconcile-subscriptions/route.ts", root), "utf8"),
    readFile(new URL("app/api/access/status/route.ts", root), "utf8"),
    readFile(new URL("vercel.json", root), "utf8"),
  ]);
  assert.match(admin, /Mercado Pago/);
  assert.match(admin, /Transferencia/);
  assert.match(admin, /Pago en reintento/);
  assert.match(admin, /Con problemas/);
  assert.match(admin, /Cancelar MP/);
  assert.match(webhook, /payment_retry/);
  assert.match(webhook, /paymentRetryAttempt/);
  assert.match(reconciliation, /authorized_payments\/search/);
  assert.match(access, /retryExpired/);
  assert.match(vercel, /reconcile-subscriptions/);
});

test("ofrece guías separadas para VetConver y SIGATM", async () => {
  const [page, guide] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("components/GuidePanel.tsx", root), "utf8"),
  ]);
  assert.match(page, /Cómo cargar en SIGATM/);
  assert.match(page, /Cómo usar VetConver/);
  assert.match(page, /key="sigatm-guide"/);
  assert.match(page, /key="vetconver-guide"/);
  assert.match(guide, /LIBRETA 03123135 YEGUA/);
  assert.doesNotMatch(guide, /03123135 YEGUA LIBRETA/);
  assert.match(guide, /Ingresá a la página de ARCA/);
  assert.match(guide, /Ingresá a ARCA con tu CUIT y clave fiscal/);
  assert.match(guide, /Entrá al servicio “SIGATM”/);
  assert.match(guide, /panel lateral izquierdo, pulsá “Actas DNSA”/);
  assert.doesNotMatch(guide, /Usuario GDE y Documento GDE/);
  assert.match(guide, /Excel descargado desde VetConver/);
  assert.match(guide, /ícono de tres líneas/);
  assert.match(guide, /nueva Acta DNSA/i);
});

test("registra visitas propias y las muestra solo al administrador", async () => {
  const [page, tracker, panel, visitRoute, summaryRoute] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("components/VisitTracker.tsx", root), "utf8"),
    readFile(new URL("components/VisitAnalyticsPanel.tsx", root), "utf8"),
    readFile(new URL("app/api/analytics/visit/route.ts", root), "utf8"),
    readFile(new URL("app/api/analytics/summary/route.ts", root), "utf8"),
  ]);
  assert.match(page, />Vistas</);
  assert.match(tracker, /analyticsVisitorId/);
  assert.match(tracker, /headers\.Authorization/);
  assert.match(visitRoute, /uniqueVisitors/);
  assert.match(visitRoute, /ignored: "admin"/);
  assert.match(summaryRoute, /profile\?\.role !== "admin"/);
  assert.match(panel, /Visitantes únicos/);
});

test("mide origen y embudo sin guardar contenido veterinario", async () => {
  const [client, eventRoute, summary, panel, sigatm] = await Promise.all([
    readFile(new URL("lib/analytics-client.ts", root), "utf8"),
    readFile(new URL("app/api/analytics/event/route.ts", root), "utf8"),
    readFile(new URL("app/api/analytics/summary/route.ts", root), "utf8"),
    readFile(new URL("components/VisitAnalyticsPanel.tsx", root), "utf8"),
    readFile(new URL("public/sigatm/app.js", root), "utf8"),
  ]);
  assert.match(client, /instagram/);
  assert.match(client, /vetconverAdminBrowser/);
  assert.match(eventRoute, /analyticsEventsDaily/);
  assert.match(summary, /analyticsSourcesDaily/);
  assert.match(panel, /Qué hacen los visitantes/);
  assert.match(panel, /De dónde llegan/);
  assert.match(sigatm, /spreadsheet_downloaded/);
  assert.doesNotMatch(eventRoute, /const \{ event, visitorId, (email|name|identifier)/);
  assert.match(eventRoute, /Origen inválido/);
});

test("normaliza la coma decimal antes de generar resultados numéricos de laboratorio", async () => {
  const laboratory = await readFile(new URL("public/laboratory/app.js", root), "utf8");
  assert.match(laboratory, /function parseResultNumber\(value\)/);
  assert.match(laboratory, /replace\(",","\."\)/);
  assert.match(laboratory, /Number\.isFinite\(parsed\)/);
  assert.match(laboratory, /x\.resultadoNumero=parseResultNumber\(r\.resultNumber\)/);
  assert.doesNotMatch(laboratory, /x\.resultadoNumero=Number\(r\.resultNumber\)/);
});

test("asigna la unidad correcta solamente a resultados numéricos de ELISA y FPA", async () => {
  const laboratory = await readFile(new URL("public/laboratory/app.js", root), "utf8");
  assert.match(laboratory, /function resultUnitCode\(config\)\{const technique=norm\(config\?\.technique\);if\(technique\.includes\("ELISA"\)\)return 41;if\(technique\.includes\("FPA"\)\)return 121;return null\}/);
  assert.match(laboratory, /x\.resultadoNumero=parseResultNumber\(r\.resultNumber\);if\(unitCode\)x\.codigoUnidadDeMedida=unitCode/);
  assert.doesNotMatch(laboratory, /codigoUnidadDeMedida:41/);
  assert.doesNotMatch(laboratory, /codigoUnidadDeMedida:121/);
});

test("completa las confirmatorias no realizadas solo al generar el JSON", async () => {
  const laboratory = await readFile(new URL("public/laboratory/app.js", root), "utf8");
  assert.match(laboratory, /function confirmatoryJsonRows\(rows\)/);
  assert.match(laboratory, /return match\|\|\{notAnalyzed:true,identifier:sample\.identifier\|\|sample\.tube\|\|"S\/N",categoryCode:sample\.categoryCode\}/);
  assert.match(laboratory, /if\(r\.notAnalyzed\)return\{codigoResultadoLetra:181,identificacion:r\.identifier\|\|r\.tube\|\|"S\/N",codigoDeCategoria:Number\(r\.categoryCode\)\}/);
  assert.match(laboratory, /makeAnalysis\(confirmatory\.technique,confirmatoryJsonRows\(confirmatory\.rows\)\)/);
  assert.match(laboratory, /confirmatory\.rows\.map\(\(r,i\)=>\(\{r,i\}\)\)/);
});
