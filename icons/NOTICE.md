# Notices for `icons/`

This notice applies only to the files in this `icons/` folder. It does not add, change or remove the terms of anything else in this repository (for example `theme/`).

The icons come from several sources, each with its own terms. `mermaid/bunnings.json` and `plantuml/bunnings-sprites.puml` are generated from `svg/*.svg` and contain the same artwork, so the same terms apply to them. Check the table before reusing an icon outside Bunnings architecture diagrams.

## Icons and terms

| Icons (`svg/<id>.svg`) | Source | Terms | Changes made here |
| --- | --- | --- | --- |
| `cloudflare`, `apollo-graphql`, `kubernetes`, `sap`, `sitecore`, `okta`, `firebase`, `google-maps` | [Simple Icons](https://github.com/simple-icons/simple-icons) 16.41.0 (slugs `cloudflare`, `apollographql`, `kubernetes`, `sap`, `sitecore`, `okta`, `firebase`, `googlemaps`) | CC0 1.0 ([text](LICENSES/CC0-1.0.txt)) for the artwork. The marks remain the property of their owners, see [Trademarks](#trademarks-and-brand-guidelines). | Placed on the 24×24 canvas. Brand colour from the Simple Icons data applied as `fill`. |
| `salesforce` | [SVG Logos](https://github.com/gilbarbara/logos) `salesforce.svg`, via Iconify [`logos:salesforce`](https://icon-sets.iconify.design/logos/salesforce/) | CC0 1.0 ([text](LICENSES/CC0-1.0.txt)) for the artwork. The mark remains the property of its owner. | Scaled and centred on the 24×24 canvas. |
| `apigee` | Google Cloud "Apigee API Platform" icon (two-tone version), as published by Google in the Apache-2.0 repository [GoogleCloudPlatform/devrel-demos](https://github.com/GoogleCloudPlatform/devrel-demos/blob/b2f863f60d6962519871252a5f80aaa39c309520/app-dev/party-game/public/google-cloud-icons/apigee_api_platform.svg) and in Iconify's [`gcp:apigee-api-platform`](https://icon-sets.iconify.design/gcp/apigee-api-platform/) (declared Apache-2.0) | Apache-2.0 ([text](LICENSES/Apache-2.0.txt)). The mark remains the property of its owner. | Modified: CSS classes inlined as `fill` attributes, paths merged (done by Iconify), sized to the 24×24 canvas. This is stated in a comment in the SVG, in the header of the PlantUML sprites and in the licence title of the Iconify JSON. |
| `azure-aks`, `azure-functions`, `azure-blob-storage` | [Azure architecture icons](https://learn.microsoft.com/en-us/azure/architecture/icons/), Azure Public Service Icons V25: "Kubernetes Services", "Function Apps" and "Storage Accounts" (used for Blob Storage) | Microsoft's icon terms, summarised [below](#microsoft-azure-icons). Not CC0 or Apache-2.0. | Resized uniformly from 18×18 to 24×24 with `scale(1.33333)`. `<title>` removed. Artwork otherwise unchanged. |
| `website`, `mobile-app`, `customer`, `experience-api`, `domain-api`, `lob-system`, `sftp`, `data-pipeline`, `edp`, `external-service` | Drawn in-house for Bunnings architecture diagrams, using the colours in [`theme/theme-colours.puml`](../theme/theme-colours.puml), white, and a purple that echoes the external-provider convention in the architecture docs | See [In-house icons](#in-house-icons). | None. |

## In-house icons

The ten icons in the last row are original artwork made for Bunnings architecture diagrams. They are not derived from third-party artwork and contain no Bunnings logo.

No open-source licence is granted for them. They are not covered by the CC0 or Apache-2.0 terms above, and they are not covered by any licence for the rest of this repository, which has none.

## Microsoft Azure icons

Microsoft publishes these icons with its own terms, on the [Azure icons page](https://learn.microsoft.com/en-us/azure/architecture/icons/). That page is authoritative. In summary:

- Microsoft permits use of the icons in architectural diagrams, training materials or documentation. They may be copied, distributed and displayed only for that permitted use unless Microsoft grants explicit permission, and Microsoft reserves all other rights.
- Do use the icons to illustrate how products work together, include the product name near the icon in diagrams, and use the icons as they appear within Azure.
- Don't crop, flip or rotate the icons, distort or change their shape, or use Microsoft product icons to represent your own product or service.

## Trademarks and brand guidelines

Product names, logos and brands are the property of their respective owners. The vendor icons are included only to identify the corresponding products in architecture diagrams. Their presence does not imply endorsement by, or affiliation with, any owner.

CC0 and Apache-2.0 cover the artwork as published by the sources above. They do not grant trademark rights: CC0 section 4(a) and Apache-2.0 section 6 say so expressly. Simple Icons asks users to read its [disclaimer](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md) and to follow each brand's guidelines. Where Simple Icons links them:

- Cloudflare: <https://www.cloudflare.com/trademark/>
- Okta: <https://www.okta.com/terms-of-use-for-okta-content/>
- Firebase: <https://firebase.google.com/brand-guidelines>

If a brand owner asks for an icon to be changed or removed, delete its SVG from `svg/`, add a replacement if needed, and run `node icons/build.mjs`.

## Adding or changing an icon

Add or update its row in the table above in the same change, with the source, the terms and any modifications. Third-party SVGs also carry a one-line provenance comment pointing here, as the first child of the `<svg>` element. The generator drops comments, so the generated files point here from the header of the PlantUML sprites and from the licence title of the Iconify JSON instead.
