export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Choisit le champ traduit (`title_fr` / `title_en`) avec repli sur le français. */
export function tr<T extends Record<string, unknown>>(obj: T, field: string, locale: Locale): string {
  const v = obj[`${field}_${locale}`] ?? obj[`${field}_fr`];
  return (v as string) ?? "";
}

/** Nom d'un élément : name_en si dispo en anglais, sinon name. */
export function itemName(item: { name: string; name_en?: string | null }, locale: Locale) {
  return locale === "en" && item.name_en ? item.name_en : item.name;
}

const fr = {
  siteTagline: "Le classement de tout. L'IA contre le peuple.",
  heroTitle: "Qui est le meilleur ?",
  heroSubtitle:
    "Sur chaque sujet, deux classements s'affrontent : celui de l'IA et celui du peuple. Choisis tes favoris en duel et fais bouger le classement.",
  heroCta: "Jouer maintenant",
  categories: "Catégories",
  featured: "Classements à la une",
  allRankings: "Tous les classements",
  rankingsCount: (n: number) => `${n} classement${n > 1 ? "s" : ""}`,
  play: "Jouer",
  playCta: "Lancer le duel",
  playHint: "Choisis ton préféré à chaque duel. Le gagnant reste en jeu jusqu'au grand vainqueur.",
  aiRanking: "Classement de l'IA",
  peopleRanking: "Classement du peuple",
  aiShort: "IA",
  peopleShort: "Peuple",
  peopleBuilding: "Le classement du peuple se construit avec tes votes. Lance un duel pour le faire vivre !",
  votes: (n: number) => `${n.toLocaleString("fr-FR")} vote${n > 1 ? "s" : ""}`,
  duelOf: (a: number, b: number) => `Duel ${a} / ${b}`,
  or: "ou",
  chooseHint: "Clique sur ton préféré",
  loading: "Chargement…",
  yourWinner: "Ton grand vainqueur",
  rankPeople: "Rang chez le peuple",
  rankAi: "Rang selon l'IA",
  playAgain: "Rejouer",
  seeRankings: "Voir les classements",
  share: "Partager",
  shareText: (winner: string, title: string) => `Mon vainqueur pour « ${title} » : ${winner} ! Et toi ?`,
  copied: "Lien copié !",
  copyLink: "Copier le lien",
  suggestItem: "Proposer un élément",
  suggestTitle: "Proposer une idée",
  suggestIntro: "Un élément manque ? Une idée de classement ou de catégorie ? Propose-la, on valide avant publication.",
  suggestKind: "Type de proposition",
  kindItem: "Un élément dans un classement",
  kindRanking: "Un nouveau classement",
  kindCategory: "Une nouvelle catégorie",
  ranking: "Classement",
  name: "Nom",
  details: "Précisions (facultatif)",
  emailOptional: "Ton e-mail (facultatif)",
  send: "Envoyer",
  thanksSuggest: "Merci ! Ta proposition sera étudiée avant publication.",
  sponsorTitle: "Sponsoriser un classement",
  sponsorIntro:
    "Associez votre marque à un classement ou à une catégorie entière : « Le classement Votremarque des meilleurs… ». Visibilité sur la page, l'écran de résultats et les partages.",
  sponsorCta: "Sponsoriser ce classement",
  company: "Société / marque",
  contactName: "Nom du contact",
  email: "E-mail",
  phone: "Téléphone (facultatif)",
  budget: "Budget mensuel envisagé (facultatif)",
  message: "Message",
  target: "Classement ou catégorie visé",
  anyTarget: "Je ne sais pas encore",
  thanksSponsor: "Merci ! Nous revenons vers vous sous 48 h.",
  presentedBy: "Présenté par",
  buy: "Voir l'offre",
  error: "Oups, une erreur est survenue. Réessaie.",
  tooFast: "Doucement ! Prends le temps de choisir 😉",
  rateLimited: "Trop de parties d'un coup. Reviens dans quelques minutes.",
  notEnoughItems: "Ce classement n'a pas encore assez d'éléments.",
  adLabel: "Publicité",
  adHouse: "Votre marque ici ? Sponsorisez un classement",
  footerAbout: "Rankidoki classe tout : sport, food, culture, vin… Un classement établi par l'IA, un autre par le peuple.",
  legal: "Mentions légales",
  language: "English",
  aiComment: "L'avis de l'IA",
  timesChampion: (n: number) => `${n} fois vainqueur`,
  noRankings: "Aucun classement pour l'instant.",
  winRate: "victoires",
  backToCategory: "Retour",
  resultTitle: (winner: string) => `${winner} remporte le duel`,
  moreRankings: "D'autres classements",
};

export type Dict = typeof fr;

const en: Dict = {
  siteTagline: "The ranking of everything. AI vs the people.",
  heroTitle: "Who's the best?",
  heroSubtitle:
    "On every topic, two rankings go head to head: the AI's and the people's. Pick your favourites in duels and move the ranking.",
  heroCta: "Play now",
  categories: "Categories",
  featured: "Featured rankings",
  allRankings: "All rankings",
  rankingsCount: (n: number) => `${n} ranking${n > 1 ? "s" : ""}`,
  play: "Play",
  playCta: "Start the duel",
  playHint: "Pick your favourite in each duel. The winner stays on until the ultimate champion.",
  aiRanking: "AI ranking",
  peopleRanking: "People's ranking",
  aiShort: "AI",
  peopleShort: "People",
  peopleBuilding: "The people's ranking is built from your votes. Start a duel to bring it to life!",
  votes: (n: number) => `${n.toLocaleString("en-US")} vote${n > 1 ? "s" : ""}`,
  duelOf: (a: number, b: number) => `Duel ${a} / ${b}`,
  or: "or",
  chooseHint: "Tap your favourite",
  loading: "Loading…",
  yourWinner: "Your champion",
  rankPeople: "People's rank",
  rankAi: "AI rank",
  playAgain: "Play again",
  seeRankings: "See the rankings",
  share: "Share",
  shareText: (winner: string, title: string) => `My pick for "${title}": ${winner}! What's yours?`,
  copied: "Link copied!",
  copyLink: "Copy link",
  suggestItem: "Suggest an item",
  suggestTitle: "Suggest an idea",
  suggestIntro: "Something missing? An idea for a ranking or a category? Suggest it, we review before publishing.",
  suggestKind: "Suggestion type",
  kindItem: "An item in a ranking",
  kindRanking: "A new ranking",
  kindCategory: "A new category",
  ranking: "Ranking",
  name: "Name",
  details: "Details (optional)",
  emailOptional: "Your email (optional)",
  send: "Send",
  thanksSuggest: "Thanks! Your suggestion will be reviewed before publishing.",
  sponsorTitle: "Sponsor a ranking",
  sponsorIntro:
    "Put your brand on a ranking or a whole category: \"The YourBrand ranking of the best…\". Visibility on the page, the results screen and every share.",
  sponsorCta: "Sponsor this ranking",
  company: "Company / brand",
  contactName: "Contact name",
  email: "Email",
  phone: "Phone (optional)",
  budget: "Monthly budget in mind (optional)",
  message: "Message",
  target: "Target ranking or category",
  anyTarget: "Not sure yet",
  thanksSponsor: "Thank you! We'll get back to you within 48 hours.",
  presentedBy: "Presented by",
  buy: "See the offer",
  error: "Oops, something went wrong. Try again.",
  tooFast: "Easy there! Take your time to choose 😉",
  rateLimited: "Too many games at once. Come back in a few minutes.",
  notEnoughItems: "This ranking doesn't have enough items yet.",
  adLabel: "Advertisement",
  adHouse: "Your brand here? Sponsor a ranking",
  footerAbout: "Rankidoki ranks everything: sport, food, culture, wine… One ranking by AI, one by the people.",
  legal: "Legal notice",
  language: "Français",
  aiComment: "The AI's take",
  timesChampion: (n: number) => `${n}× champion`,
  noRankings: "No rankings yet.",
  winRate: "wins",
  backToCategory: "Back",
  resultTitle: (winner: string) => `${winner} wins the duel`,
  moreRankings: "More rankings",
};

const dictionaries: Record<Locale, Dict> = { fr, en };

export function getDict(locale: Locale): Dict {
  return dictionaries[locale] ?? fr;
}
