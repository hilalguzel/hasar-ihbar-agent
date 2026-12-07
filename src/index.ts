import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { bilgileriCikar } from "./cikar.ts";
import { kayitHazirla } from "./kontrol.ts";
import { kaynaklariOku } from "./oku.ts";

const oku = async (yol: string) => JSON.parse(await readFile(yol, "utf8"));
const demo = process.argv.includes("--demo");
if (existsSync(".env")) process.loadEnvFile(".env");

if (!demo && !process.env.ANTHROPIC_API_KEY) {
  console.error("ANTHROPIC_API_KEY yok. .env dosyasına ekle ya da anahtarsız denemek için: npm run demo");
  process.exit(1);
}

const eposta = await oku("ornek/eposta.json");
const kaynaklar = await kaynaklariOku(eposta, "ornek");

if (demo) console.error("DEMO: LLM çağrılmadı, elle yazılmış örnek model cevabı kullanılıyor.\n");
const cevap = demo ? await oku("ornek/model-cevabi.json") : await bilgileriCikar(eposta, kaynaklar);

const kayit = kayitHazirla(eposta, kaynaklar, cevap, await oku("ornek/policeler.json"));
if (kayit.acil) console.error("ACİL: hemen bir çalışana yönlendir.\n");
console.log(JSON.stringify(kayit, null, 2));
