import sharp from "sharp";
import { maxUploadBytes } from "@/lib/application-uploads";

const imageTypes = {
  "image/jpeg": { extension: /\.jpe?g$/i, magic: [0xff, 0xd8, 0xff] },
  "image/png": { extension: /\.png$/i, magic: [137, 80, 78, 71, 13, 10, 26, 10] },
  "image/webp": { extension: /\.webp$/i, magic: [82, 73, 70, 70] },
};

function isSimplePdf(bytes: Buffer) {
  // Structural checks only. PDFs remain untrusted documents.
  const text = bytes.toString("latin1");
  if (!/^%PDF-(?:1\.[0-7]|2\.0)[\r\n]/.test(text)) return false;
  const trailer = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(text.slice(-1024));
  if (!trailer) return false;
  const offset = Number(trailer[1]);
  if (offset <= 0 || offset >= text.lastIndexOf("startxref")) return false;
  const xref = text.slice(offset, offset + 64);
  if (!/^(?:xref\s|\d+\s+\d+\s+obj\b)/.test(xref)) return false;
  // PDF names can use hexadecimal escapes. Reject opaque object streams,
  // encryption and interactive features rather than trying to execute or unpack them.
  const names = text.replace(/#([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  const unsupported = /\/(?:ObjStm|Encrypt|JavaScript|JS|Launch|EmbeddedFiles?|Filespec|RichMedia|OpenAction|AA|AcroForm|XFA|SubmitForm|ImportData|GoToR|GoToE|Movie|Sound|Rendition|3D)\b/i;
  return !unsupported.test(names) && /\/Catalog\b/.test(names) && /\/Page\b/.test(names);
}

export async function prepareApplicationFile(file: File, allowPdf: boolean): Promise<File | null> {
  const bytes = Buffer.from(await file.arrayBuffer());
  if (file.type === "application/pdf") {
    return allowPdf && /\.pdf$/i.test(file.name) && isSimplePdf(bytes) ? file : null;
  }

  const type = imageTypes[file.type as keyof typeof imageTypes];
  if (!type || !type.extension.test(file.name) || !bytes.subarray(0, type.magic.length).equals(Buffer.from(type.magic))) {
    return null;
  }
  if (file.type === "image/webp" && bytes.toString("ascii", 8, 12) !== "WEBP") return null;
  try {
    const image = sharp(bytes, { limitInputPixels: 64_000_000, failOn: "warning" });
    const metadata = await image.metadata();
    if (file.type !== "image/" + metadata.format || (metadata.pages ?? 1) !== 1) return null;

    // Rebuild from pixels, applying orientation before Sharp drops the metadata.
    // Bound the encoded size for private downloads, even for highly compressed input.
    for (const edge of [4096, 2048, 960]) {
      const encoded = await image.clone().autoOrient()
        .resize(edge, edge, { fit: "inside", withoutEnlargement: true })
        .toBuffer();
      if (encoded.byteLength <= maxUploadBytes) {
        return new File([new Uint8Array(encoded)], file.name, { type: file.type });
      }
    }
    return null;
  } catch {
    return null;
  }
}
