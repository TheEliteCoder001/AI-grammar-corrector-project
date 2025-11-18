import 'dotenv/config'
import express from "express";
import fetch from "node-fetch"


//openAi end point https://api.openai.com/v1/chat/completions

const app = express()
const PORT = process.env.PORT || 4002;

//set view engine
app.set("view engine", "ejs");

//middlewares
app.use(express.static('public'));
app.use(express.urlencoded({extended: true}));


app.get("/", (req, res)=>{
    res.render("index", {
        corrected: "",
        originalText: "",
        error: "",
    })
})

app.post("/correct", async(req, res)=>{
    const text = req.body.text.trim()
    if(!text ){
        return res.render("index", { 
            error: "Please enter some text",
            corrected: "",
            originalText: "",
        })
    }
        try {
            const response = await fetch("https://api.openai.com/v1/responses", {
                method: "POST",
                headers:{
                    "content-type": "application/json",
                    Authorization: `Bearer ${process.env.OPENAI_KEY}`
                },
                body: JSON.stringify({
                    model: "gpt-4.1-mini",
                    messages: [
                        {role: "system", content: "You are a grammer correction assistant"},
                        {role: "user", content: `correct this text: ${text}`}
                    ],
                    max_tokens: 100,
                    temperature: 1
                }
                )
            });

            if(!response.ok){
                return res.render("index", {
                    corrected: "",
                    originalText: text,
                    error: "API Error! Please try again.",
                });
            }
            const data = await response.json()
            const correctedText = data.output[0].content[0].text;

            return res.render("index", {
            corrected: correctedText,
            originalText: text,
            error: ""
            });

        } catch (error) {

            return res.render("index", {
                error:  error + " Please try again !",
                corrected: "",
                originalText: text
            })
        }
})


app.listen(PORT, ()=> console.log(`Server listening at http://localhost:${PORT}`));