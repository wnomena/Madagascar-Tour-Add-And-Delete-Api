const { Included } = require("../Modes/models");
const { ToolClass } = require("../Modes/PosterForTools");

/**
 * 
 * @param {ToolClass} data 
 * @param { Function } calllback 
 */
function ToolSetter(data,calllback) {
    if(!(data instanceof ToolClass)) {
        return calllback({
            status : "ko",
            message : "Données incluses invalides"
        })
    }

    const contents = Array.isArray(data.equipment) ? data.equipment : [data.equipment]
    const circuitId = Number(data.circuit_id)
    if(contents.length === 0 || !contents.every((content) => typeof content === "string" && content.trim())) {
        return calllback({
            status : "ko",
            message : "La liste des éléments inclus doit contenir au moins une chaîne non vide"
        })
    }
    if(!Number.isInteger(circuitId) || circuitId <= 0) {
        return calllback({
            status : "ko",
            message : "Identifiant de circuit invalide"
        })
    }

    Included.bulkCreate(contents.map((content) => ({
        content : content.trim(),
        circuit_id : circuitId
    }))).then(() => {
        calllback({ status : "ok", message : "Les éléments inclus ont été ajoutés avec succès" })
    }).catch((err) => {
        calllback({ status : "ko", message : err.message })
    })
}

module.exports = {
    IncludedSetter : ToolSetter
}