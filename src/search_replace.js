const REGEX_FLAGS = 'gmu';
const regexCache = new Map();

function compileRegularExpression(text, flags = REGEX_FLAGS) {
  const key = `${flags}\0${text}`;
  if (!regexCache.has(key)) regexCache.set(key, new RegExp(text, flags));
  return regexCache.get(key);
}

function applySearchReplace(text, patterns = []) {
  let out = text;
  for (const [search, replace] of patterns) {
    const re = compileRegularExpression(search);
    out = out.replace(re, replace);
  }
  return out;
}

module.exports = {
  compileRegularExpression,
  applySearchReplace,
};
