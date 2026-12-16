# Labbie (v3.8.3)

## Illustration credits
The container illustrations in `img/containers/` (tubes, urine container, swabs, stool and FIT containers) are **original artwork by
Kimberley Williams** and are used with her permission. They are shown on the collection plan cards only where the container named in
the source data clearly matches the drawing. Small label text in some drawings (e.g. "Mulittest", "Transpot" on the Multitest swab, and
the stool container / eSwab labels) is part of the artwork and is used as-is.

When v3.8 is published, add this credit to the deploy repo README as well.

Illustration use (t228d, 2026-10-21; published in v3.8.14): `copan_blue_cap_swab_medium.webp` (Kimberley's blue-top COPAN Amies swab drawing; she confirmed
it is the COPAN Amies swab) was previously unassigned. It is now shown on ONE card only, the D2350 'Vaginitis - initial (BV & yeast)' card
(local rule `bv_yeast_copan_red`, alt text "COPAN blue-top Amies swab"). No other card (GC culture, throat, wound, nose, sputum, vaginal C&S)
uses it.

Illustration use (t305/t306, 2026-10-27; draft, not published): bacterial C&S cards (C&S nose, C&S wound, C&S throat) show the existing `copan_blue_cap_swab_medium.webp` via `thumbOf` id allowlist (alt "COPAN blue-top Amies swab"), same drawing BV/yeast already uses via kitRule `bv_yeast_copan_red`. Kimberley's Mini Culturettes photo (`copan_gel_amies_single_plastic.webp` if present) is **not** mapped to any card. Not used on HPV FLOQ, Aptima, or GC eSwab. Practice: Copan Gel Amies (blue top) for bacterial cultures; LifeLabs nose/wound pages say Liquid Amies — clarification pending LifeLabs.
