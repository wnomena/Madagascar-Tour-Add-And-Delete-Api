const {Contact}  = require("../Modes/models")
/**
 * @param {Function} calllback 
 */
function GetterForContacts(calllback) {
    Contact.findAll().then((result) => {
      calllback(result)  
    })
}

module.exports = {
    GetterForContacts : GetterForContacts
}