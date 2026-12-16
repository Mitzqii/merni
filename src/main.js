// Ponto de entrada: monta tela, entrada, arte e cenas, e liga o loop.
import { STEP } from './config.js';
import { input, attachKeyboard } from './core/input.js';
import { setupTouch } from './core/touch.js';
import { createRenderer } from './core/renderer.js';
import { scenes, startLoop } from './core/scenes.js';
import { buildSprites } from './gfx/sprites.js';
import { buildHouseSprites } from './gfx/houseSprites.js';
import { SCN } from './scenes/registry.js';
import { TitleScene, MainMenuScene, SelectScene } from './scenes/menus.js';
import { MissionScene } from './scenes/mission.js';
import { SpellsScene } from './scenes/spells.js';
import { HouseScene } from './scenes/house.js';
import { MarketScene } from './scenes/market.js';
import { save } from './core/save.js';
import { bossFrames } from './gfx/bossSprites.js';
import { S } from './gfx/sprites.js';
import { ALL_BOSSES } from './data/bosses.js';
import { settings } from './core/settings.js';
import { audioUnlock } from './core/audio.js';
import { SettingsScene } from './scenes/settings.js';
import { BannerScene } from './scenes/banner.js';
import { DevScene } from './scenes/dev.js';
import { scheduleBackup, restoreIfFresh, writeBackup } from './core/backup.js';

SCN.title = () => new TitleScene();
SCN.mainMenu = () => new MainMenuScene();
SCN.select = target => new SelectScene(target);
SCN.mission = (id, seed) => new MissionScene(id, seed);
SCN.spells = () => new SpellsScene();
SCN.house = id => new HouseScene(id);
SCN.market = () => new MarketScene();
SCN.settings = () => new SettingsScene();
SCN.banner = () => new BannerScene();
SCN.dev = () => new DevScene();

save.load();
settings.load();
// celular: cada salvamento também vai para Documentos/MERNI (sobrevive a desinstalar)
save.onWrite = scheduleBackup;
restoreIfFresh().then(ok => { if (ok) scenes.current?.enter?.(); }).finally(() => writeBackup());

const app = document.getElementById('app');
const { ctx } = createRenderer(app);
attachKeyboard();
setupTouch(app);
buildSprites();
buildHouseSprites();

// o navegador só libera som depois do primeiro toque/tecla
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, audioUnlock, { capture: true });

const blur = () => scenes.current?.onBlur?.();
addEventListener('blur', blur);
document.addEventListener('visibilitychange', () => { if (document.hidden) blur(); });

scenes.set(SCN.title());
startLoop(() => { input.update(); scenes.update(); }, () => scenes.draw(ctx), STEP);

// gancho para testes automatizados
window.__game = { scenes, input, SCN, save, bossFrames, ALL_BOSSES, S };
