const { sequelize } = require("../../Modes/models")

async function updateRecordsById(Model, records, fields, validate, label) {
    if (!Array.isArray(records) || records.length === 0) {
        return { status: "ko", message: "La liste des modifications ne peut pas être vide" }
    }

    const updates = []
    const ids = new Set()
    for (const [index, record] of records.entries()) {
        if (!record || typeof record !== "object" || Array.isArray(record)) {
            return { status: "ko", message: `Modification ${index + 1} invalide` }
        }

        const id = Number(record.id)
        if (!Number.isInteger(id) || id <= 0) {
            return { status: "ko", message: `Identifiant invalide pour la modification ${index + 1}` }
        }
        if (ids.has(id)) {
            return { status: "ko", message: `Identifiant dupliqué : ${id}` }
        }
        ids.add(id)

        const input = {}
        for (const field of fields) {
            if (Object.prototype.hasOwnProperty.call(record, field) && record[field] !== undefined) {
                input[field] = record[field]
            }
        }
        if (Object.keys(input).length === 0) {
            return { status: "ko", message: `Aucune donnée à modifier pour l'élément ${id}` }
        }

        const validation = validate(input)
        if (validation.error) {
            return { status: "ko", message: `Élément ${id} : ${validation.error}` }
        }
        updates.push({ id, values: validation.values })
    }

    await sequelize.transaction(async (transaction) => {
        for (const { id, values } of updates) {
            const record = await Model.findByPk(id, { transaction })
            if (!record) {
                throw new Error(`${label} ${id} introuvable`)
            }
            await record.update(values, { transaction })
        }
    })

    return { status: "ok", message: "Les modifications ont été enregistrées avec succès" }
}

module.exports = { updateRecordsById }
