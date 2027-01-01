const URL_PATTERN = /https?:\/\/[^\s"'< >[\]\\`|]+/g;

// Leestekens en ongepaarde haakjes achter een link horen niet bij de link
function trimUrl(url) {
  const count = (char) => url.split(char).length - 1;
  for (;;) {
    if (
      /[.,;:!?*~]$/.test(url) ||
      (url.endsWith(")") && count(")") > count("("))
    ) {
      url = url.slice(0, -1);
    } else return url;
  }
}

function stripUtm(url) {
  const [, base, query, hash = ""] = url.match(
    /^([^?#]*)(?:\?([^#]*))?(#.*)?$/,
  );
  if (query === undefined) return url;

  const separator = query.includes("&amp;") ? "&amp;" : "&";
  const params = query.split(/&(?:amp;)?/);
  const kept = params.filter((param) => !/^utm_/i.test(param));
  if (kept.length === params.length) return url;

  return base + (kept.length ? `?${kept.join(separator)}` : "") + hash;
}

const noUtm = {
  meta: {
    type: "suggestion",
    fixable: "code",
    docs: { description: "Verbied utm-parameters in links" },
    schema: [],
    messages: { utm: "Link bevat utm-parameters: {{url}}" },
  },
  create(context) {
    const { sourceCode } = context;

    function check() {
      for (const match of sourceCode.text.matchAll(URL_PATTERN)) {
        const url = trimUrl(match[0]);
        const clean = stripUtm(url);
        if (clean === url) continue;

        const start = match.index;
        const end = start + url.length;
        // Een unicode-escape in JSON (\u0026) breekt de link af: niet aanraken
        const escaped = sourceCode.text.startsWith("\\u", end);

        context.report({
          loc: {
            start: sourceCode.getLocFromIndex(start),
            end: sourceCode.getLocFromIndex(end),
          },
          messageId: "utm",
          data: { url },
          fix: escaped
            ? null
            : (fixer) => fixer.replaceTextRange([start, end], clean),
        });
      }
    }

    // "Document" is de root in @eslint/json, "root" in @eslint/markdown
    return { Document: check, root: check };
  },
};

export default {
  meta: { name: "eslint-plugin-no-utm", version: "1.0.0" },
  rules: { "no-utm": noUtm },
};
