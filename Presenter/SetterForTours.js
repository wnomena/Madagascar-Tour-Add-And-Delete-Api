const { Circuit, Equipement, Included, Itineraire, Adrenaline, sequelize } = require("../Modes/models")

function ReturnerResult(data) {
    const final = {
        data : new Circuit(),
        setter : (parms) => {
            if(parms instanceof Circuit) this.data = parms
        }
    }
    if(data instanceof Promise) {
        data.then((value) => {
            if(value instanceof Circuit) {
                console.log(value.getDataValue("id"))
                final.setter(value)
            }
        })
    }
    return final.data
}
/**
 *@param {object} data - Champs du circuit, dont le nom du fichier image
 *@returns {ResponseType}
 */
async function SetNewTour(data,calllback) {
    try {
        if(!data || typeof data !== "object" || Array.isArray(data)) {
            return calllback({
                status : "ko",
                message : "Données invalides"
            })
        }
        const fields = ["title", "subtitle", "duration", "difficulty", "price", "image", "description"]
        const values = Object.fromEntries(fields
            .filter((field) => Object.prototype.hasOwnProperty.call(data, field) && data[field] !== undefined)
            .map((field) => [field, data[field]]))

        if (Object.prototype.hasOwnProperty.call(data, "id")) {
            const id = Number(data.id)
            if (!Number.isInteger(id) || id <= 0) {
                return calllback({ status: "ko", message: "Identifiant invalide" })
            }
            if (Object.keys(values).length === 0) {
                return calllback({ status: "ko", message: "Aucune donnée à modifier" })
            }

            const updatedId = await sequelize.transaction(async (transaction) => {
                const tour = await Circuit.findByPk(id, { transaction })
                if (!tour) {
                    if (typeof values.image !== "string" || !values.image.trim()) {
                        throw new Error("Le nom du fichier image est requis")
                    }

                    const createdTour = await Circuit.create(values, { transaction })
                    return createdTour.getDataValue("id")
                }
                await tour.update(values, { transaction })
                await Promise.all([
                    Equipement.destroy({ where: { circuit_id: id }, transaction }),
                    Itineraire.destroy({ where: { circuit_id: id }, transaction }),
                    Included.destroy({ where: { circuit_id: id }, transaction }),
                    Adrenaline.destroy({ where: { circuit_id: id }, transaction })
                ])
                return id
            })

            return calllback({ status: "ok", message: updatedId })
        }

        if (typeof data.image !== "string" || !data.image.trim()) {
            return calllback({
                status : "ko",
                message : "Le nom du fichier image est requis"
            })
        }

        const tour = await Circuit.create(values)
        return calllback({ status: "ok", message: tour.getDataValue("id") })
    } catch (error) {
        return calllback({ status: "ko", message: error.message })
    }
}
module.exports = {
    SetNewTour : SetNewTour
} 