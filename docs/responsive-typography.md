# Responsive typography

Select a role by what the text does. Use HTML heading levels for document structure. Use the visual variants when the same heading level needs a different treatment. For example, an editorial hero can use an H1 with the Display style.

The table shows Balanced profile sizes in CSS pixel equivalents at a 16px root. Width means the content area available to the text. Sizes interpolate continuously between 320px and 960px and stop growing beyond those endpoints.

| Role | 320px | 640px | 960px | Use |
| --- | ---: | ---: | ---: | --- |
| Body / H6 | 16 | 16 | 16 | Reading text or a low-level heading, distinguished by weight |
| H5 | 18 | 18 | 18 | Small subsection |
| H4 / Subtitle | 20 | 20 | 20 | Subsection |
| H3 / Title | 22 | 24 | 26 | Group or component title |
| H2 / Headline | 24 | 28 | 32 | Major section |
| H1 / Page title | 28 | 36 | 44 | Main page title |
| Display / Marketing | 32 | 44 | 56 | Editorial hero or brand statement |
| Brand lockup | 18 | 21 | 24 | Name alongside a logo |
| Lead | 18 | 18 | 18 | Introductory text |
| Small / Eyebrow | 14 / 12 | 14 / 12 | 14 / 12 | Secondary text or a short label |

The H2-to-H1 increment is twice the H3-to-H2 increment. The reference profile is defined in [the role map](../source/sass/mixin/_type-roles.scss). To change a curve, edit its endpoints there. The generator derives the slope and intercept from the reference widths. For example, the container-sized H1 is `clamp(1.75rem, 1.25rem + 2.5cqi, 2.75rem)`.

## Choose the reference width

- **Component or column:** Add `o-type-container` to an ancestor whose inline size is set by the layout. Put headings inside it. Avoid adding inline-size containment to intrinsic-width boxes. A nearer eligible size container will govern container units, so check the computed width if a component adds a nested container.
- **Viewport-wide layout:** Add `o-type-viewport` to a standalone layout region designed to track the viewport. Keep it outside container-sized contexts.
- **Unscoped:** The narrow end is the default when no sizing context is established or container queries are unavailable.
- **Hero:** The title uses Display on the hero text slot. The call-to-action variant sizes the inner heading from its own grid cell. The byline and body stay at fixed reading roles.
- **Brand:** The standard lockup wraps in document flow and can stack when the logo and name no longer fit side by side. Give a standalone placement a `brand-slot` inline-size container to enable fluid sizing. Header already provides this context. An explicit `aspectRatio` opts into the fixed SVG treatment and needs content that fits the supplied ratio.

## Apply the roles

Typography keeps the theme's unitless heading line height and heading weight. Long words can break if needed. The hero balances title lines where supported. Body and lead use the body rhythm. Brand lockup text uses a unitless line height of 1.2 and wraps without a fixed text height.

Use the Marketing variant or `u-type-display` for Display styling. Use the class when you need Display on a semantic heading. Avoid hard line breaks added solely to fit a particular screen.

The Type Scale selector adjusts H3, H2, H1, and Display independently of the reading size. At a 16px root, Compact subtracts 1, 2, 4, and 6px from those roles. Expressive adds the same amounts. For example, H1 ranges from 24–40px in Compact, 28–44px in Balanced, and 32–48px in Expressive. Saved custom ratios interpolate within these bounds. Numbered `--font-size-*` tokens continue to use the original ratio calculation for legacy consumers. Explicit typography aliases, inherited font-size hooks, and existing component size overrides still take precedence over role defaults. Multipliers apply after resolution. The reference table assumes the Standard body size and default multipliers. Keep the body at the reading size selected by the theme.

## Review a change

Compare title sizes in 320px, 640px and 960px text slots. Include a narrow column on a wide viewport and the same column on a phone. Check that long Swedish titles and municipality names can wrap, that the brand logo remains visible, and that title text stays within its slot. Exercise 200% text enlargement and reflow at 320 CSS px, including headlines in heroes and header brand lockups. Check overflow and content loss at enlarged sizes even when the formula uses rem bounds.

See [WCAG Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and [WCAG Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).
