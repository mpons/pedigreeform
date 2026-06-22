# Pedigree form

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

