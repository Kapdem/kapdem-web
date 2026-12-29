// Okunma sayımında kullanılmak üzere bilinen bot / otomasyon tarayıcı kimlikleri.
// Not: eski iOS Safari lookbehind desteklemediği için regex'te lookbehind yok;
// "bot" geçen "Cubot" telefon markası testten önce ayıklanıyor.
const BOT_UA_PATTERN =
  /bot\b|crawl|spider|slurp|archiver|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|preview|facebookexternalhit|externalagent|mediapartners|google-|googleother|feedfetcher|yeti\/|chatgpt|perplexity|anthropic|claude-|phantomjs|puppeteer|playwright|selenium|python|curl|wget|httpclient|okhttp|go-http|java\/|axios|node-fetch|undici|scrapy/i;

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return true;
  return BOT_UA_PATTERN.test(userAgent.replace(/cubot/gi, ""));
}
