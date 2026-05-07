import PlayerCard from "./PlayerCard";

export default function ScorePanel({ players, onAddPlayer, onRemovePlayer }) {
    return (
        <div className="score-panel">
            {players.map((player) => (
                <PlayerCard
                    key={player.id}
                    player={player}
                    onRemove={() => onRemovePlayer(player.id)}
                />
            ))}
            
            <div className="player-card add-player-card" onClick={onAddPlayer}>
                <div className="add-player-icon">+</div>
                <div className="add-player-text">Додати гравця</div>
            </div>
        </div>
    );
}