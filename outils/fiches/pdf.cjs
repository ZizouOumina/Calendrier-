// node pdf.cjs <page.html> <sortie.pdf> : imprime une page de fiches en PDF A4, numéros de page en bas.
const { chromium } = require('playwright');
const [src, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + src);
  await p.pdf({ path: out, preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, outline: true, tagged: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await b.close();
})();
