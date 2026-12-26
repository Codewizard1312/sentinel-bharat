// Safe lightweight RSS / Atom / CAP XML tag extractor.
// Never resolves DTDs or external XML entities (XXE-proof).

export function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractXmlBlocks(xml: string, tagName: string): string[] {
  // Reject any DTD/ENTITY declarations outright for safety
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) {
    return [];
  }
  const regex = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)</${tagName}>`, "gi");
  const blocks: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(xml)) !== null) {
    if (match[1]) blocks.push(match[1]);
  }
  return blocks;
}

export function extractTagValue(block: string, tagName: string): string | undefined {
  const regex = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)</${tagName}>`, "i");
  const match = regex.exec(block);
  if (!match?.[1]) return undefined;
  const decoded = decodeXmlEntities(match[1]);
  return decoded.length > 0 ? decoded : undefined;
}