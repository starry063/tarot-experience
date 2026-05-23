// ─── Image CDN (searge/tarot on jsDelivr) ───────────────────────────────────
const CDN = 'https://cdn.jsdelivr.net/gh/searge/tarot@master/assets/img/big/';
const maj = n => `${CDN}maj${String(n).padStart(2,'0')}.jpg`;
const min = (suit, n) => `${CDN}${suit}${String(n).padStart(2,'0')}.jpg`;
// Minor suit prefixes: wands, cups, swords, pents

// ─── Card constructors ───────────────────────────────────────────────────────
const M = (id, name, sym, kw, up, rev, desc) => ({
  id, name, arcana:'major', suit:'major', symbol:sym,
  keywords:kw, upright:up, reversed:rev, description:desc,
  image: maj(id),
});
const N = (id, number, suit, suitLabel, name, sym, kw, up, rev, desc, imgSuit) => ({
  id, name, arcana:'minor', suit, suitLabel, number, symbol:sym,
  keywords:kw, upright:up, reversed:rev, description:desc,
  image: min(imgSuit, number),
});
const rank = n => ['','Ace','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Page','Knight','Queen','King'][n];
const ofSuit = (suit, label, sym, imgSuit, baseId, kwArr, upArr, revArr, descArr) =>
  Array.from({length:14}, (_,i) => N(
    baseId+i, i+1, suit, label,
    `${rank(i+1)} of ${label}`, sym,
    kwArr[i], upArr[i], revArr[i], descArr[i],
    imgSuit,
  ));

// ═══════════════════════════════════════════════════════════════════════════
// 22 Major Arcana  (ekelen/tarot-api data — A.E. Waite, 1909, public domain)
// ═══════════════════════════════════════════════════════════════════════════
export const MAJOR_ARCANA = [
  M(0,'The Fool','☽',
    ['folly','beginnings','spontaneity','leap of faith'],
    'Folly, mania, extravagance, intoxication, delirium, frenzy, bewrayment.',
    'Negligence, absence, distribution, carelessness, apathy, nullity, vanity.',
    'A young man in gorgeous vestments pauses at the brink of a precipice among great heights. He carries a wallet on a staff, and a white rose in his other hand. A small dog is beside him.'),

  M(1,'The Magician','∞',
    ['skill','willpower','manifestation','resourcefulness'],
    'Skill, diplomacy, address, subtlety; sickness, pain, loss, disaster, snares of enemies; self-confidence, will.',
    'Physician, Magus, mental disease, disgrace, disquiet.',
    'A youthful figure in the robe of a magician, having the countenance of divine Apollo. He channels divine energy through himself into the physical plane — as above, so below.'),

  M(2,'The High Priestess','☾',
    ['mystery','intuition','inner voice','subconscious'],
    'Secrets, mystery, the future as yet unrevealed; the woman who interests the Querent; silence, tenacity.',
    'Passion, moral or physical ardour, conceit, surface knowledge.',
    'She has the lunar crescent at her feet, a horned diadem on her head, and the solar cross on her breast. She is seated between two pillars, holding a scroll inscribed TORA.'),

  M(3,'The Empress','♀',
    ['fertility','nature','abundance','nurturing'],
    'Fruitfulness, action, initiative, length of days; the unknown, clandestine; also difficulty, doubt, ignorance.',
    'Light, truth, the unravelling of involved matters, public rejoicings; also vacillation.',
    'A stately figure, seated, having rich vestments and royal aspect. She is the symbol of Venus — surrounded by nature\'s abundance, she embodies the creative and nurturing mother.'),

  M(4,'The Emperor','♂',
    ['authority','structure','stability','fatherhood'],
    'Stability, power, protection, realization; a great person; aid, reason, conviction; also authority and will.',
    'Benevolence, compassion, credit; confusion to enemies, obstruction, immaturity.',
    'He has the form of the Crux ansata for his sceptre and a globe in his left hand. He is the archetypal father — seated upon a stone throne adorned with ram-head carvings.'),

  M(5,'The Hierophant','⊕',
    ['tradition','spiritual guidance','conformity','institutions'],
    'Marriage, alliance, captivity, servitude; mercy and goodness; inspiration; the man to whom the Querent has recourse.',
    'Society, good understanding, concord, overkindness, weakness.',
    'He wears the triple crown and is seated between two pillars. Two initiates kneel before him. He holds up two fingers of blessing and carries a triple cross — bridge between heaven and earth.'),

  M(6,'The Lovers','⚭',
    ['love','harmony','choices','alignment'],
    'Attraction, love, beauty, trials overcome.',
    'Failure, foolish designs. Marriage frustrated and contrarieties of all kinds.',
    'The sun shines in the zenith, and beneath is a great winged figure with arms extended. Below are two figures — a man and woman — with the Tree of Knowledge bearing a serpent behind the woman.'),

  M(7,'The Chariot','◧',
    ['control','willpower','victory','determination'],
    'Succour, providence; war, triumph, presumption, vengeance, trouble.',
    'Riot, quarrel, dispute, litigation, defeat.',
    'An erect and princely figure carrying a drawn sword. On his shoulders are the Urim and Thummim. He drives two sphinxes — one black, one white — by sheer force of will.'),

  M(8,'Strength','♾',
    ['courage','patience','inner strength','compassion'],
    'Power, energy, action, courage, magnanimity; also complete success and honours.',
    'Despotism, abuse of power, weakness, discord, sometimes disgrace.',
    'A woman, over whose head there broods the same symbol of life, is closing the jaws of a lion. True strength is not force but the quiet power of love and patience over the inner beast.'),

  M(9,'The Hermit','△',
    ['solitude','introspection','soul-searching','guidance'],
    'Prudence, circumspection; also treason, dissimulation, roguery, corruption.',
    'Concealment, disguise, policy, fear, unreasoned caution.',
    'The Hermit stands alone on a mountain peak, holding a lantern to light the way for others. Unlike conventional depictions, his lamp is not enveloped in his mantle.'),

  M(10,'Wheel of Fortune','☸',
    ['good luck','karma','life cycles','turning point'],
    'Destiny, fortune, success, elevation, luck, felicity.',
    'Increase, abundance, superfluity.',
    'The symbolism represents the perpetual motion of a fluidic universe and the flux of human life. Figures ascend and descend upon the wheel, while a sphinx sits atop it in judgment.'),

  M(11,'Justice','⚖',
    ['justice','fairness','truth','cause and effect'],
    'Equity, rightness, probity, executive; triumph of the deserving side in law.',
    'Law in all departments, legal complications, bigotry, bias, excessive severity.',
    'The figure is seated between pillars, like the High Priestess, and on her pillars are the same colours as those of that mysterious portress. She holds scales and an upright sword.'),

  M(12,'The Hanged Man','⊗',
    ['pause','surrender','letting go','new perspective'],
    'Wisdom, circumspection, discernment, trials, sacrifice, intuition, divination, prophecy.',
    'Selfishness, the crowd, body politic.',
    'The gallows from which he is suspended forms a Tau cross. His face expresses deep entrancement, not suffering. He has sacrificed his old position to gain profound spiritual insight.'),

  M(13,'Death','⟳',
    ['endings','change','transformation','transition'],
    'End, mortality, destruction, corruption; also loss of a benefactor for a man; for a woman, many contrarieties.',
    'Inertia, sleep, lethargy, petrifaction, somnambulism; hope destroyed.',
    'The veil of life is perpetuated in change, transformation, and passage from lower to higher. Death rides a pale horse, and before him fall kings, bishops, and commoners alike.'),

  M(14,'Temperance','⬡',
    ['balance','moderation','patience','purpose'],
    'Economy, moderation, frugality, management, accommodation.',
    'Things connected with churches, religions, sects, priesthood, sometimes to the clergy, and their character.',
    'A winged angel, with the sign of the sun upon his forehead, pours liquid between two cups. He stands with one foot on land and one on water — the perfect equilibrium.'),

  M(15,'The Devil','⛧',
    ['shadow','bondage','materialism','addiction'],
    'Ravage, violence, vehemence, extraordinary efforts, force, fatality; that which is predestined but is not yet determined.',
    'Evil fatality, weakness, pettiness, blindness.',
    'The Horned Goat of Mendes, with wings like those of a bat, is standing on an altar. Two figures are chained to it, yet their chains hang loosely — they could free themselves at will.'),

  M(16,'The Tower','⚡',
    ['sudden change','upheaval','chaos','revelation'],
    'Misery, distress, indigence, adversity, calamity, disgrace, deception, ruin.',
    'According to one account, the same in a lesser degree; also oppression, imprisonment, tyranny.',
    'Occult explanations attached to this card are meagre and mostly disconcerting. Lightning strikes a tower and two figures fall from the windows — false structures collapse suddenly.'),

  M(17,'The Star','★',
    ['hope','faith','purpose','renewal'],
    'Loss, theft, privation, abandonment; another reading says hope and bright prospects; also a card of immortality.',
    'Arrogance, haughtiness, impotence.',
    'A great, radiant star of eight rays, surrounded by seven lesser stars — these are the eight Egyptian stars. A naked figure kneels at the water\'s edge, pouring from two cups.'),

  M(18,'The Moon','☾',
    ['illusion','fear','subconscious','confusion'],
    'Hidden enemies, danger, calumny, darkness, terror, deception, occult forces, error.',
    'Instability, inconstancy, silence, lesser degrees of deception and error.',
    'The moon is in the zenith. A path winds into far distance between two towers. A crayfish emerges from the water; a dog and wolf stand baying on the shore.'),

  M(19,'The Sun','☀',
    ['positivity','vitality','joy','success'],
    'Material happiness, fortunate marriage, contentment.',
    'The same in a lesser sense.',
    'The naked child mounted on a white horse displaying a red standard. Sunflowers grow behind the wall. This card cannot be ill-dignified — it represents pure joy and life.'),

  M(20,'Judgement','⚷',
    ['reflection','reckoning','absolution','awakening'],
    'Change of position, renewal, outcome. Total loss though lawsuit; also, it may be a card of a woman who will follow her lover.',
    'Weakness, pusillanimity, simplicity; deliberation, decision, sentence.',
    'The great angel is encompassed by clouds, blows his bannered trumpet, and a crowd of figures rise from tombs below. The call to awakening and final reckoning.'),

  M(21,'The World','⊙',
    ['completion','integration','accomplishment','wholeness'],
    'Assured success, recompense, voyage, route, emigration, flight, change of place.',
    'Inertia, fixity, stagnation, permanence.',
    'This final message of the Major Trumps is unchanged in respect of its design. A dancer holds two wands within a laurel wreath — the successful close of the Fool\'s journey.'),
];

// ═══════════════════════════════════════════════════════════════════════════
// Minor Arcana — Wands (fire · will · action · inspiration)
// ═══════════════════════════════════════════════════════════════════════════
const WANDS = ofSuit('wands','Wands','🔥','wands', 22,
  [
    ['creation','invention','enterprise'],
    ['fortune','magnificence','suffering'],
    ['strength','enterprise','commerce'],
    ['country life','harmony','haven'],
    ['competition','struggle','strife'],
    ['victory','triumph','recognition'],
    ['valour','defence','perseverance'],
    ['swiftness','haste','motion'],
    ['strength in opposition','resilience','last stand'],
    ['oppression','burden','completion'],
    ['faithful','young','envoy'],
    ['departure','emigration','change'],
    ['countrywoman','chaste','loving'],
    ['honest','countryman','conscientious'],
  ],
  [
    'Creation, invention, enterprise, the powers which result in these; principle, beginning, source, birth, family, origin, the beginning of all things.',
    'Riches, fortune, magnificence; physical suffering, disease, chagrin, sadness, mortification.',
    'Established strength, enterprise, effort, trade, commerce, discovery; opposition, obstruction, toil.',
    'Country life, haven of refuge, domestic harvest-home, repose, concord, harmony, prosperity, peace, perfection.',
    'Imitation, sham fight, strenuous competition and struggle, the search after riches and fortune.',
    'A victor triumphing, great news, great gain; also progress, advancement, and the carrying of messages.',
    'A card of valour, for, like the Four, its reference is to one defending against an onslaught.',
    'Activity in undertakings, swiftness, as that of an express messenger; also great haste, great hope, speed towards end.',
    'The card signifies strength in opposition. If attacked, the person will meet onslaught boldly.',
    'A card of many significances, and some are holding that it is the chief fortune-teller of all in the suit. The chief meaning is oppression simply, but it is also fortune, gain, any kind of success.',
    'Dark young man, faithful, a lover, an envoy, a postman; also a young man who brings important messages.',
    'Departure, absence, flight, emigration. Dark young man, friendly. Change of residence.',
    'Dark woman, countrywoman, friendly, chaste, loving, honourable. If the card beside her signifies a man, she is well disposed towards him.',
    'Dark man, friendly, countryman, generally married, honest and conscientious. The card always signifies honesty in love.',
  ],
  [
    'Fall, decadence, ruin, perdition, to perish; a certain clouded joy.',
    'Surprise, wonder, enchantment, emotion, trouble, fear.',
    'The end of troubles, suspension or cessation of adversity, toil and disappointment.',
    'The meaning remains unaltered; it is prosperity, increase, felicity, beauty, embellishment.',
    'Litigation, disputes, trickery, contradiction.',
    'Apprehension, fear, as of a victorious enemy at the gate; treachery, disloyalty, as of gates opened to the enemy; also indefinite delay.',
    'Perplexity, embarrassments, anxiety. Caution against indecision.',
    'Arrows of jealousy, internal dispute, stingings of conscience, quarrels; also tardiness.',
    'Obstacles, adversity, calamity.',
    'Contrarieties, difficulties, intrigues, and their analogues.',
    'Anecdotes, announcements, evil news. Indecision and instability, the qualities of the Page in each suit.',
    'Rupture, division, interruption, discord.',
    'Good, economical, obliging, serviceable. Signifies also — but in certain positions and in the neighbourhood of other cards tending in such directions — opposition, jealousy, even deceit and infidelity.',
    'Good, but severe; austere, yet tolerant.',
  ],
  [
    'A hand issuing from a cloud grasps a stout wand or club.',
    'A tall man looks from a battlemented roof over sea and shore; he holds a globe in his right hand, while a staff in his left rests on the battlement.',
    'A calm, stately personage, with his back turned, looking from a cliff\'s edge at ships passing over the sea.',
    'From the four great staves planted in the foreground there is a great garland suspended; two female figures uphold chaplets; at their side is a bridge over a moat, leading to an old manorial house.',
    'A posse of youths, who are brandishing their staves, as if in sport or strife.',
    'A laurelled horseman bears one staff adorned with a laurel crown; footmen with staves are at his side.',
    'A young man on a craggy eminence brandishing a staff; six other staves are raised towards him from below.',
    'The card represents motion through the immovable — a flight of wands through an open country; but they move swiftly and in the same direction.',
    'The figure leans upon his staff and has an expectant look, as if awaiting an enemy. Behind are eight other staves — the number is here significant.',
    'A man oppressed by the weight of the ten staves which he is carrying.',
    'A young man stands in the act of proclamation. He is unknown but faithful, and his tidings are strange.',
    'He is shown as if upon a journey, armed with a short wand, and although mailed is not on a warlike errand.',
    'The Wands throughout this suit are always in leaf, as it is a suit of life and can only wither in the blights of poverty and defeat.',
    'The physical and emotional nature to which this card is attributed is dark, ardent, lithe, animated, impassioned, noble.',
  ],
);

// ═══════════════════════════════════════════════════════════════════════════
// Minor Arcana — Cups (water · emotion · intuition · relationships)
// ═══════════════════════════════════════════════════════════════════════════
const CUPS = ofSuit('cups','Cups','💧','cups', 36,
  [
    ['joy','fertility','nourishment'],
    ['love','passion','friendship'],
    ['plenty','merriment','perfection'],
    ['weariness','contemplation','aversion'],
    ['loss','grief','inheritance'],
    ['past','memories','nostalgia'],
    ['fantasy','imagination','illusion'],
    ['dejection','moving on','abandonment'],
    ['contentment','satisfaction','wish'],
    ['human love','perfection','friendship'],
    ['studious','fair','messages'],
    ['romantic','idealistic','arrival'],
    ['dreamy','devoted','vision'],
    ['equity','art','business'],
  ],
  [
    'House of the true heart, joy, content, abode, nourishment, abundance, fertility; also Holy Table, felicity hereof.',
    'Love, passion, friendship, affinity, union, concord, sympathy, the interrelation of the sexes, and if there be a man and woman among the cards which abound, their relations so defined.',
    'The conclusion of any matter in plenty, perfection and merriment; happy issue, victory, fulfilment, solace, healing.',
    'Weariness, disgust, aversion, imaginary vexations, as if the wine of this world had caused satiety only; another wine, as if a fairy gift, is now offered the wastrel, but he sees it not.',
    'It is a card of loss, but something remains over; three have been taken from it, and five remain. Hence it is a card of inheritance, patrimony, transmission, but not corresponding to expectations.',
    'A card of the past and of memories, looking back, as for example on childhood; happiness, enjoyment, but coming rather from the past; things that have vanished.',
    'Fairy favours, images of reflection, sentiment, imagination, things seen in the glass of contemplation; some attainment in these degrees, but nothing permanent or substantial is suggested.',
    'The card speaks for itself on the surface, but other readings are entirely antithetical — giving joy, mildness, timidity, honour, modesty.',
    'Concord, contentment, physical bien-être; also victory, success, advantage, satisfaction of the Querent.',
    'Contentment, repose of the entire heart; the perfection of that state; also perfection of human love and friendship; if with several picture-cards, a person who is taking charge of the Querent\'s interests.',
    'Fair young man, one impelled to render service and who is in many respects unimportant; also a young man who brings news.',
    'Arrival, approach — sometimes that of a messenger; advances, proposition, demeanour, invitation, incitement.',
    'Good, fair woman; honest, devoted woman, who will do service to the Querent; loving intelligence, gift of vision; success, happiness, pleasure; also wisdom, virtue.',
    'Fair man, man of business, law, or divinity; also a person of science; responsible, disposed to oblige the Querent; equity, art and science, including those who profess science.',
  ],
  [
    'House of the false heart, mutation, instability, revolution.',
    'Lust, cupidity, jealousy, wish, desire, longing; also indiscretion.',
    'Expedition, dispatch, achievement, end. Excess in physical enjoyment, and the pleasures which come therefrom.',
    'Novelty, presage, new instruction, new relations.',
    'News, alliances, affinity, consanguinity, ancestry, return, false projects.',
    'The future, renewal, that which will come to pass presently.',
    'Desire, will, determination, project.',
    'Great joy, happiness, feasting; also indulgence.',
    'Truth, loyalty, liberty; but the readings vary and include mistakes, imperfection, etc.',
    'Repose of the false heart, indignation, violence.',
    'Taste, inclination, attachment, seduction, deception, artifice.',
    'Trickery, artifice, subtlety, swindling, duplicity, fraud.',
    'The accounts vary; good woman; distinguished woman but one not to be trusted; perverse woman; vice, dishonour, depravity.',
    'Dishonest, double-dealing man; also roguery, exaction, injustice, vice, scandal, pillage, considerable loss.',
  ],
  [
    'The waters are beneath, and thereon are water-lilies; the hand issues from the cloud, holding in its palm the cup, from which a fountain is spraying.',
    'A youth and maiden are pledging one another, and above their cups rises the Caduceus of Hermes, between the great wings of which there appears a lion\'s head.',
    'Maidens in a garden-ground with cups uplifted, as if pledging one another.',
    'A young man is seated under a tree and contemplates three cups set on the grass before him; an arm issuing from a cloud offers him another cup.',
    'A dark, cloaked figure, looking sideways at three prone cups two others stand upright behind him; a bridge is in the background, leading to a small keep or holding.',
    'Children in an old garden, their cups filled with flowers.',
    'Strange chalices of vision, but the images are those of the fantastic spirit.',
    'A man of dejected aspect is deserting the cups of his felicity, and proceeding to cross barren mountains; all is as if he scarcely looks where he sets his feet.',
    'A goodly personage has feasted to his heart\'s content, and abundant refreshment of wine is on the arched stall behind him.',
    'Appearance of Cups in a Rainbow, contemplated in their happy state by a man and a woman below, their backs turned, their couple of children dancing before them.',
    'A fair, pleasing, somewhat effeminate page, of studious and intent aspect, contemplates a fish rising from a cup to look at him.',
    'Graceful, but not warlike; riding quietly, wearing a winged helmet, across a slow, smooth stream.',
    'Beautiful, fair, dreamy — as one who sees visions in a cup. This is, however, only one of several aspects of the card.',
    'He holds a short sceptre in his left hand and a great cup in his right; his throne is set upon the sea; on one side a ship is riding and on the other a fish leaps.',
  ],
);

// ═══════════════════════════════════════════════════════════════════════════
// Minor Arcana — Swords (air · intellect · conflict · truth)
// ═══════════════════════════════════════════════════════════════════════════
const SWORDS = ofSuit('swords','Swords','⚔','swords', 50,
  [
    ['triumph','conquest','force'],
    ['conformity','equilibrium','stalemate'],
    ['absence','sorrow','rupture'],
    ['retreat','solitude','rest'],
    ['dishonour','degradation','loss'],
    ['water','transition','passage'],
    ['cunning','design','attempt'],
    ['crisis','conflict','restriction'],
    ['despair','anxiety','failure'],
    ['pain','desolation','ruin'],
    ['vigilance','sharp mind','observation'],
    ['bravery','capacity','war'],
    ['sadness','mourning','sterility'],
    ['power','command','authority'],
  ],
  [
    'Triumph, the excessive degree in everything, conquest, triumph of force; also great activity, great energy, and sometimes a sword of great power.',
    'Conformity and the equipoise which it suggests, courage, friendship, concord in a state of arms; also tenderness and affection.',
    'Removal, absence, delay, division, rupture, dispersion, and all that the design signifies naturally.',
    'Vigilance, retreat, solitude, hermit\'s repose, exile, tomb and coffin; also, though this is less usual, a card of delays and interruptions.',
    'Degradation, destruction, revocation, infamy, dishonour, loss; also a card of burial, obsequies.',
    'Journey by water, route, way, envoy, commissionary, expedient.',
    'Design, attempt, wish, hope, confidence; quarrelling, a plan that may fail, annoyance.',
    'Bad news, violent chagrin, crisis, censure, power in trammels, conflict with authority.',
    'Death, failure, miscarriage, delay, deception, disappointment, despair.',
    'Whatsoever is intimated by the design; also pain, affliction, tears, sadness, desolation.',
    'Authority, overseeing, secret service, vigilance, spying, examination, and the qualities thereto belonging.',
    'Skill, bravery, capacity, defence, address, enmity, wrath, war, destruction, opposition, resistance, ruin.',
    'Widowhood, female sadness and embarrassment, absence, sterility, mourning, privation, separation.',
    'Whatsoever arises out of the idea of judgment and all its connexions — power, command, authority, militant intelligence, law, offices of the crown, and so forth.',
  ],
  [
    'The same, but the results are disastrous; also conception, childbirth, augmentation, multiplicity.',
    'Imposture, falsehood, duplicity, disloyalty.',
    'Mental alienation, error, loss, distraction, disorder, confusion.',
    'Wise administration, circumspection, economy, avarice, precaution, testament.',
    'The same as the upright meaning; burial and obsequies.',
    'Declaration, confession, publicity; one account says that it is a proposal of love.',
    'Good advice, counsel, instruction, slander, babbling.',
    'Disquiet, difficulty, opposition, accident, treachery; what is unforeseen, imbroglio.',
    'Imprisonment, suspicion, doubt, reasonable fear, shame.',
    'Advantage, profit, success, favour, but none of these are permanent; also power and authority.',
    'More evil side of these qualities; what is unforeseen, unprepared state; sickness is sometimes also associated with this card.',
    'Imprudence, incapacity, extravagance.',
    'Malice, bigotry, artifice, prudery, bale, deceit.',
    'Cruelty, perversity, barbarity, perfidy, evil intention.',
  ],
  [
    'A hand issues from a cloud, grasping a sword, the point of which is encircled by a crown.',
    'A hoodwinked female figure balances two swords upon her shoulders.',
    'Three swords piercing a heart; cloud and rain behind.',
    'The effigy of a knight in the attitude of prayer, at full length upon his tomb.',
    'A disdainful man looks after two retreating and dejected figures. Their swords lie upon the ground. He carries two others on his left shoulder, and a third sword is in his right hand.',
    'A ferryman is carrying passengers in his punt to the further shore. The course is smooth, and the freight is light.',
    'A man in the act of carrying away five swords rapidly; the two figures in the background appear to have given up the contest.',
    'A woman, bound and hoodwinked, with the swords of the card about her. Yet it is rather a card of temporary durance than of irretrievable bondage.',
    'One seated on her couch in lamentation, with the swords over her. She is not a person of great spiritual attainment.',
    'A prostrate figure, pierced by all the swords belonging to the card.',
    'A lithe, active figure holds a sword upright in both hands, while two others are crossed behind him.',
    'He is riding in full course, as if scattering his enemies.',
    'Her right hand raises the weapon vertically and the hilt rests on an arm of her royal chair.',
    'He sits in judgment, holding the unsheathed sign of his suit.',
  ],
);

// ═══════════════════════════════════════════════════════════════════════════
// Minor Arcana — Pentacles (earth · material · work · body)
// ═══════════════════════════════════════════════════════════════════════════
const PENTACLES = ofSuit('pentacles','Pentacles','⬡','pents', 64,
  [
    ['gold','felicity','contentment'],
    ['gaiety','recreation','management'],
    ['trade','skilled labour','nobility'],
    ['legacy','security','possession'],
    ['hardship','poverty','trouble'],
    ['generosity','presents','prosperity'],
    ['money','barter','investment'],
    ['craftsmanship','skill','employment'],
    ['prudence','success','safety'],
    ['gain','riches','family'],
    ['scholarship','application','study'],
    ['utility','responsibility','rectitude'],
    ['opulence','generosity','liberty'],
    ['business','intelligence','valour'],
  ],
  [
    'Perfect contentment, felicity, ecstasy; also speedy intelligence; gold.',
    'On the one hand it is a card of gaiety, recreation and its connections, which include dancing, public amusements, and in a serious sense the art of juggling; on the other hand, news and messages in writing.',
    'Métier, trade, skilled labour; usually regarded as a card of nobility, aristocracy, renown, glory.',
    'The surety of possessions, cleaving to that which one has, gift, legacy, inheritance.',
    'The card foretells material trouble above all, whether in the form of actual poverty, or discrepancy, or improvidence; or it may be a card of love and lovers.',
    'Presents, gifts, gratification; attention, vigilance; also presents from a rich relative; prosperity.',
    'These are exceedingly contradictory; in the main, it is a card of money, business, barter; but one reading reverses this and gives influence; a second attributes success to the querent in his business.',
    'Work, employment, commission, craftsmanship, skill in craft and business, perhaps in the preparatory stage.',
    'Prudence, safety, success, accomplishment, certitude, discernment.',
    'Gain, riches; family matters, archives, extraction, the abode of a family.',
    'Application, study, scholarship, reflection; also news, messages and the bringer thereof; a young man who brings intelligence; rule, management.',
    'Utility, serviceableness, interest, responsibility, rectitude — all on the normal and external plane.',
    'Opulence, generosity, magnificence, security, liberty.',
    'Valour, realizing intelligence, business and normal intellectual aptitude, sometimes mathematical gifts and attainments of this kind.',
  ],
  [
    'The evil side of wealth, bad intelligence; also great riches. In any case it shews prosperity, though sometimes in the form of taking money out to lend or other venturous exchanges.',
    'Enforced gaiety, simulated enjoyment, literal sense, handwriting, composition, letters of exchange.',
    'Mediocrity, in work and otherwise, puerility, pettiness, weakness.',
    'Suspense, delay, opposition.',
    'Disorder, chaos, ruin, discord, profligacy.',
    'Desire, cupidity, envy, jealousy, illusion.',
    'Cause for anxiety regarding money which it may be proposed to lend.',
    'Voided ambition, vanity, cupidity, exaction, usury — the latter in the sense of a money-lender.',
    'Roguery, deception, voided project, bad faith.',
    'Chance, fatality, loss, robbery, games of hazard; sometimes gift, dowry, pension.',
    'Prodigality, dissipation, liberality, luxury; unfavourable news.',
    'Inertia, idleness, repose of that kind, stagnation; also placidity, discouragement, carelessness.',
    'Evil, suspicion, suspense, fear, mistrust.',
    'Vice, weakness, ugliness, perversity, corruption, peril.',
  ],
  [
    'A hand, issuing from a cloud, holds up a pentacle.',
    'A young man, in the act of dancing, has a pentacle in either hand, and they are in equilibrium.',
    'A sculptor at his work in a monastery.',
    'A crowned figure, having a pentacle over his crown, clasps another with hands and arms; two pentacles are under his feet.',
    'Two mendicants in a snow-storm pass a lighted casement.',
    'A person in the guise of a merchant weighs money in a pair of scales and distributes it to the needy and distressed.',
    'A young man, leaning on his staff, looks intently at seven pentacles attached to a clump of greenery on his right.',
    'An artist in stone at his work, which he exhibits in the form of trophies.',
    'A woman, with a bird upon her wrist, stands amidst a great abundance and profusion of grape-vines.',
    'A man and woman beneath an archway which gives entrance to a house and domain.',
    'A youthful figure, looking intently at the pentacle which hovers over his raised hands.',
    'He rides a slow, enduring, heavy horse, to which his own aspect corresponds.',
    'The face suggests that of a dark woman, whose qualities might be summed up in the idea of greatness of soul.',
    'The figure calls for no special description; the face is rather dark, suggesting also, but in a more alloyed form, the character of the court cards of Swords.',
  ],
);

// ─── 2 Blank cards ──────────────────────────────────────────────────────────
const BLANK_CARDS = [
  {
    id:78, name:'The Void',  arcana:'blank', suit:'blank', number:0, symbol:'○',
    keywords:['mystery','potential','the unknown'],
    upright:'Infinite potential. A message not yet formed. Trust the silence.',
    reversed:'Fear of the blank page, avoidance of the unknown depths.',
    description:'A pure white card — the canvas before creation. Draw this and the universe asks you to provide your own meaning.',
    image: null,
  },
  {
    id:79, name:'The Mirror', arcana:'blank', suit:'blank', number:1, symbol:'◈',
    keywords:['reflection','self','shadow'],
    upright:'Look inward. The answer is already within you. You are the card.',
    reversed:'Avoiding self-reflection, seeing only what you wish to see.',
    description:'A pure black card that reflects only your own gaze. The truest tarot reading is the one you give yourself.',
    image: null,
  },
];

// ─── Chinese translations (source: github.com/daman-ovo-0404/tarot-skill) ────
// { name, kw:[3], up, rev }  keyed by card id
const ZH = {
  // ── Major Arcana ─────────────────────────────────────────────────────────
  0:  { name:'愚者',     suit:'大阿卡纳', kw:['新开始','纯真','冒险'],           up:'全新的起点——不受过去束缚、带着赤子之心踏入未知旅程的时刻。',             rev:'可能指向过度冒险、缺乏准备、或对新机会视而不见。' },
  1:  { name:'魔术师',   suit:'大阿卡纳', kw:['创造力','意志力','显化'],          up:'是显化的大师——将灵性力量、物质基础、精神智慧与理性思维整合于一手。',      rev:'可能意味着资源整合失败、才华未能发挥、或过度依赖外在条件。' },
  2:  { name:'女祭司',   suit:'大阿卡纳', kw:['直觉','隐藏的智慧','内在声音'],    up:'端坐于两根柱子之间，揭示隐藏的智慧——倾听潜意识与内在声音。',           rev:'可能指向直觉被忽视、潜意识被压抑、或拒绝倾听内在声音。' },
  3:  { name:'女皇',     suit:'大阿卡纳', kw:['丰盛','母性','创造力'],            up:'大地之母——周围是丰收的麦田与流水，象征着丰盛、滋养与生命的繁衍。',      rev:'可能指向过度依赖外在滋养或无法给予他人支持。' },
  4:  { name:'皇帝',     suit:'大阿卡纳', kw:['权威','秩序','父亲形象'],          up:'坐在岩石王座上——代表着结构、纪律、与可预测的秩序。',                    rev:'可能指向过度控制、僵硬不愿变通、或滥用权力。' },
  5:  { name:'教皇',     suit:'大阿卡纳', kw:['传统','教导','灵性指引'],          up:'坐在两根柱子之间，手持交叉的钥匙，代表传统与灵性教导的精髓。',          rev:'可能指向对传统的反叛、质疑既定权威、或拒绝接受指导。' },
  6:  { name:'恋人',     suit:'大阿卡纳', kw:['爱情','选择','和谐'],              up:'天使祝福着他们——这是关于选择、爱情、与价值观和谐的神圣时刻。',          rev:'可能指向关系中的冲突、价值观不一致、或难以做出选择。' },
  7:  { name:'战车',     suit:'大阿卡纳', kw:['意志力','胜利','自我控制'],        up:'由两只斯芬克斯拉动，象征着意志力的胜利、克服障碍、与到达目的地。',      rev:'可能指向过度好斗、缺乏方向、或被自己的情绪所驾驭。' },
  8:  { name:'力量',     suit:'大阿卡纳', kw:['勇气','内在力量','温柔'],          up:'女子温柔地打开狮子的嘴——这不是外在的征服，而是内在的勇气与耐心。',      rev:'可能指向内在的软弱、勇气不足、或过于强势。' },
  9:  { name:'隐士',     suit:'大阿卡纳', kw:['内省','智慧','退隐'],              up:'手持灯盏，在山顶独自行走——离开喧闹，寻找内在的真理与智慧。',          rev:'可能指向过度孤立、逃避现实、或拒绝与他人连接。' },
  10: { name:'命运之轮', suit:'大阿卡纳', kw:['命运','转变','机遇'],              up:'命运之轮转动，象征着宇宙的周期与转变——把握机遇，顺势而为。',          rev:'可能指向抗拒变化、错失机遇、或在转变中迷失方向。' },
  11: { name:'正义',     suit:'大阿卡纳', kw:['平衡','因果','真理'],              up:'手持天平的女子，代表着公平、正义、与因果法则的彰显。',                rev:'可能指向不公平、逃避责任、或因果报应的延迟。' },
  12: { name:'倒吊人',   suit:'大阿卡纳', kw:['暂停','牺牲','新视角'],            up:'倒挂在树上，却保持平静——他选择暂停，为了获得全新的视角与领悟。',      rev:'可能指向拒绝暂停、过度牺牲、或仍然固守旧有观点。' },
  13: { name:'死神',     suit:'大阿卡纳', kw:['转化','结束','新生'],              up:'骑着白马的死神前行——这是旧有的消亡与新生的开始，蜕变的时刻。',        rev:'可能指向抗拒变化、执着于旧有的形式、或变革不彻底。' },
  14: { name:'节制',     suit:'大阿卡纳', kw:['平衡','调和','耐心'],              up:'天使将水倒入火中，将两杯液体调和——代表着平衡、耐心、与和谐之道。',    rev:'可能指向失衡、过度或不足、或者缺乏耐心。' },
  15: { name:'恶魔',     suit:'大阿卡纳', kw:['束缚','欲望','阴影'],              up:'两个人被锁链束缚，却未尝试挣脱——沉溺于物质的欲望与权力的游戏中。',    rev:'可能指向从束缚中解放、战胜上瘾、或面对你的恐惧。' },
  16: { name:'高塔',     suit:'大阿卡纳', kw:['突然改变','崩溃','觉醒'],          up:'雷电击中高塔——这是突如其来的破坏、崩塌、与觉醒的瞬间。',            rev:'可能指向延迟的崩塌、避免灾难、或崩塌已发生但仍在否认。' },
  17: { name:'星星',     suit:'大阿卡纳', kw:['希望','灵感','疗愈'],              up:'七颗星星高悬天际——希望、灵感、与疗愈正在流动，未来充满光明。',        rev:'可能指向希望破灭、失去信心、或灵感受阻。' },
  18: { name:'月亮',     suit:'大阿卡纳', kw:['幻觉','恐惧','潜意识'],            up:'两只狗对着月亮吠叫——潜意识的力量正在浮现，幻觉与直觉并存。',          rev:'可能指向恐惧正在消散、幻觉正在消退、或获取清晰的信息。' },
  19: { name:'太阳',     suit:'大阿卡纳', kw:['成功','活力','欢乐'],              up:'孩子骑在马上，阳光普照——这是生命力、创造力、与成功的巅峰时刻。',      rev:'可能指向成功的能量减弱、活力下降、或过度自信。' },
  20: { name:'审判',     suit:'大阿卡纳', kw:['觉醒','评估','新开始'],            up:'天使吹响号角，死者从坟墓中站起——这是觉醒、评估与复活的神圣时刻。',    rev:'可能指向自我欺骗、拒绝评估、或新的开始被延迟。' },
  21: { name:'世界',     suit:'大阿卡纳', kw:['完成','圆满','成就'],              up:'舞者站在花环中——这是一个完整的循环、成功的达成与新周期的开始。',      rev:'可能指向项目延迟、无法完成、或感觉缺少了什么。' },
  // ── Wands 权杖 ─────────────────────────────────────────────────────────────
  22: { name:'权杖王牌', suit:'权杖', kw:['创意火花','新项目','灵感'],            up:'灵感与创意正在萌芽，抓住机遇，新项目充满潜力。',                       rev:'灵感尚在酝酿，缺乏实际行动，创意受阻。' },
  23: { name:'权杖二',   suit:'权杖', kw:['计划','愿景','选择'],                  up:'评估选择，制定扩张计划，站在高处俯瞰未来蓝图。',                       rev:'计划过度或无法抉择，犹豫不决拖延行动。' },
  24: { name:'权杖三',   suit:'权杖', kw:['成长','进展','扩展'],                  up:'事业扩展中，进度良好，远方的计划正在成形。',                           rev:'进展受阻，存在延迟，需要重新评估方向。' },
  25: { name:'权杖四',   suit:'权杖', kw:['庆祝','和平','休息'],                  up:'享受成就，团队和谐，稳定的基础带来值得庆祝的时刻。',                   rev:'过度工作，无法休息，和谐表面下暗藏不稳。' },
  26: { name:'权杖五',   suit:'权杖', kw:['冲突','竞争','行动'],                  up:'竞争激烈需捍卫立场，健康的竞争推动成长。',                             rev:'避免冲突，过度妥协，内部纷争消耗能量。' },
  27: { name:'权杖六',   suit:'权杖', kw:['胜利','荣誉','认可'],                  up:'成功凯旋，得到众人认可，荣耀时刻值得庆贺。',                           rev:'失败恐惧或骄傲过度，成功后的不安全感。' },
  28: { name:'权杖七',   suit:'权杖', kw:['防御','坚持','勇气'],                  up:'守护立场，面对挑战，坚定地捍卫自己的信念。',                           rev:'防御过度或放弃，四面楚歌中失去斗志。' },
  29: { name:'权杖八',   suit:'权杖', kw:['速度','行动','消息'],                  up:'快速变化，机会来临，行动迅速把握转瞬即逝的良机。',                     rev:'延迟或行动草率，消息混乱，进展停滞。' },
  30: { name:'权杖九',   suit:'权杖', kw:['防御','坚韧','疲惫'],                  up:'最后坚持，胜利在即，疲惫中仍保持高度警觉。',                           rev:'精力耗尽，无法继续，过度防备消耗自身。' },
  31: { name:'权杖十',   suit:'权杖', kw:['负担','压力','责任'],                  up:'承担过多，需学会委托，沉重责任中仍朝目标前行。',                       rev:'放下负担，重新评估，学会分担与授权。' },
  32: { name:'权杖侍从', suit:'权杖', kw:['信使','启发','探索'],                  up:'新想法引入，充满好奇，年轻的创意能量跃跃欲试。',                       rev:'冲动鲁莽，创意受阻，热情未经打磨。' },
  33: { name:'权杖骑士', suit:'权杖', kw:['行动','冒险','冲动'],                  up:'果断出击，时机已到，全速前进不回头。',                                 rev:'速度过快，方向不清，鲁莽行事带来麻烦。' },
  34: { name:'权杖皇后', suit:'权杖', kw:['自信','温暖','独立'],                  up:'展现魅力与领导力，热情自信的她吸引万众目光。',                         rev:'强势导致他人退缩，控制欲掩盖内在不安全感。' },
  35: { name:'权杖国王', suit:'权杖', kw:['权威','成就','经验'],                  up:'展现专业与权威地位，远见卓识的领袖激励众人。',                         rev:'权力滥用或过于专制，固执己见阻碍发展。' },
  // ── Cups 圣杯 ──────────────────────────────────────────────────────────────
  36: { name:'圣杯王牌', suit:'圣杯', kw:['情感开始','爱','灵感'],                up:'新爱情或创意灵感萌发，情感的杯子溢满纯粹的爱与慈悲。',                 rev:'情感能量内化，需要勇气打开心扉。' },
  37: { name:'圣杯二',   suit:'圣杯', kw:['伙伴关系','爱情','连接'],              up:'浪漫连接与深层理解，两颗心灵相遇，产生美妙的共鸣。',                   rev:'关系不平衡或选择困难，连接出现裂缝。' },
  38: { name:'圣杯三',   suit:'圣杯', kw:['庆祝','友谊','团队'],                  up:'友谊与团队成功庆祝，喜悦与爱在三人之间流动。',                         rev:'沉溺社交或团队冲突，第三者带来纷争。' },
  39: { name:'圣杯四',   suit:'圣杯', kw:['反思','厌倦','寻找意义'],              up:'对现状的深层反思，审视内心的渴望与不满足。',                           rev:'拒绝反思或过于满足，错失眼前的礼物。' },
  40: { name:'圣杯五',   suit:'圣杯', kw:['失去','悲伤','接受'],                  up:'面对失落，继续前行，已失去的无法挽回，但仍有未失去的。',               rev:'拒绝接纳或沉溺过去，无法走出悲伤的阴影。' },
  41: { name:'圣杯六',   suit:'圣杯', kw:['回忆','怀旧','童年'],                  up:'保持纯真与善良之心，美好的过去是滋养现在的礼物。',                     rev:'过度沉溺于过去，理想化的记忆阻碍前行。' },
  42: { name:'圣杯七',   suit:'圣杯', kw:['幻想','选择','梦想'],                  up:'面对多个梦想的选择，想象力丰富但需辨别幻想与现实。',                   rev:'幻想破灭，看清现实，梦想需要落地才能实现。' },
  43: { name:'圣杯八',   suit:'圣杯', kw:['追寻','离开','孤独'],                  up:'为深层满足而离开，勇敢转身追求更有意义的事物。',                       rev:'拒绝改变或追寻受阻，害怕失去已有的而停滞不前。' },
  44: { name:'圣杯九',   suit:'圣杯', kw:['满足','愿望成真','享乐'],              up:'愿望达成，享受成就，内心满足感油然而生。',                             rev:'不满足或过度贪婪，物质满足掩盖内在空虚。' },
  45: { name:'圣杯十',   suit:'圣杯', kw:['和谐','爱情','圆满'],                  up:'爱情与家庭的圆满，情感关系达到完美和谐的境界。',                       rev:'关系不和或失去平衡，表面和谐掩盖真实裂痕。' },
  46: { name:'圣杯侍从', suit:'圣杯', kw:['信使','浪漫','创意'],                  up:'创意想法传递，新浪漫，情感丰富的年轻能量。',                           rev:'情绪化或创意受阻，敏感导致的脆弱与依赖。' },
  47: { name:'圣杯骑士', suit:'圣杯', kw:['追求','浪漫','理想'],                  up:'浪漫行动中的热情追求，跟随心的指引勇往直前。',                         rev:'过度理想化或追寻受阻，情感上的不成熟与幻灭。' },
  48: { name:'圣杯皇后', suit:'圣杯', kw:['温暖','敏感','直觉'],                  up:'用直觉与同理心引导，如水般包容滋养周围的人。',                         rev:'过度敏感或被滥用，情绪边界不清导致消耗自身。' },
  49: { name:'圣杯国王', suit:'圣杯', kw:['成熟','情感智慧','治愈'],              up:'情感智慧与治愈力量，沉稳地驾驭情绪的汪洋大海。',                       rev:'情感操控或过于冷漠，压抑情绪而非整合情绪。' },
  // ── Swords 宝剑 ────────────────────────────────────────────────────────────
  50: { name:'宝剑王牌', suit:'宝剑', kw:['真相','清晰','新想法'],                up:'思想突破与真相显现，锋利的心智切穿迷雾直达本质。',                     rev:'清晰度受阻，答案在酝酿，思维混乱难以决断。' },
  51: { name:'宝剑二',   suit:'宝剑', kw:['选择','困境','僵持'],                  up:'面对困难抉择的时刻，蒙眼平衡两把剑，需要内心的智慧。',                 rev:'做出选择，打破僵局，痛苦的真相终于浮现。' },
  52: { name:'宝剑三',   suit:'宝剑', kw:['悲伤','痛苦','背叛'],                  up:'面对伤痛与失望，承认心碎是疗愈的第一步。',                             rev:'从痛苦中恢复，疗愈进行中，雨后终会天晴。' },
  53: { name:'宝剑四',   suit:'宝剑', kw:['休息','恢复','暂停'],                  up:'需要休息以恢复精力，战后的宁静是为下一次出发蓄力。',                   rev:'过度休息或恢复延迟，停滞转化为不作为。' },
  54: { name:'宝剑五',   suit:'宝剑', kw:['冲突','失败','代价'],                  up:'冲突与失败带来改变，空洞的胜利让人反思真正的代价。',                   rev:'冲突解决，接纳失败，以和解代替对抗。' },
  55: { name:'宝剑六',   suit:'宝剑', kw:['过渡','疗愈','前行'],                  up:'从伤害中走出新旅程，乘船渡向彼岸的平静水域。',                         rev:'拒绝过渡或停留过去，旧伤未愈难以前行。' },
  56: { name:'宝剑七',   suit:'宝剑', kw:['策略','机智','谨慎'],                  up:'用智慧策略守护立场，知道何时进攻何时撤退。',                           rev:'防守失败或被揭穿，不诚实的行为带来后果。' },
  57: { name:'宝剑八',   suit:'宝剑', kw:['限制','束缚','自我设限'],              up:'审视自我设限的信念，蒙眼的困境其实可以自我解脱。',                     rev:'突破限制，看清真相，解除束缚重获自由。' },
  58: { name:'宝剑九',   suit:'宝剑', kw:['焦虑','恐惧','噩梦'],                  up:'面对恐惧超越其束缚，夜半惊醒是心灵寻求释放的信号。',                   rev:'恐惧消散，开始恢复，黎明终将驱散黑夜。' },
  59: { name:'宝剑十',   suit:'宝剑', kw:['结束','放下','重生'],                  up:'彻底放下，重新开始，触底之后唯有向上的可能。',                         rev:'正在恢复或拒绝接纳，在废墟中寻找重建的力量。' },
  60: { name:'宝剑侍从', suit:'宝剑', kw:['信使','沟通','分析'],                  up:'信息传递与分析能力，好奇的心智渴望探索真相。',                         rev:'过度批判或沟通不足，言语成为伤害的利器。' },
  61: { name:'宝剑骑士', suit:'宝剑', kw:['战士','挑战','激进'],                  up:'采取行动面对挑战，风驰电掣般直冲目标所在。',                           rev:'过度攻击或逃避战斗，鲁莽行事带来不必要的冲突。' },
  62: { name:'宝剑皇后', suit:'宝剑', kw:['真理','清晰','理性'],                  up:'用清晰智慧寻找真相，独立而犀利的她看穿表象直达本质。',                 rev:'过于批判或害怕真相，冷漠的智慧切断了情感的温度。' },
  63: { name:'宝剑国王', suit:'宝剑', kw:['权威','战略','公正'],                  up:'展现战略与权威思维，以清醒的判断力统御全局。',                         rev:'权力滥用或思想僵化，以智识操控而非服务他人。' },
  // ── Pentacles 星币 ─────────────────────────────────────────────────────────
  64: { name:'星币王牌', suit:'星币', kw:['新机会','财富','健康'],                up:'财富与机遇的物质开始，大地馈赠的丰盛礼物。',                           rev:'机会酝酿但尚未落地，物质层面的潜力尚未激活。' },
  65: { name:'星币二',   suit:'星币', kw:['平衡','适应','资源管理'],              up:'灵活平衡多项资源，在变动中保持内在的稳定与适应力。',                   rev:'失衡或无法适应变化，过度应对消耗真实资源。' },
  66: { name:'星币三',   suit:'星币', kw:['技能','学习','团队'],                  up:'技能提升与团队合作，匠人精神在协作中绽放光芒。',                       rev:'技能不足或团队冲突，缺乏沟通导致合作失败。' },
  67: { name:'星币四',   suit:'星币', kw:['安全','保守','占有'],                  up:'财务保守与安全掌控，稳健地守护已有的成果。',                           rev:'吝啬或过度占有，对失去的恐惧阻碍流动与成长。' },
  68: { name:'星币五',   suit:'星币', kw:['困难','挑战','求助'],                  up:'互相扶持度过困难，在物质匮乏中寻找精神的温暖。',                       rev:'从困难恢复，健康改善，援助正在来临的路上。' },
  69: { name:'星币六',   suit:'星币', kw:['慷慨','分享','平衡'],                  up:'财务成功与分享精神，给予与接受在天平上保持平衡。',                     rev:'财务失衡或过度给予，慷慨背后暗藏权力与控制。' },
  70: { name:'星币七',   suit:'星币', kw:['投资','等待','回报'],                  up:'耐心等待投资回报，付出辛勤劳作后静待果实成熟。',                       rev:'投资失败或缺乏耐心，半途而废错失丰收时机。' },
  71: { name:'星币八',   suit:'星币', kw:['专注','工艺','精通'],                  up:'专注精通手艺与技能，日复一日的磨练铸就真正的专业。',                   rev:'技能停滞或过度专注，执着于细节而忘记整体目标。' },
  72: { name:'星币九',   suit:'星币', kw:['独立','成就','富足'],                  up:'独立成就与财务自由，优雅地享受自己双手创造的丰盛。',                   rev:'财务损失或过度依赖，自我价值与物质财富混为一谈。' },
  73: { name:'星币十',   suit:'星币', kw:['传承','家庭','财富'],                  up:'家庭稳定与代际传承，物质与精神的双重丰盛圆满完成。',                   rev:'家庭问题或财务压力，遗产之争与价值观冲突。' },
  74: { name:'星币侍从', suit:'星币', kw:['学生','实践','学习'],                  up:'学习实用技能的时刻，踏实专注的年轻能量充满潜力。',                     rev:'学习受阻或拒绝学习，好高骛远而缺乏脚踏实地。' },
  75: { name:'星币骑士', suit:'星币', kw:['勤奋','稳定','使命'],                  up:'勤奋稳定的持续进展，缓慢但坚定地朝目标迈进。',                         rev:'工作过度或进展缓慢，固执的完美主义阻碍前行。' },
  76: { name:'星币皇后', suit:'星币', kw:['母亲','滋养','实际'],                  up:'实际能力与滋养之心，将爱化为具体行动守护所有人。',                     rev:'过度物质或控制欲强，以给予为名行干涉之实。' },
  77: { name:'星币国王', suit:'星币', kw:['父亲','权威','事业'],                  up:'事业成功与权威地位，将才华转化为稳固的物质成就。',                     rev:'权力滥用或事业受挫，物质执念遮蔽更广阔的视野。' },
  // ── Blank ──────────────────────────────────────────────────────────────────
  78: { name:'虚空',     suit:'空白', kw:['无限潜能','沉默','未知'],              up:'无限可能，信任沉默。宇宙邀你提供自己的诠释。',                         rev:'对未知的恐惧，回避潜藏在空白中的深层答案。' },
  79: { name:'镜像',     suit:'空白', kw:['自我反思','内在','阴影'],              up:'答案已在你心中。最真实的塔罗解读，来自你给自己的那张牌。',             rev:'回避自我审视，只看见自己希望看见的。' },
};

// ─── Combined deck (with Chinese data merged in) ─────────────────────────────
export const ALL_CARDS = [
  ...MAJOR_ARCANA,
  ...WANDS,
  ...CUPS,
  ...SWORDS,
  ...PENTACLES,
  ...BLANK_CARDS,
].map(c => ({ ...c, zh: ZH[c.id] ?? null }));

// ─── Palette per suit ────────────────────────────────────────────────────────
export const SUIT_PALETTE = {
  major:    ['#0e0518','#2a0a5a','#c8a84b'],
  wands:    ['#1a0800','#4a1800','#c8a84b'],
  cups:     ['#000d1a','#001a3a','#70c4e0'],
  swords:   ['#080a18','#101838','#c0c8e8'],
  pentacles:['#041008','#0a2810','#c8e850'],
  blank:    ['#0a0a0a','#1a1a1a','#ffffff'],
};

// ─── Procedural canvas face (fallback / blank cards) ────────────────────────
export function createCardFaceTexture(card) {
  const W = 256, H = 448;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const [bg1, bg2, gold] = SUIT_PALETTE[card.suit] || SUIT_PALETTE.major;

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, bg1);
  grad.addColorStop(1, bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 3000; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.06})`;
    ctx.fillRect(Math.random()*W, Math.random()*H, 1, 1);
  }

  ctx.strokeStyle = gold;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(8, 8, W-16, H-16);
  ctx.lineWidth = 0.8;
  ctx.globalAlpha = 0.4;
  ctx.strokeRect(14, 14, W-28, H-28);
  ctx.globalAlpha = 1;

  const symGrad = ctx.createRadialGradient(W/2, H/2-20, 0, W/2, H/2-20, 60);
  symGrad.addColorStop(0, gold);
  symGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = symGrad;
  ctx.font = '68px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.symbol, W/2, H/2-20);

  ctx.fillStyle = gold;
  ctx.font = 'bold 11px "Cinzel", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(card.name.toUpperCase(), W/2, H-36);

  ctx.fillStyle = `rgba(200,200,200,0.5)`;
  ctx.font = '9px serif';
  ctx.fillText(card.keywords.slice(0,3).join(' · '), W/2, H-20);

  ctx.strokeStyle = gold;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(24, H-52); ctx.lineTo(W-24, H-52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, 50); ctx.lineTo(W-24, 50); ctx.stroke();
  ctx.globalAlpha = 1;

  return canvas;
}
