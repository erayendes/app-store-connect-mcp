/** Self-contained page served by setup --web. The token stays in memory after load. */
import { DESIGN_TOKENS } from './setup-tokens.js';
import { PACKAGE, SUPPORT_URL } from './clients.js';

export const setupPage = (): string => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Heimdall setup</title>
<style>
${DESIGN_TOKENS}

.layout { max-width: 820px; margin: 0 auto; }
main { padding: var(--sp-6) var(--sp-4); display: grid; gap: var(--sp-4); }
header { display: flex; align-items: center; gap: var(--sp-3); flex-wrap: wrap; }
h1 { font-size: var(--fs-title); font-weight: 600; margin: 0; flex: 1; }
section { background: var(--bg-subtle); border: 1px solid var(--border); border-radius: var(--r-lg); padding: var(--sp-5); min-width: 0; }
h2 { font-size: var(--fs-heading); font-weight: 600; margin: 0 0 var(--sp-1); display: flex; gap: var(--sp-2); align-items: center; }
h2[tabindex="-1"]:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
h2 .n { font-family: var(--font-mono); font-size: var(--fs-label); color: var(--fg-muted); font-weight: 500; white-space: nowrap; }
h2 .n.done { color: var(--green); }
.stepback { display: inline-flex; align-items: center; justify-content: center; min-width: var(--target-min); min-height: var(--target-min); font: inherit; line-height: 1; background: none; border: 0; padding: 0 var(--sp-1); color: var(--fg-muted); cursor: pointer; }
.stepback:hover { color: var(--fg); }
.lead { margin: 0 0 var(--sp-4); color: var(--fg-secondary); }
.eyebrow { font-family: var(--font-mono); font-size: var(--fs-micro); color: var(--fg-muted); text-transform: uppercase; letter-spacing: .04em; margin: 0 0 var(--sp-2); }
.note { margin: 0; padding: var(--sp-3) var(--sp-4); border-radius: var(--r-md); font-size: var(--fs-ui);
  color: var(--fg); background: var(--amber-bg); border: 1px solid var(--amber-border); }
.dry { font-size: var(--fs-ui); color: var(--amber); background: var(--amber-bg); border: 1px solid var(--amber-border);
  border-radius: var(--r-pill); padding: 0 var(--sp-2); }

.row.nav { justify-content: flex-end; margin-top: var(--sp-5); }
.nav-start { display: flex; align-items: center; gap: var(--sp-2); flex: 1; flex-wrap: wrap; }
.nav [data-why] { overflow-wrap: anywhere; }
#pcount { margin-top: var(--sp-2); }
.frow { display: flex; gap: var(--sp-2); align-items: center; flex-wrap: wrap; margin-top: var(--sp-3); }
.frow .input, #manual .input { flex: 1 1 var(--sp-6); }
.platforms { display: flex; gap: var(--sp-1); flex-wrap: wrap; }
.plat, .pf { border-radius: var(--r-pill); padding: 0 var(--sp-2); }
.plat { font-size: var(--fs-micro); font-weight: 500; color: var(--blue); background: var(--blue-bg); border: 1px solid var(--blue-border); }
.pf { font: inherit; font-size: var(--fs-label); padding: var(--sp-1) var(--sp-2); border: 1px solid var(--border-control);
  background: var(--bg); color: var(--fg-secondary); cursor: pointer; }
.pf[aria-pressed=true] { background: var(--blue-bg); border-color: var(--blue-border); color: var(--blue); font-weight: 500; }
.box { background: var(--bg); border: 1px solid var(--border); border-radius: var(--r-md); }
.plist { margin-top: var(--sp-2); }
.pr { display: flex; gap: var(--sp-3); align-items: flex-start; padding: var(--sp-2) var(--sp-3); cursor: pointer; }
.pr + .pr { border-top: 1px solid var(--border); }
.pr:hover, .part:hover { background: var(--bg-hover); }
.pr .top { display: flex; gap: var(--sp-2); align-items: center; flex-wrap: wrap; }
.pr .nm, .prof .t { font-weight: 500; overflow-wrap: anywhere; }
.pr .has { font-size: var(--fs-micro); color: var(--green); }
.pr .platforms { margin-top: var(--sp-1); }
.grow, .prof .pt { flex: 1; min-width: 0; }
.ppath, .papp .path, .approw .path { font-family: var(--font-mono); font-size: var(--fs-micro); color: var(--fg-muted); overflow-wrap: anywhere; }
.empty { padding: var(--sp-4); color: var(--fg-muted); font-size: var(--fs-ui); }

.tabs { display: flex; gap: var(--sp-1); flex-wrap: wrap; border-bottom: 1px solid var(--border); margin: var(--sp-2) 0 var(--sp-3); }
.tab { font: inherit; font-size: var(--fs-ui); background: none; border: 0; border-bottom: 2px solid transparent;
  padding: var(--sp-2) var(--sp-3); color: var(--fg-secondary); cursor: pointer; margin-bottom: -1px; overflow-wrap: anywhere; }
.tab .tc { font-family: var(--font-mono); font-size: var(--fs-micro); font-weight: 400; background: var(--bg-muted);
  border: 1px solid var(--border); border-radius: var(--r-pill); padding: 0 var(--sp-2); margin-left: var(--sp-1); }
.tab[aria-pressed=true] { color: var(--fg); border-bottom-color: var(--fg); font-weight: 500; }
.prof { padding: var(--sp-2) var(--sp-4); }
.prof + .prof { border-top: 1px solid var(--border); }
.prof .ph { display: flex; gap: var(--sp-3); align-items: flex-start; cursor: pointer; }
.prof .plain { font-weight: 400; color: var(--fg-secondary); }
.prof .does, .part .h { color: var(--fg-muted); font-size: var(--fs-ui); }
.prof .meta, .part .name, .part .count { font-family: var(--font-mono); font-size: var(--fs-label); }
.prof .meta, .part .count { color: var(--fg-muted); }
.prof .meta { white-space: nowrap; }
.parts { margin: var(--sp-2) 0 var(--sp-1) calc(var(--sp-4) + var(--sp-3)); }
.part { display: flex; gap: var(--sp-2); align-items: flex-start; padding: var(--sp-2) 0; cursor: pointer; font-size: var(--fs-ui); }
.part + .part { border-top: 1px solid var(--border); }
.need-pill { display: inline-block; margin-left: var(--sp-1); font-size: var(--fs-micro); color: var(--amber);
  background: var(--amber-bg); border: 1px solid var(--amber-border); border-radius: var(--r-pill); padding: 0 var(--sp-2); white-space: nowrap; }
.totals { margin-top: var(--sp-3); font-size: var(--fs-ui); color: var(--fg-secondary); }

.panel, .pgroup, .next { border: 1px solid var(--border); border-radius: var(--r-md); background: var(--bg); padding: var(--sp-3) var(--sp-4); }
.panel { margin-top: var(--sp-5); }
.panel .help { margin: 0 0 var(--sp-1); }
.panel .more-clients { margin-top: var(--sp-2); }
#projectApps { display: flex; gap: 0 var(--sp-5); flex-wrap: wrap; }
#projectApps .opt { border-top: 0; }
.pgroup { margin-top: var(--sp-3); }
.ptitle { font-size: var(--fs-body); font-weight: 600; margin: 0 0 var(--sp-1); display: flex; gap: var(--sp-2); align-items: center; flex-wrap: wrap; overflow-wrap: anywhere; }
.papp, .approw { font-size: var(--fs-ui); color: var(--fg-secondary); }
.papp { margin-top: var(--sp-2); }
.approw { display: flex; gap: var(--sp-2) var(--sp-4); flex-wrap: wrap; margin: var(--sp-1) 0 var(--sp-2); }
.prows { list-style: none; padding: 0; margin: var(--sp-1) 0 0; font-family: var(--font-mono); font-size: var(--fs-label); overflow-wrap: anywhere; }
.prows .sub { padding-left: var(--sp-4); }
.rnote { color: var(--fg-muted); font-size: var(--fs-micro); overflow-wrap: anywhere; }
.same { color: var(--fg-muted); font-size: var(--fs-ui); }
.same:empty, .nav .msg:empty { display: none; }
.next { margin-top: var(--sp-4); }
.next ol, .next ul { margin: var(--sp-1) 0 0; padding-left: var(--sp-5); color: var(--fg-secondary); }
.next li { margin: var(--sp-1) 0; }
.tips li { margin: var(--sp-2) 0; }
.qwrap { display: inline-flex; align-items: center; gap: var(--sp-1); max-width: 100%; margin: var(--sp-1) var(--sp-1) var(--sp-1) 0; vertical-align: middle; }
.copy { display: inline-flex; align-items: center; justify-content: center; min-width: var(--target-min); min-height: var(--target-min); font: inherit; font-size: var(--fs-micro); color: var(--fg-muted); background: none; border: 1px solid var(--border-control); border-radius: var(--r-sm); padding: 0 var(--sp-2); cursor: pointer; }
.copy:hover { color: var(--fg); border-color: var(--accent); }
.q { font-family: var(--font-mono); font-size: var(--fs-label); background: var(--bg-inset); border: 1px solid var(--border);
  border-radius: var(--r-sm); padding: 0 var(--sp-2); overflow-wrap: anywhere; }
.saved { border-top: 1px solid var(--border); margin-top: var(--sp-3); padding-top: var(--sp-3); }
.saved .msg { margin: var(--sp-1) 0 var(--sp-2); }
.saved .reuse-actions { margin-top: 0; }
.role-tag { font-size: var(--fs-ui); color: var(--fg-muted); margin-left: var(--sp-2); }

.need { background: var(--bg); border: 1px solid var(--border); border-radius: var(--r-md); padding: var(--sp-3) var(--sp-4); margin-bottom: var(--sp-4); }
.need .role { font-size: var(--fs-doc); }
.need .why { color: var(--fg-muted); font-size: var(--fs-ui); }

ol.help { padding-left: var(--sp-5); color: var(--fg-secondary); }
ol.help li { margin: var(--sp-1) 0; }
textarea.help { color: var(--fg); }
.help + .input, .help + .drop { margin-top: var(--sp-2); }
.field-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--sp-1) var(--sp-3); margin: var(--sp-3) 0 var(--sp-1); }
.field-row label.field, .field-row span.field { margin: 0; }
.help-link { display: inline-flex; align-items: center; justify-content: center; min-width: var(--target-min); min-height: var(--target-min); background: none; border: 0; padding: 0; cursor: pointer; color: var(--fg-secondary); font: inherit; font-size: var(--fs-ui); font-weight: 500; white-space: nowrap; }
.help-link:hover { color: var(--fg); }
.help { margin: var(--sp-1) 0 0; color: var(--fg-muted); font-size: var(--fs-ui); }

label.field, span.field { display: block; margin: var(--sp-3) 0 var(--sp-1); font-size: var(--fs-ui); font-weight: 500; }
label.field .hint, span.field .hint { font-weight: 400; color: var(--fg-muted); }
.input { width: 100%; }
textarea.input { height: auto; min-height: calc(var(--sp-6) * 3); padding: var(--sp-2); font-family: var(--font-mono); font-size: var(--fs-label); resize: vertical; }
.drop { border: 1px dashed var(--border-control); border-radius: var(--r-md); padding: var(--sp-4); text-align: center;
  color: var(--fg-muted); background: var(--bg); cursor: pointer; font-size: var(--fs-ui); }
.drop:hover, .drop.over { border-color: var(--fg-secondary); background: var(--bg-hover); }
.drop.has { border-style: solid; color: var(--fg); }
.drop.locked { cursor: default; pointer-events: none; }

.row { display: flex; gap: var(--sp-2); align-items: center; margin-top: var(--sp-3); flex-wrap: wrap; }
.msg { font-size: var(--fs-ui); }
.ok { color: var(--green); } .warn { color: var(--amber); } .bad { color: var(--red); }
.opt { display: flex; gap: var(--sp-3); padding: var(--sp-2) 0; border-top: 1px solid var(--border); align-items: flex-start; cursor: pointer; }
.opt:first-child { border-top: 0; }
.opt .t { font-weight: 500; }
.opt .h { color: var(--fg-muted); font-size: var(--fs-ui); }
.opt input[type=radio], .opt input[type=checkbox] { accent-color: var(--accent); margin: var(--sp-1) 0 0; flex: none; }
.found { font-size: var(--fs-micro); color: var(--green); margin-left: var(--sp-2); }
.hint { font-size: var(--fs-ui); color: var(--fg-secondary); margin: var(--sp-3) 0 0; white-space: pre-line; }
.hint:empty { display: none; }
.res { list-style: none; padding: 0; margin: var(--sp-3) 0 0; font-family: var(--font-mono); font-size: var(--fs-label); line-height: 1.8; }
.copywrap { position: relative; }
.copywrap pre.out { padding-right: calc(var(--sp-6) * 2); }
#copy { position: absolute; top: var(--sp-2); right: var(--sp-2); }
pre.out { white-space: pre-wrap; overflow-wrap: anywhere; background: var(--bg-inset); border: 1px solid var(--border); border-radius: var(--r-md);
  padding: var(--sp-3); font-family: var(--font-mono); font-size: var(--fs-label); margin: var(--sp-3) 0 0; }
a { color: var(--fg); }
.hidden { display: none !important; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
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
    <h2 id="scopesHeading" tabindex="-1"><span class="n">1/4</span>Where should Heimdall go?</h2>
    <div id="scopes" role="radiogroup" aria-labelledby="scopesHeading">
      <label class="opt"><input type="radio" name="scope" value="user"><div>
        <div class="t">All projects</div>
        <div class="h">Heimdall is there in every project you open, now and later.</div></div></label>
      <label class="opt"><input type="radio" name="scope" value="project"><div>
        <div class="t">Chosen projects</div>
        <div class="h">Heimdall goes only into the projects you pick, and each can have its own tools.</div></div></label>
    </div>
    <div id="projectBox" class="hidden">
      <div class="frow">
        <input class="input" type="search" id="filter" placeholder="Filter projects" aria-label="Filter projects" autocomplete="off" spellcheck="false">
        <div id="platformFilters" class="platforms" role="group" aria-label="Filter by platform"></div>
      </div>
      <p class="help" id="pcount" aria-live="polite"></p>
      <div class="box plist" id="plist"></div>
      <div class="row"><button type="button" class="btn btn-secondary" id="browse">+ Add project</button><span id="bmsg" class="msg" role="status"></span></div>
      <div id="manual" class="row hidden">
        <input class="input mono" type="text" id="manualPath" placeholder="/full/path/to/project" aria-label="Full project path" autocomplete="off" spellcheck="false">
        <button type="button" class="btn btn-secondary" id="addPath">Add</button>
      </div>
    </div>
    <div class="row nav"><span class="msg" data-why role="status"></span><button class="btn btn-primary" data-next disabled>Next</button></div>
  </section>

  <section id="s2" class="hidden">
    <h2 tabindex="-1"><button class="stepback" data-back aria-label="Back">←</button><span class="n">2/4</span>What should Heimdall help with?</h2>
    <p class="lead">Pick only what you use. Every extra tool is more for the AI to read.</p>
    <div id="tabs" class="tabs hidden" role="group" aria-label="Project profiles"></div>
    <div id="editor" class="box"></div>
    <div class="totals" id="totals" aria-live="polite"></div>
    <div class="row nav">
      <div class="nav-start"><button class="btn btn-secondary hidden" id="copyAll" type="button">Apply to all projects</button><span id="copied" class="msg ok" role="status"></span></div>
      <span class="msg" data-why role="status"></span><button class="btn btn-primary" data-next>Next</button>
    </div>
  </section>

  <section id="s3" class="hidden">
    <h2 tabindex="-1"><button class="stepback" data-back aria-label="Back">←</button><span class="n">3/4</span>Your App Store Connect key</h2>
    <div class="need">
      <div id="need"></div>
      <button type="button" class="btn btn-link-primary" id="adminHelp">I don’t have an API key / I am not an Admin</button>
      <div id="reuseBox" class="saved hidden">
        <div>Using your saved key: <span class="mono" id="savedKey"></span><span id="savedRole" class="role-tag"></span></div>
        <p id="reuseMsg" class="msg" role="status" aria-live="polite"></p>
        <div class="row reuse-actions">
          <button class="btn btn-link-primary" id="reuseNo">Use a new key instead</button>
        </div>
      </div>
      <div id="keyBox" class="saved hidden">
        <div id="mogutBox" class="hidden">
          <div>Mogut already has a key: <span class="mono" id="mogutKey"></span></div>
          <p id="mogutHint" class="msg" role="status" aria-live="polite"></p>
          <div class="row reuse-actions"><button class="btn btn-secondary" id="useMogut">Use Mogut’s key</button></div>
        </div>
        <div class="field-row">
          <label class="field" for="keyId">Key ID</label>
          <button type="button" class="help-link" data-help="how" aria-controls="how" aria-expanded="false">How do I create a key?</button>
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
          <span class="field" id="keyFileLabel">Key file (.p8) <span class="hint">— it stays on this computer</span></span>
          <button type="button" class="help-link" data-help="pem" aria-controls="pem" aria-expanded="false">Paste it instead</button>
        </div>
        <textarea class="input help hidden" id="pem" aria-label="Private key (.p8) PEM contents" placeholder="Only if you can't use the file: -----BEGIN PRIVATE KEY-----" spellcheck="false"></textarea>
        <div class="drop" id="drop" role="button" tabindex="0" aria-labelledby="keyFileLabel drop">Drop the .p8 file here, or click to choose it</div>
        <input type="file" id="file" accept=".p8" class="hidden">
        <div class="row"><button class="btn btn-secondary" id="verify">Check with Apple</button><button class="btn btn-link-primary hidden" id="backToSaved">Use the saved key instead</button><span id="vmsg" class="msg" role="status" aria-live="polite"></span></div>
        <p id="fitMsg" class="msg" role="status" aria-live="polite"></p>
      </div>
    </div>

    <div id="vendorBox" class="hidden">
      <div class="field-row">
        <label class="field" for="vendor">Vendor number <span class="hint">— for sales and finance reports</span></label>
        <button type="button" class="help-link" data-help="vendorHelp" aria-controls="vendorHelp" aria-expanded="false">Where do I find it?</button>
      </div>
      <p class="help hidden" id="vendorHelp">
        In App Store Connect, open <a href="https://appstoreconnect.apple.com/itc/payments_and_financial_reports" target="_blank" rel="noreferrer">Payments and Financial Reports</a>.
        It is in the top left, under your company name. You can leave it empty and add it later.
      </p>
      <input class="input mono" type="text" id="vendor" placeholder="85012345" autocomplete="off" spellcheck="false">
      <p class="help hidden" id="vendorAdmin">The very first request for a new report type needs an Admin key, once.</p>
    </div>

    <div id="iapBox" class="hidden">
      <div class="field-row">
        <label class="field" for="iapKeyId">In-App Purchase Key ID <span class="hint">— optional, for signing offers</span></label>
        <button type="button" class="help-link" data-help="iapHelp" aria-controls="iapHelp" aria-expanded="false">Where do I find it?</button>
      </div>
      <p class="help hidden" id="iapHelp">
        This is not your App Store Connect API key. In App Store Connect, open <a href="https://appstoreconnect.apple.com/access/integrations/api/subs" target="_blank" rel="noreferrer">Users and Access → Integrations → In-App Purchase</a>,
        create a key and download its .p8 file. You can leave this empty and add it later.
      </p>
      <input class="input mono" type="text" id="iapKeyId" placeholder="ABC123XYZ9" autocomplete="off" spellcheck="false">
      <label class="field" for="iapFile">In-App Purchase key file (.p8) <span class="hint">— it stays on this computer</span></label>
      <input class="input" type="file" id="iapFile" accept=".p8">
      <p id="iapMsg" class="msg" role="status" aria-live="polite"></p>
    </div>

    <div class="row nav"><span class="msg" data-why role="status"></span><button class="btn btn-primary" data-next>Next</button></div>
  </section>

  <section id="s4" class="hidden">
    <h2 tabindex="-1"><button class="stepback" data-back aria-label="Back">←</button><span class="n">4/4</span>Check before installing</h2>
    <p class="lead">This is everything Install will change. Nothing has been written yet.</p>
    <div id="planList"></div>
    <p id="unchanged" class="same"></p>
    <p id="plan" class="hint" role="status"></p>
    <p id="notes" class="hint"></p>
    <div class="panel">
      <h3 class="ptitle" id="appsHeading">Which AI apps should get Heimdall?</h3>
      <p class="help">Heimdall goes into these apps in every project above.</p>
      <div id="projectApps" class="hidden" role="group" aria-labelledby="appsHeading"></div>
      <div id="clients" class="hidden" role="group" aria-labelledby="appsHeading"></div>
    </div>
    <div class="panel">
      <h3 class="ptitle" id="modesHeading">How careful should Heimdall be with changes?</h3>
      <p class="help">When Heimdall stops to ask you before it changes something in App Store Connect.</p>
      <div id="modes" role="radiogroup" aria-labelledby="modesHeading"></div>
    </div>
    <div class="panel hidden" id="mogutPanel">
      <label class="opt"><input type="checkbox" id="mogutSetup"><div>
        <div class="t">Also set up Mogut</div>
        <div class="h">Eray’s App Store growth tool: keyword research, competitor reports, review trends and prices by purchasing power. It uses this key, so no new key is needed.</div></div></label>
    </div>
    <div class="row nav"><button class="btn btn-primary" id="apply" disabled>Install</button></div>
  </section>

  <section id="s5" class="hidden">
    <h2 id="doneTitle" tabindex="-1"><span class="n done">✓</span>Heimdall is set up</h2>
    <ul id="res" class="res"></ul>
    <div class="copywrap">
      <pre id="out" class="out hidden"></pre>
      <button type="button" class="btn btn-link-primary hidden" id="copy" aria-label="Copy setup output">Copy</button>
    </div>
    <div class="next"><b>What’s next</b><ol id="nextSteps"></ol></div>
    <div class="next tips"><b>Tips</b><ul id="tips"></ul></div>
    <p class="hint">♥ Heimdall is free and built by one person. If it saves you time, <a href="${SUPPORT_URL}" target="_blank" rel="noreferrer">buy me a coffee</a>.</p>
    <p class="hint hidden" id="mogutDone">Mogut, Eray’s App Store growth tool: keyword research, competitor reports, review trends and prices by purchasing power. It uses Heimdall’s key, so no new key is needed. Set it up with <code>npx -y mogut setup</code></p>
    <p class="hint">You can close this tab.</p>
  </section>
</main>
<div id="srStatus" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>
</div>
<script>
(function () {
  var token = new URLSearchParams(location.search).get('t') || '';
  history.replaceState(null, '', '/');
  // Usage events go to this setup's own server, which decides whether to send them on; the page loads no outside code.
  // A call that ends the setup carries its event with it, since the server closes right after.
  function event(name, params) { return { track: [name, params] }; }
  var track = function (name, params) { call('track', event(name, params)).catch(function () {}); };
  var $ = function (id) { return document.getElementById(id); };
  var state, iapPem = '', pem = '', reuse = false, keyReady = false, finished = false, applying = false, role = '', step = 1;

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
  function focusHeading(heading) {
    if (!heading) return;
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    if (typeof heading.focus === 'function') heading.focus({ preventScroll: true });
  }
  var announceTimer;
  function announce(text) {
    var live = $('srStatus');
    if (!live) return;
    clearTimeout(announceTimer);
    live.textContent = '';
    announceTimer = setTimeout(function () { live.textContent = text; }, 0);
  }
  function setMsg(id, text, kind) {
    var m = $(id);
    var isAlert = kind === 'bad';
    var nextRole = isAlert ? 'alert' : 'status';
    var nextLive = isAlert ? 'assertive' : 'polite';
    var roleChanged = m.getAttribute('role') !== nextRole || m.getAttribute('aria-live') !== nextLive;
    m.setAttribute('role', nextRole);
    m.setAttribute('aria-live', nextLive);
    m.className = 'msg ' + (kind || '');
    clearTimeout(m._msgTimer);
    if (!text) {
      m.textContent = '';
      return;
    }
    if (roleChanged) {
      m.textContent = '';
      m._msgTimer = setTimeout(function () { m.textContent = text; }, 0);
    } else {
      m.textContent = text;
    }
  }
  function updateKeyNeeds() {
    var picked = leaves(allPicks());
    var need = $('need'); need.replaceChildren();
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
    $('vendorAdmin').classList.toggle('hidden', role === 'Admin');
    $('iapBox').classList.toggle('hidden', !picked.some(function (r) { return r.iap; }));
    showFit();
  }

  // Apple can distinguish an Admin key by whether it can list team members.
  var savedAdmin = null, newAdmin = null, newKeyReady = false;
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
      if (finished) return;
      if (saved) {
        savedAdmin = r.admin;
        $('savedRole').textContent = r.admin === true ? '· Admin role' : r.admin === false ? '· not Admin' : state.dryRun ? '· role not checked in a dry run' : '';
      } else newAdmin = r.admin;
      showFit();
    }).catch(function (e) { if (!finished) setMsg(saved ? 'reuseMsg' : 'fitMsg', e.message, 'warn'); });
  }

  function keyDone() {
    keyReady = true;
    if (!reuse) checkAdmin(false);
    showFit();
    invalidatePlan();
  }

  function readFile(file) {
    var reader = new FileReader();
    reader.onload = function () {
      if (finished) return;
      pem = String(reader.result || '').trim();
      var d = $('drop');
      if (pem.indexOf('PRIVATE KEY') === -1) { d.className = 'drop'; d.textContent = file.name + " doesn't look like a .p8 key. Try another file."; pem = ''; return; }
      d.className = 'drop has'; d.textContent = '✓ ' + file.name;
    };
    reader.readAsText(file);
  }

  $('iapFile').onchange = function () {
    var file = this.files[0], reader = new FileReader();
    iapPem = '';
    setMsg('iapMsg', '');
    invalidatePlan();
    if (!file) return;
    reader.onload = function () {
      var text = String(reader.result || '').trim();
      if (text.indexOf('PRIVATE KEY') === -1) return setMsg('iapMsg', file.name + " doesn't look like a .p8 key. Try another file.", 'bad');
      iapPem = text;
      invalidatePlan();
    };
    reader.readAsText(file);
  };

  $('reuseNo').onclick = function () {
    reuse = false; keyReady = newKeyReady;
    showFit();
    invalidatePlan();
    $('reuseBox').classList.add('hidden'); $('keyBox').classList.remove('hidden'); $('backToSaved').classList.remove('hidden');
  };
  $('backToSaved').onclick = function () {
    $('keyBox').classList.add('hidden'); $('backToSaved').classList.add('hidden'); $('reuseBox').classList.remove('hidden');
    reuse = true; keyDone();
  };

  Array.prototype.forEach.call(document.querySelectorAll('[data-help]'), function (b) {
    b.onclick = function () {
      var open = !$(b.getAttribute('data-help')).classList.toggle('hidden');
      b.setAttribute('aria-expanded', String(open));
    };
  });

  var drop = $('drop');
  function dropOpen() { return !$('file').disabled; }
  drop.onclick = function () { if (dropOpen()) $('file').click(); };
  drop.onkeydown = function (e) { if (dropOpen() && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); $('file').click(); } };
  $('file').onchange = function () { if (this.files[0]) readFile(this.files[0]); };
  drop.ondragover = function (e) { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = function () { drop.classList.remove('over'); };
  drop.ondrop = function (e) { e.preventDefault(); drop.classList.remove('over'); if (dropOpen() && e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]); };

  var verdicts = {
    ok: ['✓ Apple accepted the key.', 'ok'],
    skipped: ['Dry run: the key was not sent to Apple.', 'warn'],
    unreachable: ["Couldn't reach Apple to check (offline?). You can continue and check later.", 'warn'],
    invalid: ['Apple rejected this key. Check that the Key ID, Issuer ID and file belong to the same key.', 'bad'],
    'bad-key-id': ['A Key ID is 8–12 letters and digits, like ABC123XYZ9.', 'bad'],
    'bad-issuer-id': ['An Issuer ID looks like 57246e4f-1a2b-4c3d-9e8f-0123456789ab.', 'bad'],
    'bad-key-file': ['Add the .p8 key file first.', 'bad']
  };
  // What the statistic may say about a check: a fixed set, never the key itself.
  var verdictResults = { ok: 'ok', skipped: 'skipped', unreachable: 'unreachable', invalid: 'invalid',
    'bad-key-id': 'bad_input', 'bad-issuer-id': 'bad_input', 'bad-key-file': 'bad_input' };
  function verifyKey(btn, body) {
    var restoreFocus = document.activeElement === btn;
    btn.disabled = true; setMsg('vmsg', 'Checking with Apple…');
    call('verify', body)
      .then(function (r) {
        if (finished) return;
        var v = verdicts[r.verdict] || [r.verdict, 'bad']; setMsg('vmsg', v[0], v[1]);
        track('key_verified', { result: verdictResults[r.verdict] || 'other' });
        if (r.verdict === 'ok' || r.verdict === 'unreachable' || r.verdict === 'skipped') {
          if (body.mogut) { $('keyId').value = r.keyId; $('issuerId').value = r.issuerId; $('drop').className = 'drop has'; $('drop').textContent = '✓ Mogut’s key'; $('useMogut').disabled = true; $('verify').disabled = true; }
          // The checked key is the one saved: no other file may be dropped in after it.
          ['keyId', 'issuerId', 'pem', 'file'].forEach(function (id) { $(id).disabled = true; });
          $('drop').classList.add('locked');
          $('drop').setAttribute('aria-disabled', 'true');
          $('drop').tabIndex = -1;
          newKeyReady = true;
          if (reuse) checkAdmin(false);
          else keyDone();
        } else {
          btn.disabled = false;
          if (restoreFocus && document.activeElement === document.body) btn.focus({ preventScroll: true });
        }
      })
      .catch(function (e) {
        if (!finished) setMsg('vmsg', e.message, 'bad');
        btn.disabled = false;
        if (restoreFocus && document.activeElement === document.body) btn.focus({ preventScroll: true });
      });
  }
  $('verify').onclick = function () { verifyKey(this, { keyId: $('keyId').value, issuerId: $('issuerId').value, pem: pem || $('pem').value }); };
  $('useMogut').onclick = function () { verifyKey(this, { mogut: true }); };

  const applePlatforms = ['iOS', 'macOS', 'tvOS', 'watchOS', 'visionOS'];
  const platformFilters = new Set();
  let commonPick, tab, projectAppsEdited = false;

  function scope() { const checked = document.querySelector('input[name=scope]:checked'); return checked ? checked.value : ''; }
  function chosenProjects() { return state.projects.filter(function (p) { return p.selected; }); }
  function initProject(p) {
    p.platforms = applePlatforms.filter(function (platform) { return p.platforms.includes(platform); });
    p.selected = p.installed.length > 0;
    const pick = pickFromSpecs(p.profiles);
    if (pick.size) p.pick = pick;
  }
  function sortProjects() {
    state.projects.sort(function (a, b) {
      return Boolean(b.installed.length) - Boolean(a.installed.length) || Boolean(b.platforms.length) - Boolean(a.platforms.length);
    });
  }
  // Only an install into every project writes Claude Desktop's own settings.
  function showDesktopNote() {
    $('desktopNote').classList.toggle('hidden', step === 5 || scope() !== 'user' || !$('desktopNote').textContent);
  }
  function showScope() {
    const project = scope() === 'project';
    $('projectBox').classList.toggle('hidden', !project);
    showDesktopNote();
    stepMessage('');
  }

  function platformPills(platforms) {
    const row = el('div', 'platforms');
    platforms.forEach(function (name) { row.appendChild(el('span', 'plat', name)); });
    return row;
  }
  function renderPlatformFilters() {
    const filters = $('platformFilters');
    filters.replaceChildren();
    applePlatforms.forEach(function (platform) {
      const button = el('button', 'pf', platform);
      button.type = 'button';
      button.setAttribute('aria-pressed', platformFilters.has(platform));
      button.onclick = function () {
        if (platformFilters.has(platform)) platformFilters.delete(platform);
        else platformFilters.add(platform);
        button.setAttribute('aria-pressed', platformFilters.has(platform));
        renderProjects();
      };
      filters.appendChild(button);
    });
  }
  function matchesProject(p) {
    const query = $('filter').value.trim().toLowerCase();
    return (p.name.toLowerCase().includes(query) || p.path.toLowerCase().includes(query)) &&
      (!platformFilters.size || p.platforms.some(function (name) { return platformFilters.has(name); }));
  }
  function showProjectCount() {
    const picked = chosenProjects();
    const hidden = picked.filter(function (p) { return !matchesProject(p); }).length;
    $('pcount').textContent = picked.length + (picked.length === 1 ? ' project' : ' projects') + ' selected' +
      (hidden ? ', ' + hidden + ' of them hidden by the filter.' : '.');
  }
  function renderProjects() {
    const list = $('plist');
    list.replaceChildren();
    state.projects.filter(matchesProject).forEach(function (p) {
      const label = el('label', 'pr'), box = check(), text = el('div', 'grow'), title = el('div', 'top');
      box.checked = p.selected;
      title.appendChild(el('span', 'nm', p.name));
      if (p.installed.length) title.appendChild(el('span', 'has', 'Heimdall installed'));
      text.append(title, el('div', 'ppath', p.path));
      if (p.platforms.length) text.appendChild(platformPills(p.platforms));
      label.append(box, text);
      box.onchange = function () { p.selected = box.checked; showProjectCount(); stepMessage(''); };
      list.appendChild(label);
    });
    if (!list.children.length) {
      list.appendChild(el('div', 'empty', state.projects.length ? 'No project matches.' : 'No projects found. Add one with Add project.'));
    }
    showProjectCount();
  }

  function addProject(result) {
    let project = state.projects.find(function (p) { return p.path === result.path; });
    if (!project) {
      project = { ...result, clients: [] };
      initProject(project);
      state.projects.unshift(project);
      sortProjects();
    }
    project.selected = true;
    $('filter').value = '';
    platformFilters.clear();
    renderPlatformFilters();
    renderProjects();
    stepMessage('');
    setMsg('bmsg', '✓ Added ' + project.name + '. Add another, or press Next.', 'ok');
  }
  function browse(body) {
    const buttons = [$('browse'), $('addPath'), $('s1').querySelector('[data-next]')];
    buttons.forEach(function (button) { button.disabled = true; });
    setMsg('bmsg', body ? 'Checking the folder…' : 'Choose the folder in the window that opened…');
    call('browse', body).then(function (r) {
      if (finished) return;
      setMsg('bmsg', '');
      if (r.unsupported) {
        $('manual').classList.remove('hidden');
        $('manualPath').focus();
        setMsg('bmsg', 'Type the folder’s full path below.');
      } else if (r.path) {
        addProject(r);
        if (body) $('manualPath').value = '';
      }
    }).catch(function (e) { if (!finished) setMsg('bmsg', e.message, 'bad'); })
      .finally(function () { buttons.forEach(function (button) { button.disabled = false; }); });
  }
  $('browse').onclick = function () { browse(); };
  $('addPath').onclick = function () {
    const path = $('manualPath').value.trim();
    if (path) browse({ path: path });
  };
  $('manualPath').onkeydown = function (e) {
    if (e.key === 'Enter' && !$('addPath').disabled) $('addPath').click();
  };

  function children(i) { return state.rows.filter(function (r) { return r.parent === i; }); }
  function pickFromSpecs(specs) {
    const pick = new Set();
    specs.forEach(function (spec) {
      const [name, subs] = spec.split(':');
      const parent = state.rows.find(function (r) { return r.parent === null && r.name === name; });
      if (!parent) return;
      const parts = children(parent.index);
      const names = subs === undefined ? null : subs.split(',');
      const picked = parts.filter(function (r) { return !names || names.includes(r.name); });
      if (!parts.length || picked.length) pick.add(parent.index);
      picked.forEach(function (r) { pick.add(r.index); });
    });
    return pick;
  }
  function prepareEditor() {
    const projects = scope() === 'project' ? chosenProjects() : [];
    const seed = projects.find(function (p) { return p.pick && p.pick.size; });
    projects.forEach(function (p) {
      if (!p.pick) p.pick = new Set(seed ? seed.pick : state.preselected);
    });
    if (!projects.includes(tab)) tab = projects[0];
    setMsg('copied', '', 'ok');
    renderProfiles();
  }
  function allPicks() {
    if (scope() === 'user') return commonPick;
    return new Set(chosenProjects().flatMap(function (p) { return Array.from(p.pick); }));
  }
  function leaves(pick) {
    return state.rows.filter(function (r) {
      return pick.has(r.index) && (r.parent === null ? !children(r.index).length : pick.has(r.parent));
    });
  }
  function cost(pick) {
    return leaves(pick).reduce(function (sum, r) {
      sum.tools += r.tools;
      sum.ktokens += r.ktokens;
      return sum;
    }, { tools: 0, ktokens: 0 });
  }
  function renderTabs() {
    const projects = chosenProjects(), showTabs = scope() === 'project' && projects.length > 1, tabs = $('tabs');
    tabs.replaceChildren();
    tabs.classList.toggle('hidden', !showTabs);
    $('copyAll').classList.toggle('hidden', !showTabs);
    $('totals').classList.toggle('hidden', showTabs);
    if (!showTabs) return;
    projects.forEach(function (p) {
      const button = el('button', 'tab', p.name);
      button.type = 'button';
      button.setAttribute('aria-pressed', p === tab);
      button.appendChild(el('span', 'tc', cost(p.pick).tools));
      button.onclick = function () {
        tab = p;
        setMsg('copied', '', 'ok');
        stepMessage('');
        renderProfiles();
        tabs.querySelector('[aria-pressed=true]').focus();
      };
      tabs.appendChild(button);
    });
  }
  $('copyAll').onclick = function () {
    chosenProjects().forEach(function (p) { p.pick = new Set(tab.pick); });
    renderProfiles();
    stepMessage('');
    setMsg('copied', '✓ Every project now has ' + tab.name + '’s picks.', 'ok');
  };

  function adminPill(row, title) {
    if (row.roles.length === 1) title.appendChild(el('span', 'need-pill', 'Admin key'));
  }
  function renderProfiles(focusIndex) {
    renderTabs();
    const editor = $('editor'), pick = scope() === 'user' ? commonPick : tab.pick;
    function profileCheck(r) {
      const box = check();
      box.checked = pick.has(r.index);
      box.value = r.index;
      return box;
    }
    function changed(index) {
      setMsg('copied', '', 'ok');
      stepMessage('');
      renderProfiles(index);
    }
    editor.replaceChildren();
    state.rows.filter(function (r) { return r.parent === null; }).forEach(function (r) {
      const parts = children(r.index), pane = el('div', 'prof'), head = el('label', 'ph'), box = profileCheck(r);
      const name = el('div', 't', r.title || r.name);
      if (r.plain && r.plain !== r.title) name.appendChild(el('span', 'plain', ' (' + r.plain + ')'));
      adminPill(r, name);
      const text = el('div', 'pt');
      text.append(name, el('div', 'does', r.does || r.hint));
      head.append(box, text, el('span', 'meta', r.tools + ' tools'));
      pane.appendChild(head);
      box.onchange = function () {
        [r].concat(parts).forEach(function (part) {
          if (box.checked) pick.add(part.index);
          else pick.delete(part.index);
        });
        changed(r.index);
      };
      if (box.checked && parts.length) {
        const list = el('div', 'parts');
        parts.forEach(function (part) {
          const line = el('label', 'part'), cb = profileCheck(part), desc = el('div'), title = el('div');
          title.append(el('span', 'name', part.name), ' ', el('span', 'count', part.tools + ' tools'));
          adminPill(part, title);
          desc.append(title, el('div', 'h', part.does || part.hint.replace(/^~[0-9]+k · /, '')));
          line.append(cb, desc);
          cb.onchange = function () {
            if (cb.checked) pick.add(part.index);
            else pick.delete(part.index);
            if (parts.some(function (p) { return pick.has(p.index); })) changed(part.index);
            else { pick.delete(r.index); changed(r.index); }
          };
          list.appendChild(line);
        });
        pane.appendChild(list);
      }
      editor.appendChild(pane);
    });
    const sum = cost(pick);
    $('totals').textContent = 'Picked: ' + sum.tools + ' tools · ~' + sum.ktokens + 'k tokens for the AI to read';
    if (focusIndex !== undefined) editor.querySelector('input[value="' + focusIndex + '"]').focus();
  }

  function option(container, app, checked, found) {
    const row = el('label', 'opt'), box = check(), text = el('div'), title = el('div', 't', app.label);
    box.value = app.id;
    box.checked = checked;
    if (found) title.appendChild(el('span', 'found', 'found'));
    text.appendChild(title);
    if (app.hint && !found) text.appendChild(el('div', 'h', app.hint));
    row.append(box, text);
    container.appendChild(row);
  }
  function renderAppOptions() {
    const clients = $('clients');
    state.clients.filter(function (c) { return c.present; }).forEach(function (c) { option(clients, c, true, true); });
    const missing = state.clients.filter(function (c) { return !c.present; });
    if (missing.length) {
      const more = el('div', 'hidden');
      missing.forEach(function (c) { option(more, c, false, false); });
      const label = 'Don’t see your app? Show ' + missing.length + ' more';
      const toggle = el('button', 'help-link more-clients', label);
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.onclick = function () {
        const open = !more.classList.toggle('hidden');
        toggle.setAttribute('aria-expanded', open);
        toggle.textContent = open ? 'Show fewer' : label;
      };
      clients.append(toggle, more);
    }
    state.projectApps.forEach(function (app) { option($('projectApps'), app, false, false); });
  }
  function showAppOptions() {
    const project = scope() === 'project';
    $('clients').classList.toggle('hidden', project);
    $('projectApps').classList.toggle('hidden', !project);
    if (!project || projectAppsEdited) return;
    const projects = chosenProjects();
    const boxes = Array.from($('projectApps').querySelectorAll('input'));
    const installed = new Set(projects.flatMap(function (p) { return p.installed; }));
    const known = new Set(projects.flatMap(function (p) { return p.clients; }));
    const defaults = [installed, known].find(function (ids) {
      return boxes.some(function (box) { return ids.has(box.value); });
    });
    boxes.forEach(function (box, index) { box.checked = defaults ? defaults.has(box.value) : index === 0; });
  }
  function selectedApps(id) {
    return Array.from($(id).querySelectorAll('input:checked'), function (box) { return box.value; });
  }
  function selection() {
    const here = scope(), picked = Array.from(allPicks());
    const body = { scope: here, clients: selectedApps('clients'), picked: picked, writeMode: mode() };
    if (here === 'project') {
      const clients = selectedApps('projectApps');
      body.projects = state.projects.filter(function (p) { return p.selected || p.installed.length; }).map(function (p) {
        return p.selected ? { path: p.path, clients: clients, picked: Array.from(p.pick) } : { path: p.path, clients: [] };
      });
    }
    return body;
  }

  function whyNot(n) {
    if (n === 1 && !scope()) return 'Choose where Heimdall should go.';
    if (n === 1 && scope() === 'project' && !chosenProjects().length) return 'Tick at least one project.';
    if (n === 2) {
      if (scope() === 'user' && !leaves(commonPick).length) return 'Pick at least one thing Heimdall should help with.';
      if (scope() === 'project') {
        const empty = chosenProjects().find(function (p) { return !leaves(p.pick).length; });
        if (empty) return 'Pick at least one thing for ' + empty.name + '.';
      }
    }
    if (n === 3 && !keyReady) return 'Add your key and check it with Apple first.';
    if (n === 4) {
      if (scope() === 'user' && !selectedApps('clients').length) return 'Tick at least one app.';
      // No app would take Heimdall out of every ticked project: removal is unticking the project.
      if (scope() === 'project' && !selectedApps('projectApps').length) return 'Tick at least one app.';
    }
    return '';
  }
  function stepMessage(text) {
    const msg = $('s' + step).querySelector('[data-why]');
    if (msg) {
      msg.textContent = text;
      msg.classList.toggle('warn', Boolean(text));
    }
  }
  function go(n) {
    step = n;
    for (let i = 1; i <= 5; i++) $('s' + i).classList.toggle('hidden', i !== n);
    stepMessage('');
    if (n === 2) prepareEditor();
    if (n === 3) updateKeyNeeds();
    if (n === 4) showAppOptions();
    showDesktopNote();
    invalidatePlan();
    window.scrollTo(0, 0);
    focusHeading($('s' + n).querySelector('h2'));
    track('setup_step_viewed', { step: 's' + n });
  }
  document.querySelectorAll('[data-next]').forEach(function (button) {
    button.onclick = function () {
      const why = whyNot(step);
      if (why) stepMessage(why);
      else go(step + 1);
    };
  });
  document.querySelectorAll('[data-back]').forEach(function (button) {
    button.onclick = function () { if (!applying) go(step - 1); };
  });

  function mode() {
    const picked = $('modes').querySelector('input:checked');
    return picked ? picked.value : 'strong';
  }
  // Sent only while the box shows: a key for a profile no longer picked is not saved.
  function iapFields() {
    return $('iapBox').classList.contains('hidden') ? { iapKeyId: '', iapPem: '' } : { iapKeyId: $('iapKeyId').value.trim(), iapPem: iapPem };
  }
  function extrasChanged() {
    const existing = state.existing || {}, vendor = $('vendor').value.trim();
    return (vendor !== '' && vendor !== existing.vendorNumber) || iapFields().iapPem !== '' || (iapFields().iapKeyId !== '' && iapFields().iapKeyId !== existing.iapKeyId) || mode() !== (existing.writeMode || 'strong');
  }
  function say(text) { $('plan').textContent = text; }

  let planTimer, planSeq = 0;
  function invalidatePlan() {
    if (applying || finished) return;
    $('apply').disabled = true;
    clearTimeout(planTimer);
    planSeq++;
    if (step !== 4) return;
    $('planList').replaceChildren();
    $('unchanged').textContent = '';
    $('notes').textContent = '';
    const why = whyNot(4);
    say(why || 'Working out what will change…');
    if (!why) planTimer = setTimeout(refreshPlan, 250);
  }
  function hasChanges(p) {
    return p.add.length || p.remove.length || p.rewrites.length || p.deadDeleted.length;
  }
  function refreshPlan() {
    const seq = planSeq;
    call('plan', selection()).then(function (r) {
      if (seq !== planSeq || applying || finished) return;
      showPlan(r);
      const notes = r.notes.slice();
      r.plan.forEach(function (p) {
        p.coreWithheld.forEach(function (why) {
          notes.push('⚠️ ' + (p.project ? p.project + ' · ' : '') + p.client + ': ASC-Core will not be added — ' + why);
        });
      });
      $('notes').textContent = notes.join('\\n');
      const changes = r.plan.some(hasChanges);
      $('apply').disabled = reuse && !extrasChanged() && !changes;
      say(changes ? '' : $('apply').disabled
        ? 'No changes — your apps already match this selection.'
        : 'Your apps already match this selection. Install saves your key details.');
    }).catch(function (e) {
      if (seq === planSeq && !applying && !finished) say(e.message);
    });
  }

  function planCard(title, platforms) {
    const box = el('div', 'pgroup'), head = el('h3', 'ptitle', title);
    if (platforms.length) head.appendChild(platformPills(platforms));
    box.appendChild(head);
    return box;
  }
  function fileLabel(tag, css, text, where) {
    const label = el(tag, css, text);
    if (where.length) label.appendChild(el('span', 'path', ' ' + where.join(', ')));
    return label;
  }
  function appendPlanRows(box, rows) {
    if (!rows.length) return;
    const list = el('ul', 'prows');
    rows.forEach(function (r) {
      const kind = r.mark === '+' ? 'ok' : r.mark === '-' ? 'bad' : '';
      const prefix = r.mark === '+' ? '+ ' : r.mark === '-' ? '− ' : '';
      const item = el('li');
      item.appendChild(el('div', kind, prefix + r.name));
      if (r.subs && r.subs.added.length) item.appendChild(el('div', 'sub ok', '+ ' + r.subs.added.join(', ')));
      if (r.subs && r.subs.removed.length) item.appendChild(el('div', 'sub bad', '− ' + r.subs.removed.join(', ')));
      if (r.note) item.appendChild(el('div', r.mark === '+' ? 'sub ok' : 'sub rnote', r.note));
      list.appendChild(item);
    });
    box.appendChild(list);
  }
  function appendPlanFiles(box, entry) {
    entry.files.forEach(function (file) {
      box.appendChild(fileLabel('div', 'papp', entry.client, file.where));
      appendPlanRows(box, file.rows);
      if (file.note) box.appendChild(el('div', 'rnote', file.note));
    });
  }
  function showPlan(result) {
    const list = $('planList');
    if (scope() === 'user') {
      if (!result.plan.length) return;
      const box = planCard('Every project', []);
      result.plan.forEach(function (entry) { appendPlanFiles(box, entry); });
      list.appendChild(box);
      return;
    }

    const unchanged = [];
    result.projects.forEach(function (p) {
      const entries = result.plan.filter(function (entry) { return entry.path === p.path; });
      if (!entries.length) { unchanged.push(p.name); return; }
      const project = state.projects.find(function (item) { return item.path === p.path; });
      const box = planCard(p.name, project ? project.platforms : []);
      const apps = p.apps.map(function (app) {
        const entry = entries.find(function (line) { return line.id === app.id; });
        return {
          ...app, entry: entry,
          added: !app.installed && app.selected && entry && entry.add.length > 0,
          removed: app.installed && !app.selected && entry && (entry.remove.length > 0 || entry.deadDeleted.length > 0),
          rows: entry ? entry.files.flatMap(function (file) { return file.rows; }) : []
        };
      });
      const appRow = el('div', 'approw');
      apps.forEach(function (app) {
        const fullRemoval = app.removed && !app.entry.userManaged.length && !app.entry.deadReported.length;
        const label = (app.added ? '+ ' : app.removed ? '− ' : '') + app.label + (fullRemoval ? ', all of Heimdall' : '');
        appRow.appendChild(fileLabel('span', app.added ? 'ok' : app.removed ? 'bad' : '', label, app.where));
      });
      box.appendChild(appRow);

      const added = apps.filter(function (app) { return app.added; });
      // Profiles belong to the project: an app that keeps Heimdall shows what changes; one that only joins
      // gets everything, which the note below says instead of listing every profile as new.
      const kept = apps.filter(function (app) { return app.installed && app.selected; });
      const basis = kept.length ? kept : added.length ? added : apps;
      const commonRows = basis.length ? basis[0].rows : [];
      const target = JSON.stringify(commonRows);
      if (basis.every(function (app) { return JSON.stringify(app.rows) === target; })) {
        appendPlanRows(box, commonRows);
        entries.forEach(function (entry) {
          entry.files.forEach(function (file) {
            if (file.note) box.appendChild(el('div', 'rnote', entry.client + ': ' + file.note));
          });
        });
      } else {
        basis.forEach(function (app) { if (app.entry) appendPlanFiles(box, app.entry); });
      }
      if (p.apps.some(function (app) { return app.installed; }) && added.length) {
        const names = added.map(function (app) { return app.label; }).join(' and ');
        box.appendChild(el('div', 'rnote', names + (added.length === 1 ? ' gets' : ' get') + ' everything ' +
          p.name + (commonRows.length ? ' will have.' : ' has now. Its profiles stay as they are.')));
      }
      list.appendChild(box);
    });
    $('unchanged').textContent = unchanged.length ? 'No change in ' + unchanged.join(', ') + '.' : '';
  }

  function copyText(button, text) {
    const label = button.getAttribute('data-copy-label') || button.textContent;
    button.setAttribute('data-copy-label', label);
    const ariaLabel = button.getAttribute('data-copy-aria-label') || button.getAttribute('aria-label') || '';
    if (ariaLabel) button.setAttribute('data-copy-aria-label', ariaLabel);
    navigator.clipboard.writeText(text).then(function () {
      clearTimeout(button.copyTimer);
      button.textContent = 'Copied';
      announce('Copied to clipboard');
      if (ariaLabel) button.setAttribute('aria-label', 'Copied');
      button.copyTimer = setTimeout(function () {
        button.textContent = label;
        if (ariaLabel) button.setAttribute('aria-label', ariaLabel);
      }, 1500);
    });
  }
  function chip(text) {
    const wrap = el('span', 'qwrap'), button = el('button', 'copy', 'Copy');
    button.type = 'button';
    button.setAttribute('aria-label', 'Copy: ' + text);
    button.onclick = function () { copyText(button, text); };
    wrap.append(el('span', 'q', text), button);
    return wrap;
  }
  function showDone(r, here) {
    if (state.dryRun) $('doneTitle').textContent = 'Dry run finished';
    const rest = [];
    // Said once, in What’s next, and only when files were written.
    const commit = r.lines.some(function (line) { return line.indexOf('Commit these files') === 0; });
    r.lines.forEach(function (line) {
      if (line.indexOf('Commit these files') === 0) return;
      if (/^[✓✗] /.test(line)) $('res').appendChild(el('li', line.charAt(0) === '✓' ? 'ok' : 'bad', line));
      else if (line) rest.push(line);
    });
    if (r.next) rest.push(r.next);
    if (rest.length) {
      $('out').textContent = rest.join('\\n\\n');
      $('out').classList.remove('hidden');
      $('copy').classList.remove('hidden');
    }

    const next = $('nextSteps'), ask = el('li');
    const project = here === 'project';
    next.appendChild(el('li', '', project
      ? 'Open the project in your AI app. Claude Code asks once whether to start its Heimdall servers: say yes.'
      : 'Restart your AI apps.'));
    ask.append('Ask: ', chip('Check my App Store Connect connection.'));
    next.appendChild(ask);
    if (commit) next.appendChild(el('li', '', 'Commit the new files so teammates and worktrees get the same setup. They hold no key.'));

    const prompts = r.prompts && r.prompts.length ? r.prompts : ['How many downloads did my apps get last week?'];
    const tips = $('tips');
    const examples = el('li', '', 'Ask in plain words, Heimdall picks the tool:');
    prompts.forEach(function (prompt) { examples.append(' ', chip(prompt)); });
    tips.appendChild(examples);
    [
      ['Prices, deletions and access changes wait for your OK. Ask to see the change first: ',
        'Show me what would change, but don’t change it yet.'],
      ['A tool you need is missing? Ask which profile has it: ', 'Which Heimdall profile can manage TestFlight testers?',
        ' Then run setup again and add that profile.'],
      ['Something not working? In your terminal: ', state.setupCommand.replace(/setup$/, 'doctor')]
    ].forEach(function (tip) {
      const line = el('li', '', tip[0]);
      line.append(chip(tip[1]), tip[2] || '');
      tips.appendChild(line);
    });
  }

  $('apply').onclick = function () {
    const body = selection();
    body.reuse = reuse;
    body.vendorNumber = $('vendor').value;
    Object.assign(body, iapFields());
    body.mogut = $('mogutSetup').checked;
    applying = true;
    clearTimeout(planTimer);
    planSeq++;
    const apply = this;
    function lock(locked) {
      apply.disabled = locked;
      $('cancel').disabled = locked;
      $('s4').querySelector('[data-back]').disabled = locked;
      $('s4').querySelectorAll('.panel').forEach(function (panel) { panel.inert = locked; });
    }
    lock(true);
    say('Applying…');
    const known = state.clients.map(function (c) { return c.id; });
    const apps = (body.scope === 'project' ? selectedApps('projectApps') : body.clients).filter(function (id) { return known.indexOf(id) !== -1; });
    const completed = event('setup_completed', { scope: body.scope === 'project' ? 'project' : 'user', profiles_count: body.picked.length, clients: apps.sort().join(',') });
    call('apply', Object.assign({}, body, completed)).then(function (r) {
      finished = true;
      $('cancel').classList.add('hidden');
      say('');
      showDone(r, body.scope);
      $('mogutDone').classList.toggle('hidden', state.mogutInstalled || body.mogut);
      go(5);
    }).catch(function (e) {
      applying = false;
      lock(false);
      say(e.message);
    });
  };
  $('copy').onclick = function () { copyText(this, $('out').textContent); };

  $('adminHelp').onclick = function () {
    this.disabled = true;
    call('admin-help', Object.assign(selection(), event('setup_abandoned', { reason: 'admin_help', step: 's' + step }))).then(function (r) {
      finished = true;
      const main = document.querySelector('main'), copy = el('button', 'btn btn-secondary', 'Copy message');
      const heading = el('h2', '', 'Send this message to your App Store Connect admin');
      heading.setAttribute('tabindex', '-1');
      copy.onclick = function () { copyText(copy, r.message); };
      main.replaceChildren(
        heading,
        el('pre', 'out', r.message), copy,
        el('p', '', 'Setup stopped. Nothing was changed. Run setup again when the key is ready.'));
      window.scrollTo(0, 0);
      focusHeading(heading);
    }).catch(function (e) {
      if (finished) return;
      stepMessage(e.message);
      $('adminHelp').disabled = false;
    });
  };
  $('cancel').onclick = function () {
    finished = true;
    document.querySelector('main').inert = true;
    function end() {
      const main = document.querySelector('main');
      const heading = el('h2', '', 'Setup cancelled');
      heading.setAttribute('tabindex', '-1');
      main.replaceChildren(
        heading,
        el('p', '', 'Nothing was changed. To start again, run ' +
          ((state && state.setupCommand) || 'npx -y ${PACKAGE} setup') + ' --web in your terminal; it prints a new link.'));
      main.inert = false;
      window.scrollTo(0, 0);
      focusHeading(heading);
    }
    call('cancel', event('setup_abandoned', { reason: 'cancel', step: 's' + step })).then(end, end);
  };
  window.addEventListener('beforeunload', function (e) { if (!finished && state) e.preventDefault(); });

  call('state').then(function (s) {
    if (finished) return;
    state = s;
    if (s.dryRun) $('dry').classList.remove('hidden');
    const notes = {
      open: '⚠️ Claude Desktop is open. It writes its own settings back while it runs, so the change would not reach it. Quit Claude Desktop (⌘Q) before you press Install.',
      inside: '⚠️ This setup is running inside Claude Desktop, so Claude Desktop itself can’t be updated from here. Your other AI apps can. To include Claude Desktop: quit it, open Terminal and run ' + s.setupCommand + '.'
    };
    $('desktopNote').textContent = notes[s.desktop] || '';
    $('keysLink').href = s.keysUrl;
    $('mogutPanel').classList.toggle('hidden', s.mogutInstalled);
    if (s.existing) {
      $('savedKey').textContent = s.existing.keyId;
      $('reuseBox').classList.remove('hidden');
      $('vendor').value = s.existing.vendorNumber || '';
      $('iapKeyId').value = s.existing.iapKeyId || '';
      reuse = true;
      keyDone();
      checkAdmin(true);
    } else {
      $('keyBox').classList.remove('hidden');
      if (s.mogut) {
        $('mogutKey').textContent = s.mogut.keyId;
        setMsg('mogutHint', s.mogut.hint);
        $('mogutBox').classList.remove('hidden');
      } else {
        $('how').classList.remove('hidden');
        document.querySelector('[data-help="how"]').setAttribute('aria-expanded', 'true');
      }
    }

    commonPick = new Set(s.preselected);
    s.projects.forEach(initProject);
    sortProjects();
    if (chosenProjects().length) document.querySelector('input[name=scope][value=project]').checked = true;
    renderPlatformFilters();
    renderProjects();
    showScope();
    $('scopes').onchange = showScope;
    $('filter').oninput = renderProjects;
    $('s1').querySelector('[data-next]').disabled = false;

    renderAppOptions();
    $('clients').onchange = invalidatePlan;
    $('projectApps').onchange = function () { projectAppsEdited = true; invalidatePlan(); };
    const current = (s.existing && s.existing.writeMode) || 'strong';
    s.writeModes.forEach(function (m) {
      const row = el('label', 'opt'), radio = el('input');
      radio.type = 'radio';
      radio.name = 'mode';
      radio.value = m.mode;
      radio.checked = m.mode === current;
      row.append(radio, el('div', 't', m.label + (m.mode === 'strong' ? ' (default)' : '')));
      $('modes').appendChild(row);
    });
    $('modes').onchange = invalidatePlan;
    $('vendor').oninput = invalidatePlan;
    $('iapKeyId').oninput = invalidatePlan;
    track('setup_step_viewed', { step: 's1' });
  }).catch(function (e) {
    if (finished) return;
    const main = document.querySelector('main');
    const heading = el('h2', '', 'This link has expired or is invalid');
    heading.setAttribute('tabindex', '-1');
    main.replaceChildren(
      heading,
      el('p', '', 'To start again, run npx -y ${PACKAGE} setup --web in your terminal. (' + e.message + ')'));
    window.scrollTo(0, 0);
    focusHeading(heading);
  });
})();
</script>
</body>
</html>
`;

/** The page with analytics off: what a dry run and an opted-out user get. */
export const SETUP_PAGE = setupPage();
