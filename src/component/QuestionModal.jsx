export default function QuestionModal({ selectedQuestion, players, onAddScore, onSubtractScore, onClose }) {
    if (!selectedQuestion) return null;

    return (
        <div className="modal-overlay">
            <div className="modal">
                <h2>{selectedQuestion.category}</h2>
                <h3>{selectedQuestion.points} балів</h3>

                <p className="question-text">{selectedQuestion.text}</p>

                <div className="answer-box">
                    <strong>Відповідь:</strong> {selectedQuestion.showAnswer ? selectedQuestion.answer : "Натисни кнопку, щоб показати"}
                </div>

                <div className="modal-actions">
                    {!selectedQuestion.showAnswer ? (
                        <button onClick={selectedQuestion.onShowAnswer}>Показати відповідь</button>
                    ) : (
                        <div className="score-assignment">
                            <h4>Кому нарахувати бали?</h4>
                            <div className="score-buttons">
                                {players.map(player => (
                                    <div key={player.id} className="player-score-actions">
                                        <span className="player-name-small">{player.name}</span>
                                        <div className="action-btns">
                                            <button className="add-point-btn" onClick={() => { onAddScore(player.id, selectedQuestion.points); onClose(); }}>+{selectedQuestion.points}</button>
                                            <button className="sub-point-btn" onClick={() => { onSubtractScore(player.id, selectedQuestion.points); onClose(); }}>-{selectedQuestion.points}</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    <button className="close-modal-btn" onClick={onClose}>Закрити без нарахування</button>
                </div>
            </div>
        </div>
    );
}