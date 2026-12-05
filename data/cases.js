const groups = require("./word-groups");

const cases = groups.flatMap((group) =>
  group.flatMap((word) =>
    group.filter((hint) => hint !== word).map((hint) => ({ word, hint }))
  )
);

module.exports = cases;
