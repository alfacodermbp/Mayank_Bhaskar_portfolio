import type { Quality } from "@/lib/quality";
import * as T from "three";
import { frameAt, number, smooth } from "@/lib/flight";
import type { Entry } from "@/lib/content";

export function environment(
  canvas: HTMLCanvasElement,
  items: Entry[],
  points: number[],
  quality: Quality,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: false,
    powerPreference: "low-power",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(64, 1, 0.08, 110);
  const night = 0x0d0406;
  scene.background = new T.Color(night);
  scene.fog = new T.FogExp2(night, 0.024);
  let seed = 932;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const textures: T.Texture[] = [],
    materials: T.Material[] = [];
  function surface(
    w: number,
    h: number,
    paint: (c: CanvasRenderingContext2D) => void,
  ) {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    const ctx = el.getContext("2d")!;
    paint(ctx);
    const map = new T.CanvasTexture(el);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    textures.push(map);
    return map;
  }
  function mat(options: T.MeshBasicMaterialParameters) {
    const m = new T.MeshBasicMaterial(options);
    materials.push(m);
    return m;
  }
  const paper = surface(512, 512, (c) => {
    const glow = c.createRadialGradient(255, 229, 22, 255, 256, 355);
    glow.addColorStop(0, "#ffd078");
    glow.addColorStop(0.64, "#ed8430");
    glow.addColorStop(1, "#894316");
    c.fillStyle = glow;
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 13000; i++) {
      c.fillStyle = rand() > 0.5 ? "#fff5c614" : "#a6420912";
      c.fillRect(rand() * 512, rand() * 512, 2, 1);
    }
    c.fillStyle = "#1b0a06";
    for (let i = 0; i <= 6; i++) {
      const d = (i * 512) / 6,
        w = i % 3 === 0 ? 9 : 4;
      c.fillRect(d - w / 2, 0, w, 512);
      c.fillRect(0, d - w / 2, 512, w);
    }
    c.lineWidth = 19;
    c.strokeStyle = "#0c0404";
    c.strokeRect(0, 0, 512, 512);
  });
  const wood = surface(512, 512, (c) => {
    for (let i = 0; i < 16; i++) {
      c.fillStyle = "hsl(9 70% " + (10 + rand() * 7) + "%)";
      c.fillRect(0, i * 32, 512, 30);
      for (let j = 0; j < 20; j++) {
        c.fillStyle = "#ff80300b";
        c.fillRect(rand() * 512, i * 32 + rand() * 29, rand() * 250, 1);
      }
    }
    const g = c.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0, "#160204e0");
    g.addColorStop(0.5, "#e0470e14");
    g.addColorStop(1, "#160204e0");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
  });
  const halo = surface(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#ffdc86");
    g.addColorStop(0.24, "#fe7814a8");
    g.addColorStop(1, "#ff390000");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const pane = mat({ map: paper, side: T.DoubleSide }),
    deck = mat({ map: wood, side: T.DoubleSide }),
    beam = mat({ color: 0x650e0c }),
    ink = mat({ color: 0x100506 }),
    cube = mat({ map: paper, color: 0xce7939 }),
    lamp = mat({ color: 0xffe199 });
  const box = new T.BoxGeometry(),
    plane = new T.PlaneGeometry(),
    cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 12);
  // Batch repeated frames, lanterns and shoji into one draw per material.
  const groups = new Map<
    T.Material,
    { geo: T.BufferGeometry; matrices: T.Matrix4[] }
  >();
  function part(
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const batch = groups.get(m) ?? {
      geo: m === lamp ? cylinder : d === 0 ? plane : box,
      matrices: [],
    };
    const matrix = new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(rx, ry, rz))
      .scale(new T.Vector3(w, h, d || 1))
      .setPosition(x, y, z);
    batch.matrices.push(matrix);
    groups.set(m, batch);
  }
  const lightMat = new T.SpriteMaterial({
    map: halo,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  materials.push(lightMat);
  function light(x: number, y: number, z: number) {
    part(lamp, x, y, z, 0.56, 0.78, 0.56);
    const sprite = new T.Sprite(lightMat);
    sprite.scale.setScalar(3.4);
    sprite.position.set(x, y, z + 0.1);
    scene.add(sprite);
  }
  const shaft = points.length > 2,
    corner = 62,
    finish = frameAt(1, points) + 5.5;
  for (let i = 0; i < Math.ceil((shaft ? corner - 4 : finish) / 8); i++) {
    const z = -4 - i * 8,
      side = i % 2 ? 1 : -1;
    const edge = shaft && z === -60;
    part(deck, 0, -3, edge ? -57 : z, 8, edge ? 2 : 8, 0, -Math.PI / 2);
    if (edge) continue;
    part(pane, side * 4, 0, z, 8, 6, 0, 0, Math.PI / 2);
    part(beam, 0, 3.12, z, 9, 0.38, 0.44);
    part(ink, 0, 2.85, z, 8, 0.17, 0.29);
    for (const sign of [-1, 1]) part(ink, sign * 3.95, 0, z, 0.33, 6, 0.36);
    light(-side * 3, 2.34, z + 0.8);
  }
  for (let i = 0; i < 96; i++) {
    const size = 1.2 + rand() * 4;
    part(
      cube,
      (rand() > 0.5 ? -1 : 1) * (8 + rand() * 18),
      rand() * 34 - 17,
      -rand() * 82,
      size,
      size * 0.74,
      size,
      rand(),
      rand(),
      rand(),
    );
  }
  if (shaft) {
    for (let i = 0; i < Math.ceil((finish - corner + 5) / 8); i++) {
      const y = 1 - i * 8;
      for (const side of [-1, 1]) {
        part(pane, 4 * side, y, -corner, 8, 8, 0, 0, Math.PI / 2);
        if (i > 0 || side < 0) part(pane, 0, y, -corner + side * 4, 8, 8, 0);
        part(ink, side * 4, y - 4, -corner, 0.33, 0.32, 8.25);
        part(ink, 0, y - 4, -corner + 4 * side, 8, 0.32, 0.33);
      }
      if (i % 2 === 0) light(i % 4 ? 3.4 : -3.4, y, -corner - 3.5);
    }
  }
  for (const [m, { geo, matrices }] of groups) {
    const batch = new T.InstancedMesh(geo, m, matrices.length);
    matrices.forEach((v, i) => batch.setMatrixAt(i, v));
    scene.add(batch);
  }
  const stars = new T.BufferGeometry();
  stars.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 1700 }, () => [
        rand() * 40 - 20,
        rand() * 26 - 13,
        -rand() * 84,
      ]).flat(),
      3,
    ),
  );
  const sparks = new T.PointsMaterial({
    color: 0xffbb62,
    size: 0.032,
    transparent: true,
    opacity: 0.76,
  });
  materials.push(sparks);
  scene.add(new T.Points(stars, sparks));
  function mount(obj: T.Object3D, s: number, x: number, y: number) {
    if (shaft && s > corner) {
      obj.position.set(x, corner - s, -corner - y);
      obj.rotation.x = -Math.PI / 2;
    } else obj.position.set(x, y, -s);
    scene.add(obj);
  }
  const signs = items.map((item, i) => {
    const factor = innerWidth * devicePixelRatio >= 3000 ? 2 : 1;
    const map = surface(1024 * factor, 384 * factor, (c) => {
      c.scale(factor, factor);
      c.fillStyle = "#1c060b";
      c.fillRect(0, 0, 1024, 384);
      c.strokeStyle = "#cf2333";
      c.lineWidth = 9;
      c.strokeRect(5, 5, 1014, 374);
      c.lineWidth = 2;
      c.strokeStyle = "#f3ac5e";
      c.strokeRect(21, 21, 982, 342);
      c.font = "bold 33px monospace";
      c.fillStyle = "#ffbd55";
      c.fillText("PROJECT  /  " + number(i + 1), 55, 86);
      c.fillStyle = "#fff0d6";
      c.font = "148px Anton,Impact,sans-serif";
      c.fillText(item.title.toUpperCase(), 50, 253, 924);
      c.fillStyle = "#ff675d";
      c.font = "bold 34px monospace";
      c.fillText(item.category.toUpperCase(), 55, 331, 920);
    });
    const panel = new T.Mesh(
      plane,
      mat({ map, transparent: true, depthWrite: false }),
    );
    panel.scale.set(5.6, 2.1, 1);
    const where = frameAt(points[i], points) + 8.3;
    mount(panel, where, 0, 1.3);
    return { panel, where };
  });
  const doors = [-1, 1].map((side) => {
    const door = new T.Mesh(plane, pane);
    door.scale.set(4.02, 8, 1);
    mount(door, finish, side * 2, 0);
    return door;
  });
  const red = new T.Mesh(plane, mat({ color: 0xee182e, fog: false }));
  red.scale.set(12, 12, 1);
  mount(red, finish + 0.1, 0, 0);
  const pivot = new T.Vector3();
  let last = -1;
  function draw(p: number) {
    if (p === last || document.hidden) return;
    last = p;
    const s = frameAt(p, points);
    const tilt = shaft ? smooth(54, 69, s) : 0;
    const radius = shaft ? 4 : 0;
    const turn = shaft
      ? (Math.PI / 2) * Math.min(1, Math.max(0, (s - 58) / 8))
      : 0;
    const x = 0.26 * Math.sin(s * 0.155) * (1 - smooth(0.83, 0.96, p));
    pivot.set(
      x,
      -Math.max(0, s - corner - radius) - radius * (1 - Math.cos(turn)),
      -Math.min(s, corner - radius) - radius * Math.sin(turn),
    );
    camera.position.copy(pivot);
    camera.rotation.set(
      (-tilt * Math.PI) / 2,
      -x * 0.055,
      0.025 * Math.sin(s * 0.18) * (1 - smooth(0.84, 0.94, p)),
      "YXZ",
    );
    signs.forEach(({ panel, where }) => {
      const gap = where - s;
      panel.visible = gap > 2 && gap < 49;
      panel.material.opacity = smooth(2.5, 6, gap) * (1 - smooth(36, 49, gap));
    });
    doors.forEach(
      (door, i) =>
        (door.position.x = (i ? 1 : -1) * (2 + 4.1 * smooth(0.926, 0.99, p))),
    );
    renderer.render(scene, camera);
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.fov = T.MathUtils.radToDeg(
      2 * Math.atan(Math.max(0.59, 0.54 / camera.aspect)),
    );
    camera.updateProjectionMatrix();
    const scale = Math.min(
      devicePixelRatio,
      quality.profile.ratio,
      Math.sqrt(quality.profile.pixels / (w * h)),
    );
    renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
    const p = last;
    last = -1;
    draw(Math.max(0, p));
  }
  resize();
  return {
    draw,
    resize,
    dispose() {
      scene.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose();
      });
      for (const resource of [
        plane,
        box,
        cylinder,
        stars,
        ...materials,
        ...textures,
        renderer,
      ])
        resource.dispose();
    },
  };
}
