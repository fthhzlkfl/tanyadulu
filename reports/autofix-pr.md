## AutoFix: data fixes drafted from the latest AutoVerify run

59 flagged dishes were reviewed by AI. **68 additions** to 36 dishes passed the safety rules and are in this pull request; 5 drafted edits were rejected by the rules, 7 gaps were skipped by the AI as not real ingredients, and duplicate edits for a group already covered were dropped. AutoFix only adds warnings: no ingredient was removed or downgraded. Delete any line you disagree with from `src/data/dishes.json` before merging.

| Check | Result |
| --- | --- |
| data check | passed |
| app tests | passed |

### Additions to review

| Dish | Adds | Group | List | Note shown in the app | Evidence from the source |
| --- | --- | --- | --- | --- | --- |
| Satay | fish sauce | fish | may contain (Amber) | Some cooks use fish sauce in the marinade. | "fish and soy sauce" |
| Satay | soy sauce | wheat | contains (Red) | Soy sauce is typically used to marinate the meat skewers. | "low-sodium soy sauce" |
| Satay | soy sauce | soy | contains (Red) | Soy sauce is typically used to marinate the meat skewers. | "low-sodium soy sauce" |
| Nasi Goreng Kampung | chicken | chicken | may contain (Amber) | Some variations of this dish include pieces of chicken. | "it often features protein sources such as chicken" |
| Rojak Buah | you tiao | wheat | contains (Red) | Crispy dough fritters made with wheat flour are a standard ingredient in fruit rojak. | "1 dough fritter (you char kueh)" |
| Rojak Buah | beancurd puffs | soy | contains (Red) | Fried tofu puffs made from soybeans are commonly tossed into the fruit mix. | "2 cups beancurd puffs" |
| Char Kway Teow | fish sauce | fish | contains (Red) | Traditional recipes often use fish sauce for seasoning. | "2 tbsps fish sauce" |
| Wonton Mee | anchovy broth | fish | contains (Red) | Standard wonton mee soup is often prepared using an anchovy-based broth. | "4 Cups Anchovy Broth" |
| Hokkien Mee | anchovies powder | fish | may contain (Amber) | Some hawkers use anchovies powder to enhance the umami broth flavor. | "anchovies powder" |
| Char Siu Rice | oyster sauce | shellfish | contains (Red) | Some cooks use oyster sauce in the marinade and glaze. | "I mix soy sauce, Shaoxing wine, hoisin, and oyster sauce" |
| Char Siu Rice | oyster sauce | mollusc | contains (Red) | Oyster sauce is sometimes used in the pork marinade. | "I mix soy sauce, Shaoxing wine, hoisin, and oyster sauce" |
| Yong Tau Foo | peanut oil | peanut | may contain (Amber) | Some recipes use peanut oil for frying the tofu or vegetables. | "Heat some peanut oil in a pan to medium." |
| Yong Tau Foo | oyster sauce | mollusc | contains (Red) | Oyster sauce is commonly used in the broth or sauce base for seasoning. | "Add half a cup of water, followed by light soy sauce, oyster sauce, taucu, sugar, and ground white pepper." |
| Popiah | crab meat | mollusc | may contain (Amber) | Some hawkers add crab meat to enrich the filling of the popiah. | "Add the crab meat lump." |
| Chee Cheong Fun | fish cakes and fish balls | fish | may contain (Amber) | Kuala Lumpur style versions often include sliced fish cakes and fish balls. | "Kuala Lumpur Style Chee Cheong Fun with fish cakes and fish balls is a very popular street breakfast" |
| Curry Laksa | candlenuts | tree_nut | contains (Red) | Traditional rempah (spice paste) recipes nearly always use pounded candlenuts. | "6 candlenuts" |
| Ayam Goreng Berempah | candlenut | tree_nut | contains (Red) | Ground candlenut is a traditional ingredient used in the spice marinade. | "usually consists of a combination of ground shallot, garlic, Indian bay leaves, turmeric, lemongrass, tamarind juice, candlenut, galangal, salt, and sugar." |
| Ikan Bakar | candlenut | tree_nut | contains (Red) | Candlenuts are commonly blended into the rempah or sambal paste. | "candlenut" |
| Ikan Bakar | margarine | dairy | may contain (Amber) | Some hawkers brush margarine on the fish for extra richness. | "margarine" |
| Lontong | dried cuttlefish | mollusc | may contain (Amber) | Some versions feature a spicy dried cuttlefish sambal topping. | "dried cuttlefish sambal" |
| Lontong | anchovies | fish | contains (Red) | Crispy fried anchovies are commonly added as a garnish or in the sambal. | "anchovies and slices of green bird's eye chili" |
| Lontong | beef liver | beef | may contain (Amber) | Some local stalls serve lontong with sambal goreng containing beef liver. | "beef liver in sambal" |
| Lontong | chicken | chicken | may contain (Amber) | Lontong dry or opor variations may be served with chicken. | "opor ayam" |
| Roti John | minced lamb | mutton | may contain (Amber) | Some vendors use minced lamb as the meat filling instead of beef or chicken. | "minced lamb" |
| Ayam Penyet | anchovies | fish | may contain (Amber) | Some sambal recipes include anchovies or anchovy paste. | "anchovies" |
| Siu Mai | Chinese rice wine | alcohol | may contain (Amber) | Some recipes use Shaoxing rice wine in the pork marinade. | "seasonings of Chinese rice wine (e.g. Shaoxing rice wine)" |
| Siu Mai | chicken stock | chicken | contains (Red) | Chicken stock is commonly used to season the meat filling. | "soy sauce, sesame oil and chicken stock" |
| Sweet and Sour Pork | soy sauce | soy | contains (Red) | The pork is typically marinated in soy sauce before being battered and fried. | "The meat is cut into bite-sized chunks and often marinated in soy sauce" |
| Sweet and Sour Pork | rice wine | alcohol | may contain (Amber) | Some recipes include rice wine in the meat marinade. | "often marinated in soy sauce, rice wine, or light seasoning" |
| Char Siu Bao | egg | egg | may contain (Amber) | Some variations are brushed with an egg wash before cooking. | "It is often coated with an egg and sugar wash before baking" |
| Samosa | peanuts | peanut | may contain (Amber) | Some traditional recipes include diced peanuts in the spiced potato filling. | "with a filling of cooked diced potato, peanuts, and sometimes raisins." |
| Samosa | nuts | tree_nut | may contain (Amber) | Certain rich or festive fillings may contain almonds, pistachios, and walnuts. | "a small pie stuffed with minced meat, almonds, pistachios, walnuts, and spices" |
| Samosa | fish | fish | may contain (Amber) | Unconventional variants exist that use fish fillings like tuna. | "They are filled with a mixture including fish like tuna and onions." |
| Samosa | pork | pork | may contain (Amber) | Non-halal variants may occasionally use minced pork in the meat filling. | "They are filled with chicken, beef, pork, lamb or vegetables" |
| Samosa | beef | beef | may contain (Amber) | Some meat samosas are prepared using minced beef instead of mutton or chicken. | "Fillings include beef, chicken, and lamb" |
| Vadai | yogurt | dairy | may contain (Amber) | Some variations are served garnished with yogurt. | "They are then garnished with dahi (yogurt)" |
| Vadai | wheat | wheat | may contain (Amber) | Certain regional recipes incorporate wheat flour in the batter. | "a vada made from a flour made from bajri, jowar, wheat, rice" |
| Vadai | minced meat | meat | may contain (Amber) | Keema vada variants are prepared using minced meat. | "Keema vada, a vada made from minced meat" |
| Fried Chicken | peanut oil | peanut | may contain (Amber) | Peanut oil is sometimes used as the frying oil. | "corn oil, peanut oil, canola oil, soybean oil, or other vegetable oils are also frequently used." |
| Fried Chicken | soybean oil | soy | may contain (Amber) | Soybean oil is frequently used for deep-frying. | "corn oil, peanut oil, canola oil, soybean oil, or other vegetable oils are also frequently used." |
| Fried Chicken | lard | lard | may contain (Amber) | Traditional recipes may use lard for frying. | "Traditionally, lard is used to fry the chicken" |
| Fish and Chips | peanut oil | peanut | may contain (Amber) | Some food stalls or restaurants may use peanut oil for deep-frying. | "vegetable oils, such as palm oil, rapeseed or peanut oil (used because of its relatively high smoke point) now predominate" |
| Fish and Chips | lard | lard | may contain (Amber) | Traditional recipes in some regions may use lard for frying. | "Traditional frying uses beef dripping or lard" |
| Fish and Chips | beef dripping | beef | may contain (Amber) | Traditional British recipes sometimes use beef dripping for frying. | "Traditional frying uses beef dripping or lard" |
| Spaghetti Bolognese | eggs | egg | may contain (Amber) | Some traditional pasta variants or fresh pasta may use eggs. | "tagliatelle made with eggs" |
| Chicken Nuggets | milk powder | dairy | contains (Red) | Some recipes use milk powder as a binder to hold the nuggets together. | "milk powder to make it hold together" |
| Salmon Sushi | imitation crab meat | shellfish | may contain (Amber) | Some sushi rolls include imitation crab meat made from fish and shellfish. | "imitation crab meat (surimi)" |
| Salmon Sushi | squid | mollusc | may contain (Amber) | Assorted sushi platters may occasionally feature squid alongside salmon. | "squid, eel, yellowtail, salmon, tuna" |
| Ramen | butter | dairy | may contain (Amber) | Some shops add butter, often paired with corn, to enrich the broth. | "butter and corn" |
| Ramen | lard | lard | may contain (Amber) | Some preparations use lard or tonkotsu-based fats for richer flavor. | "sometimes with tonkotsu or lard" |
| Ramen | beef | beef | may contain (Amber) | Some shops serve sliced beef as an alternative to the usual pork chashu. | "some shops serve sliced beef instead of the usual chāshū" |
| Tempura | squid | mollusc | may contain (Amber) | Some variations of tempura may include squid alongside other ingredients. | "Kakiage is a type of tempura made with mixed vegetable strips, such as onion, carrot, and burdock, and sometimes including shrimp or squid" |
| Tempura | sesame oil | sesame | may contain (Amber) | Traditional specialty shops may cook tempura using sesame oil. | "tempura was traditionally cooked using sesame oil. Many specialty shops still use sesame oil" |
| Kimchi Fried Rice | beef | beef | may contain (Amber) | Some variations of this dish are cooked with beef instead of pork. | "however, beef, chicken, bacon, ham, canned tuna, or shrimp can be used." |
| Kimchi Fried Rice | chicken | chicken | may contain (Amber) | Some variations of this dish are prepared with chicken. | "however, beef, chicken, bacon, ham, canned tuna, or shrimp can be used." |
| Japchae | pork | pork | may contain (Amber) | Some traditional recipes use pork instead of or alongside beef. | "Both beef and pork are commonly used for japchae." |
| Pad Thai | squid | mollusc | may contain (Amber) | Pad Thai is sometimes prepared with added squid. | "It may also contain fresh shrimp, crab, squid, or other fish or meat." |
| Pad Thai | meat | meat | may contain (Amber) | Variations of Pad Thai may include meat like chicken or pork. | "It may also contain fresh shrimp, crab, squid, or other fish or meat." |
| Tom Yum Goong | pork | pork | may contain (Amber) | Some local variations may include minced pork in the broth. | "pork, chicken, and seafood" |
| Tom Yum Goong | chicken | chicken | may contain (Amber) | Some recipe variants use chicken stock or meat as an addition. | "pork, chicken, and seafood" |
| Pho | poached chicken egg | egg | may contain (Amber) | Poached chicken egg is sometimes served in a separate bowl. | "Trứng tái: Poached chicken egg (served in a separate bowl)" |
| Tacos | shrimp | shellfish | may contain (Amber) | Some variations use grilled or fried shrimp as a filling. | "Grilled or fried shrimp are used" |
| Tacos | fish | fish | may contain (Amber) | Traditional or coastal varieties may be filled with fish. | "indigenous people living in the lake region of the Valley of Mexico traditionally ate tacos filled with small fish." |
| Tacos | eggs | egg | may contain (Amber) | Breakfast tacos or certain fillings may include eggs. | "soft corn or flour tortilla filled with meat, eggs, or cheese" |
| Tacos | pork | pork | may contain (Amber) | Pork is commonly used as a meat filling in authentic tacos. | "including beef, pork, chicken" |
| Tacos | goat | mutton | may contain (Amber) | Certain traditional recipes use goat meat as a filling. | "made with goat or beef roasted or stewed with spices" |
| Burrito | pork | pork | may contain (Amber) | Some variations of this dish use pork as the meat filling. | "most often a meat such as beef, chicken, or pork" |
| Nachos | chicken | chicken | may contain (Amber) | Some variations of this dish are prepared with grilled chicken. | "often including meats (such as ground beef or grilled chicken)" |

### Needs your decision (no change made)

| Dish | Finding | Claim | AI advice |
| --- | --- | --- | --- |
| Nasi Lemak | unsupported | fried peanuts | Verify if peanuts are considered a standard component in local Nasi Lemak preparations. If standard recipes in Malaysia and Singapore usually include peanuts, update the source citations; otherwise, remove fried peanuts from the 'usually contains' list. |
| Nasi Kerabu | unsupported | fish floss and budu (fermented fish sauce) | Verify if fish floss and budu are standard ingredients in authentic Nasi Kerabu preparations in Malaysia and Singapore. If not universally present, move fish and fermented fish sauce to the mayContain list with an appropriate explanatory note. |
| Soto Ayam | unsupported | chicken and chicken broth | Verify if chicken is consistently used in Soto Ayam recipes and update the 'contains' list or remove the unsupported claim accordingly. |
| Char Kway Teow | unsupported | soy sauce | Verify if soy sauce is a standard ingredient in the recipe and update the list or source reference accordingly. |
| Yong Tau Foo | unsupported | fish paste stuffing | Verify if fish paste is a standard component or optional. If it is not universal, move 'fish' to the 'mayContain' list. |
| Mee Goreng Mamak | unsupported | tofu and soy sauce | Verify if tofu and soy sauce are standard ingredients in Mee Goreng Mamak; soy sauce is typically used for seasoning and coloring, while fried tofu (taufu) is a common component. If verified, keep them; otherwise, adjust the listing. |
| Nasi Briyani | unsupported | ghee and yoghurt | Verify if yoghurt and ghee are standard ingredients in traditional Nasi Briyani recipes in Malaysia and Singapore. If not, remove yoghurt and ghee from the 'contains' list. |
| Curry Laksa | conflict | yellow noodles | Check the source recipe's noodle type. The claim should likely be updated from yellow noodles (wheat) to thin rice noodles (bee hoon). |
| Mee Siam | unsupported | dried shrimp in the gravy or chilli paste | Verify if dried shrimp is standard in the gravy or chilli paste for Mee Siam in Malaysia and Singapore. If not, downgrade it to 'may contain' or remove it. |
| Claypot Chicken Rice | unsupported | dark soy sauce | Check if dark soy sauce is a standard ingredient in claypot chicken rice recipes in Malaysia and Singapore. If confirmed, update the source documentation; otherwise, consider moving dark soy sauce to 'may contain'. |
| Pan Mee | unsupported | anchovy broth and fried anchovies | Verify if anchovy broth and fried anchovies are standard in Pan Mee recipes. If not, reclassify them or remove the fish allergen tag. |
| Kung Pao Chicken | unsupported | soy sauce | Verify whether soy sauce is a standard ingredient in this recipe. Since Kung Pao chicken typically uses soy sauce for seasoning, the claim should likely be retained and supported with a valid source. |
| Kung Pao Chicken | unsupported | soy sauce | Verify whether soy sauce is a standard ingredient in this recipe. Since Kung Pao chicken typically uses soy sauce for seasoning, the claim should likely be retained and supported with a valid source. |
| Mapo Tofu | unsupported | tofu and fermented bean paste | Verify the standard recipe ingredients in our sources and update the 'contains' list to reflect actual tofu and fermented bean paste usage. |
| Mapo Tofu | unsupported | minced pork | Check whether minced pork is a standard component in the regional recipes we track and adjust the 'contains' list accordingly. |
| Char Siu Bao | unsupported | wheat bun | Verify if the source explicitly mentions wheat. Since buns are typically made from wheat flour, consider keeping wheat under 'contains' with updated source backing. |
| Char Siu Bao | unsupported | soy and hoisin in the filling | Check if the source mentions soy or hoisin. Soy sauce is standard in char siu marinade, so the claim should be retained if supported by broader culinary standards. |
| Butter Chicken | unsupported | butter, cream and yoghurt | Verify if the sources mention butter, cream, and yoghurt for this recipe. If confirmed in standard preparations, update the sources or retain the items as they are essential to Butter Chicken. |
| Samosa | unsupported | wheat pastry | Verify if wheat pastry is standard for samosas in the region. Since pastry is fundamental to a samosa, retain wheat under contains if it is universally made with wheat flour, or move it to supported sources. |
| Cheeseburger | unsupported | bun | Verify if the source implies the bun is optional or if it is a standard component. If a cheeseburger standardly includes a bun, update the sources or change the claim to 'may contain' if buns can be substituted. |
| Spaghetti Bolognese | unsupported | spaghetti | Verify whether the standard recipe uses spaghetti or another pasta type, and update the base ingredients accordingly. |
| Margherita Pizza | unsupported | pizza crust | Check the source data to verify the exact wording for the wheat crust ingredient. The likely correct change is to rephrase the standard component to match the verified source. |
| Pepperoni Pizza | unsupported | pizza crust | Verify source documentation for standard pizza crust ingredients. You should likely keep 'pizza crust' as it is fundamental to the dish. |
| Pepperoni Pizza | unsupported | mozzarella | Check if mozzarella is explicitly listed in the reference recipes. It is a standard component and should remain listed under contains. |
| Pepperoni Pizza | unsupported | pepperoni (beef at halal chains) | Confirm how pepperoni is categorized in local menu sources. Ensure both beef and pork variants are accurately reflected for the region. |
| Salmon Sushi | unsupported | soy sauce | Verify if the source explicitly mentions soy sauce. Since soy sauce is a standard accompaniment served with salmon sushi, you may want to keep it in the list even if not named in this specific source. |
| California Roll | unsupported | crab stick (surimi) and fish roe | Verify the standard recipe for California rolls in the region. If surimi and fish roe are not standard, reclassify them as 'may contain' due to common variations. |
| California Roll | unsupported | mayonnaise | Check if mayonnaise is a standard component of the filling or topping. If it is not consistently used, move it to the 'may contain' list. |
| Ramen | unsupported | ramen noodles | Verify if the claim about ramen noodles needs sourcing or is common knowledge. Since ramen is fundamentally noodle-based, consider adding a source or keeping the wheat tag under ingredients. |
| Chicken Katsu Curry | unsupported | breadcrumbs and curry roux | Check the standard recipe sources for Chicken Katsu Curry to confirm if breadcrumbs and curry roux are documented ingredients. If verified, keep them; otherwise, adjust the allergen list. |
| Chicken Katsu Curry | unsupported | egg wash | Review culinary references to see if egg wash is universally used for breading the chicken cutlet. If not consistently supported by sources, consider moving it to mayContain or removing it. |
| Teriyaki Chicken Don | unsupported | teriyaki sauce (soy sauce) | Verify if the teriyaki sauce is officially documented as part of the standard recipe in your source database. Since teriyaki sauce inherently contains soy sauce (soy and wheat), you should either restore the soy and wheat components or update the source references. |
| Tempura | unsupported | prawns (ebi) | Check if 'prawns (ebi)' should be moved to 'may contain' or kept under 'usually contains' based on general culinary standards in the region, as the specific source text didn't explicitly mandate 'usually'. |
| Bibimbap | unsupported | gochujang and soy sauce | Verify the standard recipe for Bibimbap in the region. Gochujang and soy sauce are fundamental components of the dish's seasoning and should remain listed as 'contains' if confirmed. |
| Japchae | unsupported | sesame oil and seeds | Verify if sesame is part of the standard recipe. If confirmed, retain it despite missing source text; otherwise, adjust the listing. |
| Japchae | unsupported | soy sauce | Check whether soy sauce is essential to japchae preparation. Since soy sauce is standard for seasoning the noodles, keep it if appropriate. |
| Pho | unsupported | beef and beef broth | Verify if beef and beef broth are standard for this dish. Since beef is fundamental to standard pho, keep it while confirming source documentation. |
| Chicken Shawarma | conflict | yoghurt marinade or sauce | Verify if the local standard for Chicken Shawarma in Malaysia and Singapore prioritizes tahini over yogurt. If confirmed, update the 'mayContain' list to include sesame and consider moving dairy to a secondary status. |
| Nachos | unsupported | cheese and sour cream | Verify whether cheese and sour cream are standard components in the recipe. If they are essential to the dish, update the documentation to reflect this or remove the claim if unsupported. |

### Rejected by the safety rules

- Asam Laksa: belacan (shellfish): no AutoVerify evidence for 'shellfish' in this dish
- Otak-otak: prawns (shellfish): no AutoVerify evidence for 'shellfish' in this dish
- Pepperoni Pizza: pizza crust (wheat): no AutoVerify evidence for 'wheat' in this dish
- Pepperoni Pizza: mozzarella (dairy): no AutoVerify evidence for 'dairy' in this dish
- Pepperoni Pizza: pepperoni (beef): no AutoVerify evidence for 'beef' in this dish

### Skipped by the AI

- Nasi Dagang: Tuna is already covered by the existing 'fish' allergen group in the dish data.
- Lontong: Yellow noodles belong to Mee Rebus or Mee Soto, not standard Lontong.
- Fish and Chips: Redundant with g3 since beef dripping already covers the meat group requirement for this dish.
- French Fries: Beef suet is historically mentioned in old recipes, but modern commercial French fries are fried in vegetable oil, not beef suet.
- Salmon Sushi: While neta can theoretically include meat, standard salmon sushi does not commonly contain meat.
- Tempura: Seafood is a broad category already covered by specific allergens like prawns and squid.
- Tacos: Lard is a cooking medium rather than an ingredient of the dish itself, though it may be used in preparation.

Merge to publish the changes; Vercel redeploys and AutoVerify re-checks the edited dishes.
