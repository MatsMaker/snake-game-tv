import { GameModel } from './GameModel';
import { GameRender } from './GameRender';
import { GameController } from './GameController';

/**
 * Game-specific configuration options
 */
export interface GameOptions {
  /** Cell size in pixels */
  cell: number;
  /** Number of columns in the grid */
  cols: number;
  /** Number of rows in the grid */
  rows: number;
  /** Game speed - milliseconds per step */
  stepMs: number;
  /** Initial snake length */
  initialSnakeLength: number;
}

/**
 * Game initialization and lifecycle management
 * Encapsulates Model, View, and Controller setup
 */
export class Game {

  protected model: GameModel;
  protected view: GameRender;
  protected controller: GameController;

  constructor(
    canvas: HTMLCanvasElement,
    scoreElement: HTMLElement | null,
    options: Required<GameOptions>,
    callbacks: { onReturnToWelcome: () => void }
  ) {
    // Initialize Model
    this.model = new GameModel(
      options.cols,
      options.rows,
      options.initialSnakeLength
    );

    // Initialize View
    this.view = new GameRender(
      canvas,
      scoreElement,
      options.cell,
      options.cols,
      options.rows
    );

    // Initialize Controller
    this.controller = new GameController(
      this.model,
      this.view,
      options.stepMs
    );

    // Set up return to welcome callback
    this.controller.onReturnToWelcome = callbacks.onReturnToWelcome;
  }

  /**
   * Start the game
   */
  public start(): void {
    this.controller.start();
  }

  /**
   * Clean up game resources
   */
  public destroy(): void {
    this.controller.destroy();
    this.model.clear();
  }

}
