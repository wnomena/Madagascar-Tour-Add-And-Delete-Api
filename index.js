const express = require("express")
const cors = require("cors")
const FileUpload = require("express-fileupload")
const {sequelize, Contact} = require("./Modes/models")
const {SetNewTour} = require("./Presenter/SetterForTours")
const { ResponseType } = require("./Modes/ResponseModel")
const {GetterForContacts} = require("./Presenter/GetterForContact")
const { StandardContact } = require("./Modes/PosterForContact")
const { UpdateToSeen } = require("./Presenter/UpdaterForContact")
const {ToolSetter} = require("./Presenter/ToolSetter")
const { ToolClass } = require("./Modes/PosterForTools")
const {IncludedSetter} = require("./Presenter/IncludedSetter")
const { AdrenalineSetter } = require("./Presenter/SetterForAdrenaline")
const { DeleteTour } = require("./Presenter/DeleteTour")
const { UpdateTour } = require("./Presenter/Update/UpdateTour")
const { UpdateTool } = require("./Presenter/Update/UpdateTool")
const { UpdateIncluded } = require("./Presenter/Update/UpdateIncluded")
const { UpdateAdrenaline } = require("./Presenter/Update/UpdateAdrenaline")
const { SetNewItinerary } = require("./Presenter/SetterForItinerary")
const { UpdateItinerary } = require("./Presenter/Update/UpdateItinerary")
const { loginWithGoogle, authenticateSession, GetallDataFromCookies, logout } = require("./auth")
const app = express()
app.use(cors({
    origin: "http://localhost:8443", // L'URL exacte du frontend (sans slash final, jamais "*")
    credentials: true                // Autorise l'envoi et la réception de cookies
}));
app.use(express.json())
app.use(FileUpload({
    createParentPath : false
}))
const port = 5001

function error(e) {
    console.error(e)
}
sequelize.authenticate()
    .then(() => 
        sequelize.sync())
            .then(() => {
                app.post("/login", loginWithGoogle)
                app.post("/logout", logout)
            /*    app.use(authenticateSession) */
                app.get("/me", GetallDataFromCookies)
                app.route("/itinerary")
                    .post(async (req,res) => {
                        const result = await SetNewItinerary(req.body)
                        return res.status(result.statusCode).json(result.body)
                    })
                    .put(async (req,res) => {
                        const result = await UpdateItinerary(req.query.id, req.body)
                        return res.status(result.statusCode).json(result.body)
                    })
                app.route("/tour")
                    .post((req,res) => {
                        const Formulaire = {...req.body}
                        SetNewTour(Formulaire,(value) => {
                        const status = value.status == "ok" ? 200 : 400
                        return res.status(parseInt(status)).json({
                            status : value.status,
                            message : value.message
                        })
                    }) 
                })
                    .delete((req,res) => {
                        const id = req.query.id
                        DeleteTour(id,(e) => {
                            if(e.status == "ok") return res.json({ status : "ok"  })
                            else if(e.status == "ko") return res.status(400).json({ status : "ko", message : e.message })
                        })
                    })
                    .put((req,res) => {
                        UpdateTour(req.query.id, req.body, (e) => {
                            const status = e.status === "ok" ? 200 : 400
                            return res.status(status).json(e)
                        })
                    })
            app.post("/equipment",(req,res) => {
                const equipement = req.body
                ToolSetter(new ToolClass(undefined,undefined,equipement["equipment"],equipement["circuit_id"]),(e) => {
                    const status = e.status === "ok" ? 200 : 400
                    return res.status(parseInt(status)).json({ status : e.status, message : e.message }) 
                })
            })
            app.put("/equipment",(req,res) => {
                UpdateTool(req.query.id, req.body, (e) => {
                    const status = e.status === "ok" ? 200 : 400
                    return res.status(status).json(e)
                })
            })
            app.post("/included",(req,res) => {
                const equipement = req.body
                IncludedSetter(new ToolClass(undefined,undefined,equipement["content"],equipement["circuit_id"]),(e) => {
                    const status = e.status === "ok" ? 200 : 400
                    return res.status(status).json({ status : e.status, message : e.message }) 
                })
            })
            app.put("/included",(req,res) => {
                UpdateIncluded(req.query.id, req.body, (e) => {
                    const status = e.status === "ok" ? 200 : 400
                    return res.status(status).json(e)
                })
            })
            app.post("/adrenaline",(req,res) => {
                const equipement = req.body
                AdrenalineSetter(new ToolClass(undefined,undefined,equipement["content"],equipement["circuit_id"]),(e) => {
                    const status = e.status === "ok" ? 200 : 400
                    return res.status(status).json({ status : e.status, message : e.message }) 
                })
            })
            app.put("/adrenaline",(req,res) => {
                UpdateAdrenaline(req.query.id, req.body, (e) => {
                    const status = e.status === "ok" ? 200 : 400
                    return res.status(status).json(e)
                })
            })
            app.route("/contact")
                    .get((req,res) => {
                        GetterForContacts((result) => {
                            console.log(result)
                            if(Array.isArray(result)) {
                                if(result.length > 0 && result[0] instanceof Contact) {
                                    const resultat = []
                                    result.forEach((element) => {
                                        const instance = new StandardContact()
                                        instance.AjoutDepuisDB(element)
                                        resultat.push(instance.Get())
                                    })
                                    console.log(resultat)
                                    return res.json({
                                        status : "ok",
                                        data : resultat
                                    })
                                }
                                 else if(Array.from(result).length == 0){
                                return res.status(400).json({
                                    status : "ko",
                                    message : "Vide"
                                })
                            }
                            } else if(Array.isArray(result) && result.length == 0) {
                                return res.status(400).json({
                                    status : "ko"
                                })
                            } else {
                                return res.status(500).json({
                                    status : "ko"
                                })
                            }
                        })
                    })
                    .put((req,res) => {
                        const id = req.query.id
                        UpdateToSeen(id,(e) => {
                            if(e.status == "ok") return res.json({ status : "ok"  })
                            else if(e.status == "ko") return res.status(400).json({ status : "ko", message : e.err })
                        })
                    })
        app.listen(port,() => console.log("ça marche"))
        }).catch((e) => {
            error(e)
        })