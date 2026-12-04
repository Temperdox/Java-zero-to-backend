export default {
  id: 12,
  imageAlt: 'A heavy bank vault door beside an entry gate where a visitor shows a wristband pass.',
  intro: `<p>This module covers the security techniques every backend needs: password hashing, encryption and signed tokens. It takes about 40 minutes. Afterward, you will be able to store passwords safely with a salted, slow hash, explain when to encrypt and when to hash, and sign and verify a JSON Web Token (JWT) by hand with HMAC-SHA256. These are the exact skills the capstone tests.</p>`,
  outcomes: [
    'Store passwords as salted PBKDF2 hashes, never as text',
    'Explain the difference between hashing, encryption and signing',
    'Sign, verify and check the expiry of a JWT',
  ],
  sections: [
    {
      h: 'Why security belongs in every backend',
      body: [
        `<p>Data breaches happen to organizations of every size, and stolen password lists are traded and reused against other sites. Security is therefore not an extra layer added at the end; it is part of how the code is written. This module focuses on two questions every login system must answer: how to store a password so that a stolen database does not reveal it, and how to remember who a user is after they log in.</p>`,
        `<p><strong>Responsible practice:</strong> never paste real passwords, keys or tokens into this course editor or any online tool. Use made-up values when practicing.</p>`,
      ],
    },
    {
      h: 'Hashing passwords',
      body: [
        `<p>A <strong>hash</strong> function turns input into a fixed-size fingerprint and cannot be reversed. Instead of storing a password, the server stores its hash; at login it hashes the attempt and compares the results. Two more ingredients make this safe:</p><ul><li>A <strong>salt</strong>: random bytes stored beside each hash, so two people with the same password get different hashes and precomputed tables become useless.</li><li>A <strong>slow</strong> algorithm such as PBKDF2, bcrypt or Argon2, which repeats its work many times so guessing billions of passwords becomes impractical. Fast hashes such as plain SHA-256 are the wrong tool for passwords.</li></ul>`,
        { code: String.raw`byte[] salt = new byte[16];
new SecureRandom().nextBytes(salt);
PBEKeySpec spec = new PBEKeySpec("example-password".toCharArray(), salt, 1000, 256);
byte[] hash = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
System.out.println(Base64.getEncoder().encodeToString(hash));`, mode: 'stmt' },
        `<p>Compare hashes with <code>MessageDigest.isEqual</code>, which takes the same time whether the first byte or the last byte differs, so an attacker cannot learn anything from timing.</p>`,
        { deeper: `<p>OWASP's Password Storage Cheat Sheet recommends 600,000 iterations for PBKDF2-HMAC-SHA256, or a memory-hard algorithm such as Argon2id. This course uses 1,000 iterations only so that checks finish quickly inside a browser. Iteration counts are stored with each hash in real systems so they can be raised over time.</p>` },
      ],
    },
    {
      h: 'Encryption',
      body: [
        `<p><strong>Encryption</strong> is reversible with the right key, which makes it the tool for data you must read again later, such as a stored address or a message in transit. Hashing is for data you only need to compare, such as passwords. Modern code uses authenticated encryption such as AES in GCM mode, which also detects tampering. Every message needs a fresh random IV (initialization vector).</p>`,
        { code: String.raw`KeyGenerator generator = KeyGenerator.getInstance("AES");
generator.init(256);
SecretKey key = generator.generateKey();
byte[] iv = new byte[12];
new SecureRandom().nextBytes(iv);

Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
cipher.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(128, iv));
byte[] sealed = cipher.doFinal("Meet at 10:00".getBytes(StandardCharsets.UTF_8));

cipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(128, iv));
System.out.println(new String(cipher.doFinal(sealed), StandardCharsets.UTF_8));`, mode: 'stmt' },
      ],
    },
    {
      h: 'Signed tokens: JWT',
      body: [
        `<p>After login, the server needs to recognize the user on every request without asking for the password again. A <strong>JSON Web Token</strong> is a wristband for that purpose. It has three Base64URL parts separated by dots: a header, a payload such as <code>{"sub":"nadia","exp":1900000000}</code>, and a <strong>signature</strong>. The signature is an HMAC-SHA256 of the first two parts, keyed with a secret only the server knows.</p>`,
        `<p>Anyone can read a JWT's payload, so never put secrets in it. What nobody can do without the key is change the payload and produce a matching signature. On every request the server recomputes the signature, compares it, and checks that <code>exp</code> (the expiry time in seconds) is still in the future.</p>`,
        { code: String.raw`String secret = "server-side-secret";
String header = Base64.getUrlEncoder().withoutPadding()
        .encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
String payload = Base64.getUrlEncoder().withoutPadding()
        .encodeToString("{\"sub\":\"nadia\"}".getBytes(StandardCharsets.UTF_8));
Mac mac = Mac.getInstance("HmacSHA256");
mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
byte[] signature = mac.doFinal((header + "." + payload).getBytes(StandardCharsets.UTF_8));
System.out.println(header + "." + payload + "." + Base64.getUrlEncoder().withoutPadding().encodeToString(signature));`, mode: 'stmt' },
        { deeper: `<p>Real attacks on JWTs include changing the header's <code>alg</code> to <code>none</code> and sending no signature, or signing with a guessed weak secret. Defend by always computing the signature yourself with your own algorithm, never trusting the token's header to choose it, and by using a long random secret. Production systems use a vetted library such as jjwt or Nimbus JOSE + JWT; building one by hand here is for understanding.</p>` },
      ],
    },
  ],
  tasks: [
    {
      id: 'hasher',
      title: 'Exercise 1: store passwords safely',
      brief: `<p>Complete <code>PasswordHasher</code>: <code>newSalt()</code> returns 16 random bytes from <code>SecureRandom</code>; <code>hash(password, salt)</code> derives a 256-bit key with <code>PBKDF2WithHmacSHA256</code> and <code>ITERATIONS</code>, Base64-encoded; <code>matches</code> compares with <code>MessageDigest.isEqual</code>.</p>`,
      files: ['PasswordHasher.java'],
      provided: [],
      test: 'HasherTests',
      run: 'PasswordHasher',
      checks: {
        'salt': 'newSalt returns 16 random bytes',
        'known-hash': 'hash matches the PBKDF2 reference value',
        'salt-changes-hash': 'A different salt gives a different hash',
        'matches': 'matches accepts the right password and rejects the wrong one',
      },
      hints: [
        'The lesson\'s PBKDF2 example has every line you need for hash(); use ITERATIONS and KEY_LENGTH_BITS instead of the numbers.',
        'Encode the derived key with Base64.getEncoder().encodeToString(...). In matches, hash the attempt with the same salt and compare the two strings\' bytes with MessageDigest.isEqual.',
        'PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, ITERATIONS, KEY_LENGTH_BITS); byte[] key = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded(); return Base64.getEncoder().encodeToString(key);',
      ],
    },
    {
      id: 'jwt',
      title: 'Exercise 2: sign and verify a JWT by hand',
      brief: `<p>Complete <code>Jwt</code>:</p><ul><li><code>hmacSha256(data, secret)</code> using <code>Mac</code> and <code>SecretKeySpec</code>.</li><li><code>sign(payloadJson, secret)</code> returns <code>header.payload.signature</code>, with the provided <code>HEADER</code> and <code>base64Url</code>.</li><li><code>verify(token, secret)</code> returns <code>true</code> only for exactly three parts and a correct signature, and never throws.</li><li><code>payload(token)</code> decodes the middle part.</li><li><code>isValid(token, secret, now)</code> also requires an <code>exp</code> greater than <code>now</code>.</li></ul>`,
      files: ['Jwt.java'],
      provided: ['common/JsonUtil.java'],
      test: 'JwtTests',
      run: 'Jwt',
      checks: {
        'sign': 'sign produces the reference token',
        'verify': 'verify accepts a correct token',
        'wrong-secret': 'verify rejects a different secret',
        'tampered': 'verify rejects a changed payload',
        'malformed': 'verify returns false for malformed tokens and null',
        'payload': 'payload decodes the middle part',
        'expiry': 'isValid enforces exp',
      },
      hints: [
        'The signing input is base64Url(header) + "." + base64Url(payload), and the signature is base64Url(hmacSha256(signingInput, secret)). Use UTF-8 bytes everywhere.',
        'In verify, return false for null, then split with token.split("\\\\.", -1) so an empty last part still counts, and require exactly 3 parts. Recompute the signature from parts[0] and parts[1] and compare with MessageDigest.isEqual.',
        'isValid: if (!verify(token, secret)) return false; Long exp = JsonUtil.readLong(payload(token), "exp"); return exp != null && exp > nowSeconds;',
      ],
    },
  ],
  quiz: [
    {
      q: 'Why add a random salt to each password before hashing?',
      options: [
        { t: 'So identical passwords produce different hashes and precomputed tables fail', why: 'Correct.' },
        { t: 'So the hash can be reversed later', why: 'Not quite. A salt does not make hashing reversible.' },
        { t: 'To make the password longer for the user', why: 'Not quite. Users never see the salt.' },
      ],
      answer: 0,
    },
    {
      q: 'Which tool fits a delivery address you must display again later?',
      options: [
        { t: 'A password hash', why: 'Not quite. Hashes cannot be reversed, so the address would be lost.' },
        { t: 'Authenticated encryption such as AES-GCM', why: 'Correct. Encryption is reversible with the key.' },
        { t: 'A JWT payload', why: 'Not quite. JWT payloads are readable by anyone.' },
      ],
      answer: 1,
    },
    {
      q: 'An attacker changes "sub":"rosa" to "sub":"admin" in a JWT payload. Why does verification fail?',
      options: [
        { t: 'The payload is encrypted', why: 'Not quite. JWT payloads are only encoded, not encrypted.' },
        { t: 'The token expired at that moment', why: 'Not quite. Expiry is a separate check.' },
        { t: 'The signature no longer matches the payload, and only the server can compute a new one', why: 'Correct.' },
      ],
      answer: 2,
    },
    {
      q: 'Why compare hashes and signatures with MessageDigest.isEqual instead of equals?',
      options: [
        { t: 'It takes the same time wherever the values differ, so timing reveals nothing', why: 'Correct.' },
        { t: 'equals does not work on strings', why: 'Not quite. It works, but its early exit leaks timing.' },
        { t: 'It is required to compile javax.crypto code', why: 'Not quite.' },
      ],
      answer: 0,
    },
  ],
};
