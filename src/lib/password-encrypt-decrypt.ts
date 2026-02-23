/**
 * Used to encrypt a file with the password
 * @param file 
 * @param password 
 * @returns 
 */
async function encryptFile(file: File, password:string):Promise<Blob>{
    const encoder =  new TextEncoder();
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));

    const passwordKey = await crypto.subtle.importKey(
        "raw",
        encoder.encode(password),
        {name:"PBKDF2"},
        false, // Cannot export key. crypto.subtle.exportKey() → fails -> Key cannot leak.
        ["deriveKey"] // restricting this key to be only used in the derivation of the AES key.
    ); // is NOT cryptographic yet — it's just password material.

    const aesKey = await crypto.subtle.deriveKey(
        {name: "PBKDF2", salt, iterations:10000, hash:"SHA-256"}, // pass + salt + iterations gives us aes key
        passwordKey,
        {name: "AES-GCM", length:256},
        false, // Cannot export AES key.
        ["encrypt"] // lists the set of allowable operations
    )

    const fileBuffer = await file.arrayBuffer();
    const encryptedContent = await crypto.subtle.encrypt(
        {name: "AES-GCM", iv}, // iv is directly used in encryption
        aesKey,
        fileBuffer
    )
    return new Blob([salt, iv, encryptedContent], { type: "application/octet-stream" });
}

/**
 * Used for the decryption of the files using password and reversing the aes encryption process. And Decrypting the Blob.
 * @param encryptedBlob 
 * @param password 
 * @returns 
 */
async function decryptFile(encryptedBlob:Blob, password:string):Promise<Blob>{
    const encoder = new TextEncoder();
    const encryptBuffer = await encryptedBlob.arrayBuffer();
    const salt = encryptBuffer.slice(0,16);
    const iv = encryptBuffer.slice(16,28);
    const data = encryptBuffer.slice(28);

    const baseKey = await window.crypto.subtle.importKey(
        "raw",
        encoder.encode(password),
        {name:"PBKDF2"},
        false,
        ["deriveKey"]
    );

    const aesKey = await window.crypto.subtle.deriveKey(
        {name: "PBKDF2", salt:salt, iterations: 10000, hash:"SHA-256"},
        baseKey,
        {name:"AES-GCM", length:256},
        false,
        ["decrypt"]
    );

    try {
        const decryptedBuffer = await window.crypto.subtle.decrypt(
            {name:"AES-GCM", iv:iv},
            aesKey,
            data
        );
        return new Blob([decryptedBuffer]);
    } catch (error) {
        throw new Error("Decryption failed. Likely an incorrect password.");
    }
}

export { encryptFile, decryptFile };
