import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { extractText } from "unpdf";
import type { Eposta, Kaynak } from "./tipler.ts";

/** E-postayı ve varsa PDF eklerini düz metne çevirir. Taranmış PDF için OCR gerekir, burada yok. */
export async function kaynaklariOku(eposta: Eposta, klasor: string): Promise<Kaynak[]> {
  const kaynaklar: Kaynak[] = [{ ad: "e-posta", metin: `${eposta.konu}\n${eposta.metin}` }];

  for (const ad of eposta.ekler) {
    const dosya = await readFile(join(klasor, ad));
    const { text } = await extractText(new Uint8Array(dosya), { mergePages: true });
    if (!text.trim()) throw new Error(`${ad} içinde metin yok, taranmış olabilir. OCR gerekiyor.`);
    kaynaklar.push({ ad, metin: text });
  }
  return kaynaklar;
}
