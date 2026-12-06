const { Itineraire } = require("../Modes/models")
const { validateItineraryPayload } = require("./ItineraryValidation")

/**
 * Crée un ou plusieurs itinéraires à partir du payload React.
 *
 * Payload attendu :
 *   {
 *     circuit_id : number,
 *     itinerary  : Array<{ place, order_id, description, day }>
 *   }
 */
async function SetNewItinerary(data) {
    console.log("Received data for itinerary:", data) // Debugging line
    const validation = validateItineraryPayload(data)

    if (validation.status === "ko") {
        console.error(validation.message)
        return { statusCode: 400, body: { status: "ko", message: "Données invalides" } }
    }

    // validation.message contient le tableau prêt à l'insertion (circuit_id injecté dans chaque item)
    const items = validation.message

    try {
        const created = await Itineraire.bulkCreate(items)
        return { statusCode: 201, body: { status: "ok", data: created } }
    } catch (error) {
        console.error(error)
        return {
            statusCode: 500,
            body: { status: "ko", message: "Erreur lors de la création des itinéraires" }
        }
    }
}

module.exports = { SetNewItinerary }
