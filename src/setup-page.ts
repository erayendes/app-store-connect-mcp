/**
 * The page `setup --web` serves. One self-contained document: no external
 * script, font or stylesheet, so it works offline and loads nothing the CSP
 * would have to allow. The token arrives in the URL and is moved into memory
 * and out of the address bar on load.
 *
 * Needs come first: what the user picks decides which key role to create and
 * which extra values to look up, so they are told before they make the key,
 * not after.
 *
 * Built from the Kortext design system (setup-tokens.ts): its tokens, its
 * buttons, inputs and drawn checkbox. The page adds layout only — no colour,
 * size or radius of its own.
 */
import { DESIGN_TOKENS } from './setup-tokens.js';
import { PACKAGE } from './clients.js';

export const SETUP_PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Heimdall setup</title>
<style>
${DESIGN_TOKENS}

/* ---------- the setup page: layout only, every value a token ---------- */
.layout { max-width: 760px; margin: 0 auto; }
main { padding: var(--sp-6) var(--sp-4); display: grid; gap: var(--sp-4); }
header { display: flex; align-items: center; gap: var(--sp-3); flex-wrap: wrap; }
h1 { font-size: var(--fs-title); font-weight: 600; margin: 0; flex: 1; }
.note { margin: 0; padding: var(--sp-3) var(--sp-4); border-radius: var(--r-md); font-size: var(--fs-ui);
  color: var(--fg); background: var(--amber-bg); border: 1px solid var(--amber-border); }
.dry { font-size: var(--fs-ui); color: var(--amber); background: var(--amber-bg); border: 1px solid var(--amber-border);
  border-radius: var(--r-pill); padding: 0 var(--sp-2); }
section { background: var(--bg-subtle); border: 1px solid var(--border); border-radius: var(--r-lg); padding: var(--sp-5); }
section.locked { opacity: .5; pointer-events: none; }
h2 { font-size: var(--fs-heading); font-weight: 600; margin: 0 0 var(--sp-1); display: flex; gap: var(--sp-2); align-items: baseline; }
h2 .n { font-family: var(--font-mono); font-size: var(--fs-label); color: var(--fg-muted); font-weight: 500; }
h2 .n.done { color: var(--green); }
.lead { margin: 0 0 var(--sp-4); color: var(--fg-secondary); }
.eyebrow { font-family: var(--font-mono); font-size: var(--fs-micro); color: var(--fg-muted); text-transform: uppercase; letter-spacing: .04em; margin: 0 0 var(--sp-2); }

.list { border-top: 1px solid var(--border); }
.info-pill { font-size: var(--fs-micro); font-weight: 500; color: var(--blue); background: var(--blue-bg); border: 1px solid var(--blue-border);
  border-radius: var(--r-pill); padding: 0 var(--sp-2); white-space: nowrap; }
.pills { display: inline-flex; gap: var(--sp-1); margin-left: var(--sp-2); vertical-align: 1px; }
.parts-head { font-size: var(--fs-ui); font-weight: 500; color: var(--fg-secondary); margin: 0 0 var(--sp-1); }
.item { border-bottom: 1px solid var(--border); }
.item:last-child { border-bottom: 0; }
.item-head { display: flex; gap: var(--sp-3); align-items: flex-start; padding: var(--sp-2) var(--sp-2); cursor: pointer;
  border-radius: var(--r-sm); transition: background var(--speed) var(--ease); }
.item-head:hover { background: var(--bg-hover); }
.item-text { flex: 1; min-width: 0; }
.item .title { font-weight: 500; }
.item .plain { font-weight: 400; color: var(--fg-secondary); }
.item .does { font-size: var(--fs-ui); color: var(--fg-muted); }
.item .meta { font-family: var(--font-mono); font-size: var(--fs-label); color: var(--fg-muted); white-space: nowrap; margin-top: 2px; }
.item-head .kx-req-check { top: 3px; }
.chev.blank { visibility: hidden; }
.chev { font-family: var(--font-mono); font-size: var(--fs-label); color: var(--fg-muted); width: var(--sp-4); text-align: center; flex: none;
  transition: transform var(--speed) var(--ease); }
.item.open .chev { transform: rotate(90deg); }
.item-body { padding: 0 var(--sp-2) var(--sp-3) calc(16px + var(--sp-3) + var(--sp-2)); display: grid; gap: var(--sp-2); }
.need-pill { font-size: var(--fs-micro); font-weight: 500; color: var(--amber); background: var(--amber-bg); border: 1px solid var(--amber-border);
  border-radius: var(--r-pill); padding: 0 var(--sp-2); white-space: nowrap; }
.parts { display: grid; gap: var(--sp-1); }
.part { display: flex; gap: var(--sp-2); align-items: flex-start; font-size: var(--fs-ui); cursor: pointer; padding: var(--sp-1) 0; }
.part .name { font-family: var(--font-mono); font-size: var(--fs-label); }
.part .count { font-family: var(--font-mono); font-size: var(--fs-label); color: var(--fg-muted); }
.part .h { color: var(--fg-muted); }
.part { margin: 0 calc(-1 * var(--sp-2)); padding: var(--sp-1) var(--sp-2); border-radius: var(--r-sm); transition: background var(--speed) var(--ease); }
.part:hover { background: var(--bg-hover); }
.parts { gap: 0; }
.part { padding: var(--sp-2); }
.part + .part { border-top: 1px solid var(--border); border-radius: 0; }
.saved { border-top: 1px solid var(--border); margin-top: var(--sp-3); padding-top: var(--sp-3); }
.saved .msg { margin: var(--sp-1) 0 var(--sp-2); }
.role-tag { font-size: var(--fs-ui); color: var(--fg-muted); margin-left: var(--sp-2); }

.need { background: var(--bg); border: 1px solid var(--border); border-radius: var(--r-md); padding: var(--sp-3) var(--sp-4); margin-bottom: var(--sp-4); }
.need .role { font-size: var(--fs-doc); }
.need .why { color: var(--fg-muted); font-size: var(--fs-ui); }

ol.help { padding-left: var(--sp-5); color: var(--fg-secondary); }
ol.help li { margin: var(--sp-1) 0; }
textarea.help { color: var(--fg); }
.help + .input, .help + .drop { margin-top: var(--sp-2); }
.field-row { display: flex; justify-content: space-between; align-items: baseline; gap: var(--sp-3); }
.field-row label.field { margin-bottom: var(--sp-1); }
.help-link { background: none; border: 0; padding: 0; cursor: pointer; color: var(--fg-secondary); font: inherit; font-size: var(--fs-ui); font-weight: 500; white-space: nowrap; }
.help-link:hover { color: var(--fg); }
.help { margin: var(--sp-1) 0 0; color: var(--fg-muted); font-size: var(--fs-ui); }

label.field { display: block; margin: var(--sp-3) 0 var(--sp-1); font-size: var(--fs-ui); font-weight: 500; }
label.field .hint { font-weight: 400; color: var(--fg-muted); }
.input { width: 100%; }
textarea.input { height: auto; min-height: 96px; padding: var(--sp-2); font-family: var(--font-mono); font-size: var(--fs-label); resize: vertical; }
.drop { border: 1px dashed var(--border-strong); border-radius: var(--r-md); padding: var(--sp-4); text-align: center;
  color: var(--fg-muted); background: var(--bg); cursor: pointer; font-size: var(--fs-ui); }
.drop:hover, .drop.over { border-color: var(--border-hover); background: var(--bg-hover); }
.drop.has { border-style: solid; color: var(--fg); }
.drop:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--accent-ring); }

.row { display: flex; gap: var(--sp-2); align-items: center; margin-top: var(--sp-3); flex-wrap: wrap; }
.msg { font-size: var(--fs-ui); }
.ok { color: var(--green); } .warn { color: var(--amber); } .bad { color: var(--red); }
.opt { display: flex; gap: var(--sp-3); padding: var(--sp-2) 0; border-top: 1px solid var(--border); align-items: flex-start; cursor: pointer; }
.opt:first-child { border-top: 0; }
.opt .t { font-weight: 500; }
.opt .h { color: var(--fg-muted); font-size: var(--fs-ui); }
.opt input[type=radio] { accent-color: var(--accent); margin: 3px 0 0; flex: none; }
.found { font-size: var(--fs-micro); color: var(--green); margin-left: var(--sp-2); }
.hint { font-size: var(--fs-ui); color: var(--fg-secondary); margin: var(--sp-3) 0 0; white-space: pre-line; }
.hint:empty { display: none; }
.res { list-style: none; padding: 0; margin: var(--sp-3) 0 0; font-family: var(--font-mono); font-size: var(--fs-label); line-height: 1.8; }
.copywrap { position: relative; }
.copywrap pre.out { padding-right: 64px; }
#copy { position: absolute; top: var(--sp-2); right: var(--sp-2); }
.res .ok { color: var(--green); } .res .bad { color: var(--red); }
pre.out { white-space: pre-wrap; background: var(--bg-inset); border: 1px solid var(--border); border-radius: var(--r-md);
  padding: var(--sp-3); font-family: var(--font-mono); font-size: var(--fs-label); margin: var(--sp-3) 0 0; }
a { color: var(--fg); }
.hidden { display: none !important; }
.nav { margin-top: var(--sp-5); }
.pwrap { overflow: hidden; margin-top: var(--sp-2); border: 1px solid var(--border); border-radius: var(--r-md); background: var(--bg); }
.ptable { width: 100%; border-collapse: collapse; font-size: var(--fs-ui); }
.ptable th { background: var(--bg-muted); font-size: var(--fs-label); font-weight: 600; color: var(--fg); text-align: center; padding: var(--sp-1) var(--sp-3); border-bottom: 1px solid var(--border-strong); white-space: nowrap; }
.ptable th:first-child { text-align: left; }
.ptable td { padding: var(--sp-1) var(--sp-3); border-bottom: 1px solid var(--border); text-align: center; }
.ptable td:first-child { text-align: left; }
.ptable tr:last-child td { border-bottom: 0; }
.ptable .path { font-family: var(--font-mono); font-size: var(--fs-micro); color: var(--fg-muted); word-break: break-all; }
.ptable .plat { margin-left: var(--sp-1); vertical-align: 1px; }
.ptable .has { font-size: var(--fs-micro); color: var(--green); margin-left: var(--sp-1); }
.totals { position: sticky; bottom: 0; margin: 0 calc(-1 * var(--sp-4)); padding: var(--sp-3) var(--sp-4);
  background: var(--bg); border-top: 1px solid var(--border); font-size: var(--fs-ui); color: var(--fg-secondary); }
.totals b { color: var(--fg); font-weight: 600; }
.totals .ver { float: right; color: var(--fg-muted); font-family: var(--font-mono); font-size: var(--fs-label); }
</style>
</head>
<body>
<div class="layout">
<main>
  <header>
    <h1>Heimdall setup</h1>
    <span id="dry" class="dry hidden">Dry run — nothing will be saved</span>
    <button class="btn btn-link-primary" id="cancel">Cancel</button>
  </header>
  <p id="desktopNote" class="note hidden"></p>

  <section id="s1">
    <h2><span class="n" id="n1">1/5</span>How do you want to set up Heimdall?</h2>
    <div id="scopes">
      <label class="opt"><input type="radio" name="scope" value="user" checked><div>
        <div class="t">In every project</div>
        <div class="h">Heimdall goes into each AI app’s own settings, so it is there in every project you open, now and later.
          The tools you pick are loaded in every session, wherever you work.</div></div></label>
      <label class="opt"><input type="radio" name="scope" value="project"><div>
        <div class="t">In chosen projects</div>
        <div class="h">Heimdall goes into each project’s own folder, so it appears only there. Commit the files and
          teammates get the same setup; they hold no key.</div></div></label>
    </div>
    <div id="userBox" class="saved">
      <p class="parts-head">Which AI apps should get Heimdall?</p>
      <p class="lead">These are the ones we found on this computer. Untick an app to remove Heimdall from it.</p>
      <div id="clients"><p class="lead">Looking for AI apps on this computer…</p></div>
    </div>
    <div id="projectBox" class="saved hidden">
      <p class="parts-head">Which projects, and in which apps?</p>
      <p class="lead">These are the projects your AI apps have opened. Tick the apps you use each project in.
        Antigravity keeps no list of its projects: add those with Add project.</p>
      <input class="input" type="search" id="filter" placeholder="Filter projects" autocomplete="off" spellcheck="false">
      <div class="pwrap"><table class="ptable" id="ptable"></table></div>
      <div class="row"><button type="button" class="btn btn-secondary" id="browse">+ Add project</button><span id="bmsg" class="msg"></span></div>
      <div id="manual" class="row hidden">
        <input class="input mono" type="text" id="manualPath" placeholder="/full/path/to/project" autocomplete="off" spellcheck="false">
        <button type="button" class="btn btn-secondary" id="addPath">Add</button>
      </div>
    </div>
    <div class="row nav"><button class="btn btn-primary" data-next>Next</button><span class="msg" data-why></span></div>
  </section>

  <section id="s2" class="hidden">
    <h2><span class="n" id="n2">2/5</span>What do you want Heimdall to help with?</h2>
    <p class="lead">Pick only what you use. Every extra tool is more for the AI to read, so a short list makes it
      faster. What you set up before is already picked.</p>
    <div id="rows" class="list"><p class="lead">Loading…</p></div>
    <div class="row nav"><button class="btn btn-secondary" data-back>Back</button><button class="btn btn-primary" data-next>Next</button><span class="msg" data-why></span></div>
  </section>

  <section id="s3" class="hidden">
    <h2><span class="n" id="n3">3/5</span>Your App Store Connect key</h2>
    <div class="need">
      <div id="need"></div>
      <button type="button" class="btn btn-link-primary" id="adminHelp">I don’t have an API key / I am not an Admin</button>
      <div id="reuseBox" class="saved hidden">
        <div>Using your saved key: <span class="mono" id="savedKey"></span><span id="savedRole" class="role-tag"></span></div>
        <p id="reuseMsg" class="msg"></p>
        <div class="row" style="margin-top:0">
          <button class="btn btn-link-primary" id="reuseNo">Use a new key instead</button>
        </div>
      </div>
      <div id="keyBox" class="saved hidden">
        <div class="field-row">
          <label class="field" for="keyId">Key ID</label>
          <button type="button" class="help-link" data-help="how">How do I create a key?</button>
        </div>
        <ol class="help hidden" id="how">
          <li>Open <a id="keysLink" target="_blank" rel="noreferrer">App Store Connect → Users and Access → Integrations</a>
            Only the Account Holder or an Admin can create keys; if that isn't you, ask one of them
            for a key with the <b class="roleName"></b> role.</li>
          <li>Copy the <b>Issuer ID</b> from the top of the page.</li>
          <li>Click <b>+</b>, name the key (say, "Heimdall") and give it the <b class="roleName"></b> role.</li>
          <li>Copy its <b>Key ID</b> from the list, then click <b>Download</b> for the <b>.p8</b> file.
            Apple lets you download it only once, so keep it somewhere safe.</li>
        </ol>
        <input class="input mono" type="text" id="keyId" placeholder="ABC123XYZ9" autocomplete="off" spellcheck="false">
        <label class="field" for="issuerId">Issuer ID</label>
        <input class="input mono" type="text" id="issuerId" placeholder="57246e4f-1a2b-4c3d-9e8f-0123456789ab" autocomplete="off" spellcheck="false">
        <div class="field-row">
          <label class="field">Key file (.p8) <span class="hint">— it stays on this computer</span></label>
          <button type="button" class="help-link" data-help="pem">Paste it instead</button>
        </div>
        <textarea class="input help hidden" id="pem" placeholder="Only if you can't use the file: -----BEGIN PRIVATE KEY-----" spellcheck="false"></textarea>
        <div class="drop" id="drop" tabindex="0">Drop the .p8 file here, or click to choose it</div>
        <input type="file" id="file" accept=".p8" class="hidden">
        <div class="row"><button class="btn btn-secondary" id="verify">Check with Apple</button><button class="btn btn-link-primary hidden" id="backToSaved">Use the saved key instead</button><span id="vmsg" class="msg"></span></div>
        <p id="fitMsg" class="msg"></p>
      </div>
    </div>

    <div id="vendorBox" class="hidden">
      <div class="field-row">
        <label class="field" for="vendor">Vendor number <span class="hint">— for sales and finance reports</span></label>
        <button type="button" class="help-link" data-help="vendorHelp">Where do I find it?</button>
      </div>
      <p class="help hidden" id="vendorHelp">
        In App Store Connect, open <a href="https://appstoreconnect.apple.com/itc/payments_and_financial_reports" target="_blank" rel="noreferrer">Payments and Financial Reports</a>.
        It is in the top left, under your company name. You can leave it empty and add it later.
      </p>
      <input class="input mono" type="text" id="vendor" placeholder="85012345" autocomplete="off" spellcheck="false">
      <p class="help hidden" id="vendorAdmin">The very first request for a new report type needs an Admin key, once.</p>
    </div>

    <div id="brandBox" class="hidden">
      <label class="field" for="brandVoice">Review replies: brand voice <span class="hint">— optional, e.g. friendly, short</span></label>
      <input class="input" type="text" id="brandVoice" autocomplete="off">
      <label class="field" for="brandBanned">Phrases a reply must never use <span class="hint">— optional, comma-separated</span></label>
      <input class="input" type="text" id="brandBanned" autocomplete="off">
      <label class="field" for="brandUrl">Support URL <span class="hint">— optional, where replies point customers</span></label>
      <input class="input" type="url" id="brandUrl" placeholder="https://example.com/support" autocomplete="off" spellcheck="false">
    </div>
    <label class="field">How careful should Heimdall be with changes?</label>
    <div id="modes"></div>
    <div class="row nav"><button class="btn btn-secondary" data-back>Back</button><button class="btn btn-primary" data-next>Next</button><span class="msg" data-why></span></div>
  </section>

  <section id="s4" class="hidden">
    <h2><span class="n" id="n4">4/5</span>Check before installing</h2>
    <p class="lead">This is everything Install will change. Nothing has been written yet.</p>
    <ul id="planList" class="res"></ul>
    <p id="plan" class="hint"></p>
    <p id="notes" class="hint"></p>
    <div class="row nav">
      <button class="btn btn-secondary" data-back>Back</button>
      <button class="btn btn-primary" id="apply" disabled>Install</button>
    </div>
  </section>

  <section id="s5" class="hidden">
    <h2><span class="n" id="n5">5/5</span>Installed</h2>
    <ul id="res" class="res"></ul>
    <div class="copywrap">
      <pre id="out" class="out hidden"></pre>
      <button class="btn btn-link-primary hidden" id="copy">Copy</button>
    </div>
    <p id="bye" class="hint">All set. You can close this tab.</p>
  </section>
  <div class="totals hidden" id="totals" aria-live="polite"></div>
</main>
</div>
<script>
(function () {
  var token = new URLSearchParams(location.search).get('t') || '';
  history.replaceState(null, '', '/');
  var $ = function (id) { return document.getElementById(id); };
  var state, boxes = {}, pem = '', reuse = false, keyReady = false, finished = false, applying = false, role = '', step = 1;

  function call(name, body) {
    return fetch('/api/' + name, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-setup-token': token },
      body: JSON.stringify(body || {})
    }).catch(function () {
      // Only a server that is gone fails here: it closes after the setup, or after 30 minutes without use.
      throw new Error('This setup page has closed. It closes when setup is done, or after 30 minutes without use. ' +
        'To start again, run ' + ((state && state.setupCommand) || 'npx -y ${PACKAGE} setup') + ' in your terminal.');
    }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || r.statusText); return j; });
    });
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function check() { var b = el('input', 'kx-req-check'); b.type = 'checkbox'; return b; }
  function mark(n) { $('n' + n).classList.add('done'); $('n' + n).textContent = '✓'; }
  function setMsg(id, text, kind) { var m = $(id); m.textContent = text; m.className = 'msg ' + (kind || ''); }
  /**
   * The plan follows the picks: any change in steps 1–3 re-reads it, after a
   * short pause so a run of clicks costs one request, and a slow answer to an
   * older selection never overwrites a newer one.
   */
  var planTimer = 0, planSeq = 0;
  function invalidatePlan() {
    // Once Apply is pressed the plan is settled, and the server closes when it
    // is done: a refresh then would only report that it is gone.
    if (applying || finished) return;
    $('apply').disabled = true;
    clearTimeout(planTimer);
    planSeq++; // an answer already on its way is for a selection that no longer stands
    $('notes').textContent = '';
    // Say why Apply is off rather than leave a dead button.
    if (!keyReady || step !== 4) return;
    planTimer = setTimeout(refreshPlan, 250);
  }
  function vendorChanged() {
    var v = $('vendor').value.trim();
    return v !== '' && !(state.existing && state.existing.vendorNumber === v);
  }
  function mode() { var m = document.querySelector('#modes input:checked'); return m ? m.value : 'strong'; }
  function brandShown() { return !$('brandBox').classList.contains('hidden'); }
  function brand() { return { voice: $('brandVoice').value.trim(), banned: $('brandBanned').value.trim(), url: $('brandUrl').value.trim() }; }
  /** Anything beyond the key that Apply would save. */
  function extrasChanged() {
    var e = state.existing || {}, b = e.reviewsBrand || {}, now = brand();
    return vendorChanged() || mode() !== (e.writeMode || 'strong') ||
      (brandShown() && (now.voice !== (b.voice || '') || now.banned !== (b.bannedPhrases || []).join(', ') || now.url !== (b.supportUrl || '')));
  }
  function say(text) { $('plan').textContent = text; }
  function refreshPlan() {
    var sel = selection(), seq = ++planSeq;
    // Nothing picked would unregister every profile: that is an uninstall, not a setup.
    var why = whyNot(1) || whyNot(2);
    if (why) { say(why); return; }
    $('planList').innerHTML = ''; say('Working out what will change…');
    call('plan', sel).then(function (r) {
      if (seq !== planSeq || applying || finished) return;
      showPlan(r.plan);
      // What Apply cannot do, said before it is pressed: the result only
      // reports what was tried.
      var notes = r.notes.slice();
      r.plan.forEach(function (p) {
        p.coreWithheld.forEach(function (why) { notes.push('⚠️ ' + where(p) + ': ASC-Core will not be added — ' + why); });
      });
      $('notes').textContent = notes.join('\\n');
      // Only say something when Apply has nothing to do.
      say(r.plan.some(function (p) { return p.add.length || p.remove.length || p.rewrites.length || p.deadDeleted.length; })
        ? '' : reuse && !extrasChanged()
          ? 'No changes — your apps already match this selection.'
          : 'Your apps already match this selection. Apply saves your key details.');
      // Nothing to change and nothing new to save: Apply would do nothing.
      $('apply').disabled = reuse && !extrasChanged() && !r.plan.some(function (p) {
        return p.add.length || p.remove.length || p.rewrites.length || p.deadDeleted.length;
      });
    }).catch(function (e) { if (seq === planSeq && !applying && !finished) say(e.message); });
  }

  function where(p) { return p.project ? p.project + ' · ' + p.client : p.client; }
  /** One line per app (and project): what Install adds, removes or rewrites there. */
  function showPlan(plan) {
    var list = $('planList'); list.innerHTML = '';
    plan.forEach(function (p) {
      var bits = [];
      if (p.add.length) bits.push('adds ' + p.add.join(', '));
      if (p.remove.length) bits.push('removes ' + p.remove.join(', '));
      if (p.rewrites.length) bits.push('updates ' + p.rewrites.join(', '));
      if (p.deadDeleted.length) bits.push('deletes the outdated ' + p.deadDeleted.join(', '));
      if (!bits.length) return;
      list.appendChild(el('li', '', where(p) + ': ' + bits.join('; ')));
    });
  }

  /* ---- the steps: one on screen at a time ------------------------------- */

  function scope() { return document.querySelector('input[name=scope]:checked').value; }
  /** Why a step cannot be left yet, or '' when it can. */
  function whyNot(n) {
    if (n === 1) {
      if (scope() === 'user') return selection().clients.length ? '' : 'Tick at least one app.';
      return projects().some(function (p) { return p.apps.size; }) ? '' : 'Tick at least one app for a project, or add one with Add project.';
    }
    if (n === 2) return leaves().length ? '' : 'Pick at least one thing Heimdall should help with.';
    if (n === 3) return keyReady ? '' : 'Add your key and check it with Apple first.';
    return '';
  }
  function go(n) {
    step = n;
    for (var i = 1; i <= 5; i++) $('s' + i).classList.toggle('hidden', i !== n);
    $('totals').classList.toggle('hidden', n !== 2);
    window.scrollTo(0, 0);
    if (n === 4) { $('apply').disabled = true; invalidatePlan(); }
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-next]'), function (b) {
    b.onclick = function () {
      var why = whyNot(step), msg = b.parentNode.querySelector('[data-why]');
      msg.textContent = why; msg.className = 'msg ' + (why ? 'warn' : '');
      if (why) return;
      mark(step); go(step + 1);
    };
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-back]'), function (b) {
    b.onclick = function () { go(step - 1); };
  });

  /* ---- step 1: where -------------------------------------------------- */

  function projects() { return state.projects; }
  /** The project table: a row per project, a column per app that can hold a project file. */
  function renderProjects() {
    var table = $('ptable'), q = $('filter').value.trim().toLowerCase(); table.innerHTML = '';
    var head = el('tr'); head.appendChild(el('th', '', 'Project'));
    state.projectApps.forEach(function (a) { head.appendChild(el('th', '', a.label)); });
    table.appendChild(head);
    // A project is picked by ticking an app for it; picked ones stay in view whatever the filter says.
    var shown = projects().filter(function (p) { return p.apps.size || !q || p.path.toLowerCase().indexOf(q) !== -1; });
    shown.forEach(function (p) {
      var tr = el('tr'), td = el('td'), name = el('div', '', p.name);
      p.platforms.forEach(function (x) { name.appendChild(el('span', 'info-pill plat', x)); });
      if (p.installed.length) name.appendChild(el('span', 'has', 'has Heimdall'));
      td.appendChild(name); td.appendChild(el('div', 'path', p.path)); tr.appendChild(td);
      state.projectApps.forEach(function (a) {
        var cell = el('td'), cb = check();
        cb.checked = p.apps.has(a.id); cb.setAttribute('aria-label', p.name + ' in ' + a.label);
        cb.onchange = function () { if (cb.checked) p.apps.add(a.id); else p.apps.delete(a.id); invalidatePlan(); };
        cell.appendChild(cb); tr.appendChild(cell);
      });
      table.appendChild(tr);
    });
    if (!shown.length) {
      var empty = el('tr'), cell = el('td', '', q ? 'No project matches.' : 'No projects found. Add one with Add project.');
      cell.colSpan = state.projectApps.length + 1; empty.appendChild(cell); table.appendChild(empty);
    }
  }
  /** Adds a folder to the top of the table, in every app until you untick some. */
  function addProject(path, name, installed, platforms) {
    var p = projects().filter(function (x) { return x.path === path; })[0];
    if (!p) {
      p = { path: path, name: name || path.split('/').filter(Boolean).pop() || path, clients: [], installed: installed || [], platforms: platforms || [], apps: new Set(installed || []) };
      state.projects.unshift(p);
    }
    if (!p.apps.size) state.projectApps.forEach(function (a) { p.apps.add(a.id); });
    $('filter').value = ''; renderProjects(); invalidatePlan();
  }
  function showScope() {
    var project = scope() === 'project';
    $('userBox').classList.toggle('hidden', project);
    $('projectBox').classList.toggle('hidden', !project);
    // Claude Desktop has no project file, so what it says matters only for every-project setup.
    $('desktopNote').classList.toggle('hidden', project || !$('desktopNote').textContent);
    invalidatePlan();
  }

  /* ---- step 2: needs ---------------------------------------------------- */

  function children(i) { return state.rows.filter(function (r) { return r.parent === i; }); }
  /** The rows that end up registered: a profile without parts, or the ticked parts of a ticked profile. */
  function leaves() {
    var out = [];
    state.rows.forEach(function (r) {
      if (r.parent !== null || !boxes[r.index].checked) return;
      var parts = children(r.index);
      if (!parts.length) out.push(r);
      parts.forEach(function (c) { if (boxes[c.index].checked) out.push(c); });
    });
    return out;
  }

  function size(r) { return r.tools + ' tools · ~' + r.ktokens + 'k tokens'; }
  /** What a choice asks for beyond the key: amber for the role, blue for a value to look up. */
  function pills(r) {
    var wrap = el('span', 'pills');
    if (r.roles.length === 1) wrap.appendChild(el('span', 'need-pill', 'Admin key'));
    if (r.vendor && r.parent === null) wrap.appendChild(el('span', 'info-pill', 'Vendor no.'));
    return wrap.childNodes.length ? wrap : null;
  }

  function renderRows() {
    var wrap = $('rows'); wrap.innerHTML = '';
    var picked = new Set(state.preselected);
    state.rows.filter(function (r) { return r.parent === null; }).forEach(function (r) {
      var parts = children(r.index);
      var item = el('div', 'item');
      var head = el('div', 'item-head');
      var box = check(); box.checked = picked.has(r.index); box.value = r.index;
      boxes[r.index] = box;
      var text = el('div', 'item-text');
      var title = el('div', 'title', r.title || r.name);
      // Only when it says something the name does not: "App Clips (App Clips)" would be noise.
      if (r.plain && r.plain !== r.title) title.appendChild(el('span', 'plain', ' (' + r.plain + ')'));
      var p = pills(r); if (p) title.appendChild(p);
      text.appendChild(title);
      text.appendChild(el('div', 'does', r.does || r.hint));
      head.appendChild(box); head.appendChild(text);
      head.appendChild(el('span', 'meta', size(r)));
      // Only a profile with parts opens; the others have nothing more to show.
      var chev = el('span', 'chev' + (parts.length ? '' : ' blank'), '›');
      head.appendChild(chev);
      item.appendChild(head);

      var body = null;
      function setOpen(open) {
        if (!body) return;
        item.classList.toggle('open', open);
        body.classList.toggle('hidden', !open);
      }
      if (parts.length) {
        body = el('div', 'item-body hidden');
        var list = el('div', 'parts');
        list.appendChild(el('p', 'parts-head', 'Parts of ' + (r.title || r.name) + ' — untick what you don\u2019t need'));
        parts.forEach(function (c) {
          var line = el('label', 'part');
          var cb = check(); cb.value = c.index;
          cb.checked = picked.has(c.index);
          boxes[c.index] = cb;
          var txt = el('div');
          var t = el('div'); t.appendChild(el('span', 'name', c.name));
          t.appendChild(document.createTextNode(' '));
          t.appendChild(el('span', 'count', size(c)));
          var cp = pills(c); if (cp) t.appendChild(cp);
          txt.appendChild(t); txt.appendChild(el('div', 'h', c.does || c.hint.replace(/^~[0-9]+k · /, '')));
          line.appendChild(cb); line.appendChild(txt); list.appendChild(line);
          cb.addEventListener('change', function () {
            // Ticking a part picks its profile; unticking the last one drops it.
            if (cb.checked) box.checked = true;
            else if (!parts.some(function (q) { return boxes[q.index].checked; })) { box.checked = false; setOpen(false); }
            update();
          });
        });
        body.appendChild(list);
        item.appendChild(body);
        if (box.checked) setOpen(true);
      }

      head.addEventListener('click', function (e) {
        if (e.target === box) return;
        if (body) setOpen(!item.classList.contains('open'));
        else { box.checked = !box.checked; update(); }
      });
      box.addEventListener('change', function () {
        parts.forEach(function (c) { boxes[c.index].checked = box.checked; });
        // Picking a profile opens its parts at once; dropping it folds them away.
        setOpen(box.checked);
        update();
      });
      wrap.appendChild(item);
    });
    update();
  }

  /** What the picks cost the AI, summed: every tool is something it reads on each request. */
  function showTotals(picked) {
    var t = $('totals'); t.innerHTML = '';
    if (!picked.length) { t.textContent = 'Nothing picked yet.'; t.appendChild(el('span', 'ver', state.version)); return; }
    var tools = 0, k = 0;
    picked.forEach(function (r) { tools += r.tools; k += r.ktokens; });
    t.appendChild(document.createTextNode('Picked: '));
    t.appendChild(el('b', '', tools + ' tools'));
    t.appendChild(document.createTextNode(' · about ' + k + 'k tokens for the AI to read'));
    t.appendChild(el('span', 'ver', state.version));
  }

  /* ---- step 2: what the key must be, worked out from step 1 -------------- */

  function update() {
    var picked = leaves();
    showTotals(picked);
    var need = $('need'); need.innerHTML = '';
    if (!picked.length) {
      need.appendChild(el('div', 'why', 'Pick at least one thing above, and we will tell you what kind of key to create.'));
      role = '';
    } else {
      var allowed = state.narrowFirst.filter(function (name) { return picked.every(function (r) { return r.roles.indexOf(name) !== -1; }); });
      role = allowed[0] || 'Admin';
      need.appendChild(el('p', 'eyebrow', 'For what you picked'));
      var line = el('div', 'role'); line.appendChild(document.createTextNode('You need a key with the '));
      line.appendChild(el('b', '', role)); line.appendChild(document.createTextNode(' role.'));
      need.appendChild(line);
      var forcing = picked.filter(function (r) { return r.roles.length === 1; }).map(function (r) {
        if (r.title) return r.title;
        var parent = state.rows[r.parent];
        return (parent.title || parent.name) + ' (' + r.name + ')';
      });
      var why = role === 'Admin'
        ? (forcing.length ? 'Because you picked ' + forcing.join(', ') + ', which only Admin can manage.'
                          : 'A key has one role, and no narrower role covers all of these together.')
        : 'That is the narrowest role that covers everything you picked. Narrower is safer.';
      need.appendChild(el('div', 'why', why));
    }
    Array.prototype.forEach.call(document.querySelectorAll('.roleName'), function (n) { n.textContent = role || 'right'; });
    $('vendorBox').classList.toggle('hidden', !picked.some(function (r) { return r.vendor; }));
    $('brandBox').classList.toggle('hidden', !picked.some(function (r) { return r.brand; }));
    $('vendorAdmin').classList.toggle('hidden', role === 'Admin');
    showFit();
    invalidatePlan();
  }

  /**
   * Whether a key is Admin is the one thing about its role Apple will tell us
   * (only Admin can list team members); the finer role it will not. So the
   * page compares that one fact with what the picks need.
   */
  var savedAdmin = null, newAdmin = null;
  function fit(admin) {
    if (!role || admin === null) return ['', ''];
    if (admin === true) {
      return role === 'Admin'
        ? ['✓ It is an Admin key, which is what you need.', 'ok']
        : ['It is an Admin key, so it can do more than you picked. It will work; a key with the ' + role + ' role would be safer.', 'warn'];
    }
    return role === 'Admin'
      ? ["It isn't an Admin key, so the parts marked “Admin key” won't work. Create an Admin key, or untick them.", 'warn']
      : ["It isn't an Admin key. It will work if its role is " + role + ' or one that covers it.', ''];
  }
  function showFit() {
    var a = fit(savedAdmin); setMsg('reuseMsg', a[0], a[1]);
    if (keyReady && !reuse) { var b = fit(newAdmin); setMsg('fitMsg', b[0], b[1]); }
  }
  function checkAdmin(saved) {
    call('admin', { reuse: saved }).then(function (r) {
      if (saved) {
        savedAdmin = r.admin;
        $('savedRole').textContent = r.admin === true ? '· Admin role' : r.admin === false ? '· not Admin' : state.dryRun ? '· role not checked in a dry run' : '';
      } else newAdmin = r.admin;
      showFit();
    });
  }

  function keyDone() {
    keyReady = true;
    if (!reuse) checkAdmin(false);
    showFit();
    invalidatePlan();
  }

  /* ---- step 4: review ------------------------------------------------- */

  function selection() {
    var clients = Array.prototype.map.call(document.querySelectorAll('#clients input:checked'), function (b) { return b.value; });
    var picked = [];
    state.rows.forEach(function (r) { if (boxes[r.index] && boxes[r.index].checked) picked.push(r.index); });
    var chosen = state.projects.filter(function (p) { return p.apps.size; }).map(function (p) {
      return { path: p.path, clients: state.projectApps.filter(function (a) { return p.apps.has(a.id); }).map(function (a) { return a.id; }) };
    });
    return { scope: scope(), clients: clients, picked: picked, projects: chosen };
  }

  function option(container, value, title, hint, checked, found) {
    var row = el('label', 'opt');
    var box = check(); box.value = value; box.checked = checked;
    var text = el('div'); var t = el('div', 't', title);
    if (found) t.appendChild(el('span', 'found', 'found'));
    text.appendChild(t); if (hint) text.appendChild(el('div', 'h', hint));
    row.appendChild(box); row.appendChild(text); container.appendChild(row);
  }

  function readFile(file) {
    var reader = new FileReader();
    reader.onload = function () {
      pem = String(reader.result || '').trim();
      var d = $('drop');
      if (pem.indexOf('PRIVATE KEY') === -1) { d.className = 'drop'; d.textContent = file.name + " doesn't look like a .p8 key. Try another file."; pem = ''; return; }
      d.className = 'drop has'; d.textContent = '✓ ' + file.name;
    };
    reader.readAsText(file);
  }

  call('state').then(function (s) {
    state = s;
    if (s.dryRun) $('dry').classList.remove('hidden');
    var notes = {
      open: '⚠️ Claude Desktop is open. It writes its own settings back while it runs, so the change would not reach it. Quit Claude Desktop (⌘Q) before you press Apply.',
      inside: '⚠️ This setup is running inside Claude Desktop, so Claude Desktop itself can\u2019t be updated from here. Your other AI apps can. To include Claude Desktop: quit it, open Terminal and run ' + s.setupCommand + '.'
    };
    if (notes[s.desktop]) { $('desktopNote').textContent = notes[s.desktop]; $('desktopNote').classList.remove('hidden'); }
    $('keysLink').href = s.keysUrl;
    if (s.existing) {
      // A saved key is the answer unless the user says otherwise, as in the terminal's [Y/n].
      $('savedKey').textContent = s.existing.keyId; $('reuseBox').classList.remove('hidden');
      $('vendor').value = s.existing.vendorNumber || '';
      var b = s.existing.reviewsBrand || {};
      $('brandVoice').value = b.voice || ''; $('brandBanned').value = (b.bannedPhrases || []).join(', '); $('brandUrl').value = b.supportUrl || '';
      checkAdmin(true);
      reuse = true;
    }
    else { $('keyBox').classList.remove('hidden'); $('how').classList.remove('hidden'); }
    $('clients').innerHTML = '';
    // Apps not found stay folded away: they are rarely the answer, and a list
    // of unticked rows reads as more to decide.
    var missing = s.clients.filter(function (c) { return !c.present; });
    s.clients.forEach(function (c) { if (c.present) option($('clients'), c.id, c.label, '', true, true); });
    if (missing.length) {
      var more = el('div', 'hidden'); more.id = 'moreClients';
      missing.forEach(function (c) { option(more, c.id, c.label, c.hint, false, false); });
      var label = 'Don\u2019t see your app? Show ' + missing.length + ' more';
      var toggle = el('button', 'help-link', label);
      toggle.type = 'button'; toggle.style.marginTop = 'var(--sp-2)';
      toggle.onclick = function () {
        var open = more.classList.toggle('hidden') === false;
        toggle.textContent = open ? 'Show fewer' : label;
      };
      $('clients').appendChild(toggle); $('clients').appendChild(more);
    }
    $('clients').addEventListener('change', invalidatePlan);
    // A project that has Heimdall starts ticked in the apps it has it in, at the top; then the apps, which are what
    // App Store Connect is for; the others start empty, below.
    s.projects.forEach(function (p) { p.apps = new Set(p.installed); });
    s.projects.sort(function (a, b) {
      return (b.apps.size ? 1 : 0) - (a.apps.size ? 1 : 0) || (b.platforms.length ? 1 : 0) - (a.platforms.length ? 1 : 0);
    });
    if (s.projects.some(function (p) { return p.apps.size; })) document.querySelector('input[name=scope][value=project]').checked = true;
    renderProjects(); showScope();
    $('scopes').addEventListener('change', showScope);
    $('filter').addEventListener('input', renderProjects);
    $('vendor').addEventListener('input', invalidatePlan);
    var current = (s.existing && s.existing.writeMode) || 'strong';
    s.writeModes.forEach(function (m) {
      var row = el('label', 'opt'), r = el('input');
      r.type = 'radio'; r.name = 'mode'; r.value = m.mode; r.checked = m.mode === current;
      row.appendChild(r); row.appendChild(el('div', 't', m.label + (m.mode === 'strong' ? ' (default)' : '')));
      $('modes').appendChild(row);
    });
    $('modes').addEventListener('change', invalidatePlan);
    ['brandVoice', 'brandBanned', 'brandUrl'].forEach(function (id) { $(id).addEventListener('input', invalidatePlan); });
    renderRows();
    if (reuse) keyDone();
  }).catch(function (e) { document.querySelector('main').textContent = 'This link has expired or is invalid. To start again, run npx -y ${PACKAGE} setup --web in your terminal. (' + e.message + ')'; });

  $('reuseNo').onclick = function () {
    // The saved key is no longer the one: nothing applies until the new one is checked.
    reuse = false; keyReady = false; $('n3').classList.remove('done'); $('n3').textContent = '3/5';
    invalidatePlan();
    $('reuseBox').classList.add('hidden'); $('keyBox').classList.remove('hidden'); $('backToSaved').classList.remove('hidden');
  };
  $('backToSaved').onclick = function () {
    $('keyBox').classList.add('hidden'); $('backToSaved').classList.add('hidden'); $('reuseBox').classList.remove('hidden');
    reuse = true; keyDone();
  };

  Array.prototype.forEach.call(document.querySelectorAll('[data-help]'), function (b) {
    b.onclick = function () { $(b.getAttribute('data-help')).classList.toggle('hidden'); };
  });

  var drop = $('drop');
  drop.onclick = function () { $('file').click(); };
  drop.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('file').click(); } };
  $('file').onchange = function () { if (this.files[0]) readFile(this.files[0]); };
  drop.ondragover = function (e) { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = function () { drop.classList.remove('over'); };
  drop.ondrop = function (e) { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]); };

  var verdicts = {
    ok: ['✓ Apple accepted the key.', 'ok'],
    skipped: ['Dry run: the key was not sent to Apple.', 'warn'],
    unreachable: ["Couldn't reach Apple to check (offline?). You can continue and check later.", 'warn'],
    invalid: ['Apple rejected this key. Check that the Key ID, Issuer ID and file belong to the same key.', 'bad'],
    'bad-key-id': ['A Key ID is 8–12 letters and digits, like ABC123XYZ9.', 'bad'],
    'bad-issuer-id': ['An Issuer ID looks like 57246e4f-1a2b-4c3d-9e8f-0123456789ab.', 'bad'],
    'bad-key-file': ['Add the .p8 key file first.', 'bad']
  };
  $('verify').onclick = function () {
    var btn = this; btn.disabled = true; setMsg('vmsg', 'Checking with Apple…');
    call('verify', { keyId: $('keyId').value, issuerId: $('issuerId').value, pem: pem || $('pem').value })
      .then(function (r) {
        var v = verdicts[r.verdict] || [r.verdict, 'bad']; setMsg('vmsg', v[0], v[1]);
        if (r.verdict === 'ok' || r.verdict === 'unreachable' || r.verdict === 'skipped') {
          ['keyId', 'issuerId', 'pem'].forEach(function (id) { $(id).disabled = true; });
          keyDone();
        } else btn.disabled = false;
      })
      .catch(function (e) { setMsg('vmsg', e.message, 'bad'); btn.disabled = false; });
  };


  $('apply').onclick = function () {
    applying = true; clearTimeout(planTimer); planSeq++;
    this.disabled = true; $('cancel').disabled = true;
    var body = selection();
    body.reuse = reuse; body.vendorNumber = $('vendor').value; body.writeMode = mode();
    if (brandShown()) { var b = brand(); body.brand = true; body.brandVoice = b.voice; body.brandBanned = b.banned; body.brandUrl = b.url; }
    var out = $('out'), res = $('res'); say('Applying…'); out.classList.add('hidden');
    call('apply', body).then(function (r) {
      finished = true; mark(4); mark(5); say(''); go(5);
      // One line per app: ✓ App, or ✗ App: why. Anything else (a dry run, the
      // block for "Other") goes in the box below as it is.
      var rest = [];
      r.lines.forEach(function (l) {
        if (/^[✓✗] /.test(l)) res.appendChild(el('li', l.charAt(0) === '✓' ? 'ok' : 'bad', l));
        else if (l) rest.push(l);
      });
      if (r.next) rest.push(r.next);
      if (r.prompts) rest.push('Try these prompts after restarting your MCP client:\\n' + r.prompts.map(function (p) { return '"' + p + '"'; }).join('\\n'));
      if (rest.length) { out.textContent = rest.join('\\n\\n'); out.classList.remove('hidden'); $('copy').classList.remove('hidden'); }
      $('bye').classList.remove('hidden');
    }).catch(function (e) {
      // Nothing was applied: let the user fix what the message says and try again.
      applying = false; say(e.message); $('apply').disabled = false; $('cancel').disabled = false;
    });
  };

  $('browse').onclick = function () {
    var btn = this; btn.disabled = true; setMsg('bmsg', 'Choose the folder in the window that opened…');
    call('browse').then(function (r) {
      btn.disabled = false; setMsg('bmsg', '');
      if (r.unsupported) { $('manual').classList.remove('hidden'); setMsg('bmsg', 'Type the folder’s full path below.'); return; }
      if (r.path) { addProject(r.path, r.name, r.installed, r.platforms); setMsg('bmsg', '✓ Added ' + r.name + '. Add another, or press Next.', 'ok'); }
    }).catch(function (e) { btn.disabled = false; setMsg('bmsg', e.message, 'bad'); });
  };
  $('addPath').onclick = function () {
    var path = $('manualPath').value.trim();
    if (path) { addProject(path.replace(/\\/+$/, '')); $('manualPath').value = ''; setMsg('bmsg', '✓ Added. Add another, or press Next.', 'ok'); }
  };

  $('copy').onclick = function () {
    var b = this;
    navigator.clipboard.writeText($('out').textContent).then(function () { b.textContent = 'Copied'; });
  };

  $('adminHelp').onclick = function () {
    this.disabled = true;
    call('admin-help', selection()).then(function (r) {
      finished = true;
      var main = document.querySelector('main');
      main.textContent = '';
      main.appendChild(el('h2', '', 'Send this message to your App Store Connect admin'));
      main.appendChild(el('pre', '', r.message));
      var copy = el('button', 'btn btn-secondary', 'Copy message');
      copy.onclick = function () { navigator.clipboard.writeText(r.message).then(function () { copy.textContent = 'Copied'; }); };
      main.appendChild(copy);
      main.appendChild(el('p', '', 'Setup stopped. Nothing was changed. Run setup again when the key is ready.'));
    }).catch(function (e) { say(e.message); $('adminHelp').disabled = false; });
  };

  $('cancel').onclick = function () {
    call('cancel').finally(function () { document.querySelector('main').textContent = 'Setup cancelled. Nothing was changed. To start again, run ' + ((state && state.setupCommand) || 'npx -y ${PACKAGE} setup') + ' --web in your terminal; it prints a new link.'; });
  };
  window.addEventListener('beforeunload', function (e) { if (!finished && state) e.preventDefault(); });
})();
</script>
</body>
</html>
`;
