// Install the renderer before dispatching the initial sheet event. All atlas
// data and the original illustrations are available without GPU acceleration.
function supports3D() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

if (supports3D()) {
  try {
    await import('../orbit-3d.js?v=dimension-5');
  } catch (error) {
    console.warn('Using illustrations because the model viewer was unavailable.', error);
  }
}
if (!window.atlasManualDimension) {
  document.body.classList.add('illustrated');
  const label = document.getElementById('atlas-vit-orbit');
  label.removeAttribute('tabindex');
  label.removeAttribute('role');
  label.removeAttribute('aria-label');
  label.removeAttribute('data-en-label');
}
await import('./app.js');
