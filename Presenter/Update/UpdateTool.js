const { Equipement } = require("../../Modes/models")
const { updateRecordsById } = require("./BatchUpdate")

const fields = ["equipment", "circuit_id"]

async function UpdateTool(id, data, callback) {
    if (Array.isArray(data)) {
        try {
            const result = await updateRecordsById(
                Equipement,
                data,
                fields,
                (values) => {
                    if (Object.prototype.hasOwnProperty.call(values, "equipment")) {
                        if (typeof values.equipment !== "string" || !values.equipment.trim()) {
                            return { error: "L'équipement doit être une chaîne non vide" }
                        }
                        values.equipment = values.equipment.trim()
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
                "Équipement"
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
        const [updatedCount] = await Equipement.update(values, { where: { id: recordId } })
        if (updatedCount === 0) {
            const tool = await Equipement.findByPk(recordId)
            if (!tool) {
                return callback({ status: "ko", message: "Équipement introuvable" })
            }
        }
        return callback({ status: "ok" })
    } catch (error) {
        return callback({ status: "ko", message: error.message })
    }
}

module.exports = { UpdateTool }
