const { Itineraire } = require("../../Modes/models")
const { parsePositiveInteger, validateItineraryData } = require("../ItineraryValidation")
const { updateRecordsById } = require("./BatchUpdate")

async function UpdateItinerary(id, data) {
    if (Array.isArray(data)) {
        try {
            const result = await updateRecordsById(
                Itineraire,
                data,
                ["place", "order_id", "circuit_id", "description", "day"],
                (values) => validateItineraryData(values, true),
                "Itinéraire"
            )
            return {
                statusCode: result.status === "ok" ? 200 : 400,
                body: result
            }
        } catch (error) {
            console.error(error)
            return {
                statusCode: 500,
                body: { status: "ko", message: error.message }
            }
        }
    }

    const recordId = parsePositiveInteger(id)
    if (recordId === null) {
        return { statusCode: 400, body: { status: "ko", message: "Identifiant invalide" } }
    }

    const validation = validateItineraryData(data, true)
    if (validation.error) {
        return { statusCode: 400, body: { status: "ko", message: validation.error } }
    }

    try {
        const [updatedCount] = await Itineraire.update(validation.values, { where: { id: recordId } })
        if (updatedCount === 0) {
            const existingItinerary = await Itineraire.findByPk(recordId)
            if (!existingItinerary) {
                return { statusCode: 404, body: { status: "ko", message: "Itinéraire introuvable" } }
            }
        }

        const itinerary = await Itineraire.findByPk(recordId)
        return { statusCode: 200, body: { status: "ok", data: itinerary } }
    } catch (error) {
        console.error(error)
        return {
            statusCode: 500,
            body: { status: "ko", message: "Erreur lors de la modification de l'itinéraire" }
        }
    }
}

module.exports = { UpdateItinerary }
