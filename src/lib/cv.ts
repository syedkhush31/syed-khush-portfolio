import { existsSync } from "node:fs";
import { join } from "node:path";

// Evaluated at build time: the CV button only renders once the PDF is in /public.
export const hasCV = existsSync(join(process.cwd(), "public", "Syed_Khush_CV.pdf"));
