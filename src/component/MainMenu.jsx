export default function MainMenu({ quizzes, onStartGame, onCreateNew, onEditQuiz, onDeleteQuiz }) {
    return (
        <div className="main-menu">
            <h1 className="main-title">Вікторина</h1>
            
            <div className="menu-container">
                <div className="menu-header">
                    <h2>Доступні ігри</h2>
                    <button className="create-new-btn" onClick={onCreateNew}>+ Створити нову гру</button>
                </div>

                <div className="quiz-list">
                    {quizzes.map(quiz => (
                        <div key={quiz.id} className={`quiz-item ${quiz.id === 'quiz_default' ? 'default-quiz' : ''}`}>
                            <div className="quiz-info">
                                <h3>{quiz.title}</h3>
                                {quiz.id === 'quiz_default' && <p>Базовий набір питань</p>}
                                {quiz.id !== 'quiz_default' && <p>{quiz.data ? quiz.data.length : 0} категорій</p>}
                            </div>
                            <div className="quiz-actions">
                                {quiz.id !== 'quiz_default' && (
                                    <button className="edit-btn" onClick={() => onEditQuiz(quiz.data, quiz.title, quiz.id, quiz.players)}>Редагувати</button>
                                )}
                                <button className="play-btn" onClick={() => onStartGame(quiz.data, quiz.title, quiz.id, quiz.players)}>Грати</button>
                                {quiz.id !== 'quiz_default' && (
                                    <button className="delete-btn" onClick={() => onDeleteQuiz(quiz.id)}>🗑️</button>
                                )}
                            </div>
                        </div>
                    ))}
                    
                    {quizzes.length === 0 && (
                        <div className="no-quizzes">
                            Немає доступних ігор. Створіть нову!
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
