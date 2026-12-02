## AutoGrow: new dishes for TanyaDulu

AutoGrow ranked 627 Wikipedia articles from the lists of Malaysian and Singaporean dishes by page views, kept the real dishes the app is missing, and drafted **5 new dishes** from their articles. Every Red ("usually contains") ingredient is backed by a quote found in the article; unproven ones were made Amber. AutoVerify then checked each new dish on its own. No existing dish was changed. Health levels and customization tips are AI estimates: check them, and delete any dish you disagree with from `src/data/dishes.json` before merging.

| Check | Result |
| --- | --- |
| data check | passed |
| app tests | passed |

### New dishes

| Dish | Views (30 days) | Usually contains (Red) | May contain (Amber) | Health (sugar/sodium/chol.) | Checked by AutoVerify |
| --- | --- | --- | --- | --- | --- |
| [Malay sponge cake](https://en.wikipedia.org/wiki/Malay_sponge_cake) | 26,352 | wheat flour (wheat); eggs (egg) | butter (dairy); lard (lard); beer (alcohol) | high/medium/medium | supported |
| [Pau](https://en.wikipedia.org/wiki/Baozi) | 13,793 | wheat flour (wheat) | quail egg (egg); meat (meat); chicken (chicken) | medium/medium/medium | supported |
| [Chow mein](https://en.wikipedia.org/wiki/Chow_mein) | 13,268 | wheat noodles (wheat) | soy sauce (soy); chicken (chicken); pork (pork); beef (beef); shrimp (shellfish); egg (egg) | low/high/medium | supported |
| [Milo](https://en.wikipedia.org/wiki/Milo_%28drink%29) | 12,003 | milk powder (dairy); wheat (wheat); soya lecithin (soy) | none | high/low/low | supported |
| [Mooncake](https://en.wikipedia.org/wiki/Mooncake) | 11,980 | wheat flour (wheat); salted duck egg yolks (egg) | peanuts (peanut); walnuts and almonds (tree_nut); sesame seeds (sesame); Chinese ham (pork); lard (lard) | high/medium/high | supported |

Merge to publish the dishes; Vercel redeploys and AutoVerify checks them every week. Until then, each AutoGrow run replaces this pull request with its latest drafts, unless you have pushed your own edits to the branch.
