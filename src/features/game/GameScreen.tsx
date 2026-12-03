import { useMemo, useState } from 'react';
import { Lightbulb, RotateCcw, Shuffle, Undo2 } from 'lucide-react';
import PageFrame from '../../app/PageFrame';
import { createGame, performShuffle, requestHint, selectTile, undoLastMove } from '../../engine/game';
import { getFreeTiles } from '../../engine/rules';
import { products } from '../../data/products';
import type { GameState } from '../../engine/types';

interface GameScreenProps { onHome: () => void }
function newGame(): GameState { return createGame(`raya-kiosk-${Date.now()}-${Math.random()}`, 1); }

export default function GameScreen({ onHome }: GameScreenProps) {
  const [game, setGame] = useState<GameState>(newGame);
  const [hintIds, setHintIds] = useState<string[]>([]);
  const freeIds = useMemo(() => new Set(getFreeTiles(game.tiles).map((tile) => tile.id)), [game.tiles]);

  function pickTile(tileId: string) {
    setGame((current) => selectTile(current, tileId).state);
    setHintIds([]);
  }
  function showHint() {
    const result = requestHint(game);
    setGame(result.state);
    setHintIds(result.hintPair?.map((tile) => tile.id) ?? []);
  }
  function restart() { setGame(newGame()); setHintIds([]); }

  return <PageFrame eyebrow="JEU RAYA · MAHJONG" title={game.status === 'won' ? 'Bravo, vous avez gagné !' : 'Trouvez les paires'} description="Associez deux tuiles identiques. Une tuile est jouable si elle est libre sur au moins un côté." onHome={onHome}>
    <section className="game-panel">
      <div className="game-toolbar"><div className="game-score"><span>Score</span><strong>{game.score}</strong></div><div className="game-progress"><span>Paires restantes</span><strong>{game.pairsRemaining} / {game.totalPairs}</strong></div><div className="game-actions"><button type="button" onClick={showHint} disabled={game.hintsRemaining === 0 || game.status !== 'playing'}><Lightbulb size={17} /> Indice ({game.hintsRemaining})</button><button type="button" onClick={() => setGame((current) => performShuffle(current))} disabled={game.shufflesRemaining === 0 || game.status !== 'playing'}><Shuffle size={17} /> Mélanger</button><button type="button" onClick={() => setGame((current) => undoLastMove(current))} disabled={game.moveHistory.length === 0 || game.undosRemaining === 0}><Undo2 size={17} /> Annuler</button><button type="button" onClick={restart}><RotateCcw size={17} /> Nouvelle partie</button></div></div>
      <div className="mahjong-board" role="group" aria-label="Plateau Mahjong">
        {game.tiles.filter((tile) => !tile.isRemoved).map((tile) => {
          const product = products[tile.productId - 1];
          const free = freeIds.has(tile.id);
          const hinted = hintIds.includes(tile.id);
          return <button key={tile.id} className={`mahjong-tile ${free ? 'tile-free' : 'tile-blocked'} ${game.selectedTileId === tile.id ? 'tile-selected' : ''} ${hinted ? 'tile-hint' : ''}`} type="button" disabled={!free || game.status !== 'playing'} onClick={() => pickTile(tile.id)} style={{ gridColumn: `${Math.round(tile.x * 2) + 1} / span 2`, gridRow: `${Math.round(tile.y * 2) + 1} / span 2`, zIndex: tile.z + 1 }} aria-label={`${product?.name ?? 'Produit Raya'}, ${free ? 'jouable' : 'bloquée'}`}>
            <span>{product?.shortName ?? 'Raya'}</span>
          </button>;
        })}
      </div>
      {game.status === 'won' && <div className="game-win"><strong>Partie terminée · {game.score} points</strong><button className="primary-button" type="button" onClick={restart}>Rejouer</button></div>}
    </section>
  </PageFrame>;
}
