// packages/server-client/src/api/community/email-validation.service.ts
import dns from 'dns';
import { promisify } from 'util';
import validator from 'email-validator';

const resolveMx = promisify(dns.resolveMx);

export interface EmailValidationResult {
  valid: boolean;
  reason?: string;
  details?: {
    format: boolean;
    domain: boolean;
    mxRecords: boolean;
  };
}

// ✅ Fournisseurs d'email majeurs et fiables : on saute la vérification DNS
// pour eux, car elle est redondante (ils ont toujours des MX records) et
// évite de bloquer les inscriptions si le serveur a un accès DNS instable
const TRUSTED_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.fr',
  'outlook.com',
  'outlook.fr',
  'hotmail.com',
  'hotmail.fr',
  'live.com',
  'icloud.com',
  'protonmail.com',
  'proton.me',
]);

// ✅ Timeout pour éviter que la requête DNS ne bloque indéfiniment
const withTimeout = <T>(promise: Promise<T>, ms: number): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('DNS_TIMEOUT')), ms)
    ),
  ]);
};

export class EmailValidationService {
  /**
   * ✅ Vérification du format + domaine, avec fallback réseau
   */
  async validateEmail(email: string): Promise<EmailValidationResult> {
    const result: EmailValidationResult = {
      valid: false,
      details: {
        format: false,
        domain: false,
        mxRecords: false,
      }
    };

    // 1. Vérification du format
    if (!validator.validate(email)) {
      result.reason = 'Format d\'email invalide';
      return result;
    }
    result.details!.format = true;

    // 2. Extraction du domaine
    const domain = email.split('@')[1]?.toLowerCase();
    if (!domain) {
      result.reason = 'Domaine invalide';
      return result;
    }

    // ✅ 3. Fournisseur connu et fiable : on valide directement, sans DNS
    if (TRUSTED_DOMAINS.has(domain)) {
      result.details!.domain = true;
      result.details!.mxRecords = true;
      result.valid = true;
      return result;
    }

    // 4. Vérification DNS pour les domaines non listés (avec timeout 5s)
    try {
      const mxRecords = await withTimeout(resolveMx(domain), 5000);

      if (!mxRecords || mxRecords.length === 0) {
        result.reason = 'Le domaine n\'a pas de serveurs mail';
        return result;
      }

      result.details!.domain = true;
      result.details!.mxRecords = true;
      result.valid = true;
      return result;

    } catch (error: any) {
      console.error('🔍 Erreur validation email pour', domain, ':', error?.code || error?.message || error);

      // ✅ ENOTFOUND / ENODATA = le domaine n'existe vraiment pas ou n'a pas de MX
      if (error?.code === 'ENOTFOUND' || error?.code === 'ENODATA') {
        result.reason = 'Le domaine n\'existe pas ou n\'a pas de serveurs mail';
        return result;
      }

      // ✅ Toute autre erreur (timeout, DNS inaccessible, réseau...) :
      // on ne bloque pas l'inscription à cause d'un problème serveur,
      // on retombe sur une validation de format uniquement
      console.warn('⚠️ Vérification DNS impossible, validation par format uniquement pour', domain);
      result.details!.domain = true;
      result.valid = true;
      return result;
    }
  }

  /**
   * ✅ Vérification rapide (format uniquement)
   */
  quickValidate(email: string): boolean {
    return validator.validate(email);
  }
}

export default new EmailValidationService();