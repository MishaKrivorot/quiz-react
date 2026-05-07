export default function AdminPanel({ boardData, setBoardData, quizTitle, quizId, players, onClose, onSave }) {
    const handleAddCategory = () => {
        const title = prompt("Назва нової категорії:");
        if (title) {
            setBoardData([...boardData, { category: title, questions: [] }]);
        }
    };

    const handleAddQuestion = (categoryIndex) => {
        const text = prompt("Текст питання:");
        const answer = prompt("Відповідь:");
        const points = prompt("Кількість балів (наприклад, 100):");
        
        if (text && answer && points) {
            const pointsNum = parseInt(points, 10);
            
            if (isNaN(pointsNum) || pointsNum < 100) {
                alert("Помилка: вартість питання має бути числом, не меншим за 100!");
                return;
            }
            
            if (boardData[categoryIndex].questions.some(q => q.points === pointsNum)) {
                alert("Помилка: питання з такою вартістю вже існує в цій категорії!");
                return;
            }

            const newData = [...boardData];
            newData[categoryIndex].questions.push({
                text,
                answer,
                points: pointsNum
            });
            // Sort questions by points
            newData[categoryIndex].questions.sort((a, b) => a.points - b.points);
            setBoardData(newData);
        }
    };

    const handleEditQuestion = (catIndex, qIndex) => {
        const question = boardData[catIndex].questions[qIndex];
        const text = prompt("Текст питання:", question.text);
        if (text === null) return;
        
        const answer = prompt("Відповідь:", question.answer);
        if (answer === null) return;
        
        const points = prompt("Кількість балів (наприклад, 100):", question.points.toString());
        if (points === null) return;
        
        const pointsNum = parseInt(points, 10);
        if (isNaN(pointsNum) || pointsNum < 100) {
            alert("Помилка: вартість питання має бути числом, не меншим за 100!");
            return;
        }
        
        if (boardData[catIndex].questions.some((q, idx) => idx !== qIndex && q.points === pointsNum)) {
            alert("Помилка: питання з такою вартістю вже існує в цій категорії!");
            return;
        }
        
        const newData = [...boardData];
        newData[catIndex].questions[qIndex] = {
            text,
            answer,
            points: pointsNum
        };
        newData[catIndex].questions.sort((a, b) => a.points - b.points);
        setBoardData(newData);
    };

    const handleRemoveCategory = (index) => {
        if (confirm("Ви дійсно хочете видалити цю категорію?")) {
            const newData = [...boardData];
            newData.splice(index, 1);
            setBoardData(newData);
        }
    };

    const handleRemoveQuestion = (catIndex, qIndex) => {
        if (confirm("Ви дійсно хочете видалити це питання?")) {
            const newData = [...boardData];
            newData[catIndex].questions.splice(qIndex, 1);
            setBoardData(newData);
        }
    };

    const handleSaveQuiz = () => {
        if (!quizId) return;
        onSave({
            id: quizId,
            title: quizTitle || "Без назви",
            data: boardData,
            players: players
        });
        alert("Гру успішно збережено!");
    };

    return (
        <div className="admin-panel">
            <div className="admin-header">
                <h2>Редагування: {quizTitle}</h2>
                <div className="header-actions">
                    <button onClick={handleSaveQuiz} className="header-btn edit-mode-btn">💾 Зберегти</button>
                    <button onClick={onClose} className="header-btn back-btn">⬅️ В меню</button>
                </div>
            </div>
            
            <div className="admin-categories">
                {boardData.map((cat, catIndex) => (
                    <div key={catIndex} className="admin-category">
                        <div className="admin-category-header">
                            <h3>{cat.category}</h3>
                            <button className="danger-btn" onClick={() => handleRemoveCategory(catIndex)}>🗑️ Видалити категорію</button>
                        </div>
                        
                        <div className="admin-questions">
                            {cat.questions.map((q, qIndex) => (
                                <div key={qIndex} className="admin-question">
                                    <div className="question-info">
                                        <span className="q-points">{q.points}</span>
                                        <span className="q-text">{q.text}</span>
                                        <span className="q-answer">Відповідь: {q.answer}</span>
                                    </div>
                                    <div className="action-btns">
                                        <button className="icon-btn" onClick={() => handleEditQuestion(catIndex, qIndex)}>✏️</button>
                                        <button className="icon-btn" onClick={() => handleRemoveQuestion(catIndex, qIndex)}>❌</button>
                                    </div>
                                </div>
                            ))}
                            <button className="add-btn" onClick={() => handleAddQuestion(catIndex)}>+ Додати питання</button>
                        </div>
                    </div>
                ))}
            </div>
            
            <button onClick={handleAddCategory} className="add-cat-btn">+ Додати нову категорію</button>
        </div>
    );
}
