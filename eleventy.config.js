// Configurazione del generatore del sito (Eleventy).
// I contenuti si modificano dal pannello /admin: questo file non va toccato.

const fmtData = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Rome",
});

function perData(a, b) {
  return b.date - a.date;
}

export default function (eleventyConfig) {
  // File copiati così come sono
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/uploads": "uploads" });
  eleventyConfig.addPassthroughCopy({ "src/admin": "admin" });
  eleventyConfig.addPassthroughCopy({ "src/_headers": "_headers" });
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource-variable/public-sans/files/public-sans-latin-wght-normal.woff2":
      "assets/fonts/public-sans.woff2",
    "node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2":
      "assets/fonts/source-serif-4.woff2",
  });
  eleventyConfig.ignores.add("src/admin/**");

  // Raccolte di contenuti
  const raccolta = (cartella) => (api) =>
    api.getFilteredByGlob(`src/${cartella}/*.md`).sort(perData);
  eleventyConfig.addCollection("notizie", raccolta("notizie"));
  eleventyConfig.addCollection("comunicati", raccolta("comunicati"));
  eleventyConfig.addCollection("album", raccolta("fotogallery"));
  eleventyConfig.addCollection("video", raccolta("video"));
  eleventyConfig.addCollection("documenti", raccolta("documenti"));

  eleventyConfig.addGlobalData("anno", () => new Date().getFullYear());
  // Numero di versione: obbliga il browser a scaricare stile e script aggiornati dopo ogni modifica
  const versione = Date.now().toString(36);
  eleventyConfig.addGlobalData("versione", () => versione);

  // Filtri usati nei modelli
  eleventyConfig.addFilter("dataIt", (d) => (d ? fmtData.format(new Date(d)) : ""));
  eleventyConfig.addFilter("dataIso", (d) => (d ? new Date(d).toISOString().slice(0, 10) : ""));
  eleventyConfig.addFilter("primi", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("perCategoria", (arr, cat) =>
    (arr || []).filter((x) => x.data.categoria === cat)
  );
  eleventyConfig.addFilter("youtubeId", (url) => {
    if (!url) return "";
    const m = String(url).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : "";
  });
  eleventyConfig.addFilter("isPdf", (f) => /\.pdf($|\?)/i.test(f || ""));
  // Indirizzo pubblico di un documento: quello scelto nel pannello («Nome del file sul sito»), se c'è
  const docUrl = (d) => {
    const f = (d && d.data && d.data.file) || "";
    const ind = d && d.data && typeof d.data.nome_file === "string" && d.data.nome_file.trim();
    if (!ind) return f;
    const ext = (f.match(/\.([a-z0-9]+)(?:$|\?)/i) || [, "pdf"])[1].toLowerCase();
    return `/documenti/${ind}.${ext}`;
  };
  eleventyConfig.addFilter("docUrl", docUrl);
  eleventyConfig.addFilter("estensione", (f) => {
    const m = String(f || "").match(/\.([a-z0-9]+)($|\?)/i);
    return m ? m[1].toUpperCase() : "FILE";
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
