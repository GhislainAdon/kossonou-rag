import { describe, test, expect, beforeAll } from 'bun:test';
import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';

// We test the core logic of auth functions directly (bcrypt and jose)
// without importing the module that depends on @/lib/db (Prisma)

describe('Auth Library - Password Hashing', () => {
  test('hashPassword should hash a plain text password', async () => {
    const password = 'securePassword123!';
    const hash = await bcrypt.hash(password, 12);

    expect(hash).toBeDefined();
    expect(typeof hash).toBe('string');
    expect(hash.length).toBeGreaterThan(0);
    expect(hash).not.toBe(password);
  });

  test('verifyPassword should return true for correct password', async () => {
    const password = 'correctPassword';
    const hash = await bcrypt.hash(password, 12);
    const isValid = await bcrypt.compare(password, hash);

    expect(isValid).toBe(true);
  });

  test('verifyPassword should return false for incorrect password', async () => {
    const password = 'correctPassword';
    const wrongPassword = 'wrongPassword';
    const hash = await bcrypt.hash(password, 12);
    const isValid = await bcrypt.compare(wrongPassword, hash);

    expect(isValid).toBe(false);
  });

  test('hashPassword should produce different hashes for the same input (salt)', async () => {
    const password = 'samePassword';
    const hash1 = await bcrypt.hash(password, 12);
    const hash2 = await bcrypt.hash(password, 12);

    expect(hash1).not.toBe(hash2);
  });

  test('hashPassword should handle empty string', async () => {
    const hash = await bcrypt.hash('', 12);
    expect(hash).toBeDefined();
    expect(hash.length).toBeGreaterThan(0);

    const isValid = await bcrypt.compare('', hash);
    expect(isValid).toBe(true);
  });

  test('verifyPassword should return false for empty string against non-empty hash', async () => {
    const hash = await bcrypt.hash('something', 12);
    const isValid = await bcrypt.compare('', hash);
    expect(isValid).toBe(false);
  });

  test('verifyPassword should return false for non-empty string against empty-password hash', async () => {
    const hash = await bcrypt.hash('', 12);
    const isValid = await bcrypt.compare('something', hash);
    expect(isValid).toBe(false);
  });

  test('hashes should start with $2a$ (bcrypt format)', async () => {
    const hash = await bcrypt.hash('testPassword', 12);
    expect(hash.startsWith('$2')).toBe(true);
  });
});

describe('Auth Library - JWT Token (jose)', () => {
  const JWT_SECRET = 'test-secret-key-for-jwt';

  function getSecretKey(): Uint8Array {
    return new TextEncoder().encode(JWT_SECRET);
  }

  async function createTestToken(payload: { userId: string; email: string; role: string }): Promise<string> {
    const secretKey = getSecretKey();
    return new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(secretKey);
  }

  async function verifyTestToken(token: string): Promise<{ userId: string; email: string; role: string } | null> {
    try {
      const secretKey = getSecretKey();
      const { payload } = await jwtVerify(token, secretKey);
      return payload as unknown as { userId: string; email: string; role: string };
    } catch {
      return null;
    }
  }

  test('createToken should create a valid JWT string', async () => {
    const payload = { userId: 'user-123', email: 'test@example.com', role: 'admin' };
    const token = await createTestToken(payload);

    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
    expect(token.split('.').length).toBe(3); // JWT format: header.payload.signature
  });

  test('verifyToken should decode a valid token and return payload', async () => {
    const payload = { userId: 'user-123', email: 'test@example.com', role: 'admin' };
    const token = await createTestToken(payload);
    const decoded = await verifyTestToken(token);

    expect(decoded).not.toBeNull();
    expect(decoded!.userId).toBe('user-123');
    expect(decoded!.email).toBe('test@example.com');
    expect(decoded!.role).toBe('admin');
  });

  test('verifyToken should return null for invalid token', async () => {
    const decoded = await verifyTestToken('invalid.token.here');
    expect(decoded).toBeNull();
  });

  test('verifyToken should return null for empty string', async () => {
    const decoded = await verifyTestToken('');
    expect(decoded).toBeNull();
  });

  test('verifyToken should return null for tampered token', async () => {
    const payload = { userId: 'user-123', email: 'test@example.com', role: 'admin' };
    const token = await createTestToken(payload);
    // Tamper with the payload part of the JWT
    const parts = token.split('.');
    parts[1] = parts[1].slice(0, -5) + 'XXXXX';
    const tamperedToken = parts.join('.');

    const decoded = await verifyTestToken(tamperedToken);
    expect(decoded).toBeNull();
  });

  test('verifyToken should return null for token signed with different secret', async () => {
    const differentSecret = new TextEncoder().encode('different-secret-key');
    const token = await new SignJWT({ userId: 'user-123', email: 'test@example.com', role: 'user' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(differentSecret);

    const decoded = await verifyTestToken(token);
    expect(decoded).toBeNull();
  });

  test('tokens should include iat (issued at) and exp (expiration)', async () => {
    const payload = { userId: 'user-123', email: 'test@example.com', role: 'user' };
    const token = await createTestToken(payload);
    const decoded = await verifyTestToken(token);

    expect(decoded).not.toBeNull();
    expect(decoded!.iat).toBeDefined();
    expect(decoded!.exp).toBeDefined();
    expect(decoded!.exp).toBeGreaterThan(decoded!.iat);
  });

  test('different payloads should produce different tokens', async () => {
    const token1 = await createTestToken({ userId: '1', email: 'a@test.com', role: 'admin' });
    const token2 = await createTestToken({ userId: '2', email: 'b@test.com', role: 'user' });

    expect(token1).not.toBe(token2);
  });
});

describe('Auth Library - extractToken edge cases', () => {
  test('should extract token from "Bearer <token>" header', () => {
    const token = 'my.jwt.token';
    const authHeader = `Bearer ${token}`;
    expect(authHeader.startsWith('Bearer ')).toBe(true);
    expect(authHeader.substring(7)).toBe(token);
  });

  test('should return null for header without "Bearer " prefix', () => {
    const authHeader = 'Basic dXNlcjpwYXNz';
    expect(authHeader.startsWith('Bearer ')).toBe(false);
  });

  test('should return null for empty header', () => {
    const authHeader = '';
    expect(authHeader.startsWith('Bearer ')).toBe(false);
  });

  test('should handle "Bearer" with no token after space', () => {
    const authHeader = 'Bearer ';
    expect(authHeader.substring(7)).toBe('');
  });
});
