## AutoFix: data fixes drafted from the latest AutoVerify run

53 flagged dishes were reviewed by AI. **55 additions** to 32 dishes passed the safety rules and are in this pull request; 1 drafted edits were rejected by the rules, 6 gaps were skipped by the AI as not real ingredients, and duplicate edits for a group already covered were dropped. AutoFix only adds warnings: no ingredient was removed or downgraded. Delete any line you disagree with from `src/data/dishes.json` before merging.

| Check | Result |
| --- | --- |
| data check | passed |
| app tests | passed |

### Additions to review

| Dish | Adds | Group | List | Note shown in the app | Evidence from the source |
| --- | --- | --- | --- | --- | --- |
| Satay | fish sauce | fish | may contain (Amber) | Some hawkers add a splash of fish sauce to the marinade or peanut sauce. | "fish sauce" |
| Satay | soy sauce | wheat | contains (Red) | Soy sauce is a standard ingredient used to marinate the meat skewers. | "soy sauce" |
| Satay | soy sauce | soy | contains (Red) | Soy sauce is a standard ingredient used to marinate the meat skewers. | "soy sauce" |
| Nasi Goreng Kampung | chicken meat | chicken | may contain (Amber) | Some village-style fried rice recipes include small pieces of chicken. | "chicken meat" |
| Char Kway Teow | fish sauce | fish | contains (Red) | Fish sauce is commonly used to season the noodles during stir-frying. | "2 tbsps fish sauce" |
| Hainanese Chicken Rice | peanut oil | peanut | may contain (Amber) | Some hawkers or home cooks use peanut oil for cooking or flavoring. | "¼ cup peanut oil" |
| Wonton Mee | anchovy broth | fish | contains (Red) | Anchovy broth is used as the base for the noodle soup version. | "Anchovy Broth" |
| Hokkien Mee | anchovies powder | fish | may contain (Amber) | Some recipes use anchovies powder to enhance the umami broth flavor. | "1⁄4 tsp anchovies powder" |
| Char Siu Rice | oyster sauce | mollusc | contains (Red) | Oyster sauce is commonly used in the marinade and glaze for char siu. | "oyster sauce" |
| Yong Tau Foo | peanut oil | peanut | may contain (Amber) | Some recipes use peanut oil for frying the tofu or vegetables. | "Heat some peanut oil in a pan to medium." |
| Yong Tau Foo | oyster sauce | mollusc | contains (Red) | Oyster sauce is a standard ingredient used in the seasoning or broth. | "light soy sauce, oyster sauce, taucu" |
| Prawn Mee | chicken | chicken | contains (Red) | Some variations include chicken pieces as a topping. | "Garnish with bean curd puff, chicken and prawns." |
| Chee Cheong Fun | chicken broth | chicken | may contain (Amber) | Some recipes use chicken broth in the preparation or sauce. | "8 cups chicken broth" |
| Curry Laksa | candlenuts | tree_nut | contains (Red) | Traditional rempah pastes often use ground candlenuts to thicken the broth. | "6 candlenuts (see Note), chopped" |
| Ayam Goreng Berempah | candlenut | tree_nut | contains (Red) | Ground candlenut is a traditional ingredient used in the spice marinade. | "usually consists of a combination of ground shallot, garlic, Indian bay leaves, turmeric, lemongrass, tamarind juice, candlenut, galangal, salt, and sugar." |
| Ikan Bakar | candlenut | tree_nut | contains (Red) | Candlenuts are traditionally used to thicken the rempah paste. | "candlenut" |
| Roti John | minced lamb | mutton | may contain (Amber) | Some stalls offer minced lamb as a meat filling alternative. | "minced lamb, sardines or chicken" |
| Ayam Penyet | anchovies | fish | may contain (Amber) | Some local sambal recipes include crispy fried anchovies or fish sauce. | "anchovies" |
| Siu Mai | Chinese rice wine | alcohol | may contain (Amber) | Some recipes use Shaoxing rice wine in the pork and prawn marinade. | "seasonings of Chinese rice wine (e.g. Shaoxing rice wine)" |
| Siu Mai | chicken stock | chicken | contains (Red) | Chicken stock is commonly used to season the meat filling. | "soy sauce, sesame oil and chicken stock" |
| Yang Chow Fried Rice | Shaoxing wine | alcohol | may contain (Amber) | Some recipes include Shaoxing wine for extra aroma. | "Some recipes include Shaoxing wine." |
| Yang Chow Fried Rice | chicken | chicken | may contain (Amber) | Some variations use roasted or boiled chicken. | "roasted or boiled chicken and duck are also found." |
| Sweet and Sour Pork | soy sauce | soy | contains (Red) | Pork is often marinated in soy sauce before being battered and fried. | "often marinated in soy sauce, rice wine, or light seasoning before frying" |
| Char Siu Bao | egg wash | egg | may contain (Amber) | Some variations use an egg wash on the bun before baking. | "It is often coated with an egg and sugar wash before baking" |
| Samosa | peanuts | peanut | may contain (Amber) | Some variations include peanuts in the potato filling. | "with a filling of cooked diced potato, peanuts, and sometimes raisins." |
| Samosa | almonds, pistachios, and walnuts | tree_nut | may contain (Amber) | Certain sweet or rich meat fillings may contain tree nuts. | "a small pie stuffed with minced meat, almonds, pistachios, walnuts, and spices" |
| Samosa | tuna | fish | may contain (Amber) | Unconventional fillings can occasionally feature fish like tuna. | "They are filled with a mixture including fish like tuna and onions." |
| Samosa | beef | beef | may contain (Amber) | Some meat-filled versions use beef alongside chicken or lamb. | "Fillings include beef, chicken, and lamb" |
| Vadai | yogurt | dairy | may contain (Amber) | Some variations are served garnished with yogurt. | "They are then garnished with dahi (yogurt)" |
| Vadai | wheat flour | wheat | may contain (Amber) | Certain regional recipes incorporate wheat flour into the batter. | "a vada made from a flour made from bajri, jowar, wheat, rice" |
| Vadai | minced meat | meat | may contain (Amber) | Meat-based variants like keema vada include minced meat. | "Keema vada, a vada made from minced meat" |
| Fried Chicken | peanut oil | peanut | may contain (Amber) | Peanut oil is sometimes used as the frying oil. | "corn oil, peanut oil, canola oil, soybean oil, or other vegetable oils are also frequently used." |
| Fried Chicken | soybean oil | soy | may contain (Amber) | Soybean oil is frequently used for frying. | "corn oil, peanut oil, canola oil, soybean oil, or other vegetable oils are also frequently used." |
| Fried Chicken | lard | lard | may contain (Amber) | Traditional recipes may use lard for frying. | "Traditionally, lard is used to fry the chicken" |
| Fish and Chips | peanut oil | peanut | may contain (Amber) | Some cooks use peanut oil for deep-frying the fish. | "vegetable oils, such as palm oil, rapeseed or peanut oil (used because of its relatively high smoke point) now predominate" |
| Fish and Chips | lard | lard | may contain (Amber) | Traditional recipes may use lard for frying the chips or fish. | "Traditional frying uses beef dripping or lard" |
| Fish and Chips | beef dripping | beef | may contain (Amber) | Traditional recipes may use beef dripping for deep-frying. | "Traditional frying uses beef dripping or lard" |
| Chicken Nuggets | milk powder | dairy | contains (Red) | Some recipes include milk powder in the coating to help it hold together. | "milk powder to make it hold together" |
| Salmon Sushi | imitation crab meat | shellfish | may contain (Amber) | Some sushi rolls include surimi, which contains shellfish extracts. | "imitation crab meat (surimi)" |
| Salmon Sushi | squid | mollusc | may contain (Amber) | Assorted sushi platters sometimes feature squid toppings. | "seafood, such as squid, eel, yellowtail, salmon, tuna" |
| Ramen | butter | dairy | may contain (Amber) | Some variations, particularly corn and butter ramen, include butter. | "butter and corn" |
| Ramen | lard | lard | may contain (Amber) | Some broths or toppings are prepared using lard for extra richness. | "sometimes with tonkotsu or lard" |
| Ramen | sliced beef | beef | may contain (Amber) | Some shops serve sliced beef instead of the usual pork chashu. | "some shops serve sliced beef instead of the usual chāshū" |
| Tempura | squid | mollusc | may contain (Amber) | Some variations of mixed vegetable tempura may include squid. | "Kakiage is a type of tempura made with mixed vegetable strips, such as onion, carrot, and burdock, and sometimes including shrimp or squid" |
| Tempura | sesame oil | sesame | may contain (Amber) | Traditional specialty shops may cook tempura using sesame oil. | "tempura was traditionally cooked using sesame oil. Many specialty shops still use sesame oil" |
| Miso Soup | shrimp | shellfish | may contain (Amber) | Some regional variations of miso soup may include shrimp. | "Ingredients may include mushrooms (nameko or shiitake), potato, taro, seaweed, green laver, onion, nira, common bean, mitsuba, shrimp, fish, clams, and sliced daikon." |
| Kimchi Fried Rice | beef | beef | may contain (Amber) | Some variations of this dish are cooked with beef instead of pork. | "however, beef, chicken, bacon, ham, canned tuna, or shrimp can be used." |
| Kimchi Fried Rice | chicken | chicken | may contain (Amber) | Some variations of this dish are prepared with chicken. | "however, beef, chicken, bacon, ham, canned tuna, or shrimp can be used." |
| Japchae | pork | pork | may contain (Amber) | Pork is commonly used as an alternative or addition to beef. | "Both beef and pork are commonly used for japchae." |
| Tom Yum Goong | pork | pork | may contain (Amber) | Some regional variations of this soup include pork as a main protein. | "Various meats are added next, commonly fish, shrimp, mixed seafood, pork, or chicken." |
| Tom Yum Goong | chicken | chicken | may contain (Amber) | Some regional variations of this soup include chicken as a main protein. | "Various meats are added next, commonly fish, shrimp, mixed seafood, pork, or chicken." |
| Tacos | small fish | fish | may contain (Amber) | Traditional variations from the Valley of Mexico may feature small fish fillings. | "indigenous people living in the lake region of the Valley of Mexico traditionally ate tacos filled with small fish." |
| Tacos | pork | pork | may contain (Amber) | Tacos are frequently prepared with pork fillings like carnitas or al pastor. | "A taco can be made with a variety of fillings, including beef, pork, chicken" |
| Tacos | lard | lard | may contain (Amber) | Some traditional styles use lard for deep-frying the fillings. | "Tacos de cazo (literally "bucket tacos") for which a metal bowl filled with lard is typically used as a deep-fryer." |
| Tacos | goat | mutton | may contain (Amber) | Tacos de birria are often made with stewed goat meat. | "Tacos de birria (stewed meat tacos) are made with goat or beef roasted or stewed with spices" |

### Needs your decision (no change made)

| Dish | Finding | Claim | AI advice |
| --- | --- | --- | --- |
| Soto Ayam | unsupported | chicken and chicken broth | Verify if chicken and chicken broth should be explicitly listed as standard ingredients in the source database, as they are fundamental to Soto Ayam and likely missing due to a documentation oversight. |
| Char Kway Teow | unsupported | soy sauce | Verify whether soy sauce is a standard ingredient in authentic Char Kway Teow recipes. If supported by culinary standards in Malaysia and Singapore, keep it; otherwise, remove the unsupported claim. |
| Wonton Mee | unsupported | char siu and pork wontons | Verify if the source explicitly mentions char siu and pork wontons, as these are defining core ingredients of Wonton Mee. If the source is just incomplete, keep them; otherwise, update the description to reflect the source text. |
| Char Siu Rice | unsupported | soy sauce glaze | Check if the source text supports soy sauce glaze specifically, or if it should be generalized to soy sauce since char siu typically uses light and dark soy sauce. |
| Nasi Briyani | unsupported | ghee and yoghurt | Verify local recipes in Malaysia and Singapore for standard use of ghee and yoghurt. If ghee and yoghurt are standard, update sources; otherwise, move them to 'may contain'. |
| Mee Siam | unsupported | dried shrimp in the gravy or chilli paste | Verify if dried shrimp is a standard ingredient in local Mee Siam gravies or chilli pastes. If not universally used, consider moving it to 'mayContain' or adjusting the note to reflect regional variations. |
| Pan Mee | unsupported | anchovy broth and fried anchovies | Verify whether anchovy broth is standard for Pan Mee or if alternative broths like pork bone are commonly used. Adjust the ingredient list or tag accordingly if anchovies are not always present. |
| Kung Pao Chicken | unsupported | soy sauce | Verify traditional Kung Pao Chicken recipes for soy sauce usage and add it back with proper wheat and soy allergen tags if confirmed. |
| Kung Pao Chicken | unsupported | soy sauce | Check standard preparation methods for soy sauce inclusion, as it is a fundamental component of the sauce and likely needs to be reinstated. |
| Char Siu Bao | unsupported | wheat bun | Verify if the dough standardly contains wheat; since buns are made of wheat flour, this is standard and the claim should likely be retained. |
| Butter Chicken | unsupported | butter, cream and yoghurt | Verify authentic recipes for butter chicken to confirm the use of butter, cream, and yoghurt, and update the source documentation or adjust the ingredients accordingly. |
| Samosa | unsupported | wheat pastry | Verify if wheat pastry is standard for samosas in your database. Since samosas are defined by a wheat flour wrapper, this is likely correct and just needs explicit source backing or retention as standard. |
| Murtabak | unsupported | wheat dough | Verify if the dough traditionally uses wheat flour. Since flatbread dough is almost universally wheat-based, we should likely keep wheat in the contains list while updating our internal source references. |
| Cheeseburger | unsupported | bun | Verify whether the standard American cheeseburger recipe in our database includes a wheat bun. If buns are standard, retain it and document the source; otherwise, move it to 'may contain' or remove it. |
| Spaghetti Carbonara | unsupported | parmesan or cream | Verify if parmesan and cream are standard in local recipes. If cream is common in Malaysia, update the description to reflect regional variations. |
| Margherita Pizza | unsupported | pizza crust | Check the source data for the standard pizza crust ingredient. Since wheat is already mentioned in the description, update the structured data to correctly list wheat as a standard component. |
| Pepperoni Pizza | unsupported | pizza crust | Verify the standard pizza crust recipe against regional supplier sources and confirm if wheat should be explicitly listed as a primary ingredient. |
| Pepperoni Pizza | unsupported | mozzarella | Check standard recipe specifications to confirm mozzarella as a primary dairy component or if it varies by restaurant. |
| Pepperoni Pizza | unsupported | pepperoni (beef at halal chains) | Review whether pepperoni type (beef vs pork) needs to be split into 'contains' and 'may contain' based on local halal certification standards. |
| Cream of Mushroom Soup | unsupported | flour thickener | Verify if the standard recipe relies on flour as a thickener or uses alternatives like reduction or cornstarch. Adjust the 'contains' list or remove the flour claim based on authentic preparation methods. |
| Salmon Sushi | unsupported | soy sauce | Verify whether soy sauce is considered a standard accompaniment for salmon sushi in this region. If the source lacks this mention, consider moving soy sauce to 'mayContain'. |
| California Roll | unsupported | crab stick (surimi) and fish roe | Check regional Japanese restaurant recipes in Malaysia and Singapore to confirm if crab stick and fish roe are standard, and update the list or remove the claim accordingly. |
| California Roll | unsupported | mayonnaise | Verify whether mayonnaise is typically used in California rolls locally; if not supported by sources, remove it from the usual ingredients list. |
| Chicken Katsu Curry | unsupported | egg wash | Check the standard recipe sources to verify if an egg wash is consistently used in the breading process for chicken katsu. If egg is not reliably part of the standard preparation, remove it from the 'usually contains' list or move it to 'may contain'. |
| Teriyaki Chicken Don | unsupported | teriyaki sauce (soy sauce) | Verify if the teriyaki sauce used in this standard recipe contains soy sauce. Since teriyaki sauce inherently contains soy sauce, the underlying tag and ingredient should be retained or corrected to specify soy sauce. |
| Miso Soup | unsupported | miso and tofu | Verify if the claim 'usually contains miso and tofu' needs a source update, as miso and tofu are fundamental ingredients of traditional miso soup. |
| Bibimbap | unsupported | gochujang and soy sauce | Check if the source supports soy sauce and gochujang as standard ingredients. If not, the mention of soy and wheat might need to be adjusted or removed since gochujang and soy sauce are typically required for authentic bibimbap. |
| Japchae | unsupported | sesame oil and seeds | Check the recipe standards to confirm if sesame is a standard ingredient or if it should be moved to mayContain. |
| Japchae | unsupported | soy sauce | Verify whether soy sauce is a standard base ingredient for seasoning japchae in local recipes. |
| Pad Kra Pao | conflict | fried egg on top | Check if the fried egg is standard or optional. If it is optional, change 'fried egg on top' to 'may contain: egg'. |
| Pad Kra Pao | unsupported | soy sauce | Verify if soy sauce and wheat are used in the traditional stir-fry sauce. If not supported by reliable sources, remove soy sauce and wheat from the contains list. |
| Pho | unsupported | beef and beef broth | Verify whether the standard recipe in Malaysia and Singapore typically uses beef and beef broth. If standard, document the local source or change the claim to reflect regional preparation. |
| Chicken Shawarma | conflict | yoghurt marinade or sauce | Verify if yoghurt is used in the marinade or sauce for this recipe. If it is typically served with tahina sauce instead, consider moving dairy from 'may contain' to 'skip' or adjusting the note. |

### Rejected by the safety rules

- Asam Laksa: wolf herring (fish): no AutoVerify evidence for 'fish' in this dish

### Skipped by the AI

- Sweet and Sour Pork: Rice wine is typically used in small amounts in the marinade and mostly evaporates during cooking.
- Fish and Chips: Already captured under the specific beef dripping ingredient gap.
- Salmon Sushi: General mention of meat in the source does not mean it is a standard ingredient in salmon sushi.
- Takoyaki: Octopus is already listed in the standard ingredients of the dish.
- Miso Soup: Shrimp is already handled under the shellfish group for this dish.
- Tom Yum Goong: Covered by the specific pork and chicken findings and existing seafood entries.

Merge to publish the changes; Vercel redeploys and AutoVerify re-checks the edited dishes.
