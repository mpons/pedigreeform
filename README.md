# Pedigree form

This project is a small web app that allows its users (MDs or patients) to create a family pedigree ahead of a genetic consultation.
The visual rendering of the tree is based done by https://github.com/mpons/pedigreejs-render which is an indirect fork of https://github.com/CCGE-BOADICEA/pedigreejs.

The project builds in two different versions. One meant to be used by doctors and another meant for patients.

* Doctor version (desktop first) of the form can be tested here: https://mpons.github.io/pedigreeform/form-doctor/
* The patient version (mobile first) of the form can be tested here: https://mpons.github.io/pedigreeform/form/

## Setup

### Install dependencies

```bash
npm install
```

### Development

```bash
# Default dev server
npm run dev

# Mode-specific dev servers
npm run dev:doctor
npm run dev:patient
```

### Build

There are different build versions for different versions of the stammbaum Programm.

* `doctor` will build a version that is the "standalone" version for doctors
* `patient` will build a version that is the "standalone" version for patients


```bash
# Default build
npm run build

# Mode-specific builds
npm run build:doctor    # outputs to ./dist-doctor/
npm run build:patient   # outputs to ./dist/
```

### Remote storage (optional)

The form can load a pedigree from, and save it to, your own backend. Nothing is
configured by default: loading is enabled when `VITE_PEDIGREE_LOAD_URL` is set,
saving (a "Save" entry in the menu) when `VITE_PEDIGREE_SAVE_URL` is set.

All options are documented in [`.env`](.env). Override them in a git-ignored
`.env.local` / `.env.<mode>.local`, or as environment variables at build time.
For example:

```dotenv
VITE_PEDIGREE_LOAD_URL=https://example.org/api/pedigrees/{{caseId}}
VITE_PEDIGREE_SAVE_URL=https://example.org/api/pedigrees/{{caseId}}
VITE_PEDIGREE_SAVE_METHOD=PUT
VITE_PEDIGREE_API_HEADERS={"Authorization":"Bearer {{window.apiToken}}"}
```

`{{caseId}}` is replaced by the case id. `{{window.xxx}}` is read from `window`
at request time, so a host page embedding the form can provide credentials at
runtime instead of baking them into the build. When loading, a `404` or an
empty response starts a new tree.

### Embedding the form in another application

Every `v*` tag (`git tag v0.2.0 && git push origin v0.2.0`) publishes a GitHub
release with `pedigreeform.tar.gz`, a build (`npm run build:embed`) that can be
served under any path. The latest one is always available at
https://github.com/mpons/pedigreeform/releases/latest/download/pedigreeform.tar.gz

It contains:

* `assets/`: the bundle
* `manifest.json`: the [Vite manifest](https://vite.dev/guide/backend-integration),
  `manifest["index.html"]` gives the entry script (`file`), its stylesheets
  (`css`) and the chunks to preload (`imports`), so a host page can include
  them without knowing the hashed file names
* `index.html`: a page that loads the form with its default configuration
* `VERSION`: the release tag

The host page provides a `<div id="root"></div>`, and can configure the form
at runtime, before loading the entry script, instead of rebuilding it:

```html
<script>
    window.pedigreeFormConfig = {
        basePath: '/pedigree/',
        appVersion: 'doctor',
        loadUrl: '/api/pedigrees/{{caseId}}',
        saveUrl: '/api/pedigrees/{{caseId}}',
        saveMethod: 'PUT',
        headers: { 'X-User': '{{window.currentUser}}' },
    }
</script>
<script type="module" src="/pedigree/assets/index-[hash].js"></script>
<link rel="stylesheet" href="/pedigree/assets/index-[hash].css" />
```

Each key overrides the matching build variable (see [Remote storage](#remote-storage-optional)):
`appVersion` (`doctor` or `patient`), `loadUrl`, `loadMethod`, `saveUrl`,
`saveMethod`, `headers` (object), `withCredentials`, `payloadKey`,
`payloadStringify`. `basePath` is the path the form is served under; when
omitted it is derived from the location of `assets/`.

The form routes on the client (e.g. `/pedigree/<caseId>/load`), so the server
must answer every path under `basePath` with the host page.

### Lint

```bash
npm run lint
```
https://mpons.github.io/pedigreeform/form-doctor/
