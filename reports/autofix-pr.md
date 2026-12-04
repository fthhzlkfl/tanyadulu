## AutoFix: data fixes drafted from the latest AutoVerify run

53 flagged dishes were reviewed by AI. **56 additions** to 32 dishes passed the safety rules and are in this pull request; 5 drafted edits were rejected by the rules, 4 gaps were skipped by the AI as not real ingredients, and duplicate edits for a group already covered were dropped. AutoFix only adds warnings: no ingredient was removed or downgraded. Delete any line you disagree with from `src/data/dishes.json` before merging.

| Check | Result |
| --- | --- |
| data check | passed |
| app tests | passed |

### Additions to review

| Dish | Adds | Group | List | Note shown in the app | Evidence from the source |
| --- | --- | --- | --- | --- | --- |
| Satay | fish sauce | fish | may contain (Amber) | Some hawkers add a splash of fish sauce to the marinade or peanut sauce. | "fish sauce" |
| Satay | soy sauce | wheat | contains (Red) | Soy sauce is a standard ingredient in the meat marinade. | "soy sauce" |
| Satay | soy sauce | soy | contains (Red) | Soy sauce is a standard ingredient in the meat marinade. | "soy sauce" |
| Nasi Goreng Kampung | chicken | chicken | contains (Red) | Some traditional recipes include small pieces of chicken meat. | "chicken meat" |
| Char Kway Teow | fish sauce | fish | contains (Red) | Traditional recipes often use fish sauce for seasoning. | "2 tbsps fish sauce" |
| Hainanese Chicken Rice | peanut oil | peanut | may contain (Amber) | Some hawkers or home cooks use peanut oil for cooking or the ginger paste. | "¼ cup peanut oil" |
| Wonton Mee | anchovy broth | fish | contains (Red) | Anchovy broth is commonly used as the soup base for the noodles. | "Anchovy Broth" |
| Hokkien Mee | anchovies powder | fish | may contain (Amber) | Some recipes use anchovies powder to enhance the umami flavor of the noodles. | "1⁄4 tsp anchovies powder" |
| Char Siu Rice | oyster sauce | mollusc | contains (Red) | Oyster sauce is commonly used in the marinade or glaze for Char Siu. | "oyster sauce" |
| Yong Tau Foo | peanut oil | peanut | may contain (Amber) | Some recipes use peanut oil for pan-frying or seasoning the dish. | "Heat some peanut oil in a pan to medium." |
| Yong Tau Foo | oyster sauce | mollusc | may contain (Amber) | Oyster sauce is sometimes used in the preparation or sauce. | "light soy sauce, oyster sauce, taucu" |
| Prawn Mee | chicken | chicken | contains (Red) | Some variations of this noodle dish include chicken pieces as a topping. | "Garnish with bean curd puff, chicken and prawns." |
| Chee Cheong Fun | chicken | chicken | may contain (Amber) | Some recipes use chicken broth in the sauce or as a base for the filling. | "8 cups chicken broth" |
| Curry Laksa | candlenuts | tree_nut | contains (Red) | Candlenuts are traditionally blended into the rempah spice paste for thickness. | "6 candlenuts (see Note), chopped" |
| Ayam Goreng Berempah | candlenut | tree_nut | contains (Red) | Ground candlenut is a traditional ingredient used in the spice marinade. | "usually consists of a combination of ground shallot, garlic, Indian bay leaves, turmeric, lemongrass, tamarind juice, candlenut, galangal, salt, and sugar." |
| Ikan Bakar | candlenut | tree_nut | contains (Red) | Candlenuts are traditionally used to thicken and enrich the sambal paste. | "candlenut" |
| Roti John | minced lamb | mutton | may contain (Amber) | Some hawkers offer minced lamb as a meat filling alternative. | "minced lamb, sardines or chicken" |
| Ayam Penyet | anchovies | fish | may contain (Amber) | Some sambal recipes include anchovies or anchovy paste. | "anchovies" |
| Siu Mai | Chinese rice wine | alcohol | may contain (Amber) | Some recipes use Shaoxing rice wine in the pork marinade. | "seasonings of Chinese rice wine (e.g. Shaoxing rice wine)" |
| Siu Mai | chicken stock | chicken | contains (Red) | Chicken stock is commonly used to season the meat filling. | "soy sauce, sesame oil and chicken stock" |
| Yang Chow Fried Rice | Shaoxing wine | alcohol | may contain (Amber) | Some recipes include Shaoxing wine for extra aroma. | "Some recipes include Shaoxing wine." |
| Yang Chow Fried Rice | chicken | chicken | may contain (Amber) | Some variations use roasted or boiled chicken. | "roasted or boiled chicken and duck are also found." |
| Sweet and Sour Pork | soy sauce | soy | contains (Red) | Pork is commonly marinated in soy sauce before being battered and fried. | "often marinated in soy sauce, rice wine, or light seasoning before frying" |
| Sweet and Sour Pork | rice wine | alcohol | may contain (Amber) | Some recipes use rice wine in the pork marinade. | "often marinated in soy sauce, rice wine, or light seasoning before frying" |
| Char Siu Bao | egg | egg | may contain (Amber) | Some traditional recipes use an egg wash on the bun's surface before baking. | "It is often coated with an egg and sugar wash before baking" |
| Samosa | peanuts | peanut | may contain (Amber) | Some traditional recipes include peanuts in the potato filling. | "with a filling of cooked diced potato, peanuts, and sometimes raisins." |
| Samosa | tree nuts | tree_nut | may contain (Amber) | Certain meat-filled variants incorporate almonds, pistachios, and walnuts. | "a small pie stuffed with minced meat, almonds, pistachios, walnuts, and spices" |
| Samosa | tuna | fish | may contain (Amber) | Some variations use tuna as a filling instead of meat or vegetables. | "They are filled with a mixture including fish like tuna and onions." |
| Samosa | beef | beef | may contain (Amber) | Samosas are sometimes stuffed with minced beef alongside chicken or lamb. | "Fillings include beef, chicken, and lamb" |
| Vadai | yogurt | dairy | may contain (Amber) | Some variations are served garnished with yogurt. | "They are then garnished with dahi (yogurt)" |
| Vadai | wheat | wheat | may contain (Amber) | Certain regional recipes incorporate wheat flour in the batter. | "a vada made from a flour made from bajri, jowar, wheat, rice" |
| Vadai | minced meat | meat | may contain (Amber) | Keema vada variants are prepared using minced meat. | "Keema vada, a vada made from minced meat" |
| Fried Chicken | peanut oil | peanut | may contain (Amber) | Peanut oil is sometimes used as the frying oil. | "corn oil, peanut oil, canola oil, soybean oil, or other vegetable oils are also frequently used." |
| Fried Chicken | soybean oil | soy | may contain (Amber) | Soybean oil is frequently used for deep-frying. | "corn oil, peanut oil, canola oil, soybean oil, or other vegetable oils are also frequently used." |
| Fried Chicken | lard | lard | may contain (Amber) | Traditional recipes may use lard for frying. | "Traditionally, lard is used to fry the chicken" |
| Fish and Chips | peanut oil | peanut | may contain (Amber) | Some food stalls or restaurants may use peanut oil for deep-frying. | "vegetable oils, such as palm oil, rapeseed or peanut oil (used because of its relatively high smoke point) now predominate" |
| Fish and Chips | lard | lard | may contain (Amber) | Traditional recipes in some regions may use lard for frying. | "Traditional frying uses beef dripping or lard" |
| Fish and Chips | beef dripping | beef | may contain (Amber) | Traditional British recipes sometimes use beef dripping for frying. | "Traditional frying uses beef dripping or lard" |
| Chicken Nuggets | milk powder | dairy | contains (Red) | Some recipes use milk powder as a binder to hold the nuggets together. | "milk powder to make it hold together" |
| Salmon Sushi | imitation crab meat | shellfish | may contain (Amber) | Some sushi rolls may include imitation crab meat containing shellfish. | "imitation crab meat (surimi)" |
| Salmon Sushi | squid | mollusc | may contain (Amber) | Assorted sushi platters can sometimes feature squid. | "seafood, such as squid, eel, yellowtail, salmon, tuna" |
| Ramen | butter | dairy | may contain (Amber) | Certain styles, like corn and butter ramen, include a pat of butter. | "butter and corn" |
| Ramen | lard | lard | may contain (Amber) | Some shops add rendered lard for extra richness in the broth. | "sometimes with tonkotsu or lard" |
| Ramen | sliced beef | beef | may contain (Amber) | Alternative versions may feature beef instead of pork or chicken. | "some shops serve sliced beef instead of the usual chāshū" |
| Tempura | squid | mollusc | may contain (Amber) | Some variations of tempura and kakiage may include squid. | "Kakiage is a type of tempura made with mixed vegetable strips, such as onion, carrot, and burdock, and sometimes including shrimp or squid" |
| Tempura | sesame oil | sesame | may contain (Amber) | Traditional or specialty shops may use sesame oil for frying. | "tempura was traditionally cooked using sesame oil. Many specialty shops still use sesame oil" |
| Miso Soup | shrimp | shellfish | may contain (Amber) | Some regional variations or specific recipes may include shrimp as an additional ingredient. | "Ingredients may include mushrooms (nameko or shiitake), potato, taro, seaweed, green laver, onion, nira, common bean, mitsuba, shrimp, fish, clams, and sliced daikon." |
| Kimchi Fried Rice | beef | beef | may contain (Amber) | Some variations of this dish are cooked with beef instead of pork. | "however, beef, chicken, bacon, ham, canned tuna, or shrimp can be used." |
| Kimchi Fried Rice | chicken | chicken | may contain (Amber) | Some variations of this dish are prepared with chicken. | "however, beef, chicken, bacon, ham, canned tuna, or shrimp can be used." |
| Japchae | pork | pork | may contain (Amber) | Some traditional recipes use pork instead of or alongside beef. | "Both beef and pork are commonly used for japchae." |
| Tom Yum Goong | pork | pork | may contain (Amber) | Some variations of Tom Yum include pork as an additional protein source. | "Various meats are added next, commonly fish, shrimp, mixed seafood, pork, or chicken." |
| Tom Yum Goong | chicken | chicken | may contain (Amber) | Chicken is occasionally used as a main protein in some regional versions of this soup. | "Various meats are added next, commonly fish, shrimp, mixed seafood, pork, or chicken." |
| Tacos | small fish | fish | may contain (Amber) | Traditional variations from the Valley of Mexico may use small fish fillings. | "indigenous people living in the lake region of the Valley of Mexico traditionally ate tacos filled with small fish." |
| Tacos | pork | pork | may contain (Amber) | Tacos can occasionally be prepared using pork as a filling. | "A taco can be made with a variety of fillings, including beef, pork, chicken" |
| Tacos | lard | lard | may contain (Amber) | Certain styles like tacos de cazo use lard for deep-frying. | "Tacos de cazo (literally "bucket tacos") for which a metal bowl filled with lard is typically used as a deep-fryer." |
| Tacos | goat | mutton | may contain (Amber) | Tacos de birria are sometimes made with stewed goat meat. | "Tacos de birria (stewed meat tacos) are made with goat or beef roasted or stewed with spices" |

### Needs your decision (no change made)

| Dish | Finding | Claim | AI advice |
| --- | --- | --- | --- |
| Soto Ayam | unsupported | chicken and chicken broth | Verify if chicken is consistently used in Soto Ayam recipes and update the 'contains' list or remove the unsupported claim accordingly. |
| Char Kway Teow | unsupported | soy sauce | Verify if soy sauce is a standard ingredient in the recipe and update the list or source reference accordingly. |
| Wonton Mee | unsupported | char siu and pork wontons | Verify if the source text implies char siu and pork wontons are standard. If not supported, consider changing the item to general wontons or removing the specific meat mention. |
| Char Siu Rice | unsupported | soy sauce glaze | Verify if the soy sauce glaze should remain or be reclassified, as soy sauce is inherent to Char Siu but the specific glaze claim lacked source support. |
| Nasi Briyani | unsupported | ghee and yoghurt | Verify if yoghurt and ghee are standard ingredients in traditional Nasi Briyani recipes in Malaysia and Singapore. If not, remove yoghurt and ghee from the 'contains' list. |
| Mee Siam | unsupported | dried shrimp in the gravy or chilli paste | Verify if dried shrimp is standard in the gravy or chilli paste for Mee Siam in Malaysia and Singapore. If not, downgrade it to 'may contain' or remove it. |
| Pan Mee | unsupported | anchovy broth and fried anchovies | Verify if anchovy broth and fried anchovies are standard in Pan Mee recipes. If not, reclassify them or remove the fish allergen tag. |
| Kung Pao Chicken | unsupported | soy sauce | Verify whether soy sauce is a standard ingredient in this recipe. Since Kung Pao chicken typically uses soy sauce for seasoning, the claim should likely be retained and supported with a valid source. |
| Kung Pao Chicken | unsupported | soy sauce | Verify whether soy sauce is a standard ingredient in this recipe. Since Kung Pao chicken typically uses soy sauce for seasoning, the claim should likely be retained and supported with a valid source. |
| Char Siu Bao | unsupported | wheat bun | Verify if the standard bun recipe is explicitly wheat-based in the verified source list. If unsupported, consider removing or rephrasing the specific flour mention. |
| Butter Chicken | unsupported | butter, cream and yoghurt | Verify if the sources mention butter, cream, and yoghurt for this recipe. If confirmed in standard preparations, update the sources or retain the items as they are essential to Butter Chicken. |
| Samosa | unsupported | wheat pastry | Verify if the current sources explicitly support wheat as a standard ingredient. While traditional samosa pastry is wheat-based, you should confirm documentation or adjust it to 'may contain wheat' if unverified. |
| Murtabak | unsupported | wheat dough | Verify if the standard murtabak dough recipe relies on wheat flour. Given that flatbreads like murtabak are typically made with wheat flour, the 'usually contains' claim for wheat should likely be retained or re-verified against regional recipes. |
| Cheeseburger | unsupported | bun | Verify if the source implies the bun is optional or if it is a standard component. If a cheeseburger standardly includes a bun, update the sources or change the claim to 'may contain' if buns can be substituted. |
| Spaghetti Carbonara | unsupported | parmesan or cream | Verify if parmesan and cream are standard in local recipes. If cream is often added in Malaysia, update the description to reflect regional variations. |
| Margherita Pizza | unsupported | pizza crust | Check the source data to verify the exact wording for the wheat crust ingredient. The likely correct change is to rephrase the standard component to match the verified source. |
| Pepperoni Pizza | unsupported | pizza crust | Verify source documentation for standard pizza crust ingredients. You should likely keep 'pizza crust' as it is fundamental to the dish. |
| Pepperoni Pizza | unsupported | mozzarella | Check if mozzarella is explicitly listed in the reference recipes. It is a standard component and should remain listed under contains. |
| Pepperoni Pizza | unsupported | pepperoni (beef at halal chains) | Confirm how pepperoni is categorized in local menu sources. Ensure both beef and pork variants are accurately reflected for the region. |
| Cream of Mushroom Soup | unsupported | flour thickener | Check authentic Western cream of mushroom soup recipes to verify if wheat flour is a standard thickener. If flour is not consistently used, update or remove the wheat allergen tag. |
| Salmon Sushi | unsupported | soy sauce | Verify if soy sauce is considered a standard accompaniment for this dish. If not, reclassify soy sauce and wheat from 'usually contains' to 'may contain'. |
| California Roll | unsupported | crab stick (surimi) and fish roe | Verify the standard recipe for California rolls in the region. If surimi and fish roe are not standard, reclassify them as 'may contain' due to common variations. |
| California Roll | unsupported | mayonnaise | Check if mayonnaise is a standard component of the filling or topping. If it is not consistently used, move it to the 'may contain' list. |
| Chicken Katsu Curry | unsupported | egg wash | Verify if traditional Japanese chicken katsu recipes in Singapore and Malaysia typically use an egg wash for breading. If egg is not consistently used, remove egg from the 'usually contains' list. |
| Teriyaki Chicken Don | unsupported | teriyaki sauce (soy sauce) | Verify if the teriyaki sauce is officially documented as part of the standard recipe in your source database. Since teriyaki sauce inherently contains soy sauce (soy and wheat), you should either restore the soy and wheat components or update the source references. |
| Miso Soup | unsupported | miso and tofu | Verify the standard recipe definition in our database. Miso and tofu are fundamental components of traditional miso soup and should likely remain listed as 'contains'. |
| Bibimbap | unsupported | gochujang and soy sauce | Verify the standard recipe for Bibimbap in the region. Gochujang and soy sauce are fundamental components of the dish's seasoning and should remain listed as 'contains' if confirmed. |
| Japchae | unsupported | sesame oil and seeds | Verify if sesame is part of the standard recipe. If confirmed, retain it despite missing source text; otherwise, adjust the listing. |
| Japchae | unsupported | soy sauce | Check whether soy sauce is essential to japchae preparation. Since soy sauce is standard for seasoning the noodles, keep it if appropriate. |
| Pad Kra Pao | conflict | fried egg on top | Check if the fried egg should be moved to 'may contain' since sources state it is optional. |
| Pad Kra Pao | unsupported | soy sauce | Review sources to verify if soy sauce is typically used in the stir-fry sauce; if not supported, it should be removed. |
| Pho | unsupported | beef and beef broth | Verify if beef is standard for this dish. Given pho is fundamentally a beef noodle soup in its classic form, update the sources or confirm the claim. |
| Chicken Shawarma | conflict | yoghurt marinade or sauce | Verify if the local standard for Chicken Shawarma in Malaysia and Singapore prioritizes tahini over yogurt. If confirmed, update the 'mayContain' list to include sesame and consider moving dairy to a secondary status. |

### Rejected by the safety rules

- Asam Laksa: wolf herring (fish): no AutoVerify evidence for 'fish' in this dish
- Pepperoni Pizza: pizza crust (wheat): no AutoVerify evidence for 'wheat' in this dish
- Pepperoni Pizza: mozzarella (dairy): no AutoVerify evidence for 'dairy' in this dish
- Pepperoni Pizza: pepperoni (beef): no AutoVerify evidence for 'beef' in this dish
- Tom Yum Goong: mixed seafood (seafood): unknown allergen group 'seafood'

### Skipped by the AI

- Fish and Chips: Redundant with g3 since beef dripping already covers the meat group requirement for this dish.
- Salmon Sushi: Meat is not a standard component of traditional salmon sushi.
- Takoyaki: Octopus is already listed in the standard ingredients of the dish.
- Miso Soup: The finding refers to the same ingredient (shrimp) already addressed in g1.

Merge to publish the changes; Vercel redeploys and AutoVerify re-checks the edited dishes.
