const informationOf = (p: number) => (p > 0 ? -p * Math.log2(p) : 0);

/** Entropy of a two-class group, from the share of one class. */
export const entropy = (share: number) => informationOf(share) + informationOf(1 - share);

/** Gini impurity of a two-class group, from the share of one class. */
export const gini = (share: number) => 1 - share ** 2 - (1 - share) ** 2;
