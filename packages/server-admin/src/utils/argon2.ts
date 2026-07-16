import argon2 from 'argon2';

// ─── CONFIGURATION ──────────────────────────────────────────────────────

export const ARGON2_CONFIG = {
  // Version d'Argon2
  version: 0x13, // Argon2id v1.3

  // Paramètres de sécurité (recommandés pour 2024)
  hashLength: 32,          // Taille du hash en bytes (32 = 256 bits)
  saltLength: 16,          // Taille du sel en bytes
  parallelism: 4,          // Nombre de threads (CPU cores)
  memoryCost: 65536,       // 64 MiB (en KiB)
  timeCost: 3,             // Nombre d'itérations

  // Type d'Algorithme (recommandé)
  type: argon2.argon2id,
};

// ─── HACHAGE ────────────────────────────────────────────────────────────

/**
 * Hache un mot de passe avec Argon2id
 */
export const hashPassword = async (password: string): Promise<string> => {
  try {
    return await argon2.hash(password, {
      type: argon2.argon2id,
      version: ARGON2_CONFIG.version,
      hashLength: ARGON2_CONFIG.hashLength,
      // saltLength n'est pas une option directe, argon2 gère le sel automatiquement
      parallelism: ARGON2_CONFIG.parallelism,
      memoryCost: ARGON2_CONFIG.memoryCost,
      timeCost: ARGON2_CONFIG.timeCost,
    });
  } catch (error) {
    console.error('Erreur lors du hachage du mot de passe:', error);
    throw new Error('Erreur lors du hachage du mot de passe');
  }
};

/**
 * Vérifie si un mot de passe correspond au hash
 */
export const verifyPassword = async (
  hash: string,
  password: string
): Promise<boolean> => {
  try {
    return await argon2.verify(hash, password);
  } catch (error) {
    console.error('Erreur lors de la vérification du mot de passe:', error);
    return false;
  }
};

/**
 * Vérifie si le hash doit être rehashé (pour mise à jour des paramètres)
 */
export const needsRehash = async (hash: string): Promise<boolean> => {
  try {
    return await argon2.needsRehash(hash, {
      // type n'est pas accepté dans needsRehash
      memoryCost: ARGON2_CONFIG.memoryCost,
      timeCost: ARGON2_CONFIG.timeCost,
      parallelism: ARGON2_CONFIG.parallelism,
    });
  } catch (error) {
    console.error('Erreur lors de la vérification du rehash:', error);
    return false;
  }
};

/**
 * Génère un sel sécurisé
 */
export const generateSalt = (length: number = 16): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=';
  let salt = '';
  for (let i = 0; i < length; i++) {
    salt += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return salt;
};

/**
 * Hache un mot de passe avec sel personnalisé
 * Note: Argon2 gère le sel automatiquement, cette fonction est maintenue pour compatibilité
 */
export const hashPasswordWithSalt = async (
  password: string
): Promise<{ hash: string; salt: string }> => {
  const salt = generateSalt(16);
  
  // Convertir le sel en Buffer (pour compatibilité)
  const saltBuffer = Buffer.from(salt, 'utf-8');
  
  const hash = await argon2.hash(password, {
    type: argon2.argon2id,
    salt: saltBuffer,
    version: ARGON2_CONFIG.version,
    hashLength: ARGON2_CONFIG.hashLength,
    parallelism: ARGON2_CONFIG.parallelism,
    memoryCost: ARGON2_CONFIG.memoryCost,
    timeCost: ARGON2_CONFIG.timeCost,
  });

  return { hash, salt };
};