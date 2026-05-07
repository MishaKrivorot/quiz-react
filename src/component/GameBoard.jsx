export default function GameBoard({ gameData, onSelectQuestion }) {
    return (
        <div className="board">
            {gameData.map((category, categoryIndex) => (
                <div className="board-row" key={categoryIndex}>
                    <div className="board-category">{category.category}</div>

                    {category.questions.map((question, questionIndex) => {
                        const isUsed = question.isAnswered === true;

                        return (
                            <button
                                key={questionIndex}
                                className={`board-cell ${isUsed ? "used" : ""}`}
                                disabled={isUsed}
                                onClick={() => onSelectQuestion(categoryIndex, questionIndex)}
                            >
                                {isUsed ? "" : question.points}
                            </button>
                        );
                    })}
                </div>
            ))}
        </div>
    );
}