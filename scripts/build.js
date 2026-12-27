import { cp, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

// A publicação recebe somente os recursos públicos usados pela página.
const output = new URL("../dist/", import.meta.url);
const staging = await mkdtemp(new URL("../.dist-", import.meta.url));
try {
  for (const file of ["index.html", "script.js", "assets"]) {
    await cp(new URL("../" + file, import.meta.url), join(staging, file), {
      recursive: true,
    });
  }
  // O endereço canônico só existe quando a hospedagem define o domínio definitivo.
  if (process.env.SITE_URL) {
    const site = new URL(process.env.SITE_URL);
    if (
      site.protocol !== "https:" ||
      site.username ||
      site.password ||
      site.search ||
      site.hash
    ) {
      throw new Error(
        "SITE_URL deve ser a URL HTTPS pública da página, sem credenciais, consulta ou fragmento.",
      );
    }
    const address = site.href
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;");
    const index = join(staging, "index.html");
    const html = await readFile(index, "utf8");
    await writeFile(
      index,
      html.replace(
        "</head>",
        () => `<link rel="canonical" href="${address}">\n</head>`,
      ),
    );
    await writeFile(
      join(staging, "sitemap.xml"),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${address}</loc></url></urlset>\n`,
    );
  }
  await rm(output, { recursive: true, force: true });
  await rename(staging, output);
} finally {
  await rm(staging, { recursive: true, force: true });
}
