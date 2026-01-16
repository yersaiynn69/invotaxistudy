import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export async function generateCertNumber(prisma: any): Promise<string> {
  const year = new Date().getFullYear();
  let attempts = 0;
  let certNumber: string;
  
  do {
    const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    certNumber = `SD-${year}-${random}`;
    
    const existing = await prisma.certificate.findUnique({
      where: { certNumber },
    });
    
    if (!existing) {
      return certNumber;
    }
    
    attempts++;
    if (attempts > 100) {
      // Fallback: использовать timestamp
      certNumber = `SD-${year}-${Date.now().toString().slice(-6)}`;
      break;
    }
  } while (true);
  
  return certNumber;
}
