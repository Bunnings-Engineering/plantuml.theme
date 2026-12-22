# Bunnings architecture icons

Icons for architecture and sequence diagrams: the vendor platforms Bunnings runs on, plus reusable Bunnings concepts (website, mobile app, customer, Experience API, Domain API, line-of-business system, SFTP, data pipeline, EDP). They come as individual SVGs, a [Mermaid](https://mermaid.js.org/) icon pack and PlantUML sprites.

| Path | What | Edit by hand? |
| --- | --- | --- |
| [`svg/<id>.svg`](svg) | One 24×24 SVG per icon. The source of truth. | Yes |
| [`mermaid/bunnings.json`](mermaid/bunnings.json) | [Iconify icon set](https://iconify.design/docs/types/iconify-json.html) with prefix `bunnings`, for Mermaid. | No, generated |
| [`plantuml/bunnings-sprites.puml`](plantuml/bunnings-sprites.puml) | PlantUML sprites, loaded with `!include`. | No, generated |
| [`build.mjs`](build.mjs) | Lints the SVGs and generates the two files above. | |
| [`NOTICE.md`](NOTICE.md) | Where each icon comes from and the terms it comes with. | |

Check [`NOTICE.md`](NOTICE.md) before using an icon outside Bunnings architecture diagrams. The terms in it apply only to this folder.

## Icons

Bunnings concepts, drawn in-house in the colours of [`theme/theme-colours.puml`](../theme/theme-colours.puml), plus white and, for external services, a purple:

| Icon | Id | Use for |
| --- | --- | --- |
| <img src="svg/website.svg" width="32" alt="website"> | `website` | Customer-facing websites |
| <img src="svg/mobile-app.svg" width="32" alt="mobile-app"> | `mobile-app` | Mobile apps |
| <img src="svg/customer.svg" width="32" alt="customer"> | `customer` | Customers and other end users |
| <img src="svg/experience-api.svg" width="32" alt="experience-api"> | `experience-api` | Any Experience API |
| <img src="svg/domain-api.svg" width="32" alt="domain-api"> | `domain-api` | Any Domain API |
| <img src="svg/lob-system.svg" width="32" alt="lob-system"> | `lob-system` | Any internal line-of-business system |
| <img src="svg/sftp.svg" width="32" alt="sftp"> | `sftp` | SFTP endpoints and file transfers |
| <img src="svg/data-pipeline.svg" width="32" alt="data-pipeline"> | `data-pipeline` | Data pipelines and feeds |
| <img src="svg/edp.svg" width="32" alt="edp"> | `edp` | Enterprise Data Platform |
| <img src="svg/external-service.svg" width="32" alt="external-service"> | `external-service` | A third-party service that has no icon in this pack (see [below](#systems-without-an-icon)) |

Vendor platforms:

| Icon | Id | Use for |
| --- | --- | --- |
| <img src="svg/cloudflare.svg" width="32" alt="cloudflare"> | `cloudflare` | Cloudflare |
| <img src="svg/apollo-graphql.svg" width="32" alt="apollo-graphql"> | `apollo-graphql` | Apollo GraphQL |
| <img src="svg/apigee.svg" width="32" alt="apigee"> | `apigee` | Apigee API gateways |
| <img src="svg/kubernetes.svg" width="32" alt="kubernetes"> | `kubernetes` | Kubernetes |
| <img src="svg/azure-aks.svg" width="32" alt="azure-aks"> | `azure-aks` | Azure Kubernetes Service |
| <img src="svg/azure-functions.svg" width="32" alt="azure-functions"> | `azure-functions` | Azure Functions |
| <img src="svg/azure-blob-storage.svg" width="32" alt="azure-blob-storage"> | `azure-blob-storage` | Azure Blob Storage |
| <img src="svg/sap.svg" width="32" alt="sap"> | `sap` | SAP products |
| <img src="svg/sitecore.svg" width="32" alt="sitecore"> | `sitecore` | Sitecore |
| <img src="svg/salesforce.svg" width="32" alt="salesforce"> | `salesforce` | Salesforce |
| <img src="svg/okta.svg" width="32" alt="okta"> | `okta` | Okta |
| <img src="svg/firebase.svg" width="32" alt="firebase"> | `firebase` | Firebase |
| <img src="svg/google-maps.svg" width="32" alt="google-maps"> | `google-maps` | Google Maps |

Always label the box with the system's name. Use one concept icon for every system of that kind instead of drawing a new icon per API or system.

## Pin to a commit

Reference the icons by full commit SHA, never `main`, a branch or a tag. Then a diagram renders the same way until you choose to update its SHA, even if icons change later.

```text
https://raw.githubusercontent.com/Bunnings-Engineering/plantuml.theme/<commit-sha>/icons/mermaid/bunnings.json
https://raw.githubusercontent.com/Bunnings-Engineering/plantuml.theme/<commit-sha>/icons/plantuml/bunnings-sprites.puml
https://raw.githubusercontent.com/Bunnings-Engineering/plantuml.theme/<commit-sha>/icons/svg/<id>.svg
```

`<commit-sha>` is the full 40-character SHA of a commit on `main` that contains the icons you need.

## Mermaid

Load the pack under the prefix `bunnings`, then use `bunnings:<id>` anywhere Mermaid takes an icon.

With [mermaid-cli](https://github.com/mermaid-js/mermaid-cli) (`prefix#url`; `file://` URLs also work for local checks):

```sh
mmdc -i diagram.mmd -o diagram.svg \
  --iconPacksNamesAndUrls "bunnings#https://raw.githubusercontent.com/Bunnings-Engineering/plantuml.theme/<commit-sha>/icons/mermaid/bunnings.json"
```

With Mermaid on a web page:

```js
mermaid.registerIconPacks([
  {
    name: 'bunnings',
    loader: () =>
      fetch('https://raw.githubusercontent.com/Bunnings-Engineering/plantuml.theme/<commit-sha>/icons/mermaid/bunnings.json').then((res) => res.json()),
  },
]);
```

Architecture diagram, with `service` and `group` icons:

```text
architecture-beta
    group edge(bunnings:cloudflare)[Cloudflare]
    service apollo(bunnings:apollo-graphql)[Apollo GraphQL] in edge
    service apigee(bunnings:apigee)[Apigee]
    apollo:R -- L:apigee
```

Flowchart, with an `icon` shape:

```text
flowchart LR
    web@{ icon: "bunnings:website", form: "square", label: "Website", pos: "b", h: 48 }
    api@{ icon: "bunnings:experience-api", form: "square", label: "Experience API", pos: "b", h: 48 }
    web --> api
```

A missing or misspelt icon renders as Mermaid's blue "?" square. GitHub's own Mermaid renderer cannot load custom icon packs, so `bunnings:` icons do not resolve in a Mermaid block in rendered Markdown. Render the diagram with `mmdc` and embed the image instead.

## PlantUML

Include the sprites, then use `<$bunnings_<id>>` in a name or label, writing the `-` in an id as `_`. The sprites render in both PNG and SVG output, and `{scale=2}` doubles their size.

```text
@startuml
!include https://raw.githubusercontent.com/Bunnings-Engineering/plantuml.theme/<commit-sha>/icons/plantuml/bunnings-sprites.puml

participant "<$bunnings_website{scale=2}>\nWebsite" as Web
participant "<$bunnings_cloudflare{scale=2}>\nCloudflare" as Cloudflare
participant "<$bunnings_experience_api{scale=2}>\nCheckout\nExperience API" as CheckoutApi

Web -> Cloudflare : GET /checkout
Cloudflare -> CheckoutApi : GET /checkout
@enduml
```

PlantUML's default sprite parser cannot draw gradients, `<polygon>`s or rotated groups, so the three Azure icons lose their lighter fills and PlantUML may print warnings about them. Put `!pragma svgparser sax` before the `!include` to render them properly. Every other icon looks the same with either parser.

To use one icon by itself, point `<img:>` at its SVG. This only renders in SVG output (it is blank in PNG) and needs the renderer to be allowed to fetch the URL:

```text
@startuml
participant Website
participant "<img:https://raw.githubusercontent.com/Bunnings-Engineering/plantuml.theme/<commit-sha>/icons/svg/cloudflare.svg{scale=2}>\nCloudflare" as Cloudflare
Website -> Cloudflare : GET /
@enduml
```

## Systems without an icon

Some vendors have no mark that can be redistributed, and many systems are internal. Use `external-service` for a third-party service and `lob-system` for an internal line-of-business system, and put the system's name in the label either way.

## Add or change an icon

1. Add or replace `svg/<id>.svg`. The id is lower-case kebab-case.
2. Add or update the icon's row in [`NOTICE.md`](NOTICE.md). Third-party icons also get a one-line provenance comment as the first child of the `<svg>` element, like the existing ones.
3. Run `node icons/build.mjs` (Node.js 18 or later, no dependencies), and commit the SVG together with the regenerated files. `node icons/build.mjs --check` fails if they are out of date.
4. Check the icon with `mmdc` and PlantUML as above before you open the pull request.

The build rejects an SVG unless it:

- has a `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">` root with no other attributes (PlantUML ignores root attributes, so a fill cannot live there)
- gives every `<path>`, `<circle>`, `<ellipse>`, `<rect>`, `<polygon>`, `<polyline>` and `<line>` its own `fill` attribute (an unset fill takes the text colour in PlantUML, and its SAX parser ignores a fill on a parent `<g>`)
- uses only those shapes plus `<g>`, `<defs>`, `<linearGradient>`, `<radialGradient>` and `<stop>`, with double-quoted attributes and no `style`, `class`, `href` or event-handler attributes (diagram tools inline the icons, so they must stay inert)
- only uses `url(#id)` to point at an id inside the same icon, and keeps every id unique across all icons (diagram tools put many icons in one document)

Comments and `<title>` or `<desc>` text are dropped from the generated files.

PlantUML's default sprite parser draws only `<path>`, `<circle>`, `<ellipse>` and `<g>`. It silently skips `<rect>`, `<polygon>`, `<polyline>`, `<line>` and gradients, which only the SAX parser draws. The build does not reject them, so use the first four for a new icon unless it is fine for it to need `!pragma svgparser sax`, as the Azure icons do.

Changing an icon in `main` does not change any diagram that pins an earlier commit. Update the pinned SHA to adopt the change.

## Tested with

mermaid-cli 12.2.0 (Mermaid 12.4.1) and PlantUML 1.2026.10.
