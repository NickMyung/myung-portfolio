# RSCH / MENU public comparison

The `yung-portafolio-compare-layouts` branch retains the layout previews for local
review. Its `vercel.json` disables automatic deployments for this branch.

On the public routes, CSS displays the RSCH header at 768 CSS pixels and above,
and MENU's bottom navigation and category shortcuts below 768 CSS pixels.
Both layouts share the page content and URLs. The explicit `version` parameter
forces a layout for review and shows the comparison selector. Legacy `version=v3`
requests on the homepage fall back to the RSCH preview.

## URLs and destinations

| Content | Public URL | RSCH preview | MENU preview |
| --- | --- | --- | --- |
| Overview | `/` | `/?version=rsch` | `/?version=menu` |
| Professional work | `/work` | `/work?version=rsch` | `/work?version=menu` |
| Scientific contribution | `/research#academic-service` | `/research?version=rsch#academic-service` | `/research?version=menu#academic-service` |
| Personal projects | `/personal` | `/personal?version=rsch` | `/personal?version=menu` |
| Profile | `/about` | `/about?version=rsch` | `/about?version=menu` |
| Contact | `/about#contact` | `/about?version=rsch#contact` | `/about?version=menu#contact` |

Case URLs are shared and choose the presentation with the version parameter.
The switch maps a section to its corresponding page, retains valid case paths,
and supports browser history. Radio controls use the arrow keys and restore
focus after changing layouts. Every MENU internal link preserves the MENU query.
The standalone MENU branch uses the same routes without requiring the query or
showing a comparison bar.

## Sources and synchronization

The original RSCH components remain in `src/components`. MENU is an isolated,
generated source snapshot under `src/menu`, sourced from the committed
`myung-portafolio-menu` branch. Both read the single root `portfolio_data.json`.
The synchronization helper verifies editorial data equality before copying;
`src/menu/source-manifest.json` records the input commit and content hashes.
Do not edit generated source files directly. Hashes describe canonical Git source
text with LF line endings.

After committing changes on MENU, run from main:

```powershell
node scripts/sync-menu-snapshot.cjs myung-portafolio-menu
npm run build
```

`MenuEnvironment` provides the URL adapter for the explicit MENU preview.
The public wrapper renders one copy of the content and uses CSS to choose the
visible navigation at the breakpoint.

## Checks

With the updated main build running:

```powershell
$env:PORTFOLIO_TEST_URL='http://127.0.0.1:3072'
npm run test:versions
$env:PORTFOLIO_TEST_QUERY='menu'
npm run test:menu
```

The MENU suite also runs directly against a standalone MENU server without
`PORTFOLIO_TEST_QUERY`. Browser checks cover 320, 390, 1024 and 1440 px, active
navigation, keyboard and Escape, work filters, legacy hashes, simulator opening,
version changes from interior pages, browser history and branch content parity.
