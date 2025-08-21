import { useState } from 'react'
import './App.css'
import he from 'he'

function App() {
  const [isQuizStart, setQuizStart] = useState(false)
  const [questionData, setQuestionData] = useState([])
  const [isChecked, setIsChecked] = useState(false)
  const [selectedOptions, setSelectedOptions] = useState({})

  const correctAnswerCount = isChecked
  ? questionData.reduce(
      (acc, q, i) => acc + (selectedOptions[i] === q.correct_answer ? 1 : 0),
      0
    )
  : -1;

  const QUESTION_COUNT = 5


  function shuffleArray(array) {
    let arr = [...array];

    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [arr[i], arr[j]] = [arr[j], arr[i]];
    }

    return arr;
  }

  function createOptionElements(data, questionIndex) {
    return data.shuffledOptions.map((option, optionIndex) => {
      let questionOptionClass = 'question-option'

      if (isChecked) {
        questionOptionClass += ' question-option--checked'

        if (data.correct_answer === option) {
          questionOptionClass += ' question-option--correct'
        } else if (selectedOptions[questionIndex] === option) {
          questionOptionClass += ' question-option--wrong'
        }
      }

      return (
        <div key={optionIndex} className="option-container">
          <input
            id={`question-${questionIndex}-${optionIndex}`}
            name={`question-${questionIndex}`}
            type="radio"
            checked={selectedOptions[questionIndex] === option}
            onChange={() => {
              setSelectedOptions((prevSelections) => (
                {
                  ...prevSelections,
                  [questionIndex]: option
                }
              ))
            }}
          />
          <label htmlFor={`question-${questionIndex}-${optionIndex}`} className={questionOptionClass}>{he.decode(option)}</label>
        </div>
    )})
  }

  const questions = questionData.map((data, questionIndex) => {
    const shuffledOptionElements = createOptionElements(data, questionIndex)

    return (
      <div key={questionIndex} className="question-container">
          <div className="question">{he.decode(data.question)}</div>
          <div className='option-wrapper'>{shuffledOptionElements}</div>
      </div>
    )
  })

  function sendQuestionsRequest(isPlayAgain = false) {
    fetch(`https://opentdb.com/api.php?amount=${QUESTION_COUNT}`)
      .then(res => res.json())
      .then((data) => {
        const shuffledResults = data.results.map((data) => {
          return {
              ...data,
              shuffledOptions: shuffleArray([...data.incorrect_answers, data.correct_answer])
          }
        })

        if (isPlayAgain) {
          setIsChecked(false)
          setSelectedOptions({})
        }
    
        setQuizStart(true)
        setQuestionData(shuffledResults)
      })
      .catch(err => console.log(err))
  }

  return (
    <>
      <main>
        {
          !isQuizStart
            ? <section className='first-page-container'>
                <h1>Quizzical</h1>
                <p>Answer fun trivia questions and test your knowledge 🎯</p>
                <button onClick={sendQuestionsRequest}>
                  Start Quiz
                </button>
              </section>
            : <section className='question-wrapper'>
                {questions}
                {correctAnswerCount !== -1
                  ? <div className='play-again-container'>
                      <div className='correct-answer-count'>You scored {correctAnswerCount}/{QUESTION_COUNT} correct answers</div>
                      <button className='play-again-button' onClick={() => sendQuestionsRequest(true)}>Play Again</button>
                    </div>
                  : <button className='check-answers-button' onClick={() => Object.keys(selectedOptions).length === QUESTION_COUNT && setIsChecked(true)}>Check Answers</button>}
              </section>
        }
      </main>
    </>
  )
}

export default App
