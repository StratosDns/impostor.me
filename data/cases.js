function buildCases(groups) {
  return groups.flatMap((group) =>
    group.flatMap((word) =>
      group.filter((hint) => hint !== word).map((hint) => ({ word, hint }))
    )
  );
}

module.exports = {
  en: buildCases(require("./word-groups")),
  el: buildCases(require("./word-groups-el"))
};
