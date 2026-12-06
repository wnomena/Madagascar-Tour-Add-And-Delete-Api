const crypto = require("node:crypto")
const { OAuth2Client } = require("google-auth-library")

const COOKIE_NAME = "auth_token"
const COOKIE_MAX_AGE = 8 * 60 * 60 * 1000
const googleClient = new OAuth2Client()

function encryptSession(session, secret) {
    const key = crypto.createHash("sha256").update(secret).digest()
    const iv = crypto.randomBytes(12)
    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv)
    const ciphertext = Buffer.concat([
        cipher.update(JSON.stringify(session), "utf8"),
        cipher.final()
    ])
    const tag = cipher.getAuthTag()

    return [iv, tag, ciphertext].map(part => part.toString("base64url")).join(".")
}

function decryptSession(encryptedSession, secret) {
    const parts = encryptedSession.split(".")
    if (parts.length !== 3) {
        throw new Error("Invalid encrypted session format")
    }

    const [iv, tag, ciphertext] = parts.map(part => Buffer.from(part, "base64url"))
    if (iv.length !== 12 || tag.length !== 16 || ciphertext.length === 0) {
        throw new Error("Invalid encrypted session data")
    }

    const key = crypto.createHash("sha256").update(secret).digest()
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv)
    decipher.setAuthTag(tag)

    const plaintext = Buffer.concat([
        decipher.update(ciphertext),
        decipher.final()
    ])
    return JSON.parse(plaintext.toString("utf8"))
}

function getCookieValue(req, name) {
    const cookies = req.headers.cookie?.split(";") ?? []
    const cookie = cookies
        .map(value => value.trim())
        .find(value => value.startsWith(`${name}=`))

    return cookie?.slice(name.length + 1)
}

function clearAuthCookie(res) {
    res.clearCookie(COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    })
}

function isValidSession(session) {
    return Boolean(
        session &&
        typeof session.email === "string"
    )
}

function authenticateSession(req, res, next) {
    const secret = process.env.codehash || process.env.CODEHASH
    if (!secret) {
        console.error("Authentication requires codehash configuration")
        return res.status(500).json({ status: "ko", message: "Authentication is not configured" })
    }

    const encryptedSession = getCookieValue(req, COOKIE_NAME)
    if (!encryptedSession) {
        return res.status(401).json({
            status: "ko",
            message: "Authentification requise. Veuillez vous connecter."
        })
    }

    let session
    try {
        session = decryptSession(encryptedSession, secret)
    } catch {
        clearAuthCookie(res)
        return res.status(401).json({
            status: "ko",
            message: "Session invalide ou expirée. Veuillez vous connecter à nouveau."
        })
    }

    if (!isValidSession(session)) {
        clearAuthCookie(res)
        return res.status(401).json({
            status: "ko",
            message: "Session invalide ou expirée. Veuillez vous connecter à nouveau."
        })
    }

    req.auth = session
    return next()
}

function GetallDataFromCookies(req, res) {
    const secret = process.env.codehash || process.env.CODEHASH
    if (!secret) {
        console.error("Authentication requires codehash configuration")
        return res.status(500).json({ status: "ko", message: "Authentication is not configured" })
    }

    const encryptedSession = getCookieValue(req, COOKIE_NAME)

    console.log("Encrypted session from cookie:", encryptedSession) // Debugging line
    if (!encryptedSession) {
        return res.status(401).json({
            status: "ko",
            message: "Authentification requise. Veuillez vous connecter."
        })
    }

    let session
    try {
        session = decryptSession(encryptedSession, secret)
        console.log("Decrypted session:", session) // Debugging line
        return res.status(200).json({
            status: "ok",
            message : session
        })
    } catch {
        return res.status(401).json({
            status: "ko",
            message: "Session invalide ou expirée. Veuillez vous connecter à nouveau."
        })
    }
}

function logout(req, res) {
    clearAuthCookie(res)
    return res.status(200).json({ status: "ok" })
}

async function loginWithGoogle(req, res) {
    console.log("Login request body:", req.body) // Debugging line
    const credential = req.body.data.credential
    const clientId = process.env.GOOGLE_CLIENT_ID || process.env.google_client_id
    const secret = process.env.codehash || process.env.CODEHASH

    if (typeof credential !== "string" || credential.length === 0) {
        console.log(credential) // Debugging line
        return res.status(400).json({ status: "ko", message: "A Google ID token is required" })
    }

    if (!clientId || !secret) {
        console.error("Google login requires GOOGLE_CLIENT_ID and codehash configuration")
        return res.status(500).json({ status: "ko", message: "Google login is not configured" })
    }

    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: clientId
        })
        const googleUser = ticket.getPayload()

        if (!googleUser?.sub || !googleUser.email || googleUser.email_verified !== true) {
            return res.status(401).json({ status: "ko", message: "Google account is not verified" })
        }

        const now = Date.now()
        const encryptedSession = encryptSession({
            sub: googleUser.sub,
            email: googleUser.email,
            name: googleUser.name,
            picture: googleUser.picture,
            issuedAt: now,
            expiresAt: now + COOKIE_MAX_AGE
        }, secret)

        res.cookie(COOKIE_NAME, encryptedSession, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: COOKIE_MAX_AGE,
            path: "/"
        })
        console.log("User logged in:", encryptedSession) // Debugging line
        return res.status(200).json({ status: "ok" })
    } catch (error) {
        console.error("Google ID token verification failed:", error.message)
        return res.status(401).json({ status: "ko", message: "Google ID token is invalid" })
    }
}

module.exports = {
    loginWithGoogle,
    authenticateSession,
    GetallDataFromCookies,
    logout,
    encryptSession,
    decryptSession,
    COOKIE_MAX_AGE
}
