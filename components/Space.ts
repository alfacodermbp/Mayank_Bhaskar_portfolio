import * as T from "three";
export function draw(el: HTMLElement) {
  const canvas = document.createElement("canvas");
  if (!canvas.getContext("webgl2", { alpha: true })) return () => {};
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  el.append(canvas);
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(46, 1, 0.1, 30);
  cam.position.z = 7;
  const geometry = new T.OctahedronGeometry(),
    mat = new T.MeshStandardMaterial({
      color: 0x3749b0,
      metalness: 0.55,
      roughness: 0.32,
      flatShading: true,
    });
  const shards = Array.from({ length: 18 }, (_, i) => {
    const mesh = new T.Mesh(geometry, mat);
    mesh.position.set(
      Math.sin(i * 17) * 5 + 1,
      Math.cos(i * 13) * 3,
      (i % 4) - 2,
    );
    const s = 0.016 + (i % 5) * 0.018;
    mesh.scale.set(s, s * 2.8, s);
    mesh.rotation.z = i * 0.9;
    scene.add(mesh);
    return mesh;
  });
  const sun = new T.DirectionalLight(0x78ddff, 5);
  sun.position.set(-2, 4, 2);
  scene.add(sun, new T.HemisphereLight(0x907aff, 0x344bff, 2));
  const dust = new T.BufferGeometry();
  dust.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from(
        { length: innerWidth < 700 ? 360 : 960 },
        () => Math.random() * 14 - 7,
      ),
      3,
    ),
  );
  const dots = new T.PointsMaterial({
    size: 0.019,
    color: 0x99deff,
    transparent: true,
    opacity: 0.8,
  });
  const points = new T.Points(dust, dots);
  scene.add(points);
  const ro = new ResizeObserver(() => {
    cam.aspect = el.clientWidth / el.clientHeight;
    cam.updateProjectionMatrix();
    renderer.setSize(el.clientWidth, el.clientHeight);
  });
  ro.observe(el);
  let id = 0,
    last = 0;
  function render(t: number) {
    id = requestAnimationFrame(render);
    if (t - last < 32 || scrollY > el.offsetHeight) return;
    last = t;
    const css = getComputedStyle(el);
    if (css.getPropertyValue("--still").trim() === "1") return;
    cam.position.x = +css.getPropertyValue("--x") * 0.45;
    cam.position.y = +css.getPropertyValue("--y") * 0.25;
    cam.position.z = 7 - (scrollY / innerHeight) * 2;
    points.rotation.z = t * 0.000015;
    shards.forEach((m, i) => {
      m.rotation.y = t * 0.00043 + i;
      m.position.y = Math.cos(i * 13) * 3 + Math.sin(t * 0.0008 + i) * 0.18;
    });
    renderer.render(scene, cam);
  }
  render(0);
  return () => {
    cancelAnimationFrame(id);
    ro.disconnect();
    canvas.remove();
    [geometry, mat, dust, dots, renderer].forEach((o) => o.dispose());
  };
}
