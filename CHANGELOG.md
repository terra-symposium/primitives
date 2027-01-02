# @terra-symposium/styling

## 0.5.4

### Patch Changes

- Add opt-in shared DataTable row operations with per-row delete eligibility, inferred and explicit numeric/date typography, and a full-width table region in DataTableCard.

## 0.5.3

### Patch Changes

- Set shared dialog title margin to zero and use the primary-11 description color.

## 0.5.2

### Patch Changes

- Explicitly render a solid inset DataTable search focus outline in both the legacy packaged stylesheet and Tailwind 4 hosts, preventing inherited outline resets from hiding keyboard focus and removing the inherited external ring offset.

## 0.5.1

### Patch Changes

- Keep DataTable search focus visible inside scroll-clipped layouts, render Add as an icon-only control, and keep the Sort trigger label stable while marking the selected option in its popover.
- Preserve the labelled and disabled native creation controls inside transparent fragments, including slotted links and domain-owned siblings. Existing Auth 0.5.0 peer compatibility remains unchanged.

## 0.5.0

### Minor Changes

- Standardize optional table Add, inline Search, Sort, Filter and View controls. Table surface variants own inherited tonal action styling; preserve existing default/editor behavior.
- Export the native single-choice picker and controlled table reordering with a generated compatibility stylesheet.
- Consolidate the pending shared CodeBlock, configured table, and descriptive menu variant source changes.

### Patch Changes

- Preserve the public type aliases exported by the published 0.4.0 package and existing CSS subpaths.
- Keep solid-action contrast colors, label associations, non-prose dialog surfaces, compact accessible table cells and server-rendered hue palettes consistent.
- Allow applications to override the shared display font.

The local source metadata had remained at 0.3.0 while 0.4.0 was already published. This release advances the reconciled source and verified public package contract without inventing an unavailable historical release record.

### Published workspace artifacts

Both public npm packages were independently built and published from their original release commits. The registry version and SHA-512 integrity values below were verified after publication.

| Package                                                                   | Version | Verified release source commit             |
| ------------------------------------------------------------------------- | ------- | ------------------------------------------ |
| [Styling](https://www.npmjs.com/package/@terra-symposium/styling/v/0.5.0) | 0.5.0   | `3d63765ba174d7b7e92d7f9e9d1eb0b7abe74a56` |
| [Auth](https://www.npmjs.com/package/@terra-symposium/auth/v/0.5.0)       | 0.5.0   | `ade7b1dfc2ad4ef09fec55c47d61549b7867c842` |

- Styling: `sha512-CChnmT9vHbhhNS9G+KToMCPR6T+PqQe8ocyb79v1Z9+3Xmkka/boLInXtNO8FQoPYAAl7Nd8k2+Pugs1KHxtAg==`
- Auth: `sha512-ohPZSJ0UUJAOxPed6D64eAcJNCiyymLiNxG5u6bMcrg2DKuc2EmTqw0VArh0HdZ0/JBh6b2wz1lStc8uqdytIg==`

The two independent release histories were combined linearly at `6f17e6e05ba3d2518f28e706a6214414bac4ae10`. All fifty changed package, documentation and test paths match the corresponding original release source blobs; the original release tips are retained under the local provenance tags `styling-v0.5.0` and `auth-v0.5.0`. Synchronising this source record does not republish either package or initiate a Portfolio deployment.

## 0.3.0

### Minor Changes

- Export shared Fieldset and Legend components for consistently styled semantic form groups.

### Patch Changes

- b15c48d: Align primary tonal buttons and surfaces with the palette by using `primary-2` backgrounds and `primary-3` hover backgrounds.
- dcc9e1b: Export shared brand components for the Media Kit and documentation.

## 0.2.0

### Minor Changes

- 4e3eb02: Add a document creation entry point with editable Terra-branded PowerPoint, spreadsheet and Word templates, including saturation and consumer branding overrides.
- 4e3eb02: Consolidate the shared UI and Docs styles into `@terra-symposium/styling/global.css`, keep visual effects as an optional stylesheet, and source the palette from the host's dynamic hue theme.

### Patch Changes

- 05d3f19: Standardize repository structure, release metadata, documentation, and verification entry points.

## 0.1.28

### Patch Changes

- Add data-driven form and table renderers, consolidate Salesphere UI components, and support the shared primary and secondary hue palettes.

## 0.1.26

### Patch Changes

- Include the canonical Typography prose component styles in the shared Docs base stylesheet.
- Restore hue and theme exports from the shared `@terra-symposium/styling/ui` entry used by existing hosts.
- Compile the shared primitive and effect styles through the original PostCSS nesting pipeline so published CSS matches the source cascade.
- Restore the original antialiased text rendering in the shared Docs base styles.

## 0.1.20

### Patch Changes

- Expose the primitive base separately so Docs can compile shared responsive utilities in one cascade.

## 0.1.19

### Patch Changes

- 1b62625: Ship the restored global UI cascade and font assets through the versioned Styling package.
- Restore the original Docs base, component, and typography styles in the shared Styling package, including the original font assets and Docs-only preflight entrypoint.
