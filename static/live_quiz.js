// ======================================================
// QUESTIONS
// ======================================================
let total = 0;        // how many questions (from the server) 
const cache = {};      // cache[i] = a fetched question object


async function getQuestion(index) { 

    if (cache[index]) {
        return cache[index];
    }
    const response = await fetch(`/api/question/${index}`);
    if (!response.ok) {
        throw new Error("HTTP " + response.status);
    }
   const data = await response.json();
    cache[index] = data;
    return data;
} 
// ======================================================
// APPLICATION STATE
// ======================================================
let currentQuestion = 0;
const userAnswers = [];  // the length isn't known until you fetch the count 

// ======================================================
// SAVE AN ANSWER
// ======================================================
function saveAnswer(choiceIndex) {
  //   Save the user's answer for the current question.
  userAnswers[currentQuestion]=choiceIndex;
}

// ======================================================
// NAVIGATION
// ======================================================
function goNext() {
  //   Move to the next question if not at the last question.
  if(currentQuestion < total -1 )
  {currentQuestion++;
     renderQuestion();
  }
}

function goPrevious() {
  //   Move to the previous question if not at the first question.
    if(currentQuestion > 0 )
  {currentQuestion--;
     renderQuestion();
  }
}

function goFirst() {
  //   Move to the first question.
  currentQuestion=0;
   renderQuestion();

}
function goLast() {
  //   Move to the last question.
  currentQuestion=total-1;
   renderQuestion();
}

// ======================================================
// CALCULATE SCORE
// ======================================================
async function calculateScore() {
  //   Calculate the user's score based on their answers.
let score=0;

for (let i =0 ; i < total; i++)
{if ( userAnswers[i]===(await getQuestion(i)).answer)
{score++;}
}

return score;
}

// ======================================================
// CALCULATE PERCENTAGE
// ======================================================
function calculatePercentage(score) {
  //   Calculate the percentage score based on the total number of questions.
  let percentage =( score / total)*100;
  return percentage;
}

// ======================================================
// PERFORMANCE MESSAGE
// ======================================================
function getPerformanceMessage(percentage) {
  //   Return a performance message based on the percentage score.
  if (percentage>= 80)
    return "Excellent"
   else if (percentage>= 60 && percentage<=79)
    return "Good"
  else if (percentage>= 50 && percentage<=59)
    return "Pass"
  else 
    return "Needs improvement"
}

// ======================================================
// BUILD CORRECTION
// ======================================================
async function buildCorrection() {
  let correction = "";

  //   Build a correction string that includes the question, the user's answer,
  //   the correct answer, and an explanation for each question.
for(let i = 0 ; i< total ; i++)
{
  let question = await getQuestion(i);
  let userAnswer;
  if(userAnswers[i]== undefined)
    userAnswer="Not Answered";
  else 
    userAnswer=question.choices[userAnswers[i]];
  let correctAnswer=question.choices[question.answer];

  let result ;

  if(userAnswers[i]=== question.answer)
    result="Correct";
  else
    result="Incorrect";

  correction +="Question " + (i+1) + ": "+ question.question + "\n\n";
  correction +="Your answer: " + userAnswer + "\n";
  correction +="Correct answer: " + correctAnswer + "\n";
  correction +="Result: " + result + "\n";
  correction +="Explanation: " + question.explanation + "\n\n";
  
  if( i< total-1)
  {
     correction +="----------------------------------------------\n\n";
  }
 
}
  return correction;
}

// ======================================================
// PROVIDED INTERFACE CODE
//
// DOM manipulation and events will be studied later.
// ======================================================

// ======================================================
// SUBMIT QUIZ
// ======================================================
 async function submitQuiz() {
  const loading = document.getElementById("loading");
  const submitButton = document.querySelector("#quizPanel .submit");
  const error = document.getElementById("resultError");
  loading.textContent = "Calculating your results…";
  loading.hidden = false;
  error.hidden = true;
  submitButton.disabled = true;

  try {
    const score = await calculateScore();
    const percentage = calculatePercentage(score);
    const message = getPerformanceMessage(percentage);
    const correction = await buildCorrection();
    showResults(score, percentage, message, correction);
  } catch (failure) {
    error.textContent = "Could not calculate the quiz results. " + failure.message;
    error.hidden = false;
    submitButton.disabled = false;
  } finally {
    loading.hidden = true;
  }
}

async function renderQuestion() {
  
document.getElementById("loading").hidden = false;
document.getElementById("error").hidden = true;
document.getElementById("success").hidden = true;
try {
  const q = await getQuestion(currentQuestion);


  // --------------------------------------------------
  // QUESTION NUMBER
  // --------------------------------------------------
  document.getElementById("progress").textContent =
    `Question ${currentQuestion + 1} of ${total}`;

  // --------------------------------------------------
  // QUESTION
  // --------------------------------------------------
  document.getElementById("questionText").textContent = q.question;

  // --------------------------------------------------
  // CHOICES
  // --------------------------------------------------
  const choicesContainer = document.getElementById("choices");
  choicesContainer.innerHTML = "";
  for (let i = 0; i < q.choices.length; i++) {
    const label = document.createElement("label");
    label.className = "choice";
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "answer";
    radio.value = i;
    // Restore an answer previously selected
    // by the user.
    if (userAnswers[currentQuestion] === i) {
      radio.checked = true;
    }
    // When the user selects this answer,
    // save its index.
    radio.onclick = function () {
      saveAnswer(i);
    };
    label.appendChild(radio);
    label.appendChild(document.createTextNode(" " + q.choices[i]));
    choicesContainer.appendChild(label);
  }

  // --------------------------------------------------
  // NAVIGATION BUTTONS
  // --------------------------------------------------
  document.getElementById("firstBtn").disabled = currentQuestion === 0;
  document.getElementById("previousBtn").disabled = currentQuestion === 0;
  document.getElementById("nextBtn").disabled =
    currentQuestion === total - 1;
  document.getElementById("lastBtn").disabled =
    currentQuestion === total - 1;
  document.getElementById("success").textContent =
    `Question ${currentQuestion + 1} loaded. Choose an answer to continue.`;
  document.getElementById("success").hidden = false;
}
catch (error) {
  document.getElementById("error").hidden = false;
  document.getElementById("error").textContent =
    "Could not load the question. " + error.message;
}
finally {
  document.getElementById("loading").hidden = true;
}}

// ======================================================
// DISPLAY RESULTS
// ======================================================
function showResults(score, percentage, message, correction) {
  document.getElementById("quizPanel").hidden = true;
  const resultsPanel = document.getElementById("resultsPanel");
  resultsPanel.hidden = false;
  document.getElementById("scoreText").textContent =
    `Score: ${score} / ${total}`;
  document.getElementById("percentageText").textContent =
    `Percentage: ${percentage}%`;
  document.getElementById("performanceText").textContent = message;
  document.getElementById("correction").textContent = correction;
  document.getElementById("resultsHeading").focus();
}

// ======================================================
// START APPLICATION
// ======================================================
async function init() {
  document.getElementById("loading").hidden = false;
  document.getElementById("error").hidden = true;
  document.getElementById("success").hidden = true;
  try {
    const response = await fetch("/api/questions/count");
    if (!response.ok)
      throw new Error("HTTP " + response.status);

    const data = await response.json();
    total = data.count;
    if (!Number.isInteger(total) || total < 1) {
      throw new Error("No quiz questions are available.");
    }

    await renderQuestion();
  } catch (error) {
    document.getElementById("error").textContent =
      "Could not load the quiz. " + error.message;
    document.getElementById("error").hidden = false;
  } finally {
    document.getElementById("loading").hidden = true;
  }
}
init();


