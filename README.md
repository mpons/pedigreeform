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

### Lint

```bash
npm run lint
```
https://mpons.github.io/pedigreeform/form-doctor/
