import { useState, useEffect } from "react";
import { initialPlayers } from "./data/players";
import { quizNames } from "./data/quizList";
import { quizQuestions } from "./data/quizQuestions";
import GameBoard from "./component/GameBoard";
import QuestionModal from "./component/QuestionModal";
import ScorePanel from "./component/ScorePanel";
import AdminPanel from "./component/AdminPanel";
import MainMenu from "./component/MainMenu";

export default function App() {
  const [quizzes, setQuizzes] = useState(() => {
    return quizNames.map(q => ({
       id: q.id,
       title: q.title,
       data: quizQuestions[q.id] || [],
       players: initialPlayers
    }));
  });

  const [players, setPlayers] = useState(initialPlayers);
  const [appState, setAppState] = useState("menu");
  const [boardData, setBoardData] = useState([]);
  const [activeQuizId, setActiveQuizId] = useState(null);
  const [activeQuizTitle, setActiveQuizTitle] = useState("");
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  // Auto-start game if coming from a page reload after clicking "Play"
  
  useEffect(() => {
     const pendingGameId = localStorage.getItem("pending_start_quiz_id");
     if (pendingGameId) {
         localStorage.removeItem("pending_start_quiz_id");
         const quizToStart = quizzes.find(q => q.id === pendingGameId);
         if (quizToStart) {
             handleStartGameProps(quizToStart.data, quizToStart.title, quizToStart.id, quizToStart.players);
         }
     }
  }, []);

  const handleStartGameProps = (data, title, id, savedPlayers) => {
    setBoardData(data);
    setActiveQuizTitle(title);
    setActiveQuizId(id);
    
    const resetData = data.map(cat => ({
        ...cat,
        questions: cat.questions.map(q => ({ ...q, isAnswered: false }))
    }));
    
    setBoardData(resetData);
    
    if (savedPlayers && savedPlayers.length > 0) {
      setPlayers(savedPlayers.map(p => ({ ...p, score: 0 })));
    } else {
      setPlayers(initialPlayers.map(p => ({ ...p, score: 0 })));
    }
    setAppState("playing");
  };

  const saveToServer = async (type, payload) => {
    try {
      await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, payload })
      });
    } catch (e) {
      console.error("Помилка збереження", e);
    }
  };

  const handleDeleteQuiz = (id) => {
    if (confirm("Ви дійсно хочете видалити цю вікторину?")) {
        const newQuizzes = quizzes.filter(q => q.id !== id);
        setQuizzes(newQuizzes);
        saveToServer('quizzes', newQuizzes);
    }
  };

  const handleSaveQuiz = (quizData) => {
    setQuizzes(prev => {
        const existing = prev.find(q => q.id === quizData.id);
        const newQuizzes = existing 
            ? prev.map(q => q.id === quizData.id ? quizData : q)
            : [...prev, quizData];
            
        saveToServer('quizzes', newQuizzes);
        return newQuizzes;
    });
  };

  const handleStartGame = (data, title, id, savedPlayers) => {
    // Setup a pending start flag and reload the page as requested
    localStorage.setItem("pending_start_quiz_id", id);
    window.location.reload();
  };

  const handleCreateNew = () => {
    const title = prompt("Введіть назву нової гри:");
    if (title) {
      setBoardData([]);
      setActiveQuizTitle(title);
      setActiveQuizId("quiz_" + Date.now());
      setAppState("editing");
    }
  };

  const handleEditQuiz = (data, title, id, savedPlayers) => {
    setBoardData(data);
    setActiveQuizTitle(title);
    setActiveQuizId(id);
    if (savedPlayers && savedPlayers.length > 0) {
      setPlayers(savedPlayers);
    }
    setAppState("editing");
  };

  const handleBackToMenu = () => {
    if (confirm("Ви дійсно хочете вийти в головне меню? Поточний прогрес гри буде втрачено.")) {
      setAppState("menu");
    }
  };

  const handleAddPlayer = () => {
    const name = prompt("Введіть ім'я нового гравця:");
    if (name) {
      const newPlayers = [...players, { id: Date.now(), name, score: 0 }];
      setPlayers(newPlayers);
      saveToServer('players', newPlayers);
    }
  };

  const handleRemovePlayer = (id) => {
    if (confirm("Ви дійсно хочете видалити цього гравця?")) {
      const newPlayers = players.filter(p => p.id !== id);
      setPlayers(newPlayers);
      saveToServer('players', newPlayers);
    }
  };

  const handleSelectQuestion = (categoryIndex, questionIndex) => {
    const category = boardData[categoryIndex];
    const question = category.questions[questionIndex];

    setSelectedQuestion({
      ...question,
      category: category.category,
      categoryIndex,
      questionIndex,
      showAnswer: false,
      onShowAnswer: () => {
        setSelectedQuestion((prev) => ({
          ...prev,
          showAnswer: true
        }));
      }
    });
  };

  const handleCloseQuestion = () => {
    if (selectedQuestion) {
      setBoardData(prevBoard => {
         const newBoard = [...prevBoard];
         newBoard[selectedQuestion.categoryIndex].questions[selectedQuestion.questionIndex].isAnswered = true;
         
         // Trigger save to local API
         saveToServer('quizzes', quizzes.map(q => q.id === activeQuizId ? { ...q, data: newBoard } : q));
         return newBoard;
      });
    }
    setSelectedQuestion(null);
  };

  const handleAddScore = (playerId, points) => {
    if (!points) return;

    setPlayers((prev) =>
      prev.map((player) =>
        player.id === playerId
          ? { ...player, score: player.score + points }
          : player
      )
    );
  };

  const handleSubtractScore = (playerId, points) => {
    if (!points) return;

    setPlayers((prev) =>
      prev.map((player) =>
        player.id === playerId
          ? { ...player, score: player.score - points }
          : player
      )
    );
  };

  const handleResetGame = () => {
    setSelectedQuestion(null);
    setPlayers((prev) =>
      prev.map((player) => ({
        ...player,
        score: 0
      }))
    );
    
    setBoardData(prev => {
        const resetBoard = prev.map(cat => ({
            ...cat,
            questions: cat.questions.map(q => ({ ...q, isAnswered: false }))
        }));
        saveToServer('quizzes', quizzes.map(q => q.id === activeQuizId ? { ...q, data: resetBoard } : q));
        return resetBoard;
    });
  };

  const isGameOver = boardData.length > 0 && boardData.every(cat => cat.questions.every(q => q.isAnswered));
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  if (appState === "menu") {
    return (
      <MainMenu 
        quizzes={quizzes}
        onStartGame={handleStartGame}
        onCreateNew={handleCreateNew}
        onEditQuiz={handleEditQuiz}
        onDeleteQuiz={handleDeleteQuiz}
      />
    );
  }

  if (appState === "editing") {
    return (
      <div className="app">
        <AdminPanel 
          boardData={boardData} 
          setBoardData={setBoardData} 
          quizTitle={activeQuizTitle}
          quizId={activeQuizId}
          players={players}
          onClose={() => setAppState("menu")} 
          onSave={handleSaveQuiz}
        />
      </div>
    );
  }

  return (
    <div className="app">
      <div className="main-header">
        <h1 className="main-title">{activeQuizTitle}</h1>
        <div className="header-actions">
           <button className="header-btn back-btn" onClick={handleBackToMenu}>⬅️ В меню</button>
           <button className="header-btn edit-mode-btn" onClick={() => setAppState("editing")}>✏️ Редагувати гру</button>
           <button className="header-btn reset-game-btn" onClick={handleResetGame}>🔄 Почати заново</button>
        </div>
      </div>

      {isGameOver ? (
        <div className="game-over-screen">
            <h2>Гра завершена! 🎉</h2>
            <div className="podium-container">
               {sortedPlayers[1] && (
                 <div className="podium-place place-2">
                   <div className="podium-avatar">{sortedPlayers[1].name.charAt(0)}</div>
                   <div className="podium-name">{sortedPlayers[1].name}</div>
                   <div className="podium-score">{sortedPlayers[1].score} б.</div>
                   <div className="podium-bar bar-2">2</div>
                 </div>
               )}
               {sortedPlayers[0] && (
                 <div className="podium-place place-1">
                   <div className="podium-avatar">{sortedPlayers[0].name.charAt(0)}</div>
                   <div className="podium-name">{sortedPlayers[0].name}</div>
                   <div className="podium-score">{sortedPlayers[0].score} б.</div>
                   <div className="podium-bar bar-1">1</div>
                 </div>
               )}
               {sortedPlayers[2] && (
                 <div className="podium-place place-3">
                   <div className="podium-avatar">{sortedPlayers[2].name.charAt(0)}</div>
                   <div className="podium-name">{sortedPlayers[2].name}</div>
                   <div className="podium-score">{sortedPlayers[2].score} б.</div>
                   <div className="podium-bar bar-3">3</div>
                 </div>
               )}
            </div>

            {sortedPlayers.length > 3 && (
            <div className="winners-list">
                <h3>Інші учасники:</h3>
                <table className="results-table">
                  <tbody>
                  {sortedPlayers.slice(3).map((p, index) => (
                      <tr key={p.id}>
                          <td className="winner-rank">#{index + 4}</td>
                          <td className="winner-name">{p.name}</td>
                          <td className="winner-score">{p.score} балів</td>
                      </tr>
                  ))}
                  </tbody>
                </table>
            </div>
            )}
        </div>
      ) : (
        <GameBoard
            gameData={boardData}
            onSelectQuestion={handleSelectQuestion}
        />
      )}

      <ScorePanel
        players={players}
        onAddPlayer={handleAddPlayer}
        onRemovePlayer={handleRemovePlayer}
      />

      <QuestionModal
        selectedQuestion={selectedQuestion}
        players={players}
        onAddScore={handleAddScore}
        onSubtractScore={handleSubtractScore}
        onClose={handleCloseQuestion}
      />
    </div>
  );
}