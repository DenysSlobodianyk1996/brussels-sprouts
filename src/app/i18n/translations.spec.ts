import { LANGUAGES, TRANSLATIONS } from './translations';

/** Every string as `[dotted key, text]`, e.g. `['welcome.start', 'Start']`. */
function entriesOf(tree: object, prefix = ''): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]): [string, string][] =>
    typeof value === 'string'
      ? [[prefix + key, value]]
      : entriesOf(value as object, `${prefix}${key}.`),
  );
}

const keysOf = (tree: object): string[] =>
  entriesOf(tree)
    .map(([key]) => key)
    .sort();
const codes = LANGUAGES.map((language) => language.code);

describe('Translations', () => {
  it.each(codes)('%s has exactly the keys English has, none missing and none extra', (code) => {
    const translation = TRANSLATIONS[code];

    expect(translation).toBeDefined();
    expect(keysOf(translation)).toEqual(keysOf(TRANSLATIONS.en));
  });

  it.each(codes)('%s has no blank strings', (code) => {
    const blank = entriesOf(TRANSLATIONS[code]).filter(([, text]) => text.trim() === '');

    expect(blank).toEqual([]);
  });
});
