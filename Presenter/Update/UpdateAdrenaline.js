const { Adrenaline } = require("../../Modes/models")
const { updateRecordsById } = require("./BatchUpdate")

const fields = ["content", "circuit_id"]

async function UpdateAdrenaline(id, data, callback) {
    if (Array.isArray(data)) {
        try {
            const result = await updateRecordsById(
                Adrenaline,
                data,
                fields,
                (values) => {
                    if (Object.prototype.hasOwnProperty.call(values, "content")) {
                        if (typeof values.content !== "string" || !values.content.trim()) {
                            return { error: "Le contenu doit être une chaîne non vide" }
                        }
                        values.content = values.content.trim()
                    }
                    if (Object.prototype.hasOwnProperty.call(values, "circuit_id")) {
                        const circuitId = Number(values.circuit_id)
                        if (!Number.isInteger(circuitId) || circuitId <= 0) {
                            return { error: "Identifiant de circuit invalide" }
                        }
                        values.circuit_id = circuitId
                    }
                    return { values }
                },
                "Élément adrénaline"
            )
            return callback(result)
        } catch (error) {
            return callback({ status: "ko", message: error.message })
        }
    }

    const recordId = Number(id)
    if (!Number.isInteger(recordId) || recordId <= 0) {
        return callback({ status: "ko", message: "Identifiant invalide" })
    }

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return callback({ status: "ko", message: "Données invalides" })
    }

    const values = {}
    for (const field of fields) {
        if (Object.prototype.hasOwnProperty.call(data, field) && data[field] !== undefined) {
            values[field] = data[field]
        }
    }
    if (Object.keys(values).length === 0) {
        return callback({ status: "ko", message: "Aucune donnée à modifier" })
    }

    try {
        const [updatedCount] = await Adrenaline.update(values, { where: { id: recordId } })
        if (updatedCount === 0) {
            const adrenaline = await Adrenaline.findByPk(recordId)
            if (!adrenaline) {
                return callback({ status: "ko", message: "Élément adrénaline introuvable" })
            }
        }
        return callback({ status: "ok" })
    } catch (error) {
        return callback({ status: "ko", message: error.message })
    }
}

module.exports = { UpdateAdrenaline }
