import { AdsManager } from './ads/AdsManager';
import { DOM_IDS, GAME_CONFIG } from './config';
import { UIController, DoomUIOptions } from './doomUI';
import { Game, GameOptions } from './game';

/**
 * Application initialization options
 * 
 * @example
 * ```typescript
 * // Full configuration
 * const app = new Application({
 *   game: {
 *     cell: 20,
 *     cols: 20,
 *     rows: 20,
 *     stepMs: 600
 *   },
 *   ui: {
 *     canvasId: 'board',
 *     gameRootId: 'game-root',
 *     uiRootId: 'ui-root'
 *   }
 * });
 * 
 * // Using defaults
 * const app = new Application();
 * 
 * // Partial configuration
 * const app = new Application({
 *   game: { stepMs: 400 } // Faster game speed, other values use defaults
 * });
 * ```
 */
export interface ApplicationOptions {
  /** Game configuration */
  game?: GameOptions;
  /** UI configuration */
  ui?: DoomUIOptions;
}

/**
 * Facade over Model + View + Controller: DOM wiring, ads bridge, welcome flow.
 */
export class Application {

  protected gameOpts: GameOptions;
  protected uiOpts: DoomUIOptions;
  protected game: Game | null;
  protected uiController: UIController | null;
  protected adsManager: AdsManager | null;
  protected playStarted: boolean;

  constructor(options: ApplicationOptions = {}) {
    // Game options
    this.gameOpts = {
        cell: GAME_CONFIG.CELL_SIZE,
        cols: GAME_CONFIG.GRID_COLS,
        rows: GAME_CONFIG.GRID_ROWS,
        stepMs: GAME_CONFIG.STEP_MS,
        initialSnakeLength: GAME_CONFIG.INITIAL_SNAKE_LENGTH,
      ...options.game
    };
    
    // UI options
    this.uiOpts = {
      canvasId: DOM_IDS.CANVAS,
      gameRootId: DOM_IDS.GAME_ROOT,
      uiRootId: DOM_IDS.UI_ROOT,
      ...options.ui,
    }

    this.game = null;
    this.uiController = null;
    this.adsManager = null;
    this.playStarted = false;
  }

  public init(): void {
    try {
      // Initialize UIController with callbacks
      this.uiController = new UIController(
        this.uiOpts.uiRootId,
        this.uiOpts.gameRootId,
        {
          onStartGame: this.onStartGame.bind(this),
          onCancelGame: this.onCancelGame.bind(this),
          onShowHelp: this.onShowHelp.bind(this),
          onBackFromHelp: this.onBackFromHelp.bind(this),
        }
      );

      this.adsManager = new AdsManager();

      // Get canvas and score elements from UI controller
      const { canvas, scoreElement } = UIController.getGameElements(
        this.uiOpts.canvasId
      );

      // Initialize game with all required options
      const gameOptions: Required<GameOptions> = {
        cell: this.gameOpts.cell,
        cols: this.gameOpts.cols,
        rows: this.gameOpts.rows,
        stepMs: this.gameOpts.stepMs,
        initialSnakeLength: this.gameOpts.initialSnakeLength,
      };

      this.game = new Game(
        canvas, scoreElement, gameOptions,
        {
          onReturnToWelcome: this.onReturnToWelcome.bind(this)
        }
      );

      // Show welcome screen on init
      this.uiController.showWelcomeScreen();
    } catch (error) {
      console.error('Failed to initialize Application:', error);
      throw error; // Re-throw to be caught by main.ts
    }
  }

  protected startFromAds(): void {
    if (this.playStarted) {
      return;
    }
    this.playStarted = true;
    this.uiController?.showGame();
    this.game?.start();
  }

  protected onStartGame(): void {
    this.uiController?.showPreGameScreen();
    this.adsManager?.runAdsThenStartGame()
      .then(() => {
        this.startFromAds();
      })
      .catch((error) => {
        console.error('Ad flow failed:', error);
        // Start game anyway if ads fail
        this.startFromAds();
      });
  };

  protected onCancelGame(): void {
    this.uiController?.clear();
  };

  protected onShowHelp(): void {
    this.uiController?.showHelpScreen();
  };

  protected onBackFromHelp(): void {
    this.onReturnToWelcome();
  }

  protected onReturnToWelcome(): void {
    this.adsManager?.resetAdsFlow();
    this.uiController?.showWelcomeScreen();
    this.playStarted = false;
  }

  /**
   * Clean up resources and prevent memory leaks
   */
  protected destroy(): void {
    this.game?.destroy();
    this.adsManager?.resetAdsFlow();
    this.uiController?.clear();
  }
}
