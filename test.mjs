import assert from "node:assert/strict";
import fs from "node:fs";
import {
  routes,
  benchmarks,
  taskCategories,
  evaluationAreas,
  systems,
  systemCounts,
  articles,
} from "./src/content.js";
assert.equal(Object.keys(routes).length, 36);
assert.equal(systems.length, 18);
assert.deepEqual(systemCounts, { HIS: 12, EMR: 3, LIS: 1, PACS: 1, FHIR: 1 });
const catalog = fs.readFileSync("dist/software/index.html", "utf8");
assert.ok(catalog.includes(`All<span>${systems.length}</span>`));
for (const system of systems) {
  assert.equal(
    system.name,
    system.category + " " + String(system.number).padStart(2, "0"),
  );
  assert.equal(routes["software/" + system.slug], system.name);
  assert.ok(catalog.includes(`href="./software/${system.slug}/"`));
  assert.ok(!Object.hasOwn(system, "tech"));
  const detail = fs.readFileSync(
    "dist/software/" + system.slug + "/index.html",
    "utf8",
  );
  assert.match(detail, /About this category/);
  assert.ok(
    !("features" in system || "summary" in system || "focus" in system),
  );
  assert.doesNotMatch(
    detail,
    /Project scope|Project status|Potential benchmarks|upstream|adapter/i,
  );
}
assert.equal(articles.length, 2);
for (const article of articles) {
  const page = fs.readFileSync(
    "dist/blog/" + article.slug + "/index.html",
    "utf8",
  );
  for (const [title, ...paragraphs] of article.sections) {
    assert.ok(paragraphs.length > 0 && page.includes(title));
    for (const text of paragraphs) assert.ok(page.includes(text));
  }
  for (const [, url] of article.references)
    assert.ok(page.includes(url.replaceAll("&", "&amp;")));
}
assert.equal(benchmarks.length, 4);
assert.deepEqual(
  [0, 1, 2, 3].map((id) => systems.filter((s) => s.status === id).length),
  [2, 1, 12, 3],
);
for (const item of [...systems, ...articles]) {
  for (const id of item.related)
    assert.ok(benchmarks.some((b) => b.slug === id));
}
for (const key of ["symbol", "number", "slug"])
  assert.equal(new Set(systems.map((s) => s[key])).size, systems.length);
const forbidden = /src\/links\.json|git@github/i;
for (const b of benchmarks)
  for (const r of b.results)
    assert.ok(r.version && r.model && r.source && r.metric && r.score != null);
const files = fs.readdirSync("dist", { recursive: true });
assert.ok(
  !files.some((f) =>
    /\.(dcm|dicom|pdf|db|dump|zip|sqlite|csv|xlsx?|png|jpe?g)$/i.test(f),
  ),
);
for (const route of ["", "data/"]) {
  const page = fs.readFileSync("dist/" + route + "index.html", "utf8");
  assert.match(page, /100K\+/);
  assert.match(page, /Estimated cohort size/);
  if (route === "") {
    assert.match(page, /Illustration/);
    assert.match(page, /Scans paired with reports/);
    assert.match(page, /Our data/);
    const links = [...page.matchAll(/aria-controls="(benefit-\d+)"/g)].map(
      (m) => m[1],
    );
    assert.equal(links.length, 8);
    assert.equal(new Set(links).size, 3);
    for (const target of links) assert.ok(page.includes('id="' + target + '"'));
    assert.doesNotMatch(page, /record-matrix|record-film/);
    assert.match(page, /eICU-CRD/);
    assert.ok(page.includes('href="./data/#comparison"'));
  } else assert.doesNotMatch(page, /study-example|Try a synthetic example/);
  assert.doesNotMatch(page, /Desktop\/dashboard|patient_id|relative_path/);
}
const home = fs.readFileSync("dist/index.html", "utf8");
assert.ok(home.includes(`<strong>${systems.length}</strong> systems across`));
for (const [category, count] of Object.entries(systemCounts)) {
  assert.ok(catalog.includes(`${category}<span>${count}</span>`));
  const unit = count === 1 ? "system" : "systems";
  assert.ok(home.includes(`aria-label="${category}, ${count} ${unit}"`));
}
assert.equal(evaluationAreas.length, 4);
assert.equal(home.split('class="bench"').length - 1, 4);
for (const area of evaluationAreas) {
  const route = "benchmarks/" + area.id;
  assert.ok(home.includes('href="./' + route + '/"'));
  const detail = fs.readFileSync("dist/" + route + "/index.html", "utf8");
  assert.ok(
    detail.includes("<h1>" + area.name.replaceAll("&", "&amp;") + "</h1>"),
  );
  assert.match(detail, /Proposed scoring/);
  assert.match(detail, /Planned environment/);
  for (const task of taskCategories)
    assert.equal(
      detail.includes("<small>" + task.label + "</small>"),
      task.area === area.id,
    );
  assert.equal(
    taskCategories.filter((item) => item.area === area.id).length,
    2,
  );
}
for (const b of benchmarks) assert.ok(!home.includes(b.name));
const examplesPage = fs.readFileSync("dist/benchmarks/index.html", "utf8");
const cardMarkup = (page) => page.match(/<a class="bench"[^>]*>[\s\S]*?<\/a>/g);
assert.deepEqual(cardMarkup(examplesPage), cardMarkup(home));
assert.doesNotMatch(
  examplesPage,
  /One booking, four checks|Next step|Synthetic workflow/,
);
assert.equal(
  examplesPage.split('aria-controls="example-outcomes"').length - 1,
  taskCategories.length,
);
const taskSection = examplesPage
  .split('id="examples"')[1]
  .split("</section>")[0];
assert.doesNotMatch(taskSection, /benchmark|\b(?:HIS|FHIR|MCP|EMR)\b/i);
assert.doesNotMatch(taskSection, /Additional charges|Synthetic task|<table/);
assert.match(taskSection, /What counts as a pass/);
for (const item of taskCategories) {
  assert.ok(item.scope && item.goal && item.evidence);
  assert.equal(new Set(item.criteria).size, 3);
  assert.ok(taskSection.includes(item.label));
  assert.doesNotMatch(
    JSON.stringify(item),
    /benchmark|\b(?:HIS|FHIR|MCP|EMR)\b/i,
  );
}
for (const b of benchmarks)
  assert.match(
    fs.readFileSync("dist/benchmarks/" + b.slug + "/index.html", "utf8"),
    /id="scoring"/,
  );
const comparison = fs
  .readFileSync("dist/data/index.html", "utf8")
  .split('id="comparison"')[1]
  .split("</section>")[0];
assert.equal(
  (comparison.match(/aria-controls="coverage-matrix"/g) || []).length,
  8,
);
assert.equal((comparison.match(/aria-pressed="true"/g) || []).length, 1);
assert.match(comparison, /All categories<span>40<\/span>/);
assert.equal((comparison.match(/scope="row"/g) || []).length, 8);
const redirects = files.filter((f) =>
  /^(saas|systems|research)\/.*index\.html$/.test(f),
);
assert.equal(redirects.length, 2 * (systems.length + 1) + articles.length + 1);
assert.equal(
  files.filter((f) => f.endsWith(".html")).length,
  Object.keys(routes).length + redirects.length,
);
assert.equal(routes.software, "Hospital Software");
assert.equal(routes.blog, "Blog");
for (const file of redirects) {
  const to = file
    .replace(/^(saas|systems)/, "software")
    .replace(/^research/, "blog")
    .replace(/\/index.html$/, "");
  assert.ok(Object.hasOwn(routes, to));
  assert.ok(
    fs
      .readFileSync("dist/" + file, "utf8")
      .includes("../".repeat(to.split("/").length) + to + "/"),
  );
}
for (const route of Object.keys(routes)) {
  const html = fs.readFileSync("dist/" + route + "/index.html", "utf8");
  assert.doesNotMatch(html, /Hospital SaaS|HospitalSaaS|HospitalWorld/);
  assert.ok(
    html.includes(
      'href="mailto:rongshengwang@link.cuhk.edu.cn">Contact us</a>',
    ),
  );
  for (const path of ["terms", "website-privacy", "account-privacy"])
    assert.ok(html.includes('href="./' + path + '/"'));
  assert.equal(
    html.split('href="https://github.com/Hospital-World"').length - 1,
    route === "data" ? 3 : 2,
    route,
  );
  assert.doesNotMatch(html, /hospitalLang|[\u4e00-\u9fff]/);
  assert.match(html, /data-theme="dark"/);
  assert.doesNotMatch(
    html,
    /localStorage[.]theme|class="themes"|data-theme="light"/,
  );
  assert.ok(html.includes("<h1") && html.includes("Hospital World"), route);
  for (const [, link] of html.matchAll(/href="\.\/([^"?]*)/g)) {
    const [path, anchor] = link.split("#");
    assert.ok(Object.hasOwn(routes, path.replace(/\/$/, "")), link);
    if (anchor)
      assert.ok(
        fs
          .readFileSync("dist/" + path + "index.html", "utf8")
          .includes('id="' + anchor + '"'),
        link,
      );
  }
}
for (const f of files.filter((f) => /\.(html|js|svg|css)$/.test(f))) {
  assert.doesNotMatch(f, forbidden);
  const text = fs.readFileSync("dist/" + f, "utf8");
  assert.doesNotMatch(text, forbidden);
  assert.doesNotMatch(text, /zavo\.ai/i);
  assert.doesNotMatch(
    text,
    /github\.com\/HospitalSaaS|github\.com\/Hospital-World\/[^"'\s]|\/api\/visit|mailto:(?!rongshengwang@link\.cuhk\.edu\.cn)|\.env\b/i,
  );
}
console.log(
  `Validated ${Object.keys(routes).length} routes, internal links, project statuses and public build`,
);
