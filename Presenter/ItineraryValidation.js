/** Champs requis dans chaque item de l'itinéraire */
const ITINERARY_ITEM_FIELDS = ["place", "order_id", "description", "day"]

function parsePositiveInteger(value) {
    const parsed = Number(value)
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

/**
 * Valide le payload complet d'un itinéraire.
 *
 * Entrée attendue :
 *   {
 *     circuit_id : number,
 *     itinerary  : Array<{ place: string, order_id: string, circuit_id: number, description: string, day: number }>
 *   }
 *
 * Retour en succès :
 *   { status: "ok", message: Array<{ place, order_id, circuit_id, description, day }> }
 *
 * Retour en erreur :
 *   { status: "ko", message: "error" }
 */
function validateItineraryPayload(data) {
    // Vérification de la structure racine
    if (!Array.isArray(data.itinerary)) {
        return { status: "ko", message: "error 1" }
    }

    // Vérification de circuit_id à la racine
    const rootCircuitId = parsePositiveInteger(data.circuit_id)
    if (rootCircuitId === null) {
        return { status: "ko", message: "error 2" }
    }

    // Vérification que itinerary est un tableau non vide
    if (!Array.isArray(data.itinerary) || data.itinerary.length === 0) {
        return { status: "ko", message: "error 3" }
    }

    const result = []

    for (const item of data.itinerary) {
        if (!item || typeof item !== "object" || Array.isArray(item)) {
            return { status: "ko", message: "error 4" }
        }

        // Vérification des champs string non vides
        for (const field of ITINERARY_ITEM_FIELDS) {
            if (!Object.prototype.hasOwnProperty.call(item, field) || item[field] === undefined || item[field] === null) {
                return { status: "ko", message: "error 5" }
            }
        }

        // Validation de place, order_id, description (string non vide)
        for (const field of ["place", "description"]) {
            console.log(item[field])
            if (typeof item[field] !== "string" || item[field].trim().length === 0) {
                return { status: "ko", message: "error 6" }
            }
        }

        // Validation de day (entier positif)
        for (const field of ["order_id", "day"]) {
            if (typeof item[field] !== 'number' || !Number.isInteger(item[field]) || item[field] <= 0) {
                return { status: "ko", message: "error 6 - 2" }
            }
        }

        result.push({
            place: item.place.trim(),
            order_id: item.order_id,
            description: item.description.trim(),
            day: item.day,
            circuit_id: rootCircuitId,
        })
    }

    return { status: "ok", message: result }
}

module.exports = { parsePositiveInteger, validateItineraryPayload } 
