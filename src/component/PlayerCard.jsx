export default function PlayerCard({ player, onRemove }) {
    return (
        <div className="player-card">
            <button className="remove-player-btn" onClick={onRemove} title="Видалити гравця">×</button>
            <div className="player-avatar">{player.name.charAt(0)}</div>
            <div className="player-score">{player.score}</div>
            <div className="player-name">{player.name}</div>
        </div>
    );
}