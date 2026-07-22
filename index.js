import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import env from "dotenv";


const app = express();
const port = 3000;
env.config();

const db = new pg.Client({
    user: process.env.USER,
  host: process.env.HOST,
  database: process.env.DATABASE,
  password: process.env.PASSWORD,
  port: process.env.PORT
});

db.connect();


let questions = 0;
let failed = 0;
let score = 0;

//let question = [];
//let result = [];



app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));



app.get("/", async (req, res) => {
    res.render("index.ejs")
});

app.post("/admin", async (req, res) => {

    questions = 0;
    score = 0;
    failed = 0;
    
    let name = req.body.placeName;
    if (name){

        

        try{
        const result = await db.query("SELECT * FROM quiz_questions ORDER BY RANDOM()");
        const question = result.rows[0];

            //nextQuestion();
            res.render("quiz.ejs", {name: name, question: question, noOfQuestion: questions, failed: failed, score:score} );
        }catch (err){
            console.log(err);
            res.send("Error loading quiz")
        }
    }
    //nextQuestion();
});
    
app.post("/reset", (req, res) =>{
    questions = 0;
    score = 0;
    failed = 0;

    res.redirect("/");
}); 

app.post("/submit", async (req, res) => {

        let name = req.body.placeName;
        let userAnswer = (req.body.answer);
        let isCorrect = false;
        let correctAnswer = (req.body.correctAnswer || " ");

        if (!userAnswer) {
        // Re-render the same question without penalising the user
        try {
            const result = await db.query("SELECT * FROM quiz_questions WHERE answer = $1", [correctAnswer]);
            const question = result.rows[0];
            return res.render("quiz.ejs", { name: name, question: question, noOfQuestion: questions, failed: failed, score:score });
        } catch (err) {
            return res.send("Error");
        }
    }
    
        
            if (userAnswer == correctAnswer){
                score++;
                questions++;
                isCorrect = true;

            }
            else{
                failed++;
                questions++;
    
            }     
            
        if (questions >= 100){
            return res.redirect(`/end?name=${encodeURIComponent(name)}&score=${score}&failed=${failed}&questions=${questions} `);
        }

        
        try{

            const result = await db.query("SELECT * FROM quiz_questions ORDER BY RANDOM()");
            const question = result.rows[0];

            

            
            res.render("quiz.ejs", 
                {
                name: name,
                question: question, 
                noOfQuestion: questions, 
                failed: failed, 
                score: score
            } );

        }catch (err){
            console.log(err);
            res.send("Error loading quiz")
        }

            
        

});


app.post("/end", (req, res) => {
    let name = req.body.placeName;
    res.redirect(`/end?name=${encodeURIComponent(name)}&score=${score}&failed=${failed}&questions=${questions}`);
});

app.get("/end", (req, res) => {
    let name = req.query.name || "player";
    let percentage = questions > 0 ? ((score / questions) * 100).toFixed(1) : 0;

    questions = 0;
    score = 0;
    failed = 0;

    res.render("end.ejs", {
        name: name, 
        noOfQuestion: questions, 
        failed: failed, 
        score:score,
        percentage: percentage
    });
});








app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
