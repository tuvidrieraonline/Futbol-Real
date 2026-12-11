"""Record the actual offline HTML in Chromium, then reopen its career save."""
from pathlib import Path
import re
import shutil
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs' / 'youth-visual'
OUT.mkdir(parents=True, exist_ok=True)
HTML = (ROOT / 'dist' / 'Futbol-Real.html').resolve().as_uri()

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, args=[
        '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl',
        '--ignore-gpu-blocklist'
    ])
    context = browser.new_context(viewport={'width': 1280, 'height': 800},
        device_scale_factor=1, record_video_dir=str(OUT),
        record_video_size={'width': 1280, 'height': 800})
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(HTML)
    page.get_by_role('button', name=re.compile('NUEVA CARRERA')).click()
    page.wait_for_function("window.futbolReal?.graphics?.().creator?.asset === 'MakeHuman HM08'", timeout=30000)
    page.wait_for_timeout(700)
    page.locator('#playerPreview').screenshot(path=str(OUT / 'cuerpo-entero-12.png'))
    for _ in range(5):
        page.locator('#zoomIn').click()
    page.wait_for_timeout(900)
    page.screenshot(path=str(OUT / 'frente-antes.png'))
    page.locator('#playerPreview').screenshot(path=str(OUT / 'rostro-antes.png'))
    for _ in range(3):
        page.locator('#rotateRight').click()
    page.wait_for_timeout(600)
    page.locator('#playerPreview').screenshot(path=str(OUT / 'perfil-antes.png'))
    for _ in range(3):
        page.locator('#rotateRight').click()
    age_signatures = []
    for years in (12, 13, 15, 20, 40, 60, 80):
        page.locator('#previewAge').evaluate(
            "(element, value) => { element.value=value; element.dispatchEvent(new Event('input',{bubbles:true})); }", str(years))
        page.wait_for_function(
            "(years) => Number(document.querySelector('#previewAge').value) === years && window.futbolReal.graphics().creator.morphWeights['caucasian-male-old'] !== undefined",
            arg=years)
        page.wait_for_timeout(400)
        page.locator('#playerPreview').screenshot(path=str(OUT / f'edad-{years}.png'))
        age_signatures.append(page.evaluate(
            "() => [window.futbolReal.graphics().creator.morphWeights['caucasian-male-child'], window.futbolReal.graphics().creator.morphWeights['caucasian-male-young'], window.futbolReal.graphics().creator.morphWeights['caucasian-male-old']]"))
    assert len({tuple(row) for row in age_signatures}) == 7, age_signatures
    page.locator('#previewAge').evaluate(
        "(element) => { element.value='12'; element.dispatchEvent(new Event('input',{bubbles:true})); }")
    for label, value in [('Nariz / volumen','90'), ('Mentón / ancho','70'),
                         ('Hombros y torso','60')]:
        page.locator('[data-morph="' + label + '"]').evaluate(
            "(element, value) => { element.value=value; element.dispatchEvent(new Event('input',{bubbles:true})); }", value)
    page.wait_for_function("window.futbolReal.graphics().creator.morphWeights['nose-volume-incr'] > .89 && window.futbolReal.graphics().creator.morphWeights['chin-width-incr'] > .69 && window.futbolReal.graphics().creator.morphWeights['torso-scale-horiz-incr'] > .59 && window.futbolReal.graphics().creator.jerseyWeights['torso-scale-horiz-incr'] > .59", timeout=15000)
    metrics = page.evaluate("window.futbolReal.graphics().creator")
    assert metrics['playerBones'] >= 40 and metrics['morphWeights']['chin-width-incr'] > .69
    assert metrics['morphWeights']['torso-scale-horiz-incr'] > .59
    assert metrics['jerseyWeights']['torso-scale-horiz-incr'] > .59
    page.wait_for_timeout(900)
    page.screenshot(path=str(OUT / 'frente-despues.png'))
    page.locator('#playerPreview').screenshot(path=str(OUT / 'rostro-despues.png'))
    page.locator('#rotateRight').click()
    page.locator('#rotateRight').click()
    page.locator('#rotateRight').click()
    page.wait_for_timeout(900)
    page.screenshot(path=str(OUT / 'perfil.png'))
    page.locator('#playerPreview').screenshot(path=str(OUT / 'rostro-perfil.png'))
    page.locator('#playerPreview').screenshot(path=str(OUT / 'perfil-despues.png'))
    for _ in range(5):
        page.locator('#zoomOut').click()
    page.locator('#play').click()
    page.wait_for_function("window.futbolReal?.snapshot?.().started === true")
    page.wait_for_timeout(800)
    page.keyboard.down('w')
    page.keyboard.down('a')
    page.wait_for_timeout(650)
    page.keyboard.up('a')
    page.wait_for_timeout(1200)
    page.keyboard.up('w')
    page.locator('#match').click()
    page.wait_for_function("window.futbolReal.snapshot().match?.active === true")
    page.keyboard.press('Space')
    page.wait_for_timeout(1400)
    page.wait_for_function("window.futbolReal.graphics().world?.asset === 'MakeHuman HM08' && window.futbolReal.graphics().world.morphWeights['nose-volume-incr'] > .89", timeout=15000)
    page.screenshot(path=str(OUT / 'cancha.png'))
    assert not errors, errors
    video = page.video
    page.close()
    reopened = context.new_page()
    reopened.goto(HTML)
    reopened.get_by_role('button', name=re.compile('CONTINUAR CARRERA')).click()
    reopened.wait_for_function("window.futbolReal?.snapshot?.().started === true")
    profile = reopened.evaluate("window.futbolReal.snapshot().state.identity")
    assert profile['morphs']['nose-volume-incr'] > .89
    assert profile['morphs']['chin-width-incr'] > .69
    assert profile['morphs']['torso-scale-horiz-incr'] > .59
    reopened.close()
    context.close()
    original_video = Path(video.path())
    shutil.copyfile(original_video, OUT / 'editor-y-cancha.webm')
    for extra in OUT.glob('*.webm'):
        if extra.name != 'editor-y-cancha.webm':
            extra.unlink()
    browser.close()
print('YOUTH_VISUAL', 'model=MakeHuman HM08', 'bones>=40',
      'nose=.90', 'chin=.70', 'torso=.60', 'save=reopened',
      'video=docs/youth-visual/editor-y-cancha.webm')
