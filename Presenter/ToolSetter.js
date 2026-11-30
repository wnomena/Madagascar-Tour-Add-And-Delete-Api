const { Equipement } = require("../Modes/models");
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
            message : "Données d'équipement invalides"
        })
    }

    const circuitId = Number(data.circuit_id)
    if(!Array.isArray(data.equipment) || data.equipment.length === 0 ||
        !data.equipment.every((equipment) => typeof equipment === "string" && equipment.trim())) {
        return calllback({
            status : "ko",
            message : "La liste des équipements doit contenir au moins une chaîne non vide"
        })
    }
    if(!Number.isInteger(circuitId) || circuitId <= 0) {
        return calllback({
            status : "ko",
            message : "Identifiant de circuit invalide"
        })
    }

    Equipement.bulkCreate(data.equipment.map((equipment) => ({
        equipment : equipment.trim(),
        circuit_id : circuitId
    }))).then(() => {
        calllback({
            status : "ok",
            message : "Les équipements ont été ajoutés avec succès"
        })
    }).catch((err) => {
        calllback({
            status : "ko",
            message : err.message
        })
    })
}

module.exports = {
    ToolSetter : ToolSetter
}